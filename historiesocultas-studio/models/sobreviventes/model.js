// Modelo 3 · SOBREVIVENTES IMPOSSÍVEIS. Animação 2D em canvas, bonecos de cabeça redonda e corpo simples,
// cenários de cor chapada, câmera com zoom/panorâmica suaves. Tudo é função de t; ruído só com semente.
// Cena do roteiro:  ## cena: <nome livre> | bg=... | acao=... | humor=... | extra=a,b | cam=... | cor=#rrggbb | n=1
//   bg:    por-do-sol tempestade selva riacho cabana lab copa close noite
//   acao:  parado cai anda deitado corre aponta segura
//   humor: calmo medo triste decidido surpreso feliz
//   extra: aviao assentos fumaca morcego chuva raio velocidade sol  (raio=2.5 → "raio@2.5": clarão em 2,5 s da cena)
//   cam:   in out esq dir tremor
const INK = "#14161f", LW = 8;
const mul = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = (i) => mul(i * 9973 + 13)();
const ease = (p) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
const P = { navy: "#0e1a3a", navy2: "#1b2f63", teal: "#1d6a78", orange: "#f2893a", cream: "#f4e4c1", skin: "#f2b99d", hair: "#6b4423", g1: "#2f7f4b", g2: "#1f5c3a", g3: "#3fa060", g4: "#143f2a", red: "#c8352f", yellow: "#ffd23f", blue: "#3d6fd6", gray: "#8a93a6" };

function path(ctx, fill, stroke = true) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = INK; ctx.lineWidth = LW; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke(); } }
const circ = (ctx, x, y, r, fill) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); path(ctx, fill); };
const ell = (ctx, x, y, rx, ry, fill, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, 7); path(ctx, fill); };
const rrect = (ctx, x, y, w, h, r, fill) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); path(ctx, fill); };
const limb = (ctx, x1, y1, x2, y2, col, w = 34) => { ctx.lineCap = "round"; ctx.strokeStyle = INK; ctx.lineWidth = w + LW * 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
const grad = (ctx, a, b, c) => { const g = ctx.createLinearGradient(0, -400, 0, 2300); g.addColorStop(0, a); if (c) g.addColorStop(0.55, c); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(-500, -500, 2080, 3000); };

// ---------- boneco: cabeça redonda, corpo simples ----------
function boneco(ctx, o) {
  const { x, y, s = 1, rot = 0, t = 0, acao = "parado", humor = "calmo", skin = P.skin, hair = P.hair, shirt = P.cream, pants = "#35466e", cabelo = "longo", seed = 0, riscos = false, semrosto = false } = o;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const sw = Math.sin(t * 9 + seed), bob = acao === "anda" || acao === "corre" ? Math.abs(Math.sin(t * (acao === "corre" ? 12 : 7))) * -14 : Math.sin(t * 2.2 + seed) * 4;
  ctx.translate(0, bob);
  let la = [-92, 120, -70, 220], ra = [92, 120, 70, 220], ll = [-24, 250, -30, 400], rl = [24, 250, 30, 400];
  if (acao === "cai") { la = [-92, 100, -120, -40 + sw * 20]; ra = [92, 100, 120, -40 - sw * 20]; ll = [-24, 250, -60, 380 + sw * 14]; rl = [24, 250, 70, 370 - sw * 14]; }
  if (acao === "anda" || acao === "corre") { const k = acao === "corre" ? 90 : 55, a = Math.sin(t * (acao === "corre" ? 12 : 7)); la = [-92, 120, -92 + a * k, 230]; ra = [92, 120, 92 - a * k, 230]; ll = [-24, 250, -24 - a * k, 400]; rl = [24, 250, 24 + a * k, 400]; }
  if (acao === "aponta") { ra = [92, 120, 280, 90 + sw * 6]; }
  if (acao === "segura") { ra = [92, 120, 150, 40 + sw * 6]; }
  if (acao === "deitado") { la = [-92, 120, -150, 190]; ra = [92, 120, 150, 190]; }
  limb(ctx, ...ll, pants); limb(ctx, ...rl, pants); ell(ctx, ll[2], ll[3] + 6, 30, 16, "#3a2d22"); ell(ctx, rl[2], rl[3] + 6, 30, 16, "#3a2d22");
  limb(ctx, ...la, shirt, 30); limb(ctx, ...ra, shirt, 30); circ(ctx, la[2], la[3], 19, skin); circ(ctx, ra[2], ra[3], 19, skin);
  rrect(ctx, -86, 80, 172, 190, 52, shirt);
  if (cabelo === "longo") { ctx.beginPath(); ctx.ellipse(0, 0, 135, 140, 0, 0, 7); path(ctx, hair); rrect(ctx, -135, 0, 270, 190, 60, hair); }
  circ(ctx, 0, 0, 118, skin);
  // franja / cabelo na frente
  ctx.beginPath(); ctx.arc(0, 0, 122, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(40, -70, -20, -50); ctx.quadraticCurveTo(-80, -40, -118, 0); path(ctx, hair);
  if (semrosto) { ctx.restore(); return; }
  // olhos (piscam em tempo fixo)
  const blink = (t * 1000 + seed * 700) % 3400 < 130, ey = 6, ex = 44;
  const big = humor === "medo" || humor === "surpreso" ? 1.35 : 1;
  for (const sd of [-1, 1]) {
    if (blink || humor === "dormindo") { ctx.beginPath(); ctx.moveTo(sd * ex - 20, ey); ctx.quadraticCurveTo(sd * ex, ey + 14, sd * ex + 20, ey); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); }
    else { ell(ctx, sd * ex, ey, 22 * big, 26 * big, "#fff"); circ(ctx, sd * ex + sd * 0, ey + (humor === "triste" ? 6 : 2), humor === "medo" ? 7 : 11, INK); }
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.lineCap = "round";
  const br = { medo: [-14, -22], triste: [8, 0], decidido: [20, 8], surpreso: [-20, -20], calmo: [0, 0], feliz: [-4, -4] }[humor] || [0, 0];
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * ex - 24, -30 + (sd < 0 ? br[0] / 2 : br[0] / 2)); ctx.lineTo(sd * ex + 24, -30 + (humor === "triste" ? -br[0] * 0.8 : br[1] * 0.4) + (humor === "decidido" ? 10 : 0)); ctx.stroke(); }
  // boca
  ctx.beginPath();
  if (humor === "medo") { ctx.ellipse(0, 78, 20, 28, 0, 0, 7); path(ctx, "#7a1f1f"); }
  else if (humor === "surpreso") { ctx.ellipse(0, 74, 14, 14, 0, 0, 7); path(ctx, "#7a1f1f"); }
  else if (humor === "triste") { ctx.moveTo(-28, 88); ctx.quadraticCurveTo(0, 60, 28, 88); ctx.stroke(); }
  else if (humor === "feliz") { ctx.moveTo(-34, 62); ctx.quadraticCurveTo(0, 108, 34, 62); path(ctx, "#fff"); }
  else if (humor === "decidido") { ctx.moveTo(-26, 76); ctx.lineTo(26, 76); ctx.stroke(); }
  else { ctx.moveTo(-26, 70); ctx.quadraticCurveTo(0, 84, 26, 70); ctx.stroke(); }
  ctx.globalAlpha = 0.45; ell(ctx, -74, 56, 18, 10, "#ee7f7a"); ell(ctx, 74, 56, 18, 10, "#ee7f7a"); ctx.globalAlpha = 1;
  if (riscos) { ctx.strokeStyle = P.red; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(52, 50); ctx.lineTo(84, 78); ctx.moveTo(-86, -10); ctx.lineTo(-58, 8); ctx.stroke(); }
  ctx.restore();
}

