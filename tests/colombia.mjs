import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseM3U} from '../js/m3u.js';
import {digitalSignal, upgradeChannels} from '../js/colombia.js';
for(const tab of ['fran','variado'])test(tab,()=>{
 const channels=parseM3U(readFileSync('data/'+tab+'.m3u','utf8'));
 if(tab==='fran')assert.equal(channels.length,6);
 const selected=channels.filter(c=>digitalSignal(c.url));
 assert.equal(selected.length,2);
 for(const c of selected){
 assert.match(c.url,/^https:.*m3u8$/);
 assert.equal(digitalSignal(c.url).name,c.name.toLowerCase().includes('rcn')?'RCN':'Caracol');
 }
});
test('conserva favoritos y elimina solo duplicados de señal',()=>{
 const old={name:'RCN HD',url:'http://190.109.4.34:8000/play/a08k/index.m3u8'};
 const [newer]=upgradeChannels([old]);
 assert.ok(digitalSignal(newer.url));
 assert.equal(upgradeChannels([old,newer,{url:'https://example.org'}]).length,2);
});
import {createPlayer} from '../js/player.js';
test('cambia de señal sin abrir ventanas, corta el canal anterior y conserva controles',()=>{
 const channels=parseM3U(readFileSync('data/fran.m3u','utf8'));
 const frames=new Set();
 globalThis.document={createElement(tag){
   assert.equal(tag,'iframe');
   return {remove(){frames.delete(this)}};
 }};
 const v=Object.assign(new EventTarget(),{canPlayType:()=> 'maybe',pause(){},load(){},removeAttribute(){this.src=''},play(){return Promise.resolve()},after(f){frames.add(f)}});
 const events=[];
 const p=createPlayer(v,s=>events.push(s));
 for(const channel of channels.filter(c=>digitalSignal(c.url))){
  p.play(channel);assert.equal(frames.size,1);
  const [frame]=frames;
  const src=new URL(frame.src);
  assert.equal(src.hostname,'www.youtube-nocookie.com');
  assert.equal(src.searchParams.get('playsinline'),'1');
  assert.ok(src.pathname.endsWith(digitalSignal(channel.url).video));
  p.nextSource();frame.onload();assert.equal(events.at(-1),'loading');
  assert.equal(frames.size,1);
  const [second]=frames;second.onload();
  assert.equal(events.at(-1),'embedded');
  assert.equal(new URL(second.src).searchParams.get('channel'),digitalSignal(channel.url).channel);
  p.nextSource();assert.equal(frames.size,0);assert.equal(v.src,channel.url);
  p.nextSource();assert.equal(frames.size,1);
 }
 p.play(channels[0]);assert.equal(frames.size,0);
 v.dispatchEvent(new Event('playing'));assert.equal(events.at(-1),'playing');
});
import {savedFeed,setFeed,validFeed} from '../js/colombia.js';
test('la señal personal se usa por canal y nunca reemplaza el enlace público',()=>{
 const cache=new Map();
 globalThis.localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)};
 const [caracol,rcn]=parseM3U(readFileSync('data/fran.m3u','utf8')).slice(-2);
 for(const value of ['http://x.co/a.m3u8','https://user:pwd@example.org/a.m3u8','https://example.org/watch'])assert(!validFeed(value));
 const custom='https://example.org/canal.m3u8?hd=1';
 assert(setFeed(rcn.url,custom));assert.equal(savedFeed(caracol.url),null);
 const v=Object.assign(new EventTarget(),{canPlayType:()=> 'probably',pause(){},load(){},removeAttribute(){this.src=''},play(){return Promise.resolve()}});
 const player=createPlayer(v,()=>{});
 player.play(rcn);v.dispatchEvent(new Event('playing'));
 assert.equal(v.src,custom);assert.equal(player.channel.url,rcn.url);
 assert(setFeed(rcn.url,''));assert.equal(savedFeed(rcn.url),null);
});
