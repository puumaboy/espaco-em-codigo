// Motor comum: window.renderFrame(T) desenha o quadro no tempo T (segundos do vídeo). Sem aleatório sem semente.
import { drawVinheta } from "./vinheta.js";
import { drawSubs } from "./subs.js";
import { drawLike } from "./like.js";

const D = window.__DATA__; // { model, W, H, fps, intro, data (alinhamento), cfg }
const cv = document.getElementById("c"); cv.width = D.W; cv.height = D.H; const ctx = cv.getContext("2d");
const model = await import(`/models/${D.model}/model.js`);
await Promise.all(['900 40px Inter', '900 40px Poppins', '900 40px "Playfair Display"', '400 40px "Abril Fatface"'].map((f) => document.fonts.load(f, "Aáç")));
await model.init?.(D, ctx);
const INTRO = D.intro, A = D.data;
const sceneAt = (t) => { const s = A.scenes.findIndex((c) => t >= c.t0 && t < c.t1); return s < 0 ? A.scenes.length - 1 : s; };
const like = (() => { if (!D.cfg.longo) return null; const w = A.words.find((x) => /^like/i.test(x.w.replace(/[^\p{L}]/gu, ""))); return w ? w.t : null; })();

window.renderFrame = (T) => {
  const t = T - INTRO;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, D.W, D.H);
  if (t >= -0.5) { const tt = Math.max(0, t), si = sceneAt(tt); model.draw(ctx, tt, A.scenes[si], tt - A.scenes[si].t0, si, D); drawSubs(ctx, A, tt, D); }
  if (like !== null && t > like - 0.4 && t < like + 5.6) drawLike(ctx, D, Math.min(1, (t - like + 0.4) / 0.3), t - like);
  if (T < INTRO) drawVinheta(ctx, T, INTRO, D);
  return true;
};
window.ready = true;