// ---------- peças de cenário ----------
const nuvem = (ctx, x, y, s, fill = "#fff") => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-120, 30); ctx.quadraticCurveTo(-150, -20, -90, -30); ctx.quadraticCurveTo(-80, -80, -20, -60); ctx.quadraticCurveTo(30, -100, 70, -50); ctx.quadraticCurveTo(140, -50, 130, 10); ctx.quadraticCurveTo(150, 40, 100, 40); ctx.lineTo(-100, 40); ctx.closePath(); path(ctx, fill); ctx.restore(); };
const montes = (ctx, y, fill, seed, amp) => { ctx.beginPath(); ctx.moveTo(-300, y); for (let i = 0; i <= 8; i++) ctx.lineTo(-300 + i * 240, y - amp * (0.35 + R(seed + i) * 0.65)); ctx.lineTo(1500, y); ctx.lineTo(1500, y + 1200); ctx.lineTo(-300, y + 1200); ctx.closePath(); path(ctx, fill); };
const moita = (ctx, x, y, r, fill, seed) => { ctx.beginPath(); const n = 9, p = []; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, rr = r * (0.82 + R(seed + i) * 0.35); p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8]); } ctx.moveTo((p[0][0] + p[n - 1][0]) / 2, (p[0][1] + p[n - 1][1]) / 2); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } ctx.closePath(); path(ctx, fill); };
const arvore = (ctx, x, y, s, seed, sway = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(sway * 0.02); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-10, -300); ctx.lineTo(10, -300); ctx.lineTo(16, 0); ctx.closePath(); path(ctx, "#7a4e2d"); moita(ctx, 0, -340, 150, P.g2, seed); moita(ctx, -70, -300, 100, P.g1, seed + 9); moita(ctx, 60, -380, 90, P.g3, seed + 17); ctx.restore(); };
const chao = (ctx, y, fill) => { ctx.beginPath(); ctx.rect(-300, y, 1680, 1400); path(ctx, fill); };
function aviao(ctx, x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-260, -10); ctx.lineTo(-330, -120); ctx.lineTo(-260, -120); ctx.lineTo(-190, -20); ctx.closePath(); path(ctx, P.red);
  ctx.beginPath(); ctx.moveTo(-300, 0); ctx.quadraticCurveTo(-300, -45, -200, -50); ctx.lineTo(230, -50); ctx.quadraticCurveTo(330, -30, 340, 10); ctx.quadraticCurveTo(330, 50, 230, 55); ctx.lineTo(-200, 55); ctx.quadraticCurveTo(-300, 50, -300, 0); path(ctx, "#fbf7ee");
  ctx.beginPath(); ctx.moveTo(-290, 15); ctx.lineTo(330, 20); ctx.lineTo(320, 38); ctx.quadraticCurveTo(300, 52, 230, 55); ctx.lineTo(-200, 55); ctx.quadraticCurveTo(-280, 48, -290, 15); path(ctx, P.blue);
  for (const w of [-150, -90, -30, 30, 90, 150]) rrect(ctx, w, -30, 32, 26, 9, "#9fd3f2");
  ctx.beginPath(); ctx.moveTo(20, 40); ctx.lineTo(-90, 160); ctx.lineTo(-20, 170); ctx.lineTo(110, 50); ctx.closePath(); path(ctx, P.gray);
  ctx.beginPath(); ctx.moveTo(40, -45); ctx.lineTo(-70, -150); ctx.lineTo(0, -160); ctx.lineTo(130, -48); ctx.closePath(); path(ctx, P.gray); ctx.restore();
}
function assento(ctx, x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -70, -110, 140, 150, 30, P.blue); rrect(ctx, -80, 20, 160, 50, 16, "#2b4fa3"); rrect(ctx, -70, -130, 140, 34, 14, P.cream); ctx.restore(); }
function morcego(ctx, x, y, s, t) { const f = Math.sin(t * 6) * 40; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(sd * 120, -60 - f, sd * 250, 20); ctx.quadraticCurveTo(sd * 210, 40, sd * 170, 90); ctx.quadraticCurveTo(sd * 120, 50, sd * 80, 90); ctx.quadraticCurveTo(sd * 40, 50, 0, 70); ctx.closePath(); path(ctx, "#5a3b2a"); } ell(ctx, 0, 20, 44, 64, "#7a5238"); circ(ctx, -16, -6, 8, "#fff"); circ(ctx, 16, -6, 8, "#fff"); circ(ctx, -14, -5, 3.5, INK); circ(ctx, 18, -5, 3.5, INK); ctx.restore(); }
function chuva(ctx, t, n = 70, dx = 40) { ctx.save(); ctx.strokeStyle = "rgba(219,233,255,.6)"; ctx.lineWidth = 4; ctx.lineCap = "round"; for (let i = 0; i < n; i++) { const x0 = R(i * 3) * 1500 - 200, sp = 1800 + R(i * 7) * 1600, y = ((R(i * 5) * 2300 + t * sp) % 2300) - 200; ctx.beginPath(); ctx.moveTo(x0 + (y * dx) / 400, y); ctx.lineTo(x0 + (y * dx) / 400 - dx * 0.5, y + 70); ctx.stroke(); } ctx.restore(); }
function velocidade(ctx, t) { ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 6; ctx.lineCap = "round"; for (let i = 0; i < 26; i++) { const x = R(i * 2.3) * 1200 - 60, sp = 3600 + R(i * 9) * 4000, y = (((R(i) * 2600 - t * sp) % 2600) + 2600) % 2600 - 300; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 120 + R(i * 4) * 160); ctx.stroke(); } ctx.restore(); }
function fumaca(ctx, t, x, y) { for (let i = 0; i < 9; i++) { const k = (t * 150 + i * 70) % 700; ctx.globalAlpha = Math.max(0, 0.65 - i * 0.04); circ(ctx, x + Math.sin(t * 1.6 + i) * 28 + i * 6, y - k, 40 + i * 8 + (k / 700) * 40, "#e9e6e0"); } ctx.globalAlpha = 1; }
function vinheteBorda(ctx, a) { const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1300); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(-500, -500, 2080, 3000); }

