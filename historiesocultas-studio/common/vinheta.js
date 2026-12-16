const rng = (s) => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let noise = null;
const grain = () => { if (!noise) { noise = document.createElement("canvas"); noise.width = noise.height = 256; const g = noise.getContext("2d"), im = g.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = rng(i + 7) * 255; im.data.set([v, v, v, 255], i * 4); } g.putImageData(im, 0, 0); } return noise; };
const ETIQ = { caso3d: "ARQUIVO · CRIME REAL", "arquivo-aberto": "ARQUIVO · DOCUMENTÁRIO", sobreviventes: "ARQUIVO · SOBREVIVENTES" };
const strokeFill = (ctx, txt, x, y, fill, lw) => { ctx.lineJoin = "round"; ctx.lineWidth = lw; ctx.strokeStyle = "#000"; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); };

// Vinheta de INTRO s: papel antigo, moldura dupla, etiqueta, título, subtítulo; fade 0,5 s, zoom 1.00→1.06, tremor e grão animado.
export function drawVinheta(ctx, T, INTRO, D) {
  const { W, H } = D, u = Math.min(W, H) / 1080;
  const fade = Math.max(0, Math.min(1, T / 0.5) * Math.min(1, (INTRO - T) / 0.5)), z = 1 + 0.06 * (T / INTRO);
  ctx.save(); ctx.globalAlpha = fade;
  ctx.translate(W / 2 + Math.sin(T * 31) * 2.2 * u, H / 2 + Math.cos(T * 27) * 2.2 * u); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  const g = ctx.createRadialGradient(W / 2, H / 2, 50 * u, W / 2, H / 2, Math.max(W, H) * 0.75); g.addColorStop(0, "#f0e2bd"); g.addColorStop(1, "#c9b283");
  ctx.fillStyle = g; ctx.fillRect(-60, -60, W + 120, H + 120);
  const f = Math.floor(T * 30), n = grain(); ctx.globalAlpha = fade * 0.16; ctx.globalCompositeOperation = "multiply";
  const ox = rng(f * 2) * 256, oy = rng(f * 2 + 1) * 256;
  for (let x = -256 + ox; x < W + 256; x += 256) for (let y = -256 + oy; y < H + 256; y += 256) ctx.drawImage(n, x, y);
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = fade;
  ctx.strokeStyle = "#3a2c17"; ctx.lineWidth = 6 * u; ctx.strokeRect(50 * u, 50 * u, W - 100 * u, H - 100 * u);
  ctx.lineWidth = 2 * u; ctx.strokeRect(68 * u, 68 * u, W - 136 * u, H - 136 * u);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = `900 ${34 * u}px "Playfair Display"`; ctx.fillStyle = "#3a2c17"; ctx.fillText(ETIQ[D.model] || "ARQUIVO", W / 2, H * 0.3);
  let fs = 150 * u; ctx.font = `400 ${fs}px "Abril Fatface"`;
  while (ctx.measureText("HISTORIES").width > W - 220 * u && fs > 40) { fs -= 4; ctx.font = `400 ${fs}px "Abril Fatface"`; }
  strokeFill(ctx, "HISTORIES", W / 2, H * 0.43, "#FFD83A", 18 * u); strokeFill(ctx, "OCULTAS", W / 2, H * 0.43 + fs * 1.05, "#FFD83A", 18 * u);
  ctx.font = `900 ${36 * u}px "Playfair Display"`; ctx.fillStyle = "#3a2c17"; ctx.fillText("histórias reais que quase ninguém conta", W / 2, H * 0.43 + fs * 2.2);
  ctx.restore();
}
