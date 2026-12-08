/* ═══════════════════════════════════════════════════════════
   MewZiqq : lecteur de musique perso connecté à YouTube
   ═══════════════════════════════════════════════════════════ */
(() => {
"use strict";

const CFG = window.MEWZIQQ_CONFIG || {};
const HAS_CLIENT = CFG.clientId && !CFG.clientId.startsWith("COLLE");
const API = "https://www.googleapis.com/youtube/v3/";
const SCOPE = "https://www.googleapis.com/auth/youtube.readonly";
const KEY = "mewziqq:v1";
const TKEY = "mewziqq:token";

/* ───────── Petits outils ───────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const decode = s => { const t = document.createElement("textarea"); t.innerHTML = s ?? ""; return t.value; };
const uid = () => Math.random().toString(36).slice(2, 10);
const fmt = s => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const thumb = (id, q = "mqdefault") => `https://i.ytimg.com/vi/${id}/${q}.jpg`;

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  play: '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4" width="4.5" height="16" rx="1.5" fill="currentColor" stroke="none"/><rect x="13.5" y="4" width="4.5" height="16" rx="1.5" fill="currentColor" stroke="none"/>',
  next: '<path d="M5 5.5v13a1 1 0 0 0 1.5.85L16 13v5a1 1 0 0 0 2 0V6a1 1 0 0 0-2 0v5L6.5 4.65A1 1 0 0 0 5 5.5z" fill="currentColor" stroke="none"/>',
  prev: '<path d="M19 5.5v13a1 1 0 0 1-1.5.85L8 13v5a1 1 0 0 1-2 0V6a1 1 0 0 1 2 0v5l9.5-6.35A1 1 0 0 1 19 5.5z" fill="currentColor" stroke="none"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  repeat1: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4" stroke-width="2.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  more: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  queue: '<path d="M3 6h13M3 12h13M3 18h8M18 14v7M21 17.5l-3 3.5-3-3.5"/>',
  video: '<rect x="2.5" y="5" width="14" height="14" rx="3"/><path d="m16.5 10 5-3v10l-5-3"/>',
  yt: '<rect x="2" y="5" width="20" height="14" rx="5"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>',
  heart: '<path d="M12 20s-7.5-4.6-9.3-9.2C1.5 7.6 3.6 4 7.2 4c2 0 3.5 1.1 4.8 2.8C13.3 5.1 14.8 4 16.8 4c3.6 0 5.7 3.6 4.5 6.8C19.5 15.4 12 20 12 20z" fill="currentColor" stroke="none"/>',
  note: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  next2: '<path d="M4 12h12M12 6l6 6-6 6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
};
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ""}</svg>`;
const hydrateIcons = (root = document) => $$("i[data-icon]", root).forEach(i => i.outerHTML = icon(i.dataset.icon));

/* Nettoie « Artiste - Titre (Official Video) » */
function makeTrack(id, rawTitle, channel) {
  let title = decode(rawTitle || "");
  channel = decode(channel || "");
  let artist = channel.replace(/\s*-\s*Topic$/i, "").replace(/VEVO$/i, "").trim();
  if (!/ - Topic$/i.test(channel)) {
    const m = title.match(/^(.+?)\s+[-–—|]\s+(.+)$/);
    if (m) { artist = m[1].trim(); title = m[2].trim(); }
  }
  title = title
    .replace(/\s*[\(\[][^\)\]]*(official|officiel|clip|lyrics?|paroles|audio|video|vidéo|visuali[sz]er|mv|hd|4k)[^\)\]]*[\)\]]/gi, "")
    .replace(/\s{2,}/g, " ").trim() || decode(rawTitle);
  return { id, title, artist: artist || "YouTube" };
}

/* ───────── État ───────── */
const DEFAULT = { playlists: [], yt: { playlists: [], items: {}, me: null, synced: 0 }, queue: [], original: null, index: -1, shuffle: false, repeat: "off", recent: [], pos: 0 };
let S;
try { S = Object.assign(structuredClone(DEFAULT), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = structuredClone(DEFAULT); }
let saveT;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => localStorage.setItem(KEY, JSON.stringify(S)), 150); };

/* ───────── Auth Google (redirection, compatible iPhone) ───────── */
const getToken = () => { try { const t = JSON.parse(localStorage.getItem(TKEY)); return t && t.exp > Date.now() + 30e3 ? t.token : null; } catch { return null; } };
const connected = () => !!S.yt.me;

function login() {
  if (!HAS_CLIENT) { toast("Ajoute ton Client ID dans js/config.js (voir le README)"); return; }
  const state = uid() + uid();
  sessionStorage.setItem("mewziqq:state", state);
  const p = new URLSearchParams({
    client_id: CFG.clientId,
    redirect_uri: location.origin + location.pathname,
    response_type: "token",
    scope: SCOPE,
    include_granted_scopes: "true",
    state,
  });
  if (S.yt.me?.email) p.set("login_hint", S.yt.me.email);
  location.href = "https://accounts.google.com/o/oauth2/v2/auth?" + p;
}

function handleRedirect() {
  if (!location.hash.includes("access_token") && !location.hash.includes("error=")) return false;
  const h = new URLSearchParams(location.hash.slice(1));
  history.replaceState(null, "", location.pathname + location.search);
  if (h.get("error")) { toast("Connexion annulée"); return false; }
  if (h.get("state") !== sessionStorage.getItem("mewziqq:state")) { toast("Connexion refusée (état invalide)"); return false; }
  localStorage.setItem(TKEY, JSON.stringify({ token: h.get("access_token"), exp: Date.now() + (+h.get("expires_in") || 3600) * 1000 }));
  return true;
}

function logout() {
  const t = getToken();
  if (t) fetch("https://oauth2.googleapis.com/revoke?token=" + t, { method: "POST" }).catch(() => {});
  localStorage.removeItem(TKEY);
  S.yt = structuredClone(DEFAULT.yt);
  save(); toast("Déconnecté·e de YouTube"); render();
}