// ---------- cenários ----------
function fundo(ctx, bg, t, cor, o) {
  const w = bg;
  if (w === "por-do-sol") { grad(ctx, "#233a7d", "#f2893a", "#d46a7a"); circ(ctx, 800, 1150, 150, "#ffd9a0"); for (let i = 0; i < 3; i++) nuvem(ctx, (((i * 520 + 100 - t * 40) % 1700) + 1700) % 1700 - 300, 420 + i * 190, 1.4 - i * 0.2, i === 1 ? "#ffd1b0" : "#ffe9d6"); montes(ctx, 1450, "#3a2f6b", 3, 420); montes(ctx, 1560, "#2a2455", 8, 300); chao(ctx, 1700, P.g2); for (let i = 0; i < 5; i++) moita(ctx, i * 230 + 100, 1700, 130, i % 2 ? P.g1 : P.g2, i * 3); }
  else if (w === "tempestade") { grad(ctx, "#05060f", "#1d2347"); for (let i = 0; i < 4; i++) nuvem(ctx, R(i) * 1000, 160 + i * 200 + Math.sin(t * 1.2 + i) * 14, 3 - i * 0.2, i % 2 ? "#2a2f52" : "#1b1f3a"); }
  else if (w === "selva") { grad(ctx, P.g4, P.g1); for (const [i, x] of [60, 300, 540, 800, 1030].entries()) arvore(ctx, x, 1500, 1.4 + (i % 2) * 0.3, i * 4, Math.sin(t * 1.4 + i)); chao(ctx, 1500, "#4a3a28"); ctx.globalAlpha = 0.16; ctx.fillStyle = "#fff6c8"; ctx.beginPath(); ctx.moveTo(620, 0); ctx.lineTo(760, 0); ctx.lineTo(380, 1700); ctx.lineTo(160, 1700); ctx.fill(); ctx.globalAlpha = 1; }
  else if (w === "riacho") { grad(ctx, "#2b4a52", "#41786b"); const sx = (t * 120) % 1100; for (let k = 0; k < 2; k++) for (const [i, x] of [100, 500, 900].entries()) arvore(ctx, x + k * 1100 - sx, 1050, 1.2 + (i % 2) * 0.3, i * 11 + k); chao(ctx, 1100, "#5b4a33"); ctx.beginPath(); ctx.rect(-300, 1360, 1680, 700); path(ctx, "#6a9aa8"); ctx.strokeStyle = "#e6f6ff"; ctx.lineWidth = 6; for (let i = 0; i < 6; i++) { const x = (((i * 260 - t * 180) % 1500) + 1500) % 1500 - 200; ctx.beginPath(); ctx.moveTo(x, 1450 + i * 60); ctx.quadraticCurveTo(x + 40, 1428 + i * 60, x + 80, 1450 + i * 60); ctx.quadraticCurveTo(x + 120, 1472 + i * 60, x + 160, 1450 + i * 60); ctx.stroke(); } }
  else if (w === "cabana") { grad(ctx, "#79c6e0", "#d9f0c4"); nuvem(ctx, 200 + t * 18, 260, 1.5); nuvem(ctx, 800 - t * 12, 420, 1.1); for (const [i, x] of [60, 420, 700, 1020].entries()) arvore(ctx, x, 1150, 1.1 + (i % 2) * 0.3, i * 7, Math.sin(t + i)); chao(ctx, 1150, P.g3); ctx.save(); ctx.translate(540, 1180); ctx.scale(1.55, 1.55); rrect(ctx, -240, -210, 480, 210, 2, "#a8794a"); ctx.beginPath(); ctx.moveTo(-300, -200); ctx.lineTo(0, -400); ctx.lineTo(300, -200); ctx.closePath(); path(ctx, "#d6b25a"); rrect(ctx, -50, -130, 100, 130, 8, "#3b2a1d"); rrect(ctx, 110, -160, 80, 70, 2, "#9fd3f2"); ctx.restore(); }
  else if (w === "lab") { ctx.fillStyle = "#27406e"; ctx.fillRect(-500, -500, 2080, 3000); rrect(ctx, 100, 260, 880, 760, 4, "#7bc4a4"); for (let i = 0; i < 4; i++) arvore(ctx, 220 + i * 220, 1000, 0.7, i * 3, Math.sin(t + i)); ctx.beginPath(); ctx.rect(-300, 1500, 1680, 500); path(ctx, "#3a2d22"); ctx.beginPath(); ctx.rect(-300, 1250, 1680, 40); path(ctx, "#a8794a"); }
  else if (w === "copa") { grad(ctx, "#7fc0a0", P.g1); for (let i = 0; i < 16; i++) moita(ctx, (i % 4) * 330 - 80 + (i > 7 ? 100 : 0), 150 + Math.floor(i / 4) * 560 + (i % 2) * 120, 260, [P.g2, P.g1, P.g3, P.g4][(i * 3) % 4], i * 5 + 2); }
  else if (w === "escritorio") { grad(ctx, "#9db4c8", "#5d768c"); rrect(ctx, 110, 260, 860, 700, 6, "#bfe3f5"); for (let i = 0; i < 10; i++) { const h = 150 + R(i + 20) * 380, x = 130 + i * 80; ctx.beginPath(); ctx.rect(x, 940 - h, 74, h); path(ctx, i % 2 ? "#587b95" : "#486a84"); ctx.fillStyle = "#e8f4ff"; for (let k = 0; k < h / 50 - 1; k++) ctx.fillRect(x + 14, 940 - h + 18 + k * 50, 14, 20), ctx.fillRect(x + 44, 940 - h + 18 + k * 50, 14, 20); } ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(540, 260); ctx.lineTo(540, 960); ctx.moveTo(110, 610); ctx.lineTo(970, 610); ctx.stroke(); ctx.beginPath(); ctx.rect(110, 260, 860, 700); ctx.stroke(); ctx.beginPath(); ctx.rect(-300, 1480, 1680, 500); path(ctx, "#6b5a4a"); rrect(ctx, 40, 1260, 1000, 70, 10, "#8a5a34"); rrect(ctx, 90, 1330, 60, 240, 4, "#6e4527"); rrect(ctx, 930, 1330, 60, 240, 4, "#6e4527"); rrect(ctx, 630, 1000, 320, 230, 16, "#222c3a"); rrect(ctx, 648, 1018, 284, 190, 6, "#0d2540"); ctx.strokeStyle = "#5de08a"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(668, 1180); for (let k = 1; k <= 7; k++) ctx.lineTo(668 + k * 36, 1180 - k * 14 - Math.sin(t * 2 + k) * 10 - (k % 2) * 14); ctx.stroke(); rrect(ctx, 760, 1230, 60, 40, 4, "#222c3a"); rrect(ctx, 200, 1180, 140, 80, 8, "#f4e4c1"); ctx.beginPath(); ctx.moveTo(270, 1180); ctx.lineTo(300, 1090); ctx.lineTo(380, 1060); path(ctx, null); circ(ctx, 380, 1055, 30, P.yellow); }
  else if (w === "tribunal") { grad(ctx, "#4a2f1c", "#2d1b10"); for (let i = 0; i < 6; i++) rrect(ctx, 50 + i * 170, 240, 150, 760, 4, i % 2 ? "#6a4529" : "#5d3b22"); ctx.save(); ctx.translate(540, 520); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.fillStyle = "#d4a93a"; ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, 120); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-200, -110); ctx.lineTo(200, -110); ctx.stroke(); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 200, -110); ctx.lineTo(sd * 150, 10); ctx.lineTo(sd * 250, 10); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(sd * 200, 10, 70, 22, 0, 0, Math.PI); path(ctx, "#d4a93a"); } circ(ctx, 0, -150, 20, "#d4a93a"); rrect(ctx, -90, 110, 180, 30, 6, "#d4a93a"); ctx.restore(); rrect(ctx, 290, 960, 500, 340, 8, "#8a5a34"); rrect(ctx, 250, 925, 580, 56, 8, "#a56d3c"); rrect(ctx, 480, 890, 120, 40, 6, "#3b2412"); rrect(ctx, 40, 1060, 200, 240, 8, "#7a4f2c"); rrect(ctx, 20, 1030, 240, 40, 6, "#a56d3c"); ctx.beginPath(); ctx.rect(-300, 1500, 1680, 500); path(ctx, "#3a2412"); for (let i = 0; i < 2; i++) rrect(ctx, -60, 1420 + i * 130, 1200, 110, 8, i ? "#6a4529" : "#7a5030"); }
  else if (w === "jornal") { ctx.save(); ctx.translate(0, 130); ctx.fillStyle = "#e9dfc4"; ctx.fillRect(-500, -500, 2080, 3000); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(60, 230, 960, 1480); ctx.font = '900 120px "Playfair Display"'; ctx.fillStyle = INK; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("O DIÁRIO", 540, 330); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(90, 410); ctx.lineTo(990, 410); ctx.moveTo(90, 420); ctx.lineTo(990, 420); ctx.stroke(); ctx.font = '700 30px "Playfair Display"'; ctx.fillText("EDIÇÃO ESPECIAL · ILUSTRAÇÃO", 540, 452); const man = (o && o.manchete ? o.manchete : "").toUpperCase(), words = man.split(" "), lines = []; let cur = ""; ctx.font = '900 84px "Playfair Display"'; for (const wd of words) { if (ctx.measureText((cur + " " + wd).trim()).width > 860) { lines.push(cur); cur = wd; } else cur = (cur + " " + wd).trim(); } if (cur) lines.push(cur); lines.slice(0, 4).forEach((l, i) => ctx.fillText(l, 540, 560 + i * 96)); const yy = 560 + Math.max(1, lines.length) * 96 + 40; ctx.strokeRect(120, yy, 520, 400); ctx.save(); ctx.beginPath(); ctx.rect(120, yy, 520, 400); ctx.clip(); ctx.fillStyle = "#4a4a4a"; for (let gx = 0; gx < 26; gx++) for (let gy = 0; gy < 20; gy++) { const rr = 2 + 7 * Math.max(0, Math.sin(gx / 4 + gy / 5 + t * 0.4) * 0.5 + 0.5) * (1 - gy / 24); ctx.beginPath(); ctx.arc(130 + gx * 20, yy + 10 + gy * 20, rr, 0, 7); ctx.fill(); } ctx.restore(); ctx.fillStyle = "#8d8a80"; for (let k = 0; k < 7; k++) ctx.fillRect(670, yy + k * 56, 310, 14), ctx.fillRect(670, yy + 20 + k * 56, 240, 10); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) ctx.fillRect(120 + k * 300, yy + 450 + r * 56, 270, 12); ctx.restore(); }
  else if (w === "prisao") { grad(ctx, "#2c3640", "#1a2128"); ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 3; for (let r = 0; r < 18; r++) { ctx.beginPath(); ctx.moveTo(-300, 200 + r * 90); ctx.lineTo(1500, 200 + r * 90); ctx.stroke(); for (let c = 0; c < 10; c++) { ctx.beginPath(); ctx.moveTo(c * 150 + (r % 2) * 75, 200 + r * 90); ctx.lineTo(c * 150 + (r % 2) * 75, 290 + r * 90); ctx.stroke(); } } ctx.globalAlpha = 0.18 + Math.sin(t * 0.8) * 0.03; ctx.fillStyle = "#cfe3ee"; ctx.beginPath(); ctx.moveTo(400, 380); ctx.lineTo(680, 380); ctx.lineTo(900, 1500); ctx.lineTo(300, 1500); ctx.fill(); ctx.globalAlpha = 1; rrect(ctx, 400, 320, 280, 320, 4, "#cfe3ee"); ctx.strokeStyle = INK; ctx.lineWidth = 10; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(400 + k * 70, 320); ctx.lineTo(400 + k * 70, 640); ctx.stroke(); } ctx.beginPath(); ctx.rect(400, 320, 280, 320); ctx.stroke(); ctx.beginPath(); ctx.rect(-300, 1500, 1680, 500); path(ctx, "#3a4650"); rrect(ctx, 40, 1100, 360, 40, 6, "#6b7682"); rrect(ctx, 40, 1240, 360, 40, 6, "#6b7682"); rrect(ctx, 50, 1100, 20, 400, 4, "#4c5661"); rrect(ctx, 370, 1100, 20, 400, 4, "#4c5661"); ctx.fillStyle = "#11151a"; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.roundRect(-20 + k * 150, -100, 36, 2200, 8); path(ctx, "#11151a"); } }
  else if (w === "close") { grad(ctx, P.navy, P.navy2); ctx.strokeStyle = "#2c8f93"; ctx.lineWidth = 6; for (let i = 0; i < 4; i++) { ctx.globalAlpha = 0.35 - i * 0.07; ctx.beginPath(); ctx.arc(540, 800, 300 + i * 160 + Math.sin(t + i) * 14, 0, 7); ctx.stroke(); } ctx.globalAlpha = 1; }
  else { grad(ctx, cor || "#0b1230", "#2b3f86"); for (let i = 0; i < 5; i++) nuvem(ctx, R(i) * 1000, (((R(i + 5) * 2400 - t * (500 + i * 120)) % 2400) + 2400) % 2400 - 200, 2.2 + R(i + 9), i % 2 ? "#4a5a92" : "#2d3a73"); }
}

