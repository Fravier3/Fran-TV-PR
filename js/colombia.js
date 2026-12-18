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
// Solo se aceptan estas dos emisiones digitales de las cuentas de los canales.
const digital = new Map([
  ["https://barinaslive1.boldmss.com/RCN/RCN.isml/RCN.m3u8",
    {name:"RCN", video:"_ARCBovOsTE", channel:"UCSCAJJ1RJ4rfRTVW4gjYTpQ"}],
  ["https://barinaslive1.boldmss.com/CARACOL/CARACOL.isml/CARACOL.m3u8",
    {name:"Caracol", video:"HyuGqSkoeJg", channel:"UCcpE1fmG2qBZatj28bak2ng"}]
]);
export const digitalSignal = url => digital.get(url);
export function embedURL(url, byChannel=false) {
  const live = digitalSignal(url);
  if (!live) return null;
  const src = new URL("https://www.youtube-nocookie.com/embed/" + (byChannel ? "live_stream" : live.video));
  if (byChannel) src.searchParams.set("channel",live.channel);
  src.searchParams.set("playsinline","1");
  src.searchParams.set("autoplay","1");
  src.searchParams.set("rel","0");
  return src.href;
}
export function upgradeChannels(channels) {
  const seen = new Set();
  return channels.map(c => replacements.has(c.url) ? { ...c, url: replacements.get(c.url) } : c)
    .filter(c => !seen.has(c.url) && seen.add(c.url));
}


export function validFeed(value) {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && !u.username && !u.password &&
      /\.m3u8$/i.test(u.pathname) && !u.hash && !/\s/.test(value);
  } catch { return false; }
}
const feedKey = url => "frantv:feed:" + digitalSignal(url).name;
export function savedFeed(url) {
  if (!digitalSignal(url)) return null;
  try {
    const value = localStorage.getItem(feedKey(url));
    return validFeed(value) ? value : null;
  } catch { return null; }
}
export function setFeed(url, value) {
  if (!digitalSignal(url) || (value && !validFeed(value))) return false;
  try {
    if (value) localStorage.setItem(feedKey(url), value);
    else localStorage.removeItem(feedKey(url));
    return true;
  } catch { return false; }
}
