// ─────────────────────────────────────────────────────────────
//  MewZiqq Audio : mini serveur perso qui fournit le son des vidéos
//  YouTube en fichier audio (.m4a), pour que l'iPhone le lise comme
//  une vraie musique (arrière-plan, écran verrouillé, Centre de contrôle).
//
//  Aucune dépendance npm : Node 18+ et yt-dlp (+ ffmpeg) suffisent.
//  Variables d'environnement :
//    MEWZIQQ_KEY     mot de passe demandé par l'appli (obligatoire)
//    PORT            port d'écoute (défaut 8080)
//    CACHE_DIR       dossier du cache audio (défaut ./cache)
//    CACHE_MAX_MB    taille max du cache (défaut 3000)
//    YTDLP           commande yt-dlp (défaut "yt-dlp")
//    COOKIES_FILE    fichier cookies.txt YouTube (optionnel, utile sur un hébergeur cloud)
// ─────────────────────────────────────────────────────────────
"use strict";
const http = require("http");
const fs = require("fs");
const fsp = fs.promises;
const path = require("path");
const { spawn } = require("child_process");
const crypto = require("crypto");

const KEY = process.env.MEWZIQQ_KEY || "";
const PORT = +process.env.PORT || 8080;
const CACHE = path.resolve(process.env.CACHE_DIR || path.join(__dirname, "cache"));
const MAX_BYTES = (+process.env.CACHE_MAX_MB || 3000) * 1024 * 1024;
const YTDLP = process.env.YTDLP || "yt-dlp";
const COOKIES = process.env.COOKIES_FILE || "";

if (!KEY) { console.error("❌ Définis MEWZIQQ_KEY (le mot de passe que tu colleras dans l'appli)."); process.exit(1); }
fs.mkdirSync(CACHE, { recursive: true });

const ID_RE = /^[A-Za-z0-9_-]{11}$/;
const TYPES = { ".m4a": "audio/mp4", ".mp4": "audio/mp4", ".webm": "audio/webm", ".mp3": "audio/mpeg", ".opus": "audio/ogg" };
const jobs = new Map();       // id → Promise<{file, meta}>
const failures = new Map();   // id → { at, msg } : évite de relancer en boucle un titre bloqué

const keyOk = k => {
  const a = Buffer.from(String(k || "")), b = Buffer.from(KEY);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

/* ───── Cache ───── */
async function findCached(id) {
  for (const ext of [".m4a", ".webm", ".mp3", ".opus", ".mp4"]) {
    const f = path.join(CACHE, id + ext);
    try { const st = await fsp.stat(f); if (st.size > 0) return f; } catch {}
  }
  return null;
}
async function readMeta(id) {
  try { const [title = "", artist = "", duration = ""] = (await fsp.readFile(path.join(CACHE, id + ".meta"), "utf8")).split("\n"); return { title, artist, duration: +duration || 0 }; }
  catch { return null; }
}
async function prune() {
  const files = [];
  for (const name of await fsp.readdir(CACHE)) {
    if (name.endsWith(".meta") || name.includes(".part") || name.includes(".tmp")) continue;
    const f = path.join(CACHE, name);
    try { const st = await fsp.stat(f); files.push({ f, size: st.size, t: st.atimeMs > st.mtimeMs ? st.atimeMs : st.mtimeMs }); } catch {}
  }
  let total = files.reduce((s, x) => s + x.size, 0);
  files.sort((a, b) => a.t - b.t);
  for (const x of files) {
    if (total <= MAX_BYTES) break;
    await fsp.rm(x.f, { force: true }); total -= x.size;
  }
}

/* ───── Téléchargement via yt-dlp ───── */
function run(cmd, args) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", d => { err += d; if (err.length > 8000) err = err.slice(-8000); });
    p.stdout.on("data", () => {});
    p.on("error", rej);
    p.on("close", code => code === 0 ? res() : rej(new Error(err.trim().split("\n").filter(l => /ERROR/.test(l)).pop() || err.trim().split("\n").pop() || "yt-dlp a échoué (" + code + ")")));
  });
}