// ---------- API do modelo ----------
export function init() {}
function cena(ctx, t, scene, st, si, D) {
  const o = scene.opts, ex = (o.extra || "").split(",").filter(Boolean), has = (k) => ex.some((e) => e.split("@")[0] === k);
  const dur = Math.max(0.5, scene.t1 - scene.t0), p = Math.min(1, st / dur), e = ease(p), cam = o.cam || (si % 2 ? "out" : "in");
  const sx = D.W / 1080, sy = D.H / 1920; ctx.save(); ctx.scale(sx, sy);
  let z = 1.08, px = 0, py = 0, rot = 0;
  if (cam === "in") z = 1.06 + 0.2 * e; else if (cam === "out") z = 1.26 - 0.2 * e; else if (cam === "esq") { z = 1.14; px = 70 - 140 * e; } else if (cam === "dir") { z = 1.14; px = -70 + 140 * e; } else if (cam === "tremor") { z = 1.12; px = Math.sin(t * 60) * 9; py = Math.cos(t * 53) * 9; }
  rot = Math.sin(t * 0.6 + si) * 0.012;
  ctx.translate(540, 960); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-540 + px, -960 + py);
  fundo(ctx, o.bg || "noite", t, o.cor, o);
  if (has("sol")) { ctx.globalAlpha = 0.18; ctx.fillStyle = "#fff6c8"; ctx.beginPath(); ctx.moveTo(620, 0); ctx.lineTo(760, 0); ctx.lineTo(380, 1700); ctx.lineTo(160, 1700); ctx.fill(); ctx.globalAlpha = 1; }
  if (has("aviao")) { const q = p; aviao(ctx, -300 + q * 1500, 860 + Math.sin(t * 1.5) * 16 + q * 80, 1.1, -0.03 + Math.sin(t * 1.7) * 0.04 + (o.bg === "tempestade" ? Math.sin(t * 12) * 0.1 : 0)); }
  if (has("assentos")) for (let i = 0; i < 4; i++) assento(ctx, 200 + i * 230 + Math.sin(t * 1.9 + i) * 50, (((i * 460 + t * 210) % 1900) + 1900) % 1900 - 100, 1.1 + (i % 2) * 0.4, Math.sin(t * 2.4 + i * 2) * 0.5);
  if (has("fumaca")) fumaca(ctx, t, 560, 1180);
  // personagens
  const n = +(o.n || 1), humor = o.humor || "calmo", acao = o.acao || "parado", cx = +(o.x || 540), cy = +(o.y || 820), sc = +(o.esc || 1.2);
  const kids = [];
  if (acao === "cai") { kids.push({ ...{ x: 540 + Math.sin(t * 2) * 30, y: 700 + Math.sin(t * 6) * 14, s: 1.1, rot: Math.sin(t * 3) * 0.12 + 0.1 } }); assento(ctx, 540, 1000, 3, Math.sin(t * 3) * 0.12 + 0.1); }
  else if (acao === "deitado") { assento(ctx, 300, 1480, 2.2, -0.08); assento(ctx, 560, 1500, 2.2, 0.2); kids.push({ x: 700, y: 1050, s: 1.0, rot: 1.35 }); }
  else if (acao === "anda") kids.push({ x: 540, y: 700, s: 1.15, rot: Math.sin(t * 3.5) * 0.04 });
  else if (o.acao || o.humor || o.n) for (let i = 0; i < n; i++) kids.push({ x: n === 1 ? cx : 220 + (i * 640) / Math.max(1, n - 1), y: n === 1 ? cy : 900, s: n === 1 ? sc : 0.85, rot: 0, seed: i * 2 + 1 });
  for (const [i, k] of kids.entries()) boneco(ctx, { ...k, t, acao: acao === "cai" ? "cai" : acao, humor, seed: k.seed || 0, riscos: o.riscos === "1", semrosto: o.semrosto === "1", ...(i === 1 ? { shirt: "#e87d6a", hair: "#2a2018", skin: "#c98b66" } : i === 2 ? { shirt: "#2c8f93", hair: "#8a5a2b" } : {}), cabelo: i === 0 ? "longo" : "curto" });
  if (has("morcego")) morcego(ctx, 780, 1180 + Math.sin(t * 2) * 16, 0.8, t);
  if (has("velocidade")) velocidade(ctx, t);
  if (has("chuva")) chuva(ctx, t, 80, 60);
  for (const r of ex.filter((x) => x.startsWith("raio"))) { const tr = +(r.split("@")[1] || 1); if (st > tr && st < tr + 0.5) { ctx.fillStyle = `rgba(255,255,255,${st < tr + 0.1 ? 0.9 : 0.35 * (1 - (st - tr) / 0.5)})`; ctx.fillRect(-500, -500, 2080, 3000); ctx.beginPath(); ctx.moveTo(620, 0); ctx.lineTo(550, 260); ctx.lineTo(610, 250); ctx.lineTo(530, 560); ctx.lineTo(710, 190); ctx.lineTo(640, 200); ctx.lineTo(730, 0); ctx.closePath(); path(ctx, P.yellow); } }
  vinheteBorda(ctx, o.bg === "tempestade" || o.bg === "riacho" ? 0.55 : 0.3);
  ctx.restore();
}