class AuthError extends Error {}
async function api(path, params = {}, { allowKey = false } = {}) {
  const token = getToken();
  const q = new URLSearchParams(params);
  const headers = {};
  if (token) headers.Authorization = "Bearer " + token;
  else if (allowKey && CFG.apiKey) q.set("key", CFG.apiKey);
  else throw new AuthError("Connexion requise");
  const r = await fetch(API + path + "?" + q, { headers });
  if (r.status === 401) { localStorage.removeItem(TKEY); throw new AuthError("Session expirée"); }
  const j = await r.json();
  if (!r.ok) throw new Error(j?.error?.message || "Erreur YouTube " + r.status);
  return j;
}
async function apiAll(path, params, max = 500) {
  let out = [], pageToken;
  do {
    const j = await api(path, { ...params, maxResults: 50, ...(pageToken ? { pageToken } : {}) });
    out = out.concat(j.items || []); pageToken = j.nextPageToken;
  } while (pageToken && out.length < max);
  return out;
}
function authFail(e) {
  if (e instanceof AuthError) {
    if (connected()) sheetConfirm("Session YouTube expirée", "Google demande de se reconnecter toutes les heures. Ta musique et tes playlists restent là.", "Se reconnecter", login);
    else toast("Connecte ton compte YouTube d'abord");
  } else toast(e.message || "Oups, erreur réseau");
}

/* Sync YouTube */
async function syncYouTube() {
  const [me, pls] = await Promise.all([
    api("channels", { part: "snippet", mine: "true" }),
    apiAll("playlists", { part: "snippet,contentDetails", mine: "true" }),
  ]);
  const ch = me.items?.[0];
  S.yt.me = ch ? { name: ch.snippet.title, avatar: ch.snippet.thumbnails?.default?.url } : { name: "Moi" };
  S.yt.playlists = pls.map(p => ({
    id: p.id, title: decode(p.snippet.title), count: p.contentDetails?.itemCount ?? 0,
    thumb: p.snippet.thumbnails?.high?.url || p.snippet.thumbnails?.medium?.url || "",
  }));
  S.yt.synced = Date.now();
  save();
}
async function loadYtItems(plId, force) {
  if (S.yt.items[plId] && !force) return S.yt.items[plId];
  let tracks;
  if (plId === "LIKED") {
    const items = await apiAll("videos", { part: "snippet", myRating: "like" }, 300);
    tracks = items.map(v => makeTrack(v.id, v.snippet.title, v.snippet.channelTitle));
  } else {
    const items = await apiAll("playlistItems", { part: "snippet", playlistId: plId });
    tracks = items
      .filter(i => i.snippet?.resourceId?.videoId && !/^(Deleted|Private) video$/i.test(i.snippet.title))
      .map(i => makeTrack(i.snippet.resourceId.videoId, i.snippet.title, i.snippet.videoOwnerChannelTitle));
  }
  S.yt.items[plId] = tracks; save();
  return tracks;
}

/* ───────── Serveur audio perso (lecture en arrière-plan) ─────────
   Sur iPhone, iOS coupe toute VIDÉO (donc le lecteur YouTube) quand l'appli
   passe en arrière-plan. Un élément AUDIO, lui, continue de jouer.
   Si un serveur audio est configuré, MewZiqq lit donc le son via <audio>,
   et le lecteur YouTube ne sert plus qu'au bouton « Clip » (muet). */
const AKEY = "mewziqq:audio";
function audioCfg() {
  let c = {}; try { c = JSON.parse(localStorage.getItem(AKEY)) || {}; } catch {}
  return { url: String(c.url ?? CFG.audioServer ?? "").trim().replace(/\/+$/, ""), key: String(c.key ?? CFG.audioKey ?? "") };
}
const audioOn = () => !!audioCfg().url;
const srv = (path, id, extra = "") => { const c = audioCfg(); return `${c.url}/${path}/${id}${path === "audio" ? ".m4a" : ""}?k=${encodeURIComponent(c.key)}${extra}`; };

let engine = audioOn() ? "audio" : "yt";   // moteur du titre en cours
const A = new Audio();
A.preload = "auto"; A.setAttribute("playsinline", ""); A.setAttribute("webkit-playsinline", "");
A.style.display = "none"; document.body.appendChild(A);
let pendingSeek = 0, loadingT = null, audioFails = 0, wantPlay = false;
const isAudio = () => engine === "audio";
A.addEventListener("playing", () => { if (!isAudio()) return; clearTimeout(loadingT); audioFails = 0; setPlaying(true); });
A.addEventListener("play", () => isAudio() && setPlaying(true));
A.addEventListener("pause", () => isAudio() && !A.ended && setPlaying(false));
A.addEventListener("ended", () => isAudio() && onEnded());
A.addEventListener("timeupdate", () => isAudio() && updateProgress());
A.addEventListener("loadedmetadata", () => {
  if (!isAudio()) return;
  if (pendingSeek) { try { A.currentTime = pendingSeek; } catch {} pendingSeek = 0; }
  updateProgress();
});
A.addEventListener("error", async () => {
  if (!isAudio() || !A.getAttribute("src")) return;
  clearTimeout(loadingT);
  const t = current(); if (!t) return;
  let why = "";
  try { const r = await fetch(srv("prepare", t.id, "&wait=1")); if (!r.ok) why = (await r.json()).error || ""; }
  catch { why = "serveur audio injoignable"; }
  if (current()?.id !== t.id) return;
  audioFails++;
  if (document.visibilityState === "visible") {
    // On repasse par YouTube pour ce titre (marche tant que l'appli est ouverte)
    if (wantPlay) toast(`Son indisponible${why ? " (" + why.slice(0, 60) + ")" : ""} · lecture via YouTube`);
    loadTrack(t, wantPlay, pendingSeek || A.currentTime || 0, true);
  } else if (audioFails < 4) { next(true); }
  else { setPlaying(false); }
});

/* Une seule interface, quel que soit le moteur */
const P = {
  ready: () => isAudio() || ytReady,
  isPlaying: () => isAudio() ? !A.paused && !A.ended : playing,
  play() {
    wantPlay = true;
    if (isAudio()) { const p = A.play(); p?.catch?.(e => { if (e.name !== "AbortError") setPlaying(false); }); }
    else YTP?.playVideo();
  },
  pause() { wantPlay = false; isAudio() ? A.pause() : YTP?.pauseVideo(); },
  seek(s) {
    if (isAudio()) { try { A.currentTime = s; } catch {} if (videoMode && ytReady) YTP.seekTo(s, true); }
    else YTP?.seekTo(s, true);
  },
  cur: () => isAudio() ? A.currentTime || 0 : YTP?.getCurrentTime?.() || 0,
  dur: () => isAudio() ? (isFinite(A.duration) ? A.duration : 0) : YTP?.getDuration?.() || 0,
};

/* Prépare les prochains titres sur le serveur : l'enchaînement est instantané,
   même écran verrouillé */
