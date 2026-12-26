// render.mjs --model M --data alinhado.json --out DIR --w 1080 --h 1920 [--preview] [--intro 3] [--longo] [--workers 3]
import http from "http"; import fs from "fs"; import path from "path"; import { execFileSync } from "child_process"; import { fileURLToPath } from "url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2), a = {};
for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) { const nx = args[i + 1]; if (nx === undefined || nx.startsWith("--")) a[args[i].slice(2)] = true; else { a[args[i].slice(2)] = nx; i++; } }
const W = +a.w || 1080, H = +a.h || 1920, FPS = 30, INTRO = a.intro !== undefined ? +a.intro : 3, OUT = path.resolve(a.out);
const data = JSON.parse(fs.readFileSync(a.data, "utf8")); const cfgFile = path.join(root, "models", a.model, "config.json");
const cfg = { ...(fs.existsSync(cfgFile) ? JSON.parse(fs.readFileSync(cfgFile, "utf8")) : {}), longo: !!a.longo };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png" };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
}).listen(0);
const port = srv.address().port;
let chromium; try { ({ chromium } = await import("playwright")); } catch { ({ chromium } = await import(process.env.PW_PATH || "/usr/lib/node_modules/playwright/index.mjs")); }
const exe = process.env.CHROME || ["/opt/pw-browsers/chromium"].find((f) => fs.existsSync(f));
const browser = await chromium.launch({ args: ["--no-sandbox"], ...(exe ? { executablePath: exe } : {}) });
const D = { model: a.model, W, H, fps: FPS, intro: INTRO, data, cfg };
async function page() {
  const p = await browser.newPage({ viewport: { width: W, height: H } }); await p.addInitScript((d) => (window.__DATA__ = d), D);
  p.on("pageerror", (e) => console.error("página:", e.message)); p.on("console", (m) => m.type() === "error" && console.error("console:", m.text()));
  await p.goto(`http://localhost:${port}/common/page.html`); await p.waitForFunction("window.ready===true", null, { timeout: 60000 }); return p;
}
const grab = (p, T) => p.evaluate((T) => { window.renderFrame(T); return document.getElementById("c").toDataURL("image/jpeg", 0.92).split(",")[1]; }, T);
fs.mkdirSync(OUT, { recursive: true });
const total = data.duration + INTRO;
const parts = []; if (INTRO > 0) parts.push({ name: "p00_vinheta", a: 0, b: INTRO });
data.scenes.forEach((s, i) => parts.push({ name: `p${String(i + 1).padStart(2, "0")}_${s.tipo.replace(/\W+/g, "")}`, a: s.t0 + INTRO, b: i + 1 === data.scenes.length ? total : data.scenes[i + 1].t0 + INTRO }));
if (a.preview) {
  const p = await page(), dir = path.join(OUT, "previa"); fs.mkdirSync(dir, { recursive: true });
  for (const [i, s] of parts.entries()) fs.writeFileSync(path.join(dir, `${String(i).padStart(2, "0")}.jpg`), Buffer.from(await grab(p, (s.a + s.b) / 2), "base64"));
  console.log("previa:", parts.length, "quadros em", dir);
} else {
  const N = +a.workers || 3, pages = await Promise.all(Array.from({ length: N }, page));
  for (const s of parts) {
    const mp4 = path.join(OUT, s.name + ".mp4"); if (fs.existsSync(mp4)) { console.log("já pronto", s.name); continue; }
    const f0 = Math.round(s.a * FPS), f1 = Math.round(s.b * FPS), tmp = path.join(OUT, "tmp_frames"); fs.mkdirSync(tmp, { recursive: true });
    await Promise.all(pages.map(async (p, w) => { for (let f = f0 + w; f < f1; f += N) fs.writeFileSync(path.join(tmp, String(f - f0).padStart(6, "0") + ".jpg"), Buffer.from(await grab(p, f / FPS), "base64")); }));
    execFileSync("ffmpeg", ["-y", "-v", "error", "-framerate", String(FPS), "-i", path.join(tmp, "%06d.jpg"), "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(FPS), "-g", "30", "-bf", "0", mp4]);
    for (let f = 0; f < f1 - f0; f++) fs.unlinkSync(path.join(tmp, String(f).padStart(6, "0") + ".jpg"));
    console.log("parte", s.name, f1 - f0, "quadros");
  }
  fs.writeFileSync(path.join(OUT, "list.txt"), parts.map((s) => `file '${path.join(OUT, s.name + ".mp4")}'`).join("\n"));
}
await browser.close(); srv.close();