// ================= estilo VINTAGE (mesa de arquivo) =================
let off = null;
const PW = 900, PH = 1250, BORD = 40, BOT = 130;
const hash = (a, b) => R(a * 131 + b * 17 + 5);
function mesa(ctx, W, H, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#3b2a1c"); g.addColorStop(1, "#2a1d13"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 3;
  for (let i = 0; i < 60; i++) { const y = hash(i, 1) * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(W * 0.3, y + hash(i, 2) * 30 - 15, W * 0.7, y + hash(i, 3) * 30 - 15, W, y + hash(i, 4) * 20 - 10); ctx.stroke(); }
  ctx.strokeStyle = "rgba(255,230,190,.05)"; for (let i = 0; i < 40; i++) { const y = hash(i, 9) * H; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y + 8); ctx.stroke(); }
}
function fita(ctx, x, y, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = "rgba(235,222,180,.82)"; ctx.strokeStyle = "rgba(90,70,30,.35)"; ctx.lineWidth = 2; ctx.fillRect(-70, -22, 140, 44); ctx.strokeRect(-70, -22, 140, 44); ctx.restore(); }
export function draw(ctx, t, scene, st, si, D) {
  if (D.cfg.estilo !== "vintage") return cena(ctx, t, scene, st, si, { W: D.W, H: D.H });
  const o = scene.opts, sx = D.W / 1080, sy = D.H / 1920; ctx.save(); ctx.scale(sx, sy);
  mesa(ctx, 1080, 1920, t);
  if (!off) { off = document.createElement("canvas"); off.width = PW; off.height = PH; }
  const g = off.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, PW, PH); g.save(); g.beginPath(); g.rect(0, 0, PW, PH); g.clip();
  g.filter = "sepia(.55) saturate(.72) contrast(1.06) brightness(.97)";
  g.scale(PW / 1080, PW / 1080); g.translate(0, -((1920 * PW) / 1080 - PH) / (2 * (PW / 1080)));
  cena(g, t, scene, st, si, { W: 1080, H: 1920 }); g.restore(); g.filter = "none";
  // papel envelhecido sobre a arte
  g.fillStyle = "rgba(120,90,40,.18)"; g.fillRect(0, 0, PW, PH);
  // queda da foto sobre a mesa, depois deriva lenta (zoom/pan da "câmera de mesa")
  const drop = 1 - ease(st / 0.4), rot = ((hash(si, 7) - 0.5) * 5 + Math.sin(t * 0.4) * 0.4) * Math.PI / 180, z = 0.94 + 0.05 * ease(st / 6) + drop * 0.08;
  const cx = 540 + Math.sin(t * 0.3 + si) * 8, cy = 740 + drop * -160;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(z, z);
  const TW = PW + BORD * 2, TH = PH + BORD + BOT;
  ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 40 * (1 - drop * 0.5); ctx.shadowOffsetY = 18 + drop * 30; ctx.fillStyle = "#efe4c8"; ctx.fillRect(-TW / 2, -TH / 2, TW, TH); ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(120,95,50,.5)"; ctx.lineWidth = 3; ctx.strokeRect(-TW / 2 + 8, -TH / 2 + 8, TW - 16, TH - 16);
  ctx.drawImage(off, -PW / 2, -TH / 2 + BORD); ctx.strokeStyle = "#2a1d10"; ctx.lineWidth = 4; ctx.strokeRect(-PW / 2, -TH / 2 + BORD, PW, PH);
  fita(ctx, -TW / 2 + 60, -TH / 2 + 14, -0.5); fita(ctx, TW / 2 - 60, -TH / 2 + 14, 0.5);
  // etiqueta de máquina de escrever, digitada (22 caracteres por segundo)
  const rot_ = (o.rotulo || "").toUpperCase();
  if (rot_) { const n = Math.max(0, Math.min(rot_.length, Math.floor((st - 0.5) * 22))); let lf_ = 40; ctx.font = `700 ${lf_}px "Courier New", monospace`; while (ctx.measureText(rot_).width > PW - 40 && lf_ > 20) { lf_ -= 2; ctx.font = `700 ${lf_}px "Courier New", monospace`; } ctx.fillStyle = "#1c1710"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(rot_.slice(0, n) + (n < rot_.length && Math.floor(t * 4) % 2 ? "_" : ""), 0, TH / 2 - BOT / 2 + 4); }
  // carimbo
  if (o.carimbo && st > 0.9) { const a = Math.min(1, (st - 0.9) / 0.15), k = 1 + (1 - ease(a)) * 1.2; ctx.save(); ctx.translate(190, 400); ctx.rotate(-0.22); ctx.scale(k, k); ctx.globalAlpha = 0.9 * ease(a); ctx.strokeStyle = "#a82f28"; ctx.fillStyle = "#a82f28"; ctx.lineWidth = 10; const ct = o.carimbo.toUpperCase(); let cf = 84; ctx.font = `900 ${cf}px Inter`; while (ctx.measureText(ct).width > 640 && cf > 30) { cf -= 4; ctx.font = `900 ${cf}px Inter`; } const cw = ctx.measureText(ct).width + 60; ctx.strokeRect(-cw / 2, -cf * 0.74, cw, cf * 1.48); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ct, 0, cf * 0.05); ctx.restore(); }
  ctx.restore();
  // grão, riscos de filme e vinheta (função só do quadro)
  const f = Math.floor(t * 24); ctx.globalAlpha = 0.5; ctx.strokeStyle = "rgba(255,245,220,.25)"; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) if (hash(f, i) > 0.55) { const x = hash(f, i + 11) * 1080; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + hash(f, i + 3) * 10 - 5, 1920); ctx.stroke(); }
  ctx.globalAlpha = 0.07; ctx.fillStyle = "#fff"; for (let i = 0; i < 90; i++) ctx.fillRect(hash(f, i + 40) * 1080, hash(f, i + 80) * 1920, 3, 3); ctx.globalAlpha = 1;
  const v = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.55)"); ctx.fillStyle = v; ctx.fillRect(0, 0, 1080, 1920);
  ctx.restore();
}