function prepareAhead() {
  if (!isAudio()) return;
  for (let k = 1; k <= 2; k++) {
    const t = S.queue[S.index + k] || (S.repeat === "all" ? S.queue[S.index + k - S.queue.length] : null);
    if (t) fetch(srv("prepare", t.id)).catch(() => {});
  }
}
/* Titre d'un lien collé : demandé au serveur */
function fetchMeta(t) {
  fetch(srv("prepare", t.id, "&wait=1")).then(r => r.json()).then(j => {
    if (!j.meta?.title || !t.pending) return;
    Object.assign(t, makeTrack(t.id, j.meta.title, j.meta.artist)); delete t.pending;
    save(); if (current()?.id === t.id) updateNowPlaying();
  }).catch(() => {});
}

/* Le clip (muet) suit le son quand le moteur audio est actif */
function syncClip(load = false) {
  if (!isAudio() || !ytReady) return;
  if (!videoMode) { if (load) YTP.stopVideo?.(); else YTP.pauseVideo?.(); return; }
  YTP.mute();
  const t = current(); if (!t) return;
  if (load || YTP.getVideoData?.()?.video_id !== t.id) YTP.loadVideoById({ videoId: t.id, startSeconds: A.currentTime || 0 });
  else { YTP.seekTo(A.currentTime || 0, true); }
  if (A.paused) setTimeout(() => YTP.pauseVideo(), 400); else YTP.playVideo();
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && videoMode) syncClip(); });

/* ───────── Lecteur YouTube ───────── */
let YTP = null, ytReady = false, pendingLoad = null, playing = false, tick = null, videoMode = false;
window.onYouTubeIframeAPIReady = () => {
  YTP = new YT.Player("yt-player", {
    width: "100%", height: "100%",
    playerVars: { playsinline: 1, controls: 0, rel: 0, modestbranding: 1, iv_load_policy: 3, disablekb: 1, fs: 0, origin: location.origin },
    events: {
      onReady: () => {
        ytReady = true;
        if (pendingLoad) { const p = pendingLoad; pendingLoad = null; p(); }
        if (isAudio() && videoMode) syncClip(true);
      },
      onStateChange: e => {
        if (isAudio()) return;           // en mode audio, la vidéo n'est qu'une illustration
        const st = e.data;
        if (st === YT.PlayerState.PLAYING) setPlaying(true);
        else if (st === YT.PlayerState.PAUSED || st === YT.PlayerState.CUED) setPlaying(false);
        else if (st === YT.PlayerState.ENDED) onEnded();
        if (st === YT.PlayerState.PLAYING) fillMetaFromPlayer();
      },
      onError: e => {
        if (isAudio()) return;
        const t = current();
        toast(e.data === 101 || e.data === 150 ? `« ${t?.title || "Ce titre"} » ne peut être lu que sur YouTube` : "Lecture impossible, on passe au suivant");
        setTimeout(() => next(true), 900);
      },
    },
  });
};
(() => { const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.async = true; document.head.appendChild(s); })();

const current = () => S.queue[S.index] || null;

function fillMetaFromPlayer() {
  const t = current(); if (!t || !t.pending) return;
  const d = YTP.getVideoData?.(); if (!d?.title) return;
  Object.assign(t, makeTrack(t.id, d.title, d.author)); delete t.pending;
  save(); updateNowPlaying();
}

function setPlaying(v) {
  playing = v;
  $("#c-play").innerHTML = icon(v ? "pause" : "play");
  $("#mini-play").innerHTML = icon(v ? "pause" : "play");
  $("#art-wrap").classList.toggle("paused", !v);
  $$(".row.playing").forEach(r => r.classList.toggle("paused", !v));
  if ("mediaSession" in navigator) navigator.mediaSession.playbackState = v ? "playing" : "paused";
  if (isAudio() && videoMode && ytReady && document.visibilityState === "visible") v ? YTP.playVideo() : YTP.pauseVideo();
  clearInterval(tick);
  if (v && !isAudio()) tick = setInterval(updateProgress, 500);
  updateProgress();
}

let seeking = false, lastPosState = 0;
function updateProgress() {
  if (!P.ready() || seeking) return;
  const cur = P.cur(), dur = P.dur();
  const p = dur ? cur / dur : 0;
  const seek = $("#seek");
  seek.value = Math.round(p * 1000); seek.style.setProperty("--p", p * 100 + "%");
  $("#t-cur").textContent = fmt(cur); $("#t-dur").textContent = fmt(dur);
  $("#mini-bar").style.width = p * 100 + "%";
  if (playing) { S.pos = cur; save(); }
  if ("mediaSession" in navigator && dur && navigator.mediaSession.setPositionState && Date.now() - lastPosState > 900) {
    lastPosState = Date.now();
    try { navigator.mediaSession.setPositionState({ duration: dur, position: Math.min(cur, dur), playbackRate: 1 }); } catch {}
  }
}

/* Charge un titre dans le bon moteur. forceYT : secours via YouTube */
function loadTrack(t, autoplay, start = 0, forceYT = false) {
  clearTimeout(loadingT);
  wantPlay = autoplay;
  if (audioOn() && !forceYT) {
    if (!isAudio() && ytReady) YTP.stopVideo?.();
    engine = "audio";
    pendingSeek = start;
    A.src = srv("audio", t.id);
    if (autoplay) {
      P.play();
      loadingT = setTimeout(() => { if (A.paused || A.readyState < 3) toast("Préparation du son…"); }, 1500);
    }
    syncClip(true);
    prepareAhead();
    if (t.pending) fetchMeta(t);
  } else {
    if (isAudio()) { engine = "yt"; A.pause(); A.removeAttribute("src"); A.load(); }
    engine = "yt";
    const go = () => {
      YTP.unMute?.();
      autoplay ? YTP.loadVideoById({ videoId: t.id, startSeconds: start }) : YTP.cueVideoById({ videoId: t.id, startSeconds: start });
    };
    if (ytReady) go(); else { pendingLoad = go; if (autoplay) toast("Chargement du lecteur…"); }
  }
}

function loadIndex(i, autoplay = true) {
  if (i < 0 || i >= S.queue.length) return;
  S.index = i; S.pos = 0; save();
  const t = current();
  loadTrack(t, autoplay);
  S.recent = [t, ...S.recent.filter(r => r.id !== t.id)].slice(0, 20);
  updateNowPlaying();
}

