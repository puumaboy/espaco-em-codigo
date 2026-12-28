// Modelo 2 · ARQUIVO ABERTO (16:9). Mesa de arquivo com fotos coladas em sépia, Ken Burns lento, etiqueta de máquina
// de escrever digitada, carimbo, grão e riscos de filme. Um plano novo a CADA FRASE da cena.
// Cena:  ## cena: nome | foto=a,b,c | rotulo=x / y / z | carimbo=TEXTO | cam=in|out|esq|dir
//   foto: nomes de arquivo (sem número e extensão) em cfg.pasta, ex.: laboratorio, gota. A lista alterna a cada frase.
//   rotulo: etiquetas separadas por " / ", alternam a cada frase (o carimbo aparece no 1º plano da cena).
const hash = (a, b) => { let s = (a * 374761393 + b * 668265263) | 0; s = (s ^ (s >>> 13)) * 1274126177; return ((s ^ (s >>> 16)) >>> 0) / 4294967296; };
const ease = (p) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
const imgs = {};
let names = [];

export async function init(D) {
  const all = new Set();
  for (const sc of D.data.scenes) for (const n of (sc.opts.foto || "").split(",")) if (n.trim()) all.add(n.trim());
  const list = await (await fetch("/" + D.cfg.pasta + "/index.json")).json();
  names = list;
  await Promise.all([...all].map(async (n) => {
    const file = list.find((f) => f.replace(/^\d+_/, "").replace(/\.\w+$/, "") === n);
    if (!file) { console.error("foto não encontrada: " + n); return; }
    const im = new Image(); im.src = "/" + D.cfg.pasta + "/" + file; await im.decode(); imgs[n] = im;
  }));
}

// planos = frases da cena (palavras que terminam em . ? ! ou ;)
const cache = new Map();
function planos(D, si) {
  if (cache.has(si)) return cache.get(si);
  const ws = D.data.words.filter((w) => w.scene === si), out = []; let a = ws.length ? ws[0].t : D.data.scenes[si].t0;
  if (si === 0) a = 0;
  for (let i = 0; i < ws.length; i++) if (/[.!?]$/.test(ws[i].w) && i < ws.length - 1) { out.push({ t0: a }); a = ws[i + 1].t; }
  out.push({ t0: a }); out.forEach((p, k) => (p.t1 = k + 1 < out.length ? out[k + 1].t0 : D.data.scenes[si].t1)); out[0].t0 = D.data.scenes[si].t0;
  cache.set(si, out); return out;
}


