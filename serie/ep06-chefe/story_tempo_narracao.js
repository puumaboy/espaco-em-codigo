// "Só por 24 horas, ele sentia tudo o que os outros sentiam" — episódio 6. Tempo preso a voice.wav (35,4 s, 30 qps, 1062 quadros).
// Frases (quadros): 0 Só por 24h 4-49 | 1 ele sentia 56-121 | 2 Seu Armando 139-241 | 3 gritou com o Lúcio 253-292 | 4 derrubou caixa 296-332 |
// 5 peito apertou 345-393 | 6 medo do Lúcio 407-445 | 7 gritou de novo 458-492 | 8 aperto dobrou 505-542 | 9 trinta operários 554-628 |
// 10 caiu sentado 641-681 | 11 coisa quente 693-758 | 12 alívio 771-812 | 13 parado de gritar 816-865 | 14 desculpa 879-926 | 15 primeira vez 938-973 | 16 sorriso 978-1050
import { M as E, camFromKeys, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1077, DECK = 0;
// Tempo: o roteiro foi planejado na voz-guia (1062 qps); a narração real tem 1077 qps. Mapeia quadro novo -> quadro do plano por âncoras de fala.
const ANCH = [[0,0],[56,55],[139,138],[253,279],[296,322],[345,369],[407,424],[458,473],[505,515],[554,555],[641,661],[693,706],[771,779],[816,823],[879,883],[938,945],[978,988],[1061,1076]];
const tm = (f) => { if (f <= 0) return 0; for (let i = 0; i < ANCH.length - 1; i++) { const [o0, n0] = ANCH[i], [o1, n1] = ANCH[i + 1]; if (f <= n1) return o0 + (o1 - o0) * (f - n0) / (n1 - n0); } return ANCH[ANCH.length - 1][0]; };
export const SHOTS = [
  { id: 'hook', a: 0, b: 138, light: 'day' },
  { id: 'fabrica', a: 139, b: 252, light: 'day' },
  { id: 'grito', a: 253, b: 344, light: 'day' },
  { id: 'medo', a: 345, b: 457, light: 'fear' },
  { id: 'dobra', a: 458, b: 553, light: 'fear' },
  { id: 'trinta', a: 554, b: 640, light: 'fear' },
  { id: 'queda', a: 641, b: 692, light: 'fear' },
  { id: 'calor', a: 693, b: 878, light: 'gold' },
  { id: 'fim', a: 879, b: 1061, light: 'gold' },
];
const _shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const smooth = E.smooth;

export const LIGHTS = {
  day: { az: 60, el: 52, sky: '#eee6d2', ground: '#8a7a5c', hemi: 1.35, sun: '#fff1dc', sunI: 1.4, fog: '#e9e1cf', fogNear: 60, fogFar: 700,
    skyTop: '#9bb7de', skyHor: '#e9e1cf', sat: 1.12, vig: 0.2, shadowExt: 12 },
  fear: { az: 60, el: 52, sky: '#c8d4ee', ground: '#8a8aa0', hemi: 1.4, sun: '#e2e8f8', sunI: 1.3, fog: '#cfd6e6', fogNear: 60, fogFar: 700,
    skyTop: '#7f94c0', skyHor: '#cfd6e6', sat: 1.05, vig: 0.34, shadowExt: 12 },
  gold: { az: 60, el: 52, sky: '#fff0d6', ground: '#b09a78', hemi: 1.4, sun: '#ffe6bd', sunI: 1.3, fog: '#ffe9c6', fogNear: 60, fogFar: 700,
    skyTop: '#ffd9a0', skyHor: '#ffe9c6', sat: 1.1, vig: 0.2, shadowExt: 12 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- posições ----------
const EY = 1.47;
const ARM = [0.3, 0, -4.2], LUC = [-0.75, 0, -5.4];
const eye = (p, dy = 0) => [p[0], 1.42 + dy, p[2]];
const chest = (p) => [p[0], 0.9, p[2] + 0.1];
// operários: duas fileiras ao longo das esteiras
const WORK = [
  ['w1', [-2.5, 0, -2.0]], ['w2', [-2.6, 0, -4.0]], ['w3', [-2.5, 0, -6.0]], ['w4', [-2.6, 0, -8.0]], ['w5', [-2.5, 0, -10.0]],
  ['w6', [2.9, 0, -2.2]], ['w1', [2.9, 0, -4.2]], ['w2', [2.8, 0, -6.2]], ['w3', [2.9, 0, -8.2]], ['w5', [2.8, 0, -10.0]],
];

// ---------- câmeras ----------
const CAMS = {
  hook: [
    { f: 0, pos: [0.3, 1.5, -0.2], look: [0.3, 1.42, -4.2], fov: 36 },
    { f: 60, pos: [0.25, 1.5, -0.3], look: [0.3, 1.42, -4.2], fov: 35.5 },
    { f: 138, pos: [1.6, 1.7, 1.6], look: [0.0, 1.1, -5.5], fov: 46, path: [[0.9, 1.6, 0.4]] },
  ],
  fabrica: [
    { f: 139, pos: [1.6, 1.7, 1.6], look: [0.0, 1.1, -5.5], fov: 46 },
    { f: 200, pos: [-0.6, 1.6, 1.0], look: [0.2, 1.1, -4.6], fov: 44 },
    { f: 252, pos: [0.2, 1.5, 0.5], look: [-0.1, 1.1, -4.6], fov: 44 },
  ],
  grito: [
    { f: 253, pos: [0.2, 1.5, 0.5], look: [-0.1, 1.1, -4.6], fov: 44 },
    { f: 344, pos: [0.3, 1.5, 0.1], look: [-0.1, 1.1, -4.6], fov: 41 },
  ],
  medo: [
    { f: 345, pos: [0.3, 1.4, -0.4], look: [0.3, 1.25, -4.2], fov: 36 },
    { f: 400, pos: [0.3, 1.38, -0.5], look: [0.3, 1.22, -4.2], fov: 34 },
    { f: 418, pos: [-0.4, 1.4, -1.5], look: [-0.7, 1.3, -5.4], fov: 34, ease: 'easeOut' },
    { f: 457, pos: [-0.45, 1.4, -1.6], look: [-0.7, 1.3, -5.4], fov: 33 },
  ],
  dobra: [
    { f: 458, pos: [0.55, 1.5, 0.1], look: [0.3, 1.25, -4.2], fov: 40 },
    { f: 553, pos: [0.4, 1.4, -0.4], look: [0.3, 1.25, -4.2], fov: 32, roll: 3 },
  ],
  trinta: [
    { f: 554, pos: [0.0, 4.6, 4.6], look: [0.0, 0.9, -5.5], fov: 56 },
    { f: 640, pos: [0.0, 3.3, 3.0], look: [0.0, 0.9, -5.0], fov: 52, roll: -2 },
  ],
  queda: [
    { f: 641, pos: [0.3, 1.1, -0.6], look: [0.3, 0.9, -4.2], fov: 42 },
    { f: 692, pos: [0.3, 0.7, -1.0], look: [0.3, 0.8, -4.2], fov: 40, roll: 4 },
  ],
  calor: [
    { f: 693, pos: [0.3, 0.7, -1.0], look: [0.3, 0.8, -4.2], fov: 40, roll: 3 },
    { f: 878, pos: [0.2, 1.3, -0.2], look: [0.3, 1.0, -4.2], fov: 40, roll: 0 },
  ],
  fim: [
    { f: 879, pos: [0.2, 1.3, -0.2], look: [0.3, 1.1, -4.2], fov: 40 },
    { f: 940, pos: [0.3, 1.4, -0.2], look: [0.3, 1.42, -4.2], fov: 34 },
    { f: 1010, pos: [0.0, 2.8, 5.0], look: [0.0, 1.0, -6.0], fov: 55, roll: 2, ease: 'smooth' },
    { f: 1061, pos: [0.3, 1.5, -0.2], look: [0.3, 1.42, -4.2], fov: 32, ease: 'easeOut' },
  ],
};
const KICKS = [{ f: 262, a: 0.05 }, { f: 266, a: 0.04 }, { f: 460, a: 0.05 }, { f: 646, a: 0.07 }, { f: 990, a: 0.03 }];
const _camAt = (f) => {
  const S = _shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { kicks: KICKS });
  c.flash = f >= 693 && f < 702 ? (1 - (f - 693) / 9) * 0.7 : f >= 646 && f < 649 ? 0.25 * (1 - (f - 646) / 3) : 0;
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const _dofAt = (f) => {
  const S = _shotAt(f), C = _camAt(f);
  switch (S.id) {
    case 'hook': return { focus: dist(C.pos, eye(ARM)), cinf: lerp(10, 3, smooth(ramp(f, 60, 138))) };
    case 'fabrica': return { focus: dist(C.pos, eye(ARM)), cinf: 3 };
    case 'grito': return { focus: dist(C.pos, eye(ARM)), cinf: 5 };
    case 'medo': return { focus: f < 410 ? dist(C.pos, chest(ARM)) : dist(C.pos, eye(LUC)), cinf: 9 };
    case 'dobra': return { focus: dist(C.pos, eye(ARM)), cinf: 8 };
    case 'trinta': return { focus: dist(C.pos, eye(ARM)), cinf: 2 };
    case 'queda': return { focus: dist(C.pos, [0.3, 0.9, -4.2]), cinf: 6 };
    case 'calor': return { focus: dist(C.pos, [0.3, 1.0, -4.2]), cinf: 6 };
    case 'fim': return { focus: dist(C.pos, [0.3, 1.2, -4.2]), cinf: lerp(6, 2, smooth(ramp(f, 960, 1061))) };
  }
  return { focus: 10, cinf: 0 };
};

// ---------- estado do mundo ----------
// drop: caixa do Lúcio (0 = nos braços, 1 = no chão); sit: Armando sentado na caixa; hand: ponteiros do relógio
const _worldAt = (f) => ({
  f,
  drop: ramp(f, 256, 263),
  carrying: f < 256,
  sit: f >= 641 && f < 884 ? E.back(ramp(f, 641, 650)) : f >= 884 ? 1 - E.smooth(ramp(f, 884, 896)) : 0,
});
const sitAt = (f) => _worldAt(f).sit;

// ---------- atores ----------
const R = (T, who, o, pos, extra = {}) => ({ is3d: true, id: extra.id || who, who, S: o, x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed) => { const i = idle(f, seed); return { bob: q(i.bob, 3), tilt: q(i.tilt, 1), headTilt: q(i.headTilt, 1), blink: blinkAt(f, seed) }; };
const mood = (f) => (f < 253 ? 'neutral' : f < 693 ? 'fear' : f < 940 ? 'relief' : 'happy');

const _actorsAt = (f, T) => {
  const S = _shotAt(f), out = [];
  const sit = sitAt(f);
  // --- Armando ---
  {
    let expr = 'neutral', L = 'hang', Rr = 'hang', head = 0, look = 0;
    if (f < 56) { expr = 'stern'; L = 'cross'; Rr = 'cross'; }
    else if (f < 139) { expr = f < 100 ? 'squint' : 'shock'; L = 'hip'; Rr = 'hip'; }
    else if (f < 253) { expr = 'angry'; L = 'hip'; Rr = 'point'; head = q(3 * Math.sin(f * 0.8), 1); }
    else if (f < 345) { expr = 'angry'; L = f < 300 ? 'up' : 'hip'; Rr = 'point'; head = q(4 * Math.sin(f * 0.9), 1); look = -0.6; }
    else if (f < 458) { expr = f < 400 ? 'pained' : 'shock'; L = 'belly'; Rr = 'cheek'; head = q(2 * Math.sin(f * 0.5), 1); }
    else if (f < 482) { expr = 'angry'; L = 'up'; Rr = 'point'; head = q(5 * Math.sin(f * 0.9), 1); look = -0.6; }
    else if (f < 641) { expr = f < 554 ? 'pained' : 'shock'; L = 'belly'; Rr = 'belly'; head = q(3 * Math.sin(f * 0.6), 1); }
    else if (f < 693) { expr = 'shock'; L = 'hang'; Rr = 'hang'; }
    else if (f < 816) { expr = f < 770 ? 'pained' : 'relief'; L = 'belly'; Rr = 'hang'; head = q(-3, 1); }
    else if (f < 879) { expr = 'relief'; L = 'belly'; Rr = 'hang'; }
    else if (f < 938) { expr = f < 905 ? 'nervous' : 'smile'; L = 'hang'; Rr = f < 920 ? 'belly' : 'hang'; }
    else { expr = f < 978 ? 'smile' : 'laugh'; L = 'hang'; Rr = 'hang'; head = f >= 978 ? q(4 * Math.sin(f * 0.5), 1) : 0; }
    const y = -0.42 * sit;
    out.push(R(T, 'chefe', { seed: 3, ...life(f, 3), expr, facing: 0, look, L, R: Rr, headTilt: head || life(f, 3).headTilt, blink: expr === 'pained' ? 0 : blinkAt(f, 3), sit, sweat: expr === 'pained' || expr === 'shock' }, [ARM[0], 0, ARM[2]], { id: 'armando' }));
  }
  // --- Lúcio ---
  if (S.id !== 'hook' || f > 100) {
    let expr = 'neutral', L = 'lift', Rr = 'lift';
    if (f >= 256) { expr = 'shock'; L = 'hang'; Rr = 'hang'; }
    if (f >= 300) { expr = 'nervous'; L = 'belly'; Rr = 'cheek'; }
    if (f >= 693) { expr = f < 938 ? 'relief' : 'smile'; L = 'hang'; Rr = 'hang'; }
    if (f >= 978) { expr = 'laugh'; }
    const shake = f >= 300 && f < 693 ? q(2.5 * Math.sin(f * 1.3), 1) : 0;
    out.push(R(T, 'lucio', { sweat: f >= 300 && f < 693, seed: 5, ...life(f, 5), expr, facing: 0, look: 0.6, L, R: Rr, tilt: shake }, LUC));
  }
  // --- operários ---
  WORK.forEach(([who, pos], k) => {
    const seed = 30 + k, m = mood(f);
    const o = m === 'neutral' ? { expr: 'neutral', L: k % 2 ? 'reach' : 'lift', R: 'hang' }
      : m === 'fear' ? { expr: f < 554 ? 'nervous' : 'shock', L: 'cheek', R: 'hang', tilt: q(1.5 * Math.sin(f * 1.1 + k), 1) }
      : m === 'relief' ? { expr: 'relief', L: 'hang', R: 'hang' }
      : { expr: f >= 978 ? 'laugh' : 'smile', L: f >= 978 ? 'belly' : 'hang', R: f >= 978 ? 'point' : 'hang', bob: f >= 978 ? q(Math.abs(Math.sin((f + k * 5) * 0.5)) * 0.03, 3) : 0 };
    out.push(R(T, who, { seed, ...life(f, seed), facing: pos[0] < 0 ? 1 : -1, look: pos[0] < 0 ? 0.4 : -0.4, ...o }, pos, { id: 'w' + k }));
  });
  return out;
};

// ---------- efeitos 2D ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const orb = (p, fill, edge) => { p.ell(300, 500, 90, 90, fill, 16); p.ell(260, 460, 26, 26, '#ffffff', 0); };
const COL = { fear: ['#7fb2ff', '#1b2a5a'], warm: ['#ffd34d', '#6a3f08'] };
const _fxAt = (f, T) => {
  const S = _shotAt(f), out = [];
  const stream = (src, n, kind, speed, tag) => {
    for (let i = 0; i < n; i++) {
      const t = ((f * speed + i / n) % 1), a = src[i % src.length], b = kind === 'fear' ? chest(ARM) : chest(ARM);
      const s0 = kind === 'fear' ? a : a, s1 = b;
      const from = [s0[0], 1.25, s0[2]];
      const pos = lerp3(from, [s1[0], 1.18, s1[2] + 0.15], kind === 'fear' ? t : t);
      pos[1] += Math.sin(t * Math.PI) * 0.35;
      const al = Math.min(1, t * 5, (1 - t) * 5), sc = 0.45 + 0.25 * Math.sin(t * Math.PI);
      const [fill, edge] = COL[kind];
      out.push(FX(`orb${tag}${i}${kind}`, (pp) => orb(pp, fill, edge), [pos[0], pos[1] - 1.07 * sc, pos[2]], sc, { alpha: q(al, 2), order: 6 }));
    }
  };
  const ws = WORK.map(([, p]) => p);
  // medo do Lúcio, depois de todos, indo para o peito do Armando
  if (f >= 345 && f < 458) stream([LUC], 3, 'fear', 0.012, 'a');
  if (f >= 458 && f < 554) stream([LUC, ws[1], ws[6]], 5, 'fear', 0.016, 'b');
  if (f >= 554 && f < 693) stream(ws, 10, 'fear', 0.02, 'c');
  if (f >= 693 && f < 879) stream(ws, 8, 'warm', 0.012, 'd');
  if (f >= 879 && f < 985) stream([...ws.slice(0, 4), LUC], 5, 'warm', 0.016, 'e');
  // fumaça de raiva no grito
  for (const [a, b] of [[253, 300], [458, 482]]) if (f >= a && f < b) {
    const t = q(((f - a) % 12) / 12); const pos = [ARM[0] + 0.05, 1.9, ARM[2] + 0.05];
    out.push(FX('puff' + t, (p) => { p.g.translate(150, 700); T.fxPuff(p, t); }, pos, 0.5));
    out.push(FX('puffB' + t, (p) => { p.g.translate(150, 700); T.fxPuff(p, (t + 0.4) % 1); }, [pos[0] + 0.28, 1.95, pos[2]], 0.4));
  }
  // grito: anel de choque
  for (const a of [262, 464]) if (f >= a && f < a + 10) { const t = q((f - a) / 10); out.push(FX('ring' + a + t, (p) => T.fxRing(p, t), [ARM[0] - 0.4, 1.55, ARM[2] + 0.3], 0.9)); }
  // poeira da queda
  if (f >= 644 && f < 664) { const t = q((f - 644) / 20), k = q(t * 0.6, 2); out.push(FX('dust' + k, (p) => T.fxDust(p, k, '#e8dcc4'), [ARM[0] + 0.5, 0.0, ARM[2] + 0.5], 0.45 + t * 0.3, { alpha: q(0.7 * (1 - t), 2) })); }
  // brilho da virada e do sorriso
  if (f >= 693 && f < 712) { const t = q((f - 693) / 19); out.push(FX('burst' + t, (p) => T.fxBurst(p, t, '#fff3b0'), [ARM[0], 0.95, ARM[2] + 0.2], 0.9)); }
  if (f >= 978 && f < 1010) { const t = q(((f - 978) % 16) / 16); out.push(FX('stars' + t, (p) => T.fxStars(p, t), [ARM[0] + 0.1, 1.9, ARM[2] + 0.1], 0.5)); }
  return out;
};

export const shotAt = (f) => _shotAt(tm(f));
export const camAt = (f) => _camAt(tm(f));
export const dofAt = (f) => _dofAt(tm(f));
export const worldAt = (f) => _worldAt(tm(f));
export const actorsAt = (f, T) => _actorsAt(tm(f), T);
export const fxAt = (f, T) => _fxAt(tm(f), T);

// ---------- legenda + relógio (estilo do canal) ----------
const PH = [[0, 55, "Só por vinte e quatro horas,", "24 HORAS"], [56, 136, "ele sentia tudo o que os outros sentiam.", "SENTIA TUDO"], [138, 169, "Seu Armando,", "ARMANDO"], [169, 233, "chefe de uma fábrica de sapatos,", "CHEFE"], [232, 273, "só sabia gritar.", "GRITAR"], [279, 322, "Ele gritou com o Lúcio,", "GRITOU"], [322, 366, "que derrubou uma caixa.", "DERRUBOU"], [369, 420, "O peito de Armando apertou.", "APERTOU"], [424, 470, "Era o medo do Lúcio.", "MEDO"], [473, 506, "Gritou de novo.", "DE NOVO"], [516, 551, "O aperto dobrou.", "DOBROU"], [556, 592, "Trinta operários,", "TRINTA"], [596, 626, "trinta medos,", "30 MEDOS"], [627, 658, "num peito só.", "UM PEITO"], [661, 700, "Ele caiu sentado.", "CAIU"], [707, 769, "Mas então chegou uma coisa quente.", "QUENTE"], [779, 823, "Era o alívio de todos,", "ALÍVIO"], [824, 879, "porque ele tinha parado de gritar.", "PAROU"], [884, 916, "Armando disse:", "ARMANDO"], [916, 941, "desculpa.", "DESCULPA"], [946, 986, "E, pela primeira vez,", "1ª VEZ"], [989, 1075, "a fábrica inteira sentiu o mesmo sorriso.", "SORRISO"]];
export const overlayAt = (f) => {
  const p = PH.find(([a, b]) => f >= a && f < b) || null;
  const mins = (7 * 60 + (f / TOTAL) * 24 * 60) % (24 * 60);
  const color = f < 345 ? '#ffd23f' : f < 690 ? '#6fb4ff' : '#ffb347';
  return { mins, text: p ? p[2] : '', key: p ? p[3] : '', color, pop: p ? Math.min(1, (f - p[0]) / 5) : 0 };
};