function playList(tracks, start = 0, shuffle = false) {
  if (!tracks?.length) return;
  tracks = tracks.map(t => ({ ...t }));
  S.original = null;
  if (shuffle) {
    const first = tracks.splice(start === -1 ? Math.floor(Math.random() * tracks.length) : start, 1)[0];
    S.original = [first, ...tracks];
    tracks = [first, ...shuffled(tracks)]; start = 0;
  } else if (S.shuffle) {
    S.original = tracks.slice();
    const first = tracks.splice(start, 1)[0];
    tracks = [first, ...shuffled(tracks)]; start = 0;
  }
  S.shuffle = shuffle || S.shuffle;
  S.queue = tracks;
  loadIndex(Math.max(0, start));
  updateModes();
}
function shuffled(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function togglePlay() {
  if (!current()) { toast("Choisis un son à écouter 🎧"); return; }
  if (!P.ready()) { toast("Le lecteur charge encore…"); return; }
  if (P.isPlaying()) P.pause(); else P.play();
}
function next(auto = false) {
  if (!S.queue.length) return;
  if (S.index < S.queue.length - 1) loadIndex(S.index + 1);
  else if (S.repeat === "all" || !auto) loadIndex(0);
  else { setPlaying(false); }
}
function prev() {
  if (!S.queue.length) return;
  if (P.cur() > 4 || S.index === 0) { P.seek(0); P.play(); }
  else loadIndex(S.index - 1);
}
function onEnded() {
  if (S.repeat === "one") { P.seek(0); P.play(); }
  else next(true);
}
function toggleShuffle() {
  S.shuffle = !S.shuffle;
  const cur = current();
  if (cur && S.queue.length > 1) {
    if (S.shuffle) {
      S.original = S.queue.slice();
      const rest = S.queue.filter((_, i) => i !== S.index);
      S.queue = [cur, ...shuffled(rest)]; S.index = 0;
    } else if (S.original) {
      S.queue = S.original; S.original = null;
      S.index = Math.max(0, S.queue.findIndex(t => t.id === cur.id));
    }
  }
  save(); updateModes(); toast(S.shuffle ? "Lecture aléatoire activée" : "Lecture aléatoire désactivée");
}
function toggleRepeat() {
  S.repeat = { off: "all", all: "one", one: "off" }[S.repeat];
  save(); updateModes();
  toast({ off: "Répétition désactivée", all: "Répéter la file", one: "Répéter ce titre" }[S.repeat]);
}
function updateModes() {
  $("#c-shuffle").classList.toggle("on", S.shuffle);
  const r = $("#c-repeat");
  r.classList.toggle("on", S.repeat !== "off");
  r.innerHTML = icon(S.repeat === "one" ? "repeat1" : "repeat");
}

/* Ajoute à la file */
function playNext(t) {
  if (!current()) return playList([t]);
  S.queue.splice(S.index + 1, 0, { ...t }); save(); toast("Lu juste après ✨");
}
function addToQueue(t) {
  if (!current()) return playList([t]);
  S.queue.push({ ...t }); save(); toast("Ajouté à la file");
}

/* ───────── Couleur de la pochette ───────── */
function setArt(img, id) {
  img.onload = () => {
    if (img.naturalWidth <= 120 && !img.dataset.fallback) { img.dataset.fallback = 1; img.src = thumb(id, "hqdefault"); }
  };
  img.onerror = () => { if (!img.dataset.fallback) { img.dataset.fallback = 1; img.src = thumb(id, "hqdefault"); } };
  delete img.dataset.fallback;
  img.src = thumb(id, "maxresdefault");
}
const colorCache = {};
function extractColor(id) {
  if (colorCache[id]) return Promise.resolve(colorCache[id]);
  return new Promise(res => {
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const c = document.createElement("canvas"); c.width = c.height = 32;
        const x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(img, 0, img.height * .125, img.width, img.height * .75, 0, 0, 32, 32);
        const d = x.getImageData(0, 0, 32, 32).data;
        let r = 0, g = 0, b = 0, w = 0;
        for (let i = 0; i < d.length; i += 4) {
          const R = d[i], G = d[i + 1], B = d[i + 2];
          const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
          const sat = mx ? (mx - mn) / mx : 0, lum = (mx + mn) / 510;
          const wt = .05 + sat * sat * 3 * (1 - Math.abs(lum - .55));
          r += R * wt; g += G * wt; b += B * wt; w += wt;
        }
        res(colorCache[id] = tame([r / w, g / w, b / w]));
      } catch { res(null); }
    };
    img.onerror = () => res(null);
    img.src = thumb(id, "mqdefault");
  });
}
/* Garde une couleur vive et lumineuse pour rester lisible en thème clair */
function tame([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0, l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6;
  }
  if (s < .12) { h = 0.89; s = 0.55; }               // pochette grise → rose MewZiqq
  s = Math.min(.85, Math.max(.5, s));
  l = Math.min(.68, Math.max(.55, l));
  const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255));
}

function updateNowPlaying() {
  const t = current();
  $("#mini").classList.toggle("hidden", !t);
  if (!t) return;
  $("#p-title").textContent = t.title; $("#p-artist").textContent = t.artist;
  $("#mini-title").textContent = t.title; $("#mini-artist").textContent = t.artist;
  $("#mini-art").src = thumb(t.id);
  setArt($("#art"), t.id);
  $("#backdrop-img").src = thumb(t.id, "hqdefault");
  document.title = `${t.title} · MewZiqq`;
  extractColor(t.id).then(c => { if (c && current()?.id === t.id) document.documentElement.style.setProperty("--accent", c.join(", ")); });
  $$(".row[data-id]").forEach(r => r.classList.toggle("playing", r.dataset.id === t.id));
  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: t.title, artist: t.artist, album: "MewZiqq",
      artwork: [
        { src: thumb(t.id, "hqdefault"), sizes: "480x360", type: "image/jpeg" },
        { src: thumb(t.id, "maxresdefault"), sizes: "1280x720", type: "image/jpeg" },
      ],
    });
  }
}

/* Commandes de l'écran verrouillé / Centre de contrôle */
if ("mediaSession" in navigator) {
  const ms = navigator.mediaSession, h = (a, f) => { try { ms.setActionHandler(a, f); } catch {} };
  h("play", () => P.play()); h("pause", () => P.pause());
  h("nexttrack", () => next()); h("previoustrack", () => prev());
  h("seekto", d => P.seek(d.seekTime));
}

/* ───────── Navigation ───────── */
let tab = "home", stack = [];
function go(view) { stack.push(view); render(); scrollTo(0, 0); }
function back() { stack.pop(); render(); }
function setTab(t) { tab = t; stack = []; $$(".tab").forEach(b => b.classList.toggle("active", b.dataset.tab === t)); render(); scrollTo(0, 0); }

function render() {
  const v = stack[stack.length - 1];
  const el = $("#view");
  el.style.animation = "none"; void el.offsetWidth; el.style.animation = "";
  if (v?.type === "playlist") return renderPlaylist(el, v);
  if (tab === "search") return renderSearch(el);
  if (tab === "account") return renderAccount(el);
  renderHome(el);
}