async function download(id) {
  const out = path.join(CACHE, id + ".%(ext)s");
  const args = [
    "--no-playlist", "--no-progress", "--no-mtime", "--quiet", "--no-warnings",
    // m4a (AAC) en priorité : lu partout sur iPhone, sans conversion
    "-f", "bestaudio[ext=m4a]/bestaudio[acodec^=mp4a]/140/bestaudio/best",
    "-o", out,
    "--print-to-file", "%(track,title)s\n%(artist,channel,uploader)s\n%(duration)s", path.join(CACHE, id + ".meta"),
  ];
  if (COOKIES) args.push("--cookies", COOKIES);
  args.push("https://www.youtube.com/watch?v=" + id);
  // le fichier .meta est en mode "ajout" : on repart de zéro
  await fsp.rm(path.join(CACHE, id + ".meta"), { force: true });
  await run(YTDLP, args);
  let file = await findCached(id);
  if (!file) throw new Error("Fichier audio introuvable après téléchargement");
  // Un format non lisible sur iPhone (webm/opus…) est converti en m4a
  if (!file.endsWith(".m4a") && !file.endsWith(".mp4") && !file.endsWith(".mp3")) {
    const m4a = path.join(CACHE, id + ".m4a"), tmp = path.join(CACHE, id + ".tmp.m4a");
    await run("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-vn", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", tmp]);
    await fsp.rename(tmp, m4a); await fsp.rm(file, { force: true }); file = m4a;
  }
  prune().catch(() => {});
  return file;
}

function ensure(id) {
  if (jobs.has(id)) return jobs.get(id);
  const p = (async () => {
    const cached = await findCached(id);
    if (cached) return cached;
    const f = failures.get(id);
    if (f && Date.now() - f.at < 10 * 60e3) throw new Error(f.msg);
    try { const file = await download(id); failures.delete(id); return file; }
    catch (e) { failures.set(id, { at: Date.now(), msg: e.message }); throw e; }
  })().finally(() => jobs.delete(id));
  jobs.set(id, p);
  return p;
}

/* ───── Envoi du fichier (avec Range : obligatoire pour Safari) ───── */
async function sendFile(req, res, file) {
  const st = await fsp.stat(file);
  const type = TYPES[path.extname(file)] || "application/octet-stream";
  const size = st.size;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
  const head = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=604800" };
  let start = 0, end = size - 1, status = 200;
  if (range) {
    if (range[1] === "") { start = Math.max(0, size - (+range[2] || 0)); }
    else { start = +range[1]; if (range[2] !== "") end = Math.min(+range[2], size - 1); }
    if (start >= size || start > end) { res.writeHead(416, { ...head, "Content-Range": `bytes */${size}` }); return res.end(); }
    status = 206; head["Content-Range"] = `bytes ${start}-${end}/${size}`;
  }
  head["Content-Length"] = end - start + 1;
  res.writeHead(status, head);
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(file, { start, end }).pipe(res);
  // marque le fichier comme "récemment écouté" pour le nettoyage du cache
  const now = new Date(); fsp.utimes(file, now, st.mtime).catch(() => {});
}

/* ───── Routes ───── */
function json(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Range");
  res.setHeader("Access-Control-Expose-Headers", "Content-Range, Content-Length, Accept-Ranges");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }

  const url = new URL(req.url, "http://x");
  const parts = url.pathname.split("/").filter(Boolean);
  try {
    if (parts[0] === "health" || parts.length === 0) {
      return json(res, 200, { ok: true, app: "mewziqq-audio", auth: keyOk(url.searchParams.get("k")) });
    }
    if (!keyOk(url.searchParams.get("k"))) return json(res, 401, { error: "Mauvais mot de passe" });
    const id = (parts[1] || "").replace(/\.\w+$/, "");
    if (!ID_RE.test(id)) return json(res, 400, { error: "Identifiant de vidéo invalide" });

    if (parts[0] === "audio" && (req.method === "GET" || req.method === "HEAD")) {
      const file = await ensure(id);
      return await sendFile(req, res, file);
    }
    if (parts[0] === "prepare") {
      const cached = await findCached(id);
      if (url.searchParams.get("wait") === "1" || cached) {
        await ensure(id);
        return json(res, 200, { ready: true, meta: await readMeta(id) });
      }
      ensure(id).catch(() => {});
      return json(res, 202, { ready: false });
    }
    return json(res, 404, { error: "Introuvable" });
  } catch (e) {
    console.error(`[${new Date().toISOString()}] ${req.url.replace(/k=[^&]+/, "k=***")} → ${e.message}`);
    if (!res.headersSent) json(res, 502, { error: e.message });
    else res.destroy();
  }
});

server.listen(PORT, () => console.log(`💗 MewZiqq Audio prêt sur le port ${PORT} (cache : ${CACHE})`));