// Personagens: manequins sem rosto (busto), por papel. Nunca rosto nem semelhança com pessoa real.
const ROLE={holmes:{c:'#14100b',k:'turtle'},balwani:{c:'#2b251d',k:'suit'},shultz:{c:'#e4dac2',k:'coat'},cheung:{c:'#ddd2b8',k:'coat'},reporter:{c:'#5a4833',k:'coat2'},advogado:{c:'#1e1913',k:'suit'},juiz:{c:'#0d0a07',k:'robe'},paciente:{c:'#8b7a60',k:'plain'},investidor:{c:'#2a241c',k:'suit'},jurado:{c:'#7b6a52',k:'plain'}};
function busto(ctx,x,yb,h,tipo,a){
  const R=ROLE[tipo]||ROLE.investidor,r=h*0.17,w=h*0.62;ctx.save();ctx.globalAlpha=a;
  ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=h*0.08;ctx.shadowOffsetY=h*0.03;
  const sw=tipo==='juiz'?w*1.15:w;ctx.fillStyle=R.c;ctx.beginPath();
  ctx.moveTo(x-sw,yb);ctx.lineTo(x-sw*0.96,yb-h*0.52);ctx.quadraticCurveTo(x-sw*0.9,yb-h*0.68,x-r*0.55,yb-h*0.7);ctx.lineTo(x+r*0.55,yb-h*0.7);ctx.quadraticCurveTo(x+sw*0.9,yb-h*0.68,x+sw*0.96,yb-h*0.52);ctx.lineTo(x+sw,yb);ctx.closePath();ctx.fill();ctx.shadowColor='transparent';
  const cy=yb-h+r;ctx.fillStyle='#cdbb98';ctx.fillRect(x-r*0.32,cy+r*0.6,r*0.64,h*0.22);
  if(R.k==='turtle'){ctx.fillStyle=R.c;ctx.fillRect(x-r*0.5,cy+r*0.55,r,h*0.2);}
  if(R.k==='suit'){ctx.fillStyle='#d9ccb0';ctx.beginPath();ctx.moveTo(x-r*0.5,yb-h*0.7);ctx.lineTo(x+r*0.5,yb-h*0.7);ctx.lineTo(x,yb-h*0.42);ctx.closePath();ctx.fill();ctx.fillStyle='#120e0a';ctx.beginPath();ctx.moveTo(x-r*0.5,yb-h*0.7);ctx.lineTo(x-r*1.5,yb-h*0.5);ctx.lineTo(x,yb-h*0.38);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(x+r*0.5,yb-h*0.7);ctx.lineTo(x+r*1.5,yb-h*0.5);ctx.lineTo(x,yb-h*0.38);ctx.closePath();ctx.fill();}
  if(R.k==='coat'||R.k==='coat2'){ctx.strokeStyle='rgba(60,45,25,.5)';ctx.lineWidth=h*0.012;ctx.beginPath();ctx.moveTo(x,yb-h*0.68);ctx.lineTo(x,yb);ctx.moveTo(x-r*0.5,yb-h*0.69);ctx.lineTo(x-r*1.3,yb-h*0.48);ctx.moveTo(x+r*0.5,yb-h*0.69);ctx.lineTo(x+r*1.3,yb-h*0.48);ctx.stroke();}
  const g=ctx.createRadialGradient(x-r*0.3,cy-r*0.3,r*0.2,x,cy,r*1.2);g.addColorStop(0,'#e6d6b4');g.addColorStop(1,'#a8946f');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(x,cy,r*0.86,r*1.05,0,0,Math.PI*2);ctx.fill();ctx.restore();
}
function personagens(ctx,lista,t,sp,PWd,PHt,top){
  const ps=lista.split(',').map(x=>x.trim()).filter(Boolean);if(!ps.length)return;const h=PHt*0.46,yb=top+PHt+8,e=ease((sp-0.15)/0.7);
  ps.forEach((tp,i)=>{const n=ps.length,x=n===1?0.27*PWd:(i-(n-1)/2)*0.3*PWd;
    const sway=Math.sin(t*0.8+i)*3;busto(ctx,x+sway,yb+(1-e)*h*0.9,h*(1-0.06*(i%2)),tp,0.96*Math.min(1,e*1.5));});
}
function fita(ctx, x, y, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = "rgba(235,222,180,.85)"; ctx.strokeStyle = "rgba(90,70,30,.35)"; ctx.lineWidth = 2; ctx.fillRect(-90, -26, 180, 52); ctx.strokeRect(-90, -26, 180, 52); ctx.restore(); }
function mesa(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3b2a1c"); g.addColorStop(1, "#271a11"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 3; for (let i = 0; i < 50; i++) { const y = hash(i, 1) * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * 0.3, y + hash(i, 2) * 24 - 12, W * 0.7, y + hash(i, 3) * 24 - 12, W, y + hash(i, 4) * 16 - 8); ctx.stroke(); }
}

