// Equivalencias exactas para favoritos y listas antiguas. No modificar canales personalizados.
const replacements = new Map([
  [
    "http://190.109.4.34:8000/play/a08k/index.m3u8",
    "https://barinaslive1.boldmss.com/RCN/RCN.isml/RCN.m3u8"
  ],
  [
    "http://190.109.4.34:8000/play/a089/index.m3u8",
    "https://barinaslive1.boldmss.com/CARACOL/CARACOL.isml/CARACOL.m3u8"
  ],
  [
    "http://138.121.15.230:9002/RCN/index.m3u8",
    "https://barinaslive1.boldmss.com/RCN/RCN.isml/RCN.m3u8"
  ],
  [
    "http://138.121.15.230:9002/CARACOL/index.m3u8",
    "https://barinaslive1.boldmss.com/CARACOL/CARACOL.isml/CARACOL.m3u8"
  ]
]);
const official = new Map([
  [
    "https://barinaslive1.boldmss.com/RCN/RCN.isml/RCN.m3u8",
    "https://www.canalrcn.com/senal-en-vivo"
  ],
  [
    "https://barinaslive1.boldmss.com/CARACOL/CARACOL.isml/CARACOL.m3u8",
    "https://www.caracoltv.com/senal-vivo"
  ]
]);
export const officialLink = url => official.get(url);
export function upgradeChannels(channels) {
  const seen = new Set();
  return channels.map(c => replacements.has(c.url) ? { ...c, url: replacements.get(c.url) } : c)
    .filter(c => !seen.has(c.url) && seen.add(c.url));
}