/* Pochettes */
function coverHTML(tracks, cls = "") {
  const ids = [...new Set((tracks || []).map(t => t.id))];
  if (ids.length >= 4) return `<div class="cover mosaic ${cls}">${ids.slice(0, 4).map(id => `<img src="${thumb(id)}" alt="" loading="lazy">`).join("")}</div>`;
  if (ids.length) return `<div class="cover ${cls}"><img src="${thumb(ids[0], "hqdefault")}" alt="" loading="lazy"></div>`;
  return `<div class="cover ${cls}">${icon("note")}</div>`;
}
const plural = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;

function trackRow(t, i, ctx) {
  const isCur = current()?.id === t.id;
  return `<div class="row glass ${isCur ? "playing" : ""} ${isCur && !playing ? "paused" : ""}" data-id="${esc(t.id)}" data-i="${i}" data-ctx="${ctx}">
    <img class="thumb" src="${thumb(t.id)}" alt="" loading="lazy">
    <div class="row-text">
      <div class="row-title">${isCur ? '<span class="eq"><i></i><i></i><i></i></span>' : ""}${esc(t.title)}</div>
      <div class="row-sub">${esc(t.artist)}</div>
    </div>
    <button class="icon-btn" data-more aria-label="Options">${icon("more")}</button>
  </div>`;
}
/* Branche les clics sur une liste de titres */
function bindRows(root, tracks, opts = {}) {
  $$(".row[data-i]", root).forEach(row => {
    const i = +row.dataset.i, t = tracks[i];
    row.onclick = e => {
      if (e.target.closest("[data-more]")) return trackMenu(t, opts.removable ? () => opts.remove(i) : null);
      opts.single ? playList([t]) : playList(tracks, i);
    };
  });
}

/* ───── Accueil ───── */
function renderHome(el) {
  const me = S.yt.me;
  const h = new Date().getHours();
  const hello = h < 6 ? "Bonne nuit" : h < 18 ? "Coucou" : "Bonsoir";
  el.innerHTML = `
    <div class="brand">
      <div class="logo">MewZiqq<small>${hello}${me ? ", " + esc(me.name.split(" ")[0]) : ""} 💗</small></div>
      ${me?.avatar ? `<img class="avatar" src="${esc(me.avatar)}" alt="" data-goto="account">` : ""}
    </div>

    ${!me ? `<div class="hero glass">
      <h3>Connecte ton YouTube</h3>
      <p>Retrouve toutes tes playlists et tes titres aimés, avec le style MewZiqq.</p>
      <button class="btn primary" id="h-login">${icon("yt")} Se connecter avec Google</button>
    </div>` : ""}

    <h2 class="section">Mes playlists <button id="h-new">+ Nouvelle</button></h2>
    <div class="grid">
      ${S.playlists.map(p => `<button class="card glass" data-local="${p.id}">
        ${coverHTML(p.tracks)}
        <div class="card-title">${esc(p.name)}</div><div class="card-sub">${plural(p.tracks.length, "titre")}</div>
      </button>`).join("")}
      <button class="card glass new" id="h-new2"><div class="cover">${icon("plus")}</div>
        <div class="card-title">Créer</div><div class="card-sub">Nouvelle playlist</div></button>
    </div>

    ${me ? `<h2 class="section">Depuis YouTube <button id="h-sync">${S.yt.synced ? "Actualiser" : "Charger"}</button></h2>
    <div class="grid">
      <button class="card glass" data-yt="LIKED">
        <div class="cover liked">${icon("heart")}</div>
        <div class="card-title">Titres aimés</div><div class="card-sub">YouTube</div>
      </button>
      ${S.yt.playlists.map(p => `<button class="card glass" data-yt="${esc(p.id)}">
        <div class="cover">${p.thumb ? `<img src="${esc(p.thumb)}" alt="" loading="lazy">` : icon("note")}</div>
        <div class="card-title">${esc(p.title)}</div><div class="card-sub">${plural(p.count, "titre")}</div>
      </button>`).join("")}
    </div>` : ""}

    ${S.recent.length ? `<h2 class="section">Écoutés récemment</h2>
    <div class="h-scroll">${S.recent.map((t, i) => `<button class="card glass" data-recent="${i}">
      <div class="cover"><img src="${thumb(t.id, "hqdefault")}" alt="" loading="lazy"></div>
      <div class="card-title">${esc(t.title)}</div><div class="card-sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(t.artist)}</div>
    </button>`).join("")}</div>` : ""}
  `;
  $("#h-login") && ($("#h-login").onclick = login);
  $("#h-new").onclick = $("#h-new2").onclick = () => newPlaylist();
  $("[data-goto]", el) && ($("[data-goto]", el).onclick = () => setTab("account"));
  $("#h-sync") && ($("#h-sync").onclick = async e => {
    e.target.textContent = "…";
    try { await syncYouTube(); S.yt.items = {}; save(); toast("Playlists YouTube à jour ✨"); } catch (err) { authFail(err); }
    render();
  });
  $$("[data-local]", el).forEach(b => b.onclick = () => go({ type: "playlist", kind: "local", id: b.dataset.local }));
  $$("[data-yt]", el).forEach(b => b.onclick = () => go({ type: "playlist", kind: "yt", id: b.dataset.yt }));
  $$("[data-recent]", el).forEach(b => b.onclick = () => playList(S.recent, +b.dataset.recent));
}

