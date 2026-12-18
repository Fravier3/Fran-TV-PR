import { digitalSignal, embedURL, savedFeed } from "./colombia.js?v=3.1.1";
// Reproductor HLS: nativo en iPhone/Safari, hls.js (cargado solo si hace falta) en el resto.

const HLS_SRC = "libs/hls.light.min.js";
const START_TIMEOUT_MS = 20000;

let hlsLoader = null;
function loadHls() {
  if (window.Hls) return Promise.resolve(window.Hls);
  hlsLoader ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = HLS_SRC;
    s.onload = () => (window.Hls ? resolve(window.Hls) : reject(new Error("hls.js no disponible")));
    s.onerror = () => { hlsLoader = null; reject(new Error("No se pudo cargar hls.js")); };
    document.head.append(s);
  });
  return hlsLoader;
}

const isHlsUrl = (url) => /m3u8/i.test(url);
const isMixedContent = (url) => location.protocol === "https:" && /^http:\/\//i.test(url);

export function createPlayer(video, onState) {
  const nativeHls = !!video.canPlayType("application/vnd.apple.mpegurl");
  let activeUrl = "";
  let frame = null;
  let source = 0;
  let hls = null;
  let token = 0;
  let current = null;
  let timer = 0;
  let started = false;

  const emit = (state, detail = {}) => onState(state, { channel: current, ...detail });

  function teardown() {
    clearTimeout(timer);
    if (frame) { frame.remove(); frame = null; }
    if (hls) { try { hls.destroy(); } catch { /* ignorar */ } hls = null; }
    video.pause();
    video.removeAttribute("src");
    video.load();
  }

  function fail(myToken, reason) {
    if (myToken !== token) return;
    clearTimeout(timer);
    const mixed = isMixedContent(current?.url || "");
    video.controls = false;
    emit("error", {
      title: "Este canal no está disponible",
      text: mixed
        ? "Este canal usa una conexión no segura (http) y el navegador puede bloquearlo."
        : reason || "Puede estar fuera del aire o bloqueado en tu región.",
    });
  }

  function armTimeout(myToken) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!started) fail(myToken, "El canal tardó demasiado en responder.");
    }, START_TIMEOUT_MS);
  }

  async function tryPlay(myToken) {
    try {
      await video.play();
    } catch (err) {
      if (myToken !== token) return;
      // iOS/Chrome pueden exigir un toque: mostramos los controles nativos
      if (err?.name === "NotAllowedError") { clearTimeout(timer); video.controls = true; emit("paused"); }
    }
  }

  async function startHlsJs(myToken, url) {
    let Hls;
    try { Hls = await loadHls(); } catch { return fail(myToken, "No se pudo cargar el reproductor."); }
    if (myToken !== token) return;
    if (!Hls.isSupported()) return fail(myToken, "Este navegador no puede reproducir este canal.");

    const recovered = { network: false, media: false };
    hls = new Hls({ enableWorker: true, lowLatencyMode: true, backBufferLength: 30 });
    hls.on(Hls.Events.MANIFEST_PARSED, () => tryPlay(myToken));
    hls.on(Hls.Events.ERROR, (_e, data) => {
      if (myToken !== token || !data?.fatal) return;
      if (data.type === Hls.ErrorTypes.NETWORK_ERROR && !recovered.network && started) {
        recovered.network = true;
        hls.startLoad();
      } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !recovered.media) {
        recovered.media = true;
        hls.recoverMediaError();
      } else {
        fail(myToken);
      }
    });
    hls.loadSource(url);
    hls.attachMedia(video);
  }

  function startNative(myToken, url) {
    video.src = url;
    tryPlay(myToken);
  }

  // Eventos del elemento <video>
  video.addEventListener("playing", () => {
    if (!current || frame) return;
    started = true;
    video.controls = true;
    clearTimeout(timer);
    emit("playing");
  });
  video.addEventListener("waiting", () => { if (!frame && current && started) emit("buffering"); });
  video.addEventListener("error", () => {
    if (!current || frame || hls || !video.error || !video.hasAttribute("src")) return;
    const myToken = token;
    // Si el HLS nativo falla y hls.js puede, se intenta con hls.js
    if (nativeHls && isHlsUrl(activeUrl) && !current._triedHlsJs) {
      current._triedHlsJs = true;
      video.removeAttribute("src");
      startHlsJs(myToken, activeUrl);
      return;
    }
    fail(myToken);
  });

  return {
    get channel() { return current; },

    get source() { return source; },
    nextSource() {
      if (current && digitalSignal(current.url)) this.play(current, (source + 1) % 3);
    },
    play(channel, selected = null) {
      const myToken = ++token;
      teardown();
      current = { ...channel, _triedHlsJs: false };
      const custom = savedFeed(channel.url);
      source = digitalSignal(channel.url) ? (selected ?? (custom ? 2 : 0)) : 2;
      activeUrl = custom || channel.url;
      started = false;
      video.controls = false;
      emit("loading");
      if (source !== 2) {
        const embedded = document.createElement("iframe");
        frame = embedded;
        embedded.title = digitalSignal(channel.url).name + " · Señal digital";
        embedded.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        embedded.allowFullscreen = true;
        embedded.referrerPolicy = "strict-origin-when-cross-origin";
        embedded.src = embedURL(channel.url, source === 1);
        embedded.onload = () => {
          if (token !== myToken || frame !== embedded) return;
          clearTimeout(timer);
          emit("embedded");
        };
        timer = setTimeout(() => {
          if (token !== myToken || frame !== embedded) return;
          embedded.remove(); frame = null; fail(myToken);
        }, 15000);
        video.after(embedded);
        return;
      }
      armTimeout(myToken);

      if (nativeHls || !isHlsUrl(activeUrl)) startNative(myToken, activeUrl);
      else startHlsJs(myToken, activeUrl);
    },

    retry() { if (current) this.play(current, source); },
  };
}
