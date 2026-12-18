import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseM3U} from '../js/m3u.js';
import {officialLink, upgradeChannels} from '../js/colombia.js';
for(const tab of ['fran','variado'])test(tab,()=>{
 const channels=parseM3U(readFileSync('data/'+tab+'.m3u','utf8'));
 if(tab==='fran')assert.equal(channels.length,6);
 const selected=channels.filter(c=>officialLink(c.url));
 assert.equal(selected.length,2);
 for(const c of selected){
 assert.match(c.url,/^https:.*m3u8$/);
 assert.ok(officialLink(c.url).includes(c.name.toLowerCase().includes('rcn')?'canalrcn':'caracoltv'));
 }
});
test('conserva favoritos y elimina solo duplicados de señal',()=>{
 const old={name:'RCN HD',url:'http://190.109.4.34:8000/play/a08k/index.m3u8'};
 const [newer]=upgradeChannels([old]);
 assert.ok(officialLink(newer.url));
 assert.equal(upgradeChannels([old,newer,{url:'https://example.org'}]).length,2);
});
import {externalSources} from '../js/colombia.js';
test('VLC solo abre las alternativas explícitas del canal elegido',()=>{
 const channels=parseM3U(readFileSync('data/fran.m3u','utf8'));
 for(const ch of channels){
  const sources=externalSources(ch.url);
  assert.equal(sources.length,ch.group==='Colombia'?2:0);
  for(const {source,href} of sources){
    assert.equal(new URL(href).searchParams.get('url'),source);
    assert.equal(upgradeChannels([{url:source}])[0].url,ch.url);
  }
 }
});