/* ───── Playlist ───── */
async function renderPlaylist(el, v) {
  const local = v.kind === "local";
  let pl, tracks, title, sub, coverCls = "";
  if (local) {
    pl = S.playlists.find(p => p.id === v.id);
    if (!pl) return back();
    tracks = pl.tracks; title = pl.name;
  } else {
    const meta = v.id === "LIKED" ? { title: "Titres aimés" } : S.yt.playlists.find(p => p.id === v.id) || { title: v.title || "Playlist YouTube" };
    title = meta.title; if (v.id === "LIKED") coverCls = "liked";
    tracks = S.yt.items[v.id];
    if (!tracks) {
      el.innerHTML = `<button class="back glass" id="pl-back">${icon("back")} Retour</button><div class="spinner"></div>`;
      $("#pl-back").onclick = back;
      try { await loadYtItems(v.id); } catch (e) { authFail(e); return back(); }
      if (stack[stack.length - 1] === v) render();
      return;
    }
  }
  sub = plural(tracks.length, "titre") + (local ? "" : " · YouTube");
  const cover = v.id === "LIKED" && !tracks.length ? `<div class="cover liked">${icon("heart")}</div>` : coverHTML(tracks, coverCls);

  el.innerHTML = `
    <button class="back glass" id="pl-back">${icon("back")} Retour</button>
    <div class="pl-head glass">
      ${cover}
      <h1>${esc(title)}</h1>
      <div class="muted">${sub}</div>
      <div class="btn-row">
        <button class="btn primary" id="pl-play">${icon("play")} Lire</button>
        <button class="btn ghost" id="pl-shuffle">${icon("shuffle")} Aléatoire</button>
      </div>
      <div class="pl-tools">
        ${local ? `<button class="chip glass" id="pl-rename">${icon("edit")} Renommer</button>
                   <button class="chip glass" id="pl-delete">${icon("trash")} Supprimer</button>`
                : `<button class="chip glass" id="pl-copy">${icon("copy")} Copier dans MewZiqq</button>
                   <button class="chip glass" id="pl-refresh">${icon("refresh")} Actualiser</button>`}
      </div>
    </div>
    <div class="list">
      ${tracks.length ? tracks.map((t, i) => trackRow(t, i, "pl")).join("")
        : `<div class="empty">${icon("note")}<br>Playlist vide pour l'instant.<br>Ajoute des sons depuis la recherche avec <b>⋯</b> ou <b>+</b>.</div>`}
    </div>`;
  $("#pl-back").onclick = back;
  $("#pl-play").onclick = () => tracks.length && playList(tracks, 0, false);
  $("#pl-shuffle").onclick = () => tracks.length && playList(tracks, -1, true);
  bindRows(el, tracks, local ? { removable: true, remove: i => { pl.tracks.splice(i, 1); save(); render(); toast("Retiré de la playlist"); } } : {});
  if (local) {
    $("#pl-rename").onclick = () => sheetPrompt("Renommer la playlist", pl.name, name => { pl.name = name; save(); render(); });
    $("#pl-delete").onclick = () => sheetConfirm("Supprimer « " + pl.name + " » ?", "Les titres restent sur YouTube, seule la playlist MewZiqq disparaît.", "Supprimer", () => {
      S.playlists = S.playlists.filter(p => p !== pl); save(); back(); toast("Playlist supprimée");
    }, true);
  } else {
    $("#pl-copy").onclick = () => {
      const p = { id: uid(), name: title, tracks: tracks.map(t => ({ ...t })), created: Date.now() };
      S.playlists.unshift(p); save(); toast("Copiée ! Tu peux la modifier comme tu veux 💗");
    };
    $("#pl-refresh").onclick = async () => {
      try { await loadYtItems(v.id, true); toast("À jour"); } catch (e) { authFail(e); }
      render();
    };
  }
}

/* ───── Recherche ───── */
let lastSearch = { q: "", results: [] };
function parseYouTubeUrl(s) {
  try {
    const u = new URL(s.trim());
    if (!/(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(u.hostname)) return null;
    let v = u.searchParams.get("v");
    if (u.hostname.endsWith("youtu.be")) v = u.pathname.slice(1);
    const m = u.pathname.match(/^\/(shorts|embed|live)\/([\w-]{11})/); if (m) v = m[2];
    return { video: v && /^[\w-]{11}$/.test(v) ? v : null, list: u.searchParams.get("list") };
  } catch { return null; }
}
async function trackFromId(id) {
  try { const j = await api("videos", { part: "snippet", id }, { allowKey: true }); const v = j.items?.[0]; if (v) return makeTrack(id, v.snippet.title, v.snippet.channelTitle); } catch {}
  try {
    const r = await fetch("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id));
    if (r.ok) { const j = await r.json(); return makeTrack(id, j.title, j.author_name); }
  } catch {}
  return { id, title: "Vidéo YouTube", artist: "YouTube", pending: true };
}

function renderSearch(el) {
  el.innerHTML = `
    <div class="brand"><div class="logo">Recherche</div></div>
    <form class="search-box glass" id="s-form">
      ${icon("search")}
      <input id="s-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="Un son, un artiste ou un lien YouTube" value="${esc(lastSearch.q)}">
      <button class="btn primary" style="height:46px;padding:0 18px">OK</button>
    </form>
    <div class="list" id="s-res"></div>`;
  const res = $("#s-res");
  const show = list => {
    res.innerHTML = list.map((t, i) => trackRow(t, i, "s")).join("");
    bindRows(res, list, { single: true });
  };
  if (lastSearch.results.length) show(lastSearch.results);
  else res.innerHTML = `<div class="empty">${icon("search")}<br>${connected() || CFG.apiKey ? "Cherche n'importe quel son de YouTube." : "Colle un lien YouTube ici,<br>ou connecte ton compte pour chercher."}</div>`;

  $("#s-form").onsubmit = async e => {
    e.preventDefault();
    const q = $("#s-q").value.trim(); if (!q) return;
    $("#s-q").blur();
    const link = parseYouTubeUrl(q);
    if (link?.video) {
      res.innerHTML = '<div class="spinner"></div>';
      const t = await trackFromId(link.video);
      lastSearch = { q, results: [t] }; show([t]);
      return;
    }
    if (link?.list) {
      if (!getToken()) return authFail(new AuthError());
      return go({ type: "playlist", kind: "yt", id: link.list, title: "Playlist YouTube" });
    }
    res.innerHTML = '<div class="spinner"></div>';
    try {
      const j = await api("search", { part: "snippet", type: "video", q, maxResults: 25, videoEmbeddable: "true" }, { allowKey: true });
      const list = (j.items || []).map(i => makeTrack(i.id.videoId, i.snippet.title, i.snippet.channelTitle));
      lastSearch = { q, results: list };
      list.length ? show(list) : (res.innerHTML = `<div class="empty">Aucun résultat 😿</div>`);
    } catch (err) { res.innerHTML = ""; authFail(err); }
  };
}

/* ───── Compte ───── */
function renderAccount(el) {
  const me = S.yt.me, tok = getToken();
  el.innerHTML = `
    <div class="brand"><div class="logo">Compte</div></div>
    <div class="acct glass">
      ${me ? `<div class="acct-user">
          ${me.avatar ? `<img class="avatar" src="${esc(me.avatar)}" alt="">` : `<div class="avatar cover">${icon("user")}</div>`}
          <div><div style="font-weight:750;font-size:18px">${esc(me.name)}</div>
          <div class="muted" style="font-size:14px">${tok ? "Connecté·e à YouTube ✅" : "Session expirée, reconnecte-toi"}</div></div>
        </div>
        <div class="btn-row">
          ${tok ? `<button class="btn primary" id="a-sync">${icon("refresh")} Actualiser</button>` : `<button class="btn primary" id="a-login">${icon("yt")} Se reconnecter</button>`}
          <button class="btn ghost" id="a-logout">${icon("logout")} Déconnexion</button>
        </div>`
      : `<div style="font-weight:750;font-size:18px">Pas encore connecté·e</div>
         <div class="muted" style="line-height:1.45">Connecte ton compte Google pour importer tes playlists YouTube et chercher des sons.</div>
         <button class="btn primary" id="a-login">${icon("yt")} Se connecter avec Google</button>
         ${HAS_CLIENT ? "" : `<div class="muted" style="font-size:13.5px">⚙️ Il faut d'abord coller ton Client ID dans <b>js/config.js</b> (voir le README).</div>`}`}
    </div>

    <div class="tip glass" id="a-audio">
      <h3>🎧 Serveur audio (écran verrouillé)</h3>
      <div class="muted" style="margin-bottom:12px;font-size:14px">${audioOn() ? "Le son passe par ton serveur : la musique continue quand tu quittes l'appli ou verrouilles l'iPhone." : "Sans serveur audio, iOS coupe la musique dès que tu quittes l'appli. Voir le README pour l'installer."}</div>
      <form id="a-audio-form" style="display:flex;flex-direction:column;gap:10px">
        <input class="field" id="a-url" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://mon-serveur…" value="${esc(audioCfg().url)}">
        <input class="field" id="a-key" type="password" autocomplete="off" placeholder="Mot de passe du serveur" value="${esc(audioCfg().key)}">
        <div class="btn-row">
          <button class="btn primary" type="submit">Enregistrer</button>
          ${audioOn() ? `<button class="btn ghost" type="button" id="a-test">Tester</button>` : ""}
        </div>
        <div class="muted" id="a-status" style="font-size:13.5px"></div>
      </form>
    </div>

    <div class="tip glass">
      <h3>📲 Installer MewZiqq</h3>
      Dans Safari : bouton <b>Partager</b> → <b>Sur l'écran d'accueil</b>. Tu auras l'icône MewZiqq comme une vraie appli.
    </div>

    <div style="text-align:center;margin-top:22px">
      <button class="chip glass" id="a-reset" style="color:#e0457b">${icon("trash")} Effacer toutes mes données</button>
    </div>`;
  $("#a-login") && ($("#a-login").onclick = login);
  $("#a-logout") && ($("#a-logout").onclick = logout);
  $("#a-sync") && ($("#a-sync").onclick = async () => { try { await syncYouTube(); S.yt.items = {}; save(); toast("Playlists YouTube à jour ✨"); render(); } catch (e) { authFail(e); } });
  $("#a-audio-form").onsubmit = async e => {
    e.preventDefault();
    let url = $("#a-url").value.trim().replace(/\/+$/, "");
    if (url && !/^https?:\/\//i.test(url)) url = "https://" + url;
    if (url.startsWith("http://") && !/^http:\/\/(localhost|127\.)/.test(url)) return toast("L'adresse doit commencer par https://");
    const was = P.isPlaying(), pos = P.cur();
    localStorage.setItem(AKEY, JSON.stringify({ url, key: $("#a-key").value }));
    if (current()) { P.pause(); loadTrack(current(), was, pos); }
    else engine = audioOn() ? "audio" : "yt";
    if (!url) { toast("Serveur audio retiré"); return render(); }
    render(); testAudio();
  };
  $("#a-test") && ($("#a-test").onclick = testAudio);
  $("#a-reset").onclick = () => sheetConfirm("Tout effacer ?", "Tes playlists MewZiqq, ta file d'attente et ta connexion seront supprimées de cet appareil.", "Tout effacer", () => {
    localStorage.removeItem(KEY); localStorage.removeItem(TKEY); location.reload();
  }, true);
}

async function testAudio() {
  const st = $("#a-status"); if (!st) return;
  st.textContent = "Test en cours…";
  try {
    const r = await fetch(audioCfg().url + "/health?k=" + encodeURIComponent(audioCfg().key), { cache: "no-store" });
    const j = await r.json();
    st.textContent = j.app !== "mewziqq-audio" ? "❌ Ce n'est pas un serveur MewZiqq" : j.auth ? "✅ Serveur audio connecté" : "❌ Mauvais mot de passe";
  } catch { st.textContent = "❌ Serveur injoignable (allumé ? bonne adresse ?)"; }
}

/* ───────── Feuilles / menus ───────── */
function openSheet(html, bind) {
  const root = $("#sheet-root");
  root.innerHTML = `<div class="sheet-backdrop"></div><div class="sheet glass">${html}</div>`;
  const close = () => { root.innerHTML = ""; };
  $(".sheet-backdrop", root).onclick = close;
  bind?.($(".sheet", root), close);
  return close;
}
function sheetConfirm(title, text, okLabel, onOk, danger) {
  openSheet(`<h3>${esc(title)}</h3><p class="muted" style="margin:0 8px 16px;line-height:1.45">${esc(text)}</p>
    <div class="btn-row"><button class="btn ghost" data-x>Annuler</button><button class="btn primary" data-ok ${danger ? 'style="background:linear-gradient(120deg,#ff6b9a,#e0457b)"' : ""}>${esc(okLabel)}</button></div>`,
    (s, close) => { $("[data-x]", s).onclick = close; $("[data-ok]", s).onclick = () => { close(); onOk(); }; });
}
function sheetPrompt(title, value, onOk) {
  openSheet(`<h3>${esc(title)}</h3><form><input class="field" maxlength="60" value="${esc(value)}" placeholder="Nom de la playlist">
    <div class="btn-row"><button type="button" class="btn ghost" data-x>Annuler</button><button class="btn primary">Valider</button></div></form>`,
    (s, close) => {
      const inp = $("input", s); setTimeout(() => inp.focus(), 50);
      $("[data-x]", s).onclick = close;
      $("form", s).onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; close(); onOk(v); };
    });
}
function newPlaylist(withTrack) {
  sheetPrompt("Nouvelle playlist", "", name => {
    const p = { id: uid(), name, tracks: withTrack ? [{ ...withTrack }] : [], created: Date.now() };
    S.playlists.unshift(p); save();
    toast(withTrack ? `Ajouté à « ${name} » 💗` : "Playlist créée 💗");
    render();
  });
}
function addToPlaylistSheet(t) {
  openSheet(`<h3>Ajouter à une playlist</h3><div class="sheet-actions">
    <button class="sheet-action" data-new>${icon("plus")} Nouvelle playlist</button>
    ${S.playlists.map(p => `<button class="sheet-action" data-p="${p.id}">${icon("list")} ${esc(p.name)}
      <span class="muted" style="margin-left:auto;font-weight:500;font-size:14px">${p.tracks.some(x => x.id === t.id) ? "✓ déjà dedans" : p.tracks.length}</span></button>`).join("")}
  </div>`, (s, close) => {
    $("[data-new]", s).onclick = () => { close(); newPlaylist(t); };
    $$("[data-p]", s).forEach(b => b.onclick = () => {
      const p = S.playlists.find(x => x.id === b.dataset.p);
      if (p.tracks.some(x => x.id === t.id)) { toast("Déjà dans « " + p.name + " »"); return close(); }
      p.tracks.push({ id: t.id, title: t.title, artist: t.artist }); save(); close();
      toast(`Ajouté à « ${p.name} » 💗`); if (stack.length) render();
    });
  });
}
function trackMenu(t, onRemove) {
  openSheet(`<div class="sheet-track"><img class="thumb" src="${thumb(t.id)}" alt="">
      <div class="row-text"><div class="row-title">${esc(t.title)}</div><div class="row-sub">${esc(t.artist)}</div></div></div>
    <div class="sheet-actions">
      <button class="sheet-action" data-a="play">${icon("play")} Lire maintenant</button>
      <button class="sheet-action" data-a="next">${icon("next2")} Lire ensuite</button>
      <button class="sheet-action" data-a="queue">${icon("queue")} Ajouter à la file</button>
      <button class="sheet-action" data-a="pl">${icon("plus")} Ajouter à une playlist</button>
      <button class="sheet-action" data-a="yt">${icon("yt")} Ouvrir sur YouTube</button>
      ${onRemove ? `<button class="sheet-action danger" data-a="rm">${icon("trash")} Retirer de cette playlist</button>` : ""}
    </div>`, (s, close) => {
    $$("[data-a]", s).forEach(b => b.onclick = () => {
      close();
      ({ play: () => playList([t]), next: () => playNext(t), queue: () => addToQueue(t), pl: () => addToPlaylistSheet(t),
         yt: () => window.open("https://www.youtube.com/watch?v=" + t.id, "_blank"), rm: () => onRemove?.() })[b.dataset.a]();
    });
  });
}
function queueSheet() {
  if (!S.queue.length) return toast("La file d'attente est vide");
  openSheet(`<h3>File d'attente · ${plural(S.queue.length, "titre")}</h3><div class="list" id="q-list">
    ${S.queue.map((t, i) => `<div class="row glass ${i === S.index ? "playing" : ""}" data-q="${i}" style="${i < S.index ? "opacity:.55" : ""}">
      <img class="thumb" src="${thumb(t.id)}" alt=""><div class="row-text"><div class="row-title">${esc(t.title)}</div><div class="row-sub">${esc(t.artist)}</div></div>
      ${i !== S.index ? `<button class="icon-btn" data-rm="${i}" aria-label="Retirer">${icon("trash")}</button>` : ""}</div>`).join("")}
  </div>`, (s, close) => {
    $$("[data-q]", s).forEach(r => r.onclick = e => {
      const i = +r.dataset.q;
      if (e.target.closest("[data-rm]")) {
        S.queue.splice(i, 1); if (i < S.index) S.index--; save(); close(); queueSheet(); return;
      }
      close(); loadIndex(i);
    });
    $(".row.playing", s)?.scrollIntoView({ block: "center" });
  });
}

/* ───────── Toast ───────── */
let toastT;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ───────── Écran de lecture ───────── */
const openPlayer = () => { $("#player").classList.add("open"); $("#player").setAttribute("aria-hidden", "false"); };
const closePlayer = () => { $("#player").classList.remove("open"); $("#player").setAttribute("aria-hidden", "true"); };

function bindPlayer() {
  $("#mini").onclick = e => { if (!e.target.closest("button")) openPlayer(); };
  $("#mini-play").onclick = togglePlay;
  $("#mini-next").onclick = () => next();
  $("#player-close").onclick = closePlayer;
  $("#player-queue").onclick = queueSheet;
  $("#c-play").onclick = togglePlay;
  $("#c-next").onclick = () => next();
  $("#c-prev").onclick = prev;
  $("#c-shuffle").onclick = toggleShuffle;
  $("#c-repeat").onclick = toggleRepeat;
  $("#p-add").onclick = () => current() ? addToPlaylistSheet(current()) : toast("Rien en lecture");
  $("#c-yt").onclick = () => current() && window.open("https://www.youtube.com/watch?v=" + current().id, "_blank");
  $("#c-video").onclick = () => {
    videoMode = !videoMode;
    $("#art-wrap").classList.toggle("video", videoMode);
    $("#c-video").classList.toggle("on", videoMode);
    syncClip();
  };
  const seek = $("#seek");
  seek.oninput = () => {
    seeking = true;
    const dur = P.dur();
    seek.style.setProperty("--p", seek.value / 10 + "%");
    $("#t-cur").textContent = fmt(dur * seek.value / 1000);
  };
  seek.onchange = () => {
    const dur = P.dur();
    if (dur) P.seek(dur * seek.value / 1000);
    seeking = false;
  };
  /* Glisser vers le bas pour fermer */
  let y0 = null;
  const inner = $(".player-inner");
  inner.addEventListener("touchstart", e => { if (inner.scrollTop <= 0 && !e.target.closest("input")) y0 = e.touches[0].clientY; }, { passive: true });
  inner.addEventListener("touchmove", e => {
    if (y0 == null) return;
    const dy = e.touches[0].clientY - y0;
    if (dy > 0) { $("#player").style.transition = "none"; $("#player").style.transform = `translateY(${dy}px)`; }
  }, { passive: true });
  inner.addEventListener("touchend", e => {
    if (y0 == null) return;
    const dy = e.changedTouches[0].clientY - y0; y0 = null;
    $("#player").style.transition = ""; $("#player").style.transform = "";
    if (dy > 120) closePlayer();
  });
}

/* ───────── Démarrage ───────── */
async function init() {
  hydrateIcons();
  $("#mini-play").innerHTML = icon("play");
  $("#mini-next").innerHTML = icon("next");
  $("#c-play").innerHTML = icon("play");
  $$(".tab").forEach(b => b.onclick = () => setTab(b.dataset.tab));
  bindPlayer();
  updateModes();
  if (current()) { updateNowPlaying(); loadTrack(current(), false, S.pos || 0); }
  render();

  if (handleRedirect()) {
    toast("Connexion à YouTube…");
    try { await syncYouTube(); toast(`Bienvenue ${S.yt.me?.name?.split(" ")[0] || ""} 💗`); }
    catch (e) { authFail(e); }
    render();
  }

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
init();
})();