export function draw(ctx, t, scene, st, si, D) {
  const { W, H } = D, V = H > W, VW = V ? 1080 : 1920, VH = V ? 1920 : 1080, u = W / VW, o = scene.opts, P = planos(D, si);
  let k = P.findIndex((p) => t >= p.t0 && t < p.t1); if (k < 0) k = P.length - 1;
  const pl = P[k], sp = t - pl.t0, dur = Math.max(0.6, pl.t1 - pl.t0), p = Math.min(1, sp / dur);
  const fotos = (o.foto || "").split(",").map((s) => s.trim()).filter(Boolean), nome = fotos.length ? fotos[(k + si) % fotos.length] : null;
  const labs = (o.rotulo || "").split("/").map((s) => s.trim().toUpperCase()).filter(Boolean), lab = labs.length ? labs[k % labs.length] : "";
  const cam = o.cam || ["in", "out", "esq", "dir"][(si + k) % 4];
  ctx.save(); ctx.scale(u, u); mesa(ctx, VW, VH);
  // foto: queda na mesa (0,35 s), depois deriva lenta
  const drop = 1 - ease(sp / 0.35), rot = ((hash(si * 31 + k, 7) - 0.5) * 3.2 + Math.sin(t * 0.35) * 0.3) * Math.PI / 180;
  const PWd = V ? 900 : 1380, PHt = V ? 1180 : 776, BORD = 34, BOT = 92, TW = PWd + BORD * 2, TH = PHt + BORD + BOT, z = 0.95 + 0.04 * ease(sp / 5) + drop * 0.08;
  ctx.save(); ctx.translate(VW / 2 + Math.sin(t * 0.3 + si) * 6, (V ? 830 : 470) - drop * 120); ctx.rotate(rot); ctx.scale(z, z);
  ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 36 * (1 - drop * 0.5); ctx.shadowOffsetY = 16 + drop * 26; ctx.fillStyle = "#efe4c8"; ctx.fillRect(-TW / 2, -TH / 2, TW, TH); ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(120,95,50,.5)"; ctx.lineWidth = 3; ctx.strokeRect(-TW / 2 + 8, -TH / 2 + 8, TW - 16, TH - 16);
  ctx.save(); ctx.beginPath(); ctx.rect(-PWd / 2, -TH / 2 + BORD, PWd, PHt); ctx.clip();
  const im = nome && imgs[nome];
  if (im) {
    const e = ease(p) * 0.5 + p * 0.5, z0 = cam === "out" ? 1.16 : 1.02, z1 = cam === "out" ? 1.02 : 1.16, zz = z0 + (z1 - z0) * e;
    const dx = cam === "esq" ? 50 - 100 * e : cam === "dir" ? -50 + 100 * e : 0, dy = cam === "in" ? -12 * e : 0;
    ctx.filter = "sepia(.6) saturate(.75) contrast(1.06) brightness(.96)";
    const sc = Math.max(PWd / im.width, PHt / im.height) * zz; ctx.drawImage(im, -im.width * sc / 2 + dx, -TH / 2 + BORD + PHt / 2 - im.height * sc / 2 + dy, im.width * sc, im.height * sc); ctx.filter = "none";
  } else { ctx.fillStyle = "#2a2118"; ctx.fillRect(-PWd / 2, -TH / 2 + BORD, PWd, PHt); }
  if (o.pessoa && k % 2 === 0) personagens(ctx, o.pessoa, t, sp, PWd, PHt, -TH / 2 + BORD);
  ctx.fillStyle = "rgba(120,90,40,.16)"; ctx.fillRect(-PWd / 2, -TH / 2 + BORD, PWd, PHt); ctx.restore();
  ctx.strokeStyle = "#2a1d10"; ctx.lineWidth = 4; ctx.strokeRect(-PWd / 2, -TH / 2 + BORD, PWd, PHt);
  fita(ctx, -TW / 2 + 90, -TH / 2 + 10, -0.45); fita(ctx, TW / 2 - 90, -TH / 2 + 10, 0.45);
  if (lab) { const n = Math.max(0, Math.min(lab.length, Math.floor((sp - 0.35) * 24))); let f = 44; ctx.font = `700 ${f}px "Courier New", monospace`; while (ctx.measureText(lab).width > PWd - 40 && f > 22) { f -= 2; ctx.font = `700 ${f}px "Courier New", monospace`; } ctx.fillStyle = "#1c1710"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(lab.slice(0, n) + (n < lab.length && Math.floor(t * 4) % 2 ? "_" : ""), 0, TH / 2 - BOT / 2 + 2); }
  if (o.carimbo && k === 0 && sp > 0.9) { const a = Math.min(1, (sp - 0.9) / 0.15), kk = 1 + (1 - ease(a)) * 1.2; ctx.save(); ctx.translate(V ? 300 : 430, V ? 330 : 230); ctx.rotate(-0.2); ctx.scale(kk, kk); ctx.globalAlpha = 0.92 * ease(a); ctx.strokeStyle = "#a82f28"; ctx.fillStyle = "#a82f28"; ctx.lineWidth = 9; const ct = o.carimbo.toUpperCase(); let cf = 76; ctx.font = `900 ${cf}px Inter`; while (ctx.measureText(ct).width > 620 && cf > 28) { cf -= 4; ctx.font = `900 ${cf}px Inter`; } const cw = ctx.measureText(ct).width + 56; ctx.fillStyle = "rgba(239,228,200,.55)"; ctx.fillRect(-cw / 2, -cf * 0.74, cw, cf * 1.48); ctx.fillStyle = "#a82f28"; ctx.strokeRect(-cw / 2, -cf * 0.74, cw, cf * 1.48); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ct, 0, cf * 0.05); ctx.restore(); }
  ctx.restore();
  // grão, riscos e vinheta
  const f = Math.floor(t * 24); ctx.globalAlpha = 0.5; ctx.strokeStyle = "rgba(255,245,220,.22)"; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) if (hash(f, i) > 0.55) { const x = hash(f, i + 11) * VW; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + hash(f, i + 3) * 10 - 5, VH); ctx.stroke(); }
  ctx.globalAlpha = 0.07; ctx.fillStyle = "#fff"; for (let i = 0; i < 120; i++) ctx.fillRect(hash(f, i + 40) * VW, hash(f, i + 80) * VH, 3, 3); ctx.globalAlpha = 1;
  const v = ctx.createRadialGradient(VW / 2, VH / 2, 400, VW / 2, VH / 2, V ? 1300 : 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.5)"); ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH);
  ctx.restore();
}
