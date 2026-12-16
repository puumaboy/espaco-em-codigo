// Legenda amarela #FFD83A, contorno preto grosso, Inter 900, maiúsculas.
// cfg.subs: "palavra" | "frase" (até 3 palavras); cfg.subY: fração da altura; cfg.subSize: px em 1080.
export function drawSubs(ctx, A, t, D) {
  const { W, H } = D, u = Math.min(W, H) / 1080, ws = A.words;
  let k = ws.findIndex((w) => t >= w.t && t < Math.max(w.e, w.t + 0.12));
  if (k < 0) { k = ws.findIndex((w) => w.t > t) - 1; if (k < 0 && ws.length && ws[ws.length - 1].t <= t) k = ws.length - 1; }
  if (k < 0 || t - ws[k].e > 0.6) return;
  let txt;
  if (D.cfg.subs === "frase") {
    let a = k; while (a > 0 && ws[a].scene === ws[k].scene && !/[.!?,;:]$/.test(ws[a - 1].w) && k - a < 2) a--;
    let b = k; while (b < ws.length - 1 && ws[b + 1].scene === ws[k].scene && !/[.!?,;:]$/.test(ws[b].w) && b - a < 2) b++;
    txt = ws.slice(a, b + 1).map((w) => w.w).join(" ");
  } else txt = ws[k].w;
  txt = txt.replace(/[.,;:!?…"“”]+$/g, "").toUpperCase();
  const lf = Math.max(0, t - ws[k].t) * 30, sc = lf < 5 ? 0.82 + 0.26 * Math.sin((lf / 5) * Math.PI * 0.6) : 1.0;
  const fs = (D.cfg.subSize || 120) * u; ctx.save(); ctx.font = `900 ${fs}px Inter`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.translate(W / 2, H * (D.cfg.subY || 0.62)); ctx.scale(Math.min(1.06, sc), Math.min(1.06, sc));
  let f = fs; while (ctx.measureText(txt).width > W - 120 * u && f > 30) { f -= 4; ctx.font = `900 ${f}px Inter`; }
  ctx.lineJoin = "round"; ctx.lineWidth = f * 0.2; ctx.strokeStyle = "#000"; ctx.strokeText(txt, 0, 0); ctx.fillStyle = "#FFD83A"; ctx.fillText(txt, 0, 0); ctx.restore();
}
