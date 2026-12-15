// Props de energia para a produção francesa de 09-11 ("Pourquoi l'électricité est-elle si chère en France ?").
// Cada tipo é um objeto físico reconhecível; os estados mudam por tempo absoluto (segundos do áudio).
// Textos: canvas atenuado (abaixo do limiar de bloom 0,92) e userData.textoComposicao para a auditoria.
import * as THREE from 'three';
import { register } from './kit.js';
import { MAP_COUNTRIES } from './mapas-natural-earth.js';

const ATENUA = 0.86;
const C = { navy: '#183a50', blue: '#4a8caf', teal: '#4c9f94', red: '#cf7159', gold: '#e6ba57', paper: '#fff5da', white: '#f2eee4', wood: '#a77952', grey: '#9aa6ab', dark: '#2a3238', green: '#6fa86a', concrete: '#c9c7bf' };
const clamp = (v) => Math.max(0, Math.min(1, v));
const S = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const back = (x) => { x = clamp(x); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const temDOM = () => typeof document !== 'undefined';
const mats = new Map();
function mat(c, extra = {}) { const k = c + JSON.stringify(extra); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...extra })); return mats.get(k); }
const cube = new THREE.BoxGeometry(1, 1, 1);
function box(g, x, y, z, w, h, d, c, extra) { const m = new THREE.Mesh(cube, mat(c, extra)); m.position.set(x, y, z); m.scale.set(w, h, d); g.add(m); return m; }
function cyl(g, x, y, z, r, h, c, seg = 20, r2) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2 ?? r, r, h, seg), mat(c)); m.position.set(x, y, z); g.add(m); return m; }
function ball(g, x, y, z, r, c, seg = 16) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.7)), mat(c)); m.position.set(x, y, z); g.add(m); return m; }
function grp(g, x = 0, y = 0, z = 0) { const q = new THREE.Group(); q.position.set(x, y, z); g.add(q); return q; }
const at = (t, a) => t >= a;
const prog = (t, a, d = 0.6) => S((t - a) / d);

// ---------- texto em canvas (dinâmico por tempo) ----------
function wrapLines(ctx, s, maxW) {
  const out = [];
  for (const para of String(s).split('\n')) {
    let row = '';
    for (const w of para.split(' ')) { const nx = row ? row + ' ' + w : w; if (row && ctx.measureText(nx).width > maxW) { out.push(row); row = w; } else row = nx; }
    out.push(row);
  }
  return out;
}
// textos: string ou [{t, texto}] — o texto vigente é o último com t <= agora (antes do primeiro: o primeiro).
function placa(g, textos, { x = 0, y = 0, z = 0, w = 2, h = 0.6, bg = C.navy, fg = C.white, peso = 800, borda = 0, alinhar = 'center', papel = 'principal', min = 0, fsMax = 1e9, marcas = null } = {}) {
  const lista = typeof textos === 'string' ? [{ t: -1e9, texto: textos }] : textos.slice().sort((a, b) => a.t - b.t);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#dddddd', transparent: bg === 'transparent' }));
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  g.add(mesh);
  const cw = 1024, chh = Math.max(96, Math.round((cw * h) / w));
  mesh.userData.textoComposicao = { texto: lista[0]?.texto || ' ', fontePixels: 40, alturaPixels: chh, papel };
  if (!temDOM()) return { mesh, update() {} };
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = chh;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  mesh.material = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(ATENUA, ATENUA, ATENUA), transparent: bg === 'transparent' });
  let atual = null;
  const mk = (marcas || []).filter((m) => m && m.texto).map((m) => ({ ...m, tipo: m.tipo || 'marca', dur: m.dur ?? 0.45 }));
  const desenhar = (s, us = []) => {
    ctx.clearRect(0, 0, cw, chh);
    if (bg !== 'transparent') { ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, chh); }
    if (borda) { ctx.strokeStyle = fg; ctx.lineWidth = borda; ctx.strokeRect(borda / 2, borda / 2, cw - borda, chh - borda); }
    const linhasBrutas = String(s).split('\n').length;
    let fs = Math.min(chh / (linhasBrutas * 1.25), cw / 4.4, fsMax);
    let lines;
    for (; fs > 18; fs -= 3) { ctx.font = `${peso} ${fs}px "Segoe UI", Arial, sans-serif`; lines = wrapLines(ctx, s, cw * 0.9); if (lines.length * fs * 1.18 <= chh * 0.9 && lines.every((l) => ctx.measureText(l).width <= cw * 0.92)) break; }
    ctx.textBaseline = 'middle'; ctx.textAlign = alinhar;
    const x0 = alinhar === 'left' ? cw * 0.05 : cw / 2;
    const alvos = [];
    mk.forEach((m, k) => { const u = us[k] || 0; if (u <= 0) return; const alvo = m.texto.toLowerCase();
      for (let i = 0; i < lines.length; i++) { const l = lines[i]; const ix = l.toLowerCase().indexOf(alvo); if (ix < 0) continue;
        const lw = ctx.measureText(l).width; const xl = alinhar === 'left' ? x0 : x0 - lw / 2; const px = xl + ctx.measureText(l.slice(0, ix)).width; const ww = ctx.measureText(l.slice(ix, ix + alvo.length)).width;
        alvos.push({ m, u, px, ww, y: chh / 2 + (i - (lines.length - 1) / 2) * fs * 1.18 }); break; } });
    for (const a of alvos) if (a.m.tipo === 'marca') { ctx.fillStyle = a.m.cor || 'rgba(255, 210, 60, 0.62)'; ctx.fillRect(a.px - fs * 0.08, a.y - fs * 0.52, (a.ww + fs * 0.16) * a.u, fs * 1.04); }
    ctx.fillStyle = fg;
    lines.forEach((l, i) => ctx.fillText(l, x0, chh / 2 + (i - (lines.length - 1) / 2) * fs * 1.18));
    for (const a of alvos) { ctx.strokeStyle = a.m.cor || '#d9382c'; ctx.lineCap = 'round';
      if (a.m.tipo === 'circulo') { ctx.lineWidth = Math.max(5, fs * 0.09); ctx.beginPath(); ctx.ellipse(a.px + a.ww / 2, a.y, a.ww / 2 + fs * 0.32, fs * 0.72, -0.04, -Math.PI * 0.6, -Math.PI * 0.6 + Math.PI * 2.08 * a.u); ctx.stroke(); }
      else if (a.m.tipo === 'risco') { ctx.lineWidth = Math.max(6, fs * 0.12); ctx.beginPath(); ctx.moveTo(a.px - fs * 0.1, a.y); ctx.lineTo(a.px - fs * 0.1 + (a.ww + fs * 0.2) * a.u, a.y); ctx.stroke(); }
      else if (a.m.tipo === 'sublinha') { ctx.lineWidth = Math.max(5, fs * 0.1); ctx.beginPath(); ctx.moveTo(a.px, a.y + fs * 0.56); ctx.lineTo(a.px + a.ww * a.u, a.y + fs * 0.56); ctx.stroke(); } }
    tex.needsUpdate = true;
    mesh.userData.textoComposicao = { texto: s, fontePixels: Math.max(min, fs), alturaPixels: chh, papel };
  };
  const update = (t) => { let s = lista[0]?.texto ?? ''; for (const e of lista) if (t >= e.t) s = e.texto;
    const us = mk.map((m) => (s.toLowerCase().includes(m.texto.toLowerCase()) ? Math.round(clamp((t - m.t) / m.dur) * 12) / 12 : 0));
    const chave = s + '|' + us.join(','); if (chave !== atual) { atual = chave; desenhar(s, us); } };
  update(-1e9);
  return { mesh, update };
}

// aparecer com pequeno salto (escala) no instante t
function surgir(o, t0, updates, d = 0.35) {
  const base = o.scale.clone();
  o.userData.entradaComposicao = { inicio: t0, fim: t0 + d + 0.05 };
  updates.push((t) => { const u = back((t - t0) / d); o.visible = t >= t0; o.scale.copy(base).multiplyScalar(Math.max(0.001, t >= t0 + d ? 1 : u)); });
}
function trajeto(o, de, para, t0, d, updates) { updates.push((t) => { const u = S((t - t0) / d); o.position.set(de[0] + (para[0] - de[0]) * u, de[1] + (para[1] - de[1]) * u, de[2] + (para[2] - de[2]) * u); }); }

// ---------- peças ----------
function torreResfriamento(g, x, z, h = 3.2, r = 1.0) {
  const pts = []; for (let i = 0; i <= 12; i++) { const v = i / 12; pts.push(new THREE.Vector2(r * (0.62 + 0.45 * Math.pow(Math.abs(v - 0.62) / 0.62, 1.6)), v * h)); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mat('#d9d6cc', { side: THREE.DoubleSide })); m.position.set(x, 0, z); g.add(m);
  const faixa = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.66, r * 0.66, 0.14, 28, 1, true), mat(C.red, { side: THREE.DoubleSide })); faixa.position.set(x, h * 0.86, z); g.add(faixa);
  return m;
}
function vapor(g, x, z, y0, updates, seed = 0) {
  const puffs = [];
  for (let i = 0; i < 6; i++) { const b = ball(g, x, y0, z, 0.5, '#f4f4f2', 14); b.material = new THREE.MeshStandardMaterial({ color: '#f6f6f3', roughness: 1, transparent: true, opacity: 0.85 }); b.castShadow = false; puffs.push(b); }
  updates.push((t) => puffs.forEach((b, i) => { const u = ((t * 0.18 + i / 6 + seed) % 1); b.position.set(x + Math.sin(u * 3 + i) * 0.25 + u * 0.8, y0 + u * 2.2, z); const s = 0.45 + u * 0.9; b.scale.setScalar(s); b.material.opacity = 0.8 * (1 - u); }));
}
function maison(g, x, z, { w = 1.6, h = 1.2, mur = '#efe2c4', toit = '#c8593a', fenetres = 2 } = {}) {
  const q = grp(g, x, 0, z);
  box(q, 0, h / 2, 0, w, h, w * 0.85, mur);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.82, h * 0.7, 4), mat(toit)); roof.position.y = h + h * 0.35; roof.rotation.y = Math.PI / 4; q.add(roof);
  const wins = [];
  for (let i = 0; i < fenetres; i++) wins.push(box(q, -w * 0.25 + i * (w * 0.5 / Math.max(1, fenetres - 1)), h * 0.55, w * 0.43, w * 0.22, h * 0.28, 0.03, '#59707a'));
  box(q, w * 0.3, h * 0.28, w * 0.43, w * 0.18, h * 0.5, 0.03, C.wood);
  return { q, wins };
}
function allumer(wins, t0, updates) { const on = new THREE.MeshStandardMaterial({ color: '#ffe08a', emissive: '#ffcf57', emissiveIntensity: 0.55 }); const off = wins[0]?.material; updates.push((t) => wins.forEach((w, i) => { w.material = t >= t0 + i * 0.12 ? on : off; })); }
function pylone(g, x, z, h = 3.6) {
  const q = grp(g, x, 0, z);
  for (const s of [-1, 1]) { const leg = box(q, s * 0.28, h / 2, 0, 0.07, h, 0.07, '#7d8790'); leg.rotation.z = s * 0.07; }
  for (let i = 1; i < 5; i++) box(q, 0, (i * h) / 5, 0, 0.6 - i * 0.07, 0.05, 0.05, '#7d8790');
  box(q, 0, h * 0.92, 0, 1.4, 0.07, 0.07, '#7d8790');
  return { q, bras: [[x - 0.65, h * 0.9, z], [x + 0.65, h * 0.9, z]] };
}
function cabo(g, a, b, sag = 0.35, cor = '#3a4045') {
  const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.022, 6, false), mat(cor)); m.castShadow = false; g.add(m);
  return curve;
}
function impulsos(g, curve, t0, updates, n = 4, cor = '#ffd75e', vel = 0.45) {
  const bs = []; for (let i = 0; i < n; i++) { const b = ball(g, 0, 0, 0, 0.09, cor, 10); b.material = new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.6 }); b.castShadow = false; bs.push(b); }
  updates.push((t) => bs.forEach((b, i) => { const on = t >= t0; b.visible = on; if (!on) return; const u = ((t - t0) * vel + i / n) % 1; b.position.copy(curve.getPointAt(u)); }));
}
function eolienne(g, x, z, h, updates, vel = 1.2) {
  const q = grp(g, x, 0, z);
  cyl(q, 0, h / 2, 0, 0.09, h, '#eceae4', 10, 0.05);
  box(q, 0, h, 0.05, 0.18, 0.18, 0.4, '#eceae4');
  const rotor = grp(q, 0, h, 0.28);
  for (let i = 0; i < 3; i++) { const b = box(rotor, 0, 0.75, 0, 0.12, 1.5, 0.03, '#f4f2ec'); const p = grp(rotor); p.add(b); p.rotation.z = (i * Math.PI * 2) / 3; }
  updates.push((t) => { rotor.rotation.z = -t * vel; });
  return q;
}
function solaire(g, x, z, n = 3) { const q = grp(g, x, 0, z); for (let i = 0; i < n; i++) { const p = box(q, (i - (n - 1) / 2) * 0.95, 0.55, 0, 0.88, 0.04, 0.6, '#2c4a73'); p.rotation.x = -0.6; box(q, (i - (n - 1) / 2) * 0.95, 0.27, 0.1, 0.05, 0.5, 0.05, C.grey); } return q; }
function billet(g, texto = '100 €', { w = 2.6, h = 1.25, cor = '#7fb6a4' } = {}) {
  const q = grp(g);
  box(q, 0, 0, 0, w, h, 0.02, cor);
  const p = placa(q, texto, { y: 0, z: 0.012, w: w * 0.9, h: h * 0.82, bg: '#cfe6d9', fg: '#2d5c4e', peso: 900, borda: 18 });
  return { q, p };
}
function pomme(g, x, y, z, cor = '#c94b3c', r = 0.22) { const q = grp(g, x, y, z); ball(q, 0, r, 0, r, cor, 18); box(q, 0, r * 2.05, 0, 0.03, 0.12, 0.03, C.wood); const f = ball(q, 0.06, r * 2.05, 0, 0.05, '#5b9a4a', 8); f.scale.set(1.6, 0.4, 0.8); return q; }
function avion(g, x, y, z, cor = C.white) { const q = grp(g, x, y, z); const b = cyl(q, 0, 0, 0, 0.18, 1.6, cor, 14); b.rotation.z = Math.PI / 2; box(q, 0.05, 0, 0, 0.45, 0.04, 1.8, cor); box(q, -0.7, 0.18, 0, 0.3, 0.32, 0.04, C.red); box(q, -0.7, 0.04, 0, 0.25, 0.03, 0.7, cor); for (let i = 0; i < 5; i++) box(q, 0.45 - i * 0.22, 0.05, 0.18, 0.09, 0.07, 0.01, '#4a6e8a'); return q; }
function monnaie(g, x, y, z, r = 0.16) { const m = cyl(g, x, y, z, r, 0.05, C.gold, 18); return m; }
function main(g, x, y, z, cor = '#f0c7a3', gauche = false) { const q = grp(g, x, y, z); box(q, 0, 0, 0, 0.5, 0.6, 0.22, cor); for (let i = 0; i < 4; i++) box(q, -0.18 + i * 0.12, 0.42, 0, 0.09, 0.3, 0.12, cor); const pouce = box(q, gauche ? 0.3 : -0.3, 0.05, 0, 0.12, 0.3, 0.12, cor); pouce.rotation.z = gauche ? -0.6 : 0.6; box(q, 0, -0.55, 0, 0.42, 0.55, 0.26, '#2c2c36'); box(q, 0, -0.27, 0, 0.5, 0.1, 0.3, C.white); return q; }

// ---------- carte d'Europe (Natural Earth 1:110m, domínio público) ----------
const EUR = { lon: [-11, 32], lat: [35, 61] };
const ESCALA_EUR = 0.17;
const CENTROS = { FRA: [2.3, 46.6], DEU: [10.3, 51.1], ITA: [12.5, 42.8], BEL: [4.6, 50.6], GBR: [-1.8, 52.6], NLD: [5.4, 52.2], ESP: [-3.6, 40.2], CHE: [8.2, 46.8], CZE: [15.4, 49.8], AUT: [14.5, 47.6], POL: [19.4, 52.1], SVK: [19.5, 48.7], HUN: [19.4, 47.2] };
function eurXY(lon, lat) { return [(lon - 10.5) * ESCALA_EUR * Math.cos((48 * Math.PI) / 180), (lat - 48) * ESCALA_EUR]; }
function carteEurope(g, p, updates) {
  const fond = box(g, 0, 2.4, -0.1, 7.4, 4.6, 0.1, '#3d6f86');
  const pays = [];
  for (const c of MAP_COUNTRIES) {
    const keep = c.polys.some((poly) => poly[0].some(([lon, lat]) => lon > EUR.lon[0] && lon < EUR.lon[1] && lat > EUR.lat[0] && lat < EUR.lat[1]));
    if (!keep) continue;
    const m = new THREE.MeshStandardMaterial({ color: '#e8d9b6', roughness: 0.85 });
    const q = grp(g, 0, 2.4, 0);
    for (const poly of c.polys) {
      if (poly[0].length < 4) continue;
      const pts = poly[0].map(([lon, lat]) => { const cl = [Math.max(EUR.lon[0] - 3, Math.min(EUR.lon[1] + 3, lon)), Math.max(EUR.lat[0] - 2, Math.min(EUR.lat[1] + 2, lat))]; const [x, y] = eurXY(...cl); return new THREE.Vector2(x, y); });
      const shape = new THREE.Shape(pts);
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: false });
      const mesh = new THREE.Mesh(geo, m); mesh.castShadow = false; q.add(mesh);
    }
    pays.push({ code: c.code, m, q });
  }
  // recorte: moldura que esconde o que sai do painel
  const moldura = [[0, 4.85, 7.9, 0.5], [0, -0.05, 7.9, 0.5], [-3.95, 2.4, 0.5, 5.4], [3.95, 2.4, 0.5, 5.4]];
  for (const [x, y, w, h] of moldura) box(g, x, y, 0.06, w, h, 0.3, C.navy);
  const destaques = (p.destaques || []).slice();
  updates.push((t) => {
    for (const c of pays) {
      const d = destaques.filter((e) => e.codigo === c.code && t >= e.t).at(-1);
      const on = !!d; c.m.color.set(on ? d.cor || '#f0ba52' : '#e8d9b6'); c.q.position.z = on ? 0.08 : 0;
      c.m.emissive.set(on ? '#33260a' : '#000000');
    }
  });
  for (const r of p.rotulos || []) {
    const [lon, lat] = CENTROS[r.codigo] || [0, 0]; const [x, y] = eurXY(lon, lat);
    const pl = placa(g, r.texto, { x: x + (r.dx || 0), y: 2.4 + y + (r.dy || 0.42), z: 0.25, w: r.w || 1.3, h: 0.32, bg: C.navy, fg: C.white });
    surgir(pl.mesh, r.t, updates); updates.push(pl.update);
  }
  for (const f of p.fleches || []) {
    const [la, pa] = CENTROS[f.de]; const [lb, pb] = CENTROS[f.para];
    const A = eurXY(la, pa), B = eurXY(lb, pb);
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
    const q = grp(g, A[0], 2.4 + A[1], 0.2); q.rotation.z = Math.atan2(dy, dx);
    const corpo = box(q, L / 2, 0, 0, L * 0.82, 0.08, 0.04, f.cor || C.gold); const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 10), mat(f.cor || C.gold)); ponta.rotation.z = -Math.PI / 2; ponta.position.x = L * 0.9; q.add(ponta);
    updates.push((t) => { const u = prog(t, f.t, 0.6); q.visible = t >= f.t; corpo.scale.x = Math.max(0.001, L * 0.82 * u); corpo.position.x = (L * 0.82 * u) / 2; ponta.position.x = Math.max(0.1, L * 0.9 * u); });
  }
  return fond;
}

// ---------- registro ----------
const TIPOS = {
  centrale(g, p, U) { // usina nuclear: torres de resfriamento + reator
    torreResfriamento(g, -1.6, -0.6, 3.4, 1.05); torreResfriamento(g, 0.6, -0.9, 3.4, 1.05);
    cyl(g, 2.5, 0.9, 0.2, 0.75, 1.8, '#cfd3d2', 24); const dome = ball(g, 2.5, 1.8, 0.2, 0.75, '#cfd3d2', 24); dome.scale.y = 0.7;
    box(g, 1.2, 0.6, 0.9, 2.6, 1.2, 1.2, '#b7c2c4');
    if (p.vapeur !== false) { vapor(g, -1.6, -0.6, 3.3, U, 0); vapor(g, 0.6, -0.9, 3.3, U, 0.4); }
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { x: 1.2, y: 1.5, z: 1.52, w: 2.6, h: 0.6 }); U.push(pl.update); }
    if (p.echafaudage) { const q = grp(g, 2.5, 0, 0.2); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) box(q, -0.95 + j * 0.95, 0.5 + i * 0.65, 0.95, 0.05, 0.65, 0.05, C.gold); for (let i = 0; i < 5; i++) box(q, 0, 0.2 + i * 0.65, 0.95, 2, 0.05, 0.06, C.gold); surgir(q, p.em ?? -1, U); }
  },
  chantier(g, p, U) { // torre crescendo (construção dos anos 70)
    const t1 = torreResfriamento(g, 0, 0, 3.4, 1.05); const base = t1.scale.clone();
    U.push((t) => { const u = clamp(S((t - p.em) / ((p.ate ?? p.em + 4) - p.em)) * 0.88 + 0.12); t1.scale.set(base.x, u, base.z); });
    for (let i = 0; i < 2; i++) { const gr = grp(g, -2 + i * 4, 0, -0.5); box(gr, 0, 2.2, 0, 0.18, 4.4, 0.18, C.gold); const arm = box(gr, 0.9, 4.3, 0, 2.4, 0.12, 0.12, C.gold); U.push((t) => { gr.rotation.y = Math.sin(t * 0.5 + i) * 0.4; }); }
  },
  parc(g, p, U) { // dezenas de reatores aparecendo
    const n = p.n ?? 58, cols = 15; const t0 = p.em ?? 0, dur = p.dur ?? 2;
    for (let i = 0; i < n; i++) { const x = (i % cols - (cols - 1) / 2) * 0.68, z = Math.floor(i / cols) * 0.9 - 1.6; const q = grp(g, x, 0, z); cyl(q, 0, 0.3, 0, 0.26, 0.6, '#d4d7d6', 14); const d = ball(q, 0, 0.6, 0, 0.26, '#d4d7d6', 12); d.scale.y = 0.7; surgir(q, t0 + (i / n) * dur, U, 0.25); }
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { y: 3.0, z: 0.3, w: 3.6, h: 0.75 }); U.push(pl.update); surgir(pl.mesh, p.textoEm ?? t0 + dur, U); }
  },
  barrage(g, p, U) {
    box(g, 0, 1.05, -2.6, 7.6, 2.1, 4.2, '#5a9ec0'); // lago atrás do muro
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 2.6, 40, 1, true, -0.5, 1.0), mat(C.concrete, { side: THREE.DoubleSide })); wall.position.set(0, 1.3, -4.4); g.add(wall);
    box(g, 0, 2.65, -0.35, 4.0, 0.14, 0.7, '#b6b3aa');
    const quedas = []; for (let i = 0; i < 3; i++) { const w = box(g, -0.9 + i * 0.9, 0.62, 0.0, 0.32, 1.25, 0.06, '#8fd0ea'); w.castShadow = false; quedas.push(w); }
    box(g, 0, 0.04, 1.6, 7.6, 0.08, 3.0, '#5a9ec0');
    U.push((t) => quedas.forEach((w, i) => { w.scale.x = 0.3 + 0.04 * Math.sin(t * 9 + i); }));
    if (p.texto || p.textos?.length) { const pl = placa(g, p.texto, { x: 0, y: 3.4, z: 0, w: 2.2, h: 0.55 }); U.push(pl.update); }
  },
  reseau(g, p, U) { // linha de alta tensão: usina → torres → casa(s)
    const xs = p.xs || [-4.5, -1.5, 1.5]; const ps = xs.map((x) => pylone(g, x, 0));
    const curves = [];
    for (let i = 0; i < ps.length - 1; i++) for (let k = 0; k < 2; k++) curves.push(cabo(g, ps[i].bras[k], ps[i + 1].bras[k]));
    const casa = maison(g, 3.8, 0.2, { fenetres: 2 });
    const linky = grp(g, 4.75, 0.9, 0.9); box(linky, 0, 0, 0, 0.3, 0.42, 0.12, '#9ccc5a');
    curves.push(cabo(g, ps.at(-1).bras[1], [3.2, 1.25, 0.6], 0.2));
    if (p.em != null) for (const c of curves) impulsos(g, c, p.em, U, 3);
    if (p.lumiere != null) allumer(casa.wins, p.lumiere, U);
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { x: p.tx ?? 0, y: p.ty ?? 4.3, z: 0.2, w: p.tw ?? 3.6, h: 0.6 }); U.push(pl.update); }
  },
  campagne(g, p, U) { // eólicas + painéis + casas espalhadas
    const n = p.n ?? 4; for (let i = 0; i < n; i++) { const e = eolienne(g, -4 + i * 2.2, -1.5 - (i % 2) * 0.6, 2.8 + (i % 2) * 0.4, U, 1 + i * 0.15); surgir(e, (p.em ?? 0) + i * 0.25, U); }
    for (let i = 0; i < 3; i++) { const s = solaire(g, -3 + i * 3, 1.2, 3); surgir(s, (p.solaireEm ?? p.em ?? 0) + i * 0.25, U); }
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { y: 4.4, z: 0, w: 4, h: 0.6 }); U.push(pl.update); }
  },
  centrale_gaz(g, p, U) {
    box(g, 0, 1, 0, 3.2, 2, 1.8, '#a5aeb1'); cyl(g, 1.2, 2.6, -0.4, 0.28, 3.2, '#8d969a', 14);
    for (let i = 0; i < 3; i++) box(g, -1 + i * 0.8, 1.3, 0.91, 0.5, 0.4, 0.02, '#ffd98a', { emissive: '#f2b84a', emissiveIntensity: 0.35 });
    const tubo = cyl(g, -2.6, 0.5, 0.2, 0.2, 2.4, '#e2c25b', 12); tubo.rotation.z = Math.PI / 2;
    const chama = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 12), new THREE.MeshStandardMaterial({ color: '#4fa3ff', emissive: '#2f7fe0', emissiveIntensity: 0.9 })); chama.position.set(-0.4, 0.45, 1.25); g.add(chama);
    const t0 = p.em ?? -1; U.push((t) => { chama.visible = t >= t0; chama.scale.y = 0.85 + 0.15 * Math.sin(t * 13); });
    const pl = placa(g, p.texto || 'GAZ', { x: 0, y: 2.35, z: 0.92, w: 1.6, h: 0.45, bg: C.red }); U.push(pl.update);
  },
  maison(g, p, U) { const m = maison(g, 0, 0, { w: p.w ?? 1.8, h: p.h ?? 1.4, fenetres: 3 }); if (p.lumiere != null) allumer(m.wins, p.lumiere, U); },
  quartier(g, p, U) { // várias casas acendendo às 19 h
    const n = p.n ?? 6; for (let i = 0; i < n; i++) { const m = maison(g, -(n - 1) * 0.85 + i * 1.7, -0.4 - (i % 2) * 0.7, { w: 1.6, h: 1.3, mur: ['#efe2c4', '#e6d0b0', '#dfe6d4'][i % 3], toit: ['#c8593a', '#9b5a43', '#6e7f8c'][i % 3] }); allumer(m.wins, (p.lumiere ?? 0) + i * 0.18, U); }
    if (p.usine) { const f = grp(g, 3.6, 0, -1.8); box(f, 0, 0.9, 0, 2.2, 1.8, 1.4, '#b3bfc4'); cyl(f, 0.7, 2.2, 0, 0.18, 1.2, '#8b979c'); }
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { y: 3.4, z: 0, w: 2.4, h: 0.6 }); U.push(pl.update); surgir(pl.mesh, p.textoEm ?? -1, U); }
  },
  usine(g, p, U) { box(g, 0, 1.1, 0, 3.6, 2.2, 2, '#b3bfc4'); for (let i = 0; i < 4; i++) { const r = box(g, -1.35 + i * 0.9, 2.45, 0, 0.9, 0.5, 2, '#8b979c'); r.rotation.z = 0.35; } const wins = []; for (let i = 0; i < 4; i++) wins.push(box(g, -1.3 + i * 0.86, 1.2, 1.01, 0.6, 0.5, 0.02, '#59707a')); if (p.lumiere != null) allumer(wins, p.lumiere, U); },
  linky(g, p, U) { // medidor com visor
    box(g, 0, 1.6, 0, 1.6, 2.4, 0.5, '#a5d36b'); box(g, 0, 2.5, 0.26, 1.3, 0.25, 0.02, '#7cad48');
    const pl = placa(g, p.textos?.length ? p.textos : (p.texto || 'kVA'), { y: 1.9, z: 0.27, w: 1.25, h: 0.62, bg: '#1d2a22', fg: '#bdf28a', peso: 700 }); U.push(pl.update);
    for (let i = 0; i < 2; i++) box(g, -0.3 + i * 0.6, 0.95, 0.27, 0.32, 0.18, 0.04, C.dark);
    if (p.label !== false) { const l = placa(g, 'LINKY', { y: 2.5, z: 0.275, w: 1.2, h: 0.22, bg: '#7cad48', fg: '#203314' }); U.push(l.update); }
  },
  thermostat(g, p, U) { box(g, 0, 1.6, 0, 1.2, 1.2, 0.2, C.white); const pl = placa(g, p.textos?.length ? p.textos : (p.texto || '19 °C'), { y: 1.66, z: 0.11, w: 0.95, h: 0.62, bg: '#203640', fg: '#ffd27a' }); U.push(pl.update); box(g, 0, 1.15, 0.11, 0.5, 0.12, 0.04, C.grey); },
  radiateur(g, p, U) { for (let i = 0; i < 8; i++) box(g, -0.7 + i * 0.2, 0.75, 0, 0.16, 1.1, 0.25, C.white); box(g, 0, 0.18, 0, 1.7, 0.08, 0.12, C.grey); },
  machine(g, p, U) { box(g, 0, 0.6, 0, 1.1, 1.2, 1, C.white); const hub = cyl(g, 0, 0.55, 0.51, 0.34, 0.04, '#5b7e95', 24); hub.rotation.x = Math.PI / 2; const drum = box(g, 0, 0.55, 0.5, 0.42, 0.06, 0.03, C.white); U.push((t) => { drum.rotation.z = t >= (p.em ?? 1e9) ? (t - p.em) * 9 : 0; }); box(g, 0, 1.08, 0.51, 0.8, 0.12, 0.02, C.grey); },
  ampoule(g, p, U) { // lâmpada pendente; etats [{t,on}]
    cyl(g, 0, 3.6, 0, 0.01, 1.2, C.dark, 6); const b = ball(g, 0, 2.85, 0, 0.26, '#fff3c4', 18); const on = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd36a', emissiveIntensity: 1 }); const off = mat('#d8d6cf');
    const et = (p.etats || [{ t: -1e9, on: true }]).slice().sort((a, b) => a.t - b.t); U.push((t) => { let s = et[0].on; for (const e of et) if (t >= e.t) s = e.on; b.material = s ? on : off; });
  },
  interrupteur(g, p, U) { box(g, 0, 1.4, 0, 0.5, 0.75, 0.08, C.white); const k = box(g, 0, 1.4, 0.06, 0.16, 0.3, 0.06, C.grey); U.push((t) => { k.rotation.x = t >= (p.em ?? 1e9) ? 0.5 : -0.5; }); },
  billet(g, p, U) { // nota de 100 € inteira → pedaços (fatias da mesma textura) que se afastam no corte
    const parts = p.parts || [];
    const w = p.w ?? 5.2, h = p.h ?? 2.4;
    let note = null;
    if (temDOM()) {
      const cv = document.createElement('canvas'); cv.width = 2048; cv.height = Math.round((2048 * h) / w); const x = cv.getContext('2d');
      x.fillStyle = '#cfe6d9'; x.fillRect(0, 0, cv.width, cv.height); x.strokeStyle = '#2d5c4e'; x.lineWidth = 26; x.strokeRect(34, 34, cv.width - 68, cv.height - 68);
      x.globalAlpha = 0.22; for (let i = 0; i < 34; i++) { x.beginPath(); x.arc(cv.width * 0.78, cv.height * 0.5, 30 + i * 16, 0, Math.PI * 2); x.stroke(); } x.globalAlpha = 1;
      x.fillStyle = '#2d5c4e'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = `900 ${Math.round(cv.height * 0.44)}px "Segoe UI", Arial`; x.fillText('100 €', cv.width * 0.5, cv.height * 0.55);
      x.font = `800 ${Math.round(cv.height * 0.1)}px "Segoe UI", Arial`; x.fillText('CENT EUROS', cv.width * 0.5, cv.height * 0.17);
      note = new THREE.CanvasTexture(cv); note.colorSpace = THREE.SRGBColorSpace; note.anisotropy = 4;
    }
    const face = (u0, u1) => { if (!note) return new THREE.MeshBasicMaterial({ color: '#cfe6d9' }); const t = note.clone(); t.repeat.set(u1 - u0, 1); t.offset.set(u0, 0); t.needsUpdate = true; return new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(ATENUA, ATENUA, ATENUA) }); };
    const meta = { texto: '100 €', fontePixels: 300, alturaPixels: 1000 };
    if (!parts.length) { const q = grp(g, 0, h / 2 + 1.0, 0); box(q, 0, 0, 0, w, h, 0.025, '#7fb6a4'); const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.99, h * 0.97), face(0, 1)); m.position.z = 0.014; m.castShadow = false; m.userData.textoComposicao = meta; q.add(m); return; }
    let acc = 0; const tot = parts.reduce((s, x) => s + x.v, 0);
    parts.forEach((pt, i) => {
      const pw = (pt.v / tot) * w; const u0 = acc / w; const cx = -w / 2 + acc + pw / 2; acc += pw;
      const q = grp(g, cx, h / 2 + 1.0, 0);
      box(q, 0, 0, 0, pw - 0.02, h, 0.025, '#7fb6a4');
      const m = new THREE.Mesh(new THREE.PlaneGeometry(pw - 0.03, h * 0.97), face(u0 + 0.003, u0 + pw / w - 0.003)); m.position.z = 0.014; m.castShadow = false; q.add(m);
      if (i === 0) m.userData.textoComposicao = meta;
      const lab = placa(q, pt.textos || pt.label, { y: -h / 2 - 0.42, z: 0.05, w: Math.max(pw, 1.6) - 0.06, h: 0.6, bg: pt.cor || C.navy, fg: C.white });
      U.push(lab.update); lab.mesh.visible = false;
      const dx = (i - (parts.length - 1) / 2) * (p.ecart ?? 0.35);
      U.push((t) => { const u = prog(t, p.coupe ?? 1e9, 0.5); q.position.x = cx + dx * u; q.rotation.z = (i - (parts.length - 1) / 2) * 0.04 * u; lab.mesh.visible = t >= (pt.em ?? 1e9); const hl = pt.hl != null && t >= pt.hl; q.position.y = h / 2 + 1.0 + (hl ? 0.25 : 0); });
    });
    if (p.ciseaux != null) { const c = grp(g, -w / 2 - 0.4, h + 1.3, 0.3); for (const s of [-1, 1]) { const l = box(c, 0.5, 0, 0, 1, 0.08, 0.04, C.grey); l.rotation.z = s * 0.25; } for (const s of [-1, 1]) { const r = cyl(c, -0.15, s * 0.18, 0, 0.13, 0.04, C.red, 14); r.rotation.x = Math.PI / 2; } trajeto(c, [-w / 2 - 0.4, h + 1.3, 0.3], [w / 2 + 0.2, h + 1.3, 0.3], p.ciseaux, Math.max(0.4, (p.coupe ?? p.ciseaux + 1) - p.ciseaux), U); U.push((t) => { c.visible = t >= p.ciseaux - 0.3 && t < (p.coupe ?? p.ciseaux + 1) + 0.6; }); }
  },
  pommes(g, p, U) { // banca: 9 maçãs locais + 1 importada; etiquetas mudam
    box(g, 0, 0.55, 0, 6, 1.1, 1.4, C.wood); box(g, 0, 1.12, 0, 6.2, 0.06, 1.5, '#8c5f3c');
    for (const s of [-1, 1]) box(g, s * 2.9, 1.9, -0.6, 0.1, 1.6, 0.1, C.wood);
    const toldo = box(g, 0, 2.75, -0.2, 6.4, 0.12, 1.8, C.red); toldo.rotation.x = 0.15;
    const n = p.n ?? 9; const t9 = p.em ?? 0;
    for (let i = 0; i < n; i++) { const a = pomme(g, -2.6 + (i % 5) * 0.5, 1.15, -0.25 + Math.floor(i / 5) * 0.45, '#c94b3c'); surgir(a, t9 + i * 0.06, U, 0.25); }
    const tag = placa(g, p.prixLocal || [{ t: -1e9, texto: '1 € / kg' }], { x: -1.6, y: 0.82, z: 0.72, w: 1.7, h: 0.45, bg: C.paper, fg: C.navy }); U.push(tag.update); surgir(tag.mesh, t9, U);
    if (p.importEm != null) {
      const imp = pomme(g, 1.9, 1.15, 0.05, '#e0a43a', 0.27); const de = [7, 4, 0.05];
      trajeto(imp, de, [1.9, 1.15, 0.05], p.importEm, 0.9, U);
      const av = avion(g, 7, 4.2, -0.4); trajeto(av, [8, 4.3, -0.4], [-8, 4.5, -0.4], p.importEm - 0.6, 2.6, U);
      const t2 = placa(g, p.prixImport || [{ t: -1e9, texto: '10 € / kg' }], { x: 1.9, y: 0.82, z: 0.72, w: 1.7, h: 0.45, bg: '#f6d7a2', fg: C.navy }); U.push(t2.update); surgir(t2.mesh, p.importEm + 0.7, U);
    }
    if (p.toutCher != null) { const big = placa(g, p.texteToutCher || 'Tout à 10 € / kg', { x: 0, y: 3.15, z: 0.4, w: 3.6, h: 0.6, bg: C.red, fg: C.white }); U.push(big.update); surgir(big.mesh, p.toutCher, U); }
  },
  avion(g, p, U) { const a = avion(g, 0, 1.5, 0); a.scale.setScalar(2.0); const ap = pomme(g, 0.25, 1.62, 0.36, '#e0a43a', 0.22); const gravata = box(g, 0.25, 1.78, 0.6, 0.07, 0.2, 0.02, C.navy); U.push((t) => { const dy = Math.sin(t * 2) * 0.06; a.position.y = 1.5 + dy; ap.position.y = 1.62 + dy; gravata.position.y = 1.86 + dy; }); if (p.texto || p.textos?.length) { const pl = placa(g, p.texto, { y: 2.9, z: 0, w: 3.0, h: 0.6 }); U.push(pl.update); } },
  ordre_merite(g, p, U) { // usinas acendem em ordem; a última (gás) define o preço de todas
    const tipos = p.tipos || ['NUCLÉAIRE', 'HYDRAULIQUE', 'ÉOLIEN', 'SOLAIRE', 'GAZ'];
    const cores = ['#cfd3d2', '#5a9ec0', '#eceae4', '#2c4a73', '#a5aeb1'];
    tipos.forEach((nome, i) => {
      const x = (i - (tipos.length - 1) / 2) * 1.85; const q = grp(g, x, 0, 0);
      box(q, 0, 0.7, 0, 1.5, 1.4, 1, cores[i]);
      const luz = box(q, 0, 1.6, 0.4, 1.2, 0.12, 0.12, '#59707a'); const on = new THREE.MeshStandardMaterial({ color: '#ffe08a', emissive: '#ffcf57', emissiveIntensity: 0.7 });
      const tl = p.allume?.[i] ?? -1; U.push((t) => { luz.material = t >= tl ? on : mat('#59707a'); });
      const nm = placa(q, nome, { y: 0.55, z: 0.51, w: 1.42, h: 0.38, bg: C.navy, fg: C.white }); U.push(nm.update);
      const prix = placa(q, [{ t: -1e9, texto: p.prix?.[i] ?? '' }, { t: p.alignement ?? 1e9, texto: p.prixFinal ?? '' }], { y: 2.15, z: 0.2, w: 1.5, h: 0.45, bg: i === tipos.length - 1 ? C.red : C.paper, fg: i === tipos.length - 1 ? C.white : C.navy });
      U.push(prix.update); surgir(prix.mesh, tl + 0.1, U);
      if (i === tipos.length - 1) { const ch = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 10), new THREE.MeshStandardMaterial({ color: '#4fa3ff', emissive: '#2f7fe0', emissiveIntensity: 0.9 })); ch.position.set(0, 1.75, 0.55); q.add(ch); U.push((t) => { ch.visible = t >= tl; ch.scale.y = 0.8 + 0.2 * Math.sin(t * 12); }); }
    });
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { y: 3.25, z: 0, w: 5.4, h: 0.55 }); U.push(pl.update); surgir(pl.mesh, p.textoEm ?? -1, U); }
  },
  etiquette(g, p, U) { // etiqueta de preço pendurada num objeto/ampola
    cyl(g, 0, 3.4, 0, 0.012, 0.9, C.dark, 6);
    const q = grp(g, 0, 2.3, 0); const pl = placa(q, p.textos?.length ? p.textos : (p.texto || ''), { w: p.w ?? 3.2, h: p.h ?? 1.3, bg: p.cor || C.paper, fg: C.navy, borda: 12, marcas: p.marcas }); U.push(pl.update);
    U.push((t) => { q.rotation.z = Math.sin(t * 1.6) * 0.04; });
    if (p.fleche) { const up = p.fleche === 'haut'; const a = grp(g, (p.w ?? 3.2) / 2 + 0.6, 2.3, 0.1); box(a, 0, 0, 0, 0.22, 0.9, 0.12, up ? C.red : C.teal); const c = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 12), mat(up ? C.red : C.teal)); c.position.y = up ? 0.65 : -0.65; if (!up) c.rotation.z = Math.PI; a.add(c); surgir(a, p.flecheEm ?? -1, U); }
  },
  panneau(g, p, U) { // placa em cavalete com textos que mudam na fala
    const w = p.w ?? 3.4, h = p.h ?? 1.6; const pes = p.pieds ?? ((p.y ?? 1.4) < 2); const EB = p.estilo === 'B'; // B: moldura escura com filete dourado e pés de metal
    if (pes) for (const s of [-1, 1]) box(g, s * (w / 2 - 0.2), (p.y ?? 1.4) / 2, -0.05, EB ? 0.06 : 0.08, p.y ?? 1.4, EB ? 0.06 : 0.08, EB ? '#22303a' : C.wood);
    box(g, 0, (p.y ?? 1.4) + h / 2, -0.04, w + 0.12, h + 0.12, 0.06, EB ? '#2f4858' : C.wood);
    if (EB) box(g, 0, (p.y ?? 1.4) + h / 2, -0.1, w + 0.3, h + 0.3, 0.03, '#e6ba57'); // atrás da moldura (nunca no plano do texto)
    const pl = placa(g, p.textos?.length ? p.textos : (p.texto || ''), { y: (p.y ?? 1.4) + h / 2, z: 0.0, w, h, bg: p.cor || (EB ? '#fff6e0' : C.paper), fg: p.fg || (EB ? '#2f4858' : C.navy), marcas: p.marcas }); U.push(pl.update);
    if (p.em != null) surgir(pl.mesh, p.em, U);
  },
  calendrier(g, p, U) { box(g, 0, 2, -0.05, 2.4, 2.6, 0.06, C.white); box(g, 0, 3.1, 0, 2.4, 0.45, 0.04, C.red); for (const s of [-1, 1]) cyl(g, s * 0.6, 3.38, 0, 0.05, 0.2, C.grey); const pl = placa(g, p.textos?.length ? p.textos : (p.texto || ''), { y: 1.85, z: 0.0, w: 2.2, h: 1.9, bg: C.white, fg: C.navy, marcas: p.marcas }); U.push(pl.update); if (p.em != null) surgir(pl.mesh, p.em, U); },
  telephone(g, p, U) { const q = grp(g, 0, 1.9, 0); box(q, 0, 0, 0, 1.5, 2.9, 0.14, C.dark); const pl = placa(q, p.textos?.length ? p.textos : (p.texto || ''), { z: 0.075, w: 1.32, h: 2.5, bg: p.cor || '#e9f1f4', fg: C.navy, marcas: p.marcas }); U.push(pl.update); if (p.em != null) { U.push((t) => { q.rotation.z = t >= p.em && t < p.em + 0.4 ? Math.sin((t - p.em) * 60) * 0.03 : 0; }); } },
  tv(g, p, U) { box(g, 0, 0.45, 0, 2.6, 0.9, 0.6, C.wood); const q = grp(g, 0, 2.15, 0); box(q, 0, 0, 0, 3.6, 2.2, 0.12, C.dark); const pl = placa(q, p.textos?.length ? p.textos : (p.texto || ''), { z: 0.065, w: 3.4, h: 2.0, bg: p.cor || '#1f4f6b', fg: C.white, marcas: p.marcas }); U.push(pl.update); },
  ordinateur(g, p, U) { box(g, 0, 0.9, 0.4, 2.8, 0.08, 1.6, C.grey); const q = grp(g, 0, 1.9, -0.35); q.rotation.x = -0.12; box(q, 0, 0, 0, 2.8, 1.8, 0.08, C.dark); const pl = placa(q, p.textos?.length ? p.textos : (p.texto || ''), { z: 0.045, w: 2.6, h: 1.6, bg: '#eef3f5', fg: C.navy }); U.push(pl.update); },
  cumulus(g, p, U) { // chauffe-eau: tanque, visor de temperatura, calcário cresce
    cyl(g, 0, 1.7, 0, 0.85, 3, C.white, 28); const top = ball(g, 0, 3.2, 0, 0.85, C.white, 24); top.scale.y = 0.3; const bot = ball(g, 0, 0.2, 0, 0.85, C.white, 24); bot.scale.y = 0.3;
    const pl = placa(g, p.textos?.length ? p.textos : (p.texto || '55 °C'), { y: 2.2, z: 0.86, w: 1.0, h: 0.5, bg: '#203640', fg: '#ffd27a' }); U.push(pl.update);
    if (p.calcaire != null) { const q = grp(g, 0, 0.8, 0.86); box(q, 0, 0, 0, 1.1, 0.7, 0.02, '#8fb7cc'); const res = box(q, 0, 0, 0.02, 0.8, 0.07, 0.03, C.red); const cal = box(q, 0, 0, 0.03, 0.85, 0.07, 0.035, '#e8e2cf'); const b = cal.scale.clone(); U.push((t) => { const u = prog(t, p.calcaire, p.calcaireDur ?? 2); cal.scale.set(b.x, b.y * (0.2 + 3.5 * u), b.z); cal.visible = u > 0.01; }); }
    for (const s of [-1, 1]) cyl(g, s * 0.3, -0.2, 0, 0.06, 0.4, C.grey, 8);
  },
  tableau(g, p, U) { // quadro elétrico com contator jour/nuit: AUTO, 0, MARCHE FORCÉE
    box(g, 0, 2, -0.05, 2.6, 2.4, 0.2, '#c9d1d6'); box(g, 0, 2, 0.06, 2.4, 2.2, 0.02, '#e6eaec');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { box(g, -1 + i * 0.28, 2.7 - r * 0.62, 0.09, 0.22, 0.42, 0.06, C.white); box(g, -1 + i * 0.28, 2.72 - r * 0.62, 0.13, 0.08, 0.14, 0.04, C.dark); }
    const q = grp(g, 0, 1.25, 0.1); box(q, 0, 0, 0, 1.5, 0.75, 0.08, '#2c4a5e'); const k = box(q, 0, 0.05, 0.07, 0.16, 0.48, 0.08, C.gold);
    const ang = { auto: 0, forcee: -0.9, zero: 0.9 }; const et = (p.etats || [{ t: -1e9, pos: 'auto' }]).slice().sort((a, b) => a.t - b.t);
    U.push((t) => { let s = et[0].pos; let t0 = -1e9; for (const e of et) if (t >= e.t) { s = e.pos; t0 = e.t; } k.rotation.z = (ang[s] ?? 0) * S((t - t0) / 0.25 + (t0 < -1e8 ? 1 : 0)); k.material = mat(s === 'forcee' ? C.red : s === 'auto' ? '#6fbf6a' : C.gold); });
    const lb = placa(g, 'FORCÉE   AUTO   0', { x: 0, y: 0.72, z: 0.12, w: 1.9, h: 0.3, bg: '#2c4a5e', fg: C.white, peso: 800 }); U.push(lb.update);
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { x: -2.75, y: 2.1, z: 0.1, w: 2.4, h: 1.1 }); U.push(pl.update); }
  },
  horloge(g, p, U) { // relógio de 24 h com setores de horas cheias/vazias
    const R = 1.25; const q = grp(g, 0, 2.0, 0);
    const disco = cyl(q, 0, 0, 0, R, 0.1, C.white, 48); disco.rotation.x = Math.PI / 2;
    const hc = p.creuses || [[22, 6]];
    for (let hh = 0; hh < 24; hh++) { const isHC = hc.some(([a, b]) => (a < b ? hh >= a && hh < b : hh >= a || hh < b)); const a0 = Math.PI / 2 - (hh / 24) * Math.PI * 2; const geo = new THREE.CircleGeometry(R * 0.93, 4, a0 - (Math.PI * 2) / 24, (Math.PI * 2) / 24); const m = new THREE.Mesh(geo, mat(isHC ? '#5d7fb3' : '#f0b45c')); m.position.z = 0.06; q.add(m); }
    const centro = cyl(q, 0, 0, 0.08, 0.12, 0.06, C.navy, 16); centro.rotation.x = Math.PI / 2;
    const ponteiro = grp(q, 0, 0, 0.1); box(ponteiro, 0, R * 0.42, 0, 0.08, R * 0.84, 0.03, C.navy);
    U.push((t) => { const h = p.heures ? (() => { let v = p.heures[0][1]; for (const [tt, hh, dur] of p.heures) if (t >= tt) v = hh + 0 * dur; return v; })() : 12; ponteiro.rotation.z = -(h / 24) * Math.PI * 2; });
    for (const [lab, hh] of [['0 h', 0], ['6 h', 6], ['12 h', 12], ['18 h', 18]]) { const a = Math.PI / 2 - (hh / 24) * Math.PI * 2; const pl = placa(q, lab, { x: Math.cos(a) * (R + 0.4), y: Math.sin(a) * (R + 0.4), z: 0.05, w: 0.75, h: 0.38, bg: C.navy, fg: C.white }); U.push(pl.update); }
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { y: 0.32, z: 0.4, w: 4.6, h: 0.55 }); U.push(pl.update); }
  },
  tempo(g, p, U) { // 365 dias: azuis, brancos, vermelhos revelados na fala
    const cols = 31, cs = 0.2; const ordem = []; for (let i = 0; i < 300; i++) ordem.push('b'); for (let i = 0; i < 43; i++) ordem.push('w'); for (let i = 0; i < 22; i++) ordem.push('r');
    const cores = { b: '#3f74c5', w: '#f3f1ea', r: '#d4473b' }; const ems = { b: p.bleu ?? -1, w: p.blanc ?? -1, r: p.rouge ?? -1 };
    box(g, 0, 2.35, -0.06, cols * cs + 0.4, 12 * cs + 0.4, 0.06, C.navy);
    ordem.forEach((k, i) => { const x = ((i % cols) - (cols - 1) / 2) * cs, y = 3.45 - Math.floor(i / cols) * cs; const sq = box(g, x, y, 0, cs * 0.86, cs * 0.86, 0.04, cores[k]); const base = sq.scale.clone(); const t0 = ems[k] + (k === 'b' ? (i / 300) * 1.2 : k === 'w' ? ((i - 300) / 43) * 0.6 : ((i - 343) / 22) * 0.6); U.push((t) => { const u = back((t - t0) / 0.25); sq.visible = t >= t0; sq.scale.copy(base).multiplyScalar(Math.max(0.001, t >= t0 + 0.25 ? 1 : u)); }); });
    for (const r of p.rotulos || []) { const pl = placa(g, r.texto, { x: r.x ?? 0, y: r.y ?? 0.75, z: 0.1, w: r.w ?? 2.4, h: 0.5, bg: r.bg || C.navy, fg: r.fg || C.white }); U.push(pl.update); surgir(pl.mesh, r.t, U); }
  },
  porte(g, p, U) { box(g, 0, 1.6, -0.1, 4, 3.2, 0.2, '#d9c8a8'); box(g, 0, 1.15, 0, 1.25, 2.3, 0.1, '#7a4a2b'); const porta = grp(g, -0.62, 0, 0.06); box(porta, 0.62, 1.15, 0, 1.2, 2.25, 0.08, '#8e5a35'); ball(porta, 1.08, 1.15, 0.06, 0.06, C.gold); U.push((t) => { porta.rotation.y = -1.1 * prog(t, p.ouvre ?? 1e9, 0.6); }); const bell = ball(g, 0.95, 1.3, 0.06, 0.07, C.white); U.push((t) => { bell.scale.setScalar(t >= (p.sonne ?? 1e9) && t < (p.sonne ?? 1e9) + 0.6 ? 1.3 + 0.2 * Math.sin(t * 40) : 1); }); },
  canape(g, p, U) { box(g, 0, 0.45, 0, 3.2, 0.5, 1.2, p.cor || C.teal); box(g, 0, 0.95, -0.5, 3.2, 0.9, 0.3, p.cor || C.teal); for (const s of [-1, 1]) box(g, s * 1.55, 0.7, 0, 0.25, 0.6, 1.2, p.cor || C.teal); },
  millefeuille(g, p, U) { // camadas que aparecem com rótulos (taxas e regras)
    box(g, 0, 0.5, 0, 3.6, 1, 2, C.wood); const couches = p.couches || [];
    couches.forEach((c, i) => { const y = 1.08 + i * 0.32; const q = grp(g, 0, y, 0); box(q, 0, 0, 0, 2.6, 0.14, 1.2, '#f2dba6'); box(q, 0, 0.12, 0, 2.6, 0.1, 1.2, c.cor || '#fff7e3'); const lab = placa(q, c.texte, { x: 2.35, y: 0.05, z: 0.1, w: 1.9, h: 0.3, bg: c.bg || C.navy, fg: C.white }); U.push(lab.update); surgir(q, c.t ?? -1, U); });
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { y: 1.3 + couches.length * 0.32 + 0.7, z: 0, w: 3.6, h: 0.55 }); U.push(pl.update); if (p.textoEm != null) surgir(pl.mesh, p.textoEm, U); }
  },
  pile(g, p, U) { // blocos empilhados com rótulos; TVA pode cobrir todos
    const blocs = p.blocs || []; let y = 0;
    blocs.forEach((b) => { const h = b.h ?? 0.6; const q = grp(g, b.x ?? 0, y + h / 2, 0); box(q, 0, 0, 0, b.w ?? 2.6, h, 1, b.cor || C.teal); const lab = placa(q, b.texte, { z: 0.505, w: (b.w ?? 2.6) - 0.1, h: Math.min(h - 0.06, 0.5), bg: b.cor || C.teal, fg: C.white }); U.push(lab.update); if (b.t != null) { q.userData.entradaComposicao = { inicio: b.t, fim: b.t + 0.5 }; trajeto(q, [b.x ?? 0, y + h / 2 + 3, 0], [b.x ?? 0, y + h / 2, 0], b.t, 0.45, U); U.push((t) => { q.visible = t >= b.t; }); } y += h; });
    if (p.couverture) { const cv = p.couverture; const q = grp(g, 0, 0, 0); const capa = box(q, 0, y / 2 + 0.05, 0.56, (p.largeur ?? 2.9), y + 0.2, 0.06, cv.cor || '#b05ad1', { transparent: true, opacity: 0.45 }); capa.castShadow = false; const lab = placa(q, cv.texte, { y: y + 0.45, z: 0.6, w: 2.8, h: 0.5, bg: cv.cor || '#8a3fb0', fg: C.white }); U.push(lab.update); U.push((t) => { const u = prog(t, cv.t, 0.6); q.visible = t >= cv.t; capa.scale.y = Math.max(0.001, (y + 0.2) * u); capa.position.y = ((y + 0.2) * u) / 2; lab.mesh.visible = u > 0.95; }); }
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { y: Math.min(y + 0.75, 3.45), z: 0.6, w: 3.8, h: 0.55 }); U.push(pl.update); if (p.textoEm != null) surgir(pl.mesh, p.textoEm, U); }
  },
  mains(g, p, U) { // truque do mágico: direita mostra a baixa, esquerda recolhe as moedas
    box(g, 0, 0.5, 0, 6, 1, 1.6, '#3a2f4a'); box(g, 0, 1.02, 0, 6.1, 0.05, 1.7, '#5a3f78');
    const d = main(g, 2, 2.3, 0.3); const pl = placa(g, p.signe || '−15 %', { x: 2, y: 3.35, z: 0.45, w: 1.6, h: 0.7, bg: C.teal, fg: C.white }); U.push(pl.update);
    U.push((t) => { const u = prog(t, p.droite ?? -1, 0.5); d.position.y = 1.5 + 0.8 * u; pl.mesh.position.y = 2.55 + 0.8 * u; pl.mesh.visible = t >= (p.droite ?? -1); d.rotation.z = Math.sin(t * 3) * 0.05 * u; });
    const e = main(g, -2.4, 1.6, 0.3, '#f0c7a3', true); const coins = []; for (let i = 0; i < 5; i++) coins.push(monnaie(g, -1 + i * 0.32, 1.1, 0.4));
    U.push((t) => { const u = prog(t, p.gauche ?? 1e9, 0.9); e.position.x = -2.4 + 1.2 * Math.sin(u * Math.PI); coins.forEach((c, i) => { const v = clamp(u * 1.6 - i * 0.12); c.position.set(-1 + i * 0.32 + (-2.6 - (-1 + i * 0.32)) * v, 1.1 + Math.sin(v * Math.PI) * 0.9, 0.4); c.visible = v < 0.98; }); });
  },
  casino(g, p, U) { box(g, 0, 0.5, 0, 6, 1, 2.6, '#1f6b45'); box(g, 0, 1.02, 0, 6.2, 0.06, 2.8, '#7a4a2b'); const roue = cyl(g, -1.8, 1.18, -0.2, 0.9, 0.2, '#6a2b2b', 36); const ray = []; for (let i = 0; i < 12; i++) { const r = box(g, -1.8, 1.3, -0.2, 0.06, 0.04, 0.85, i % 2 ? C.red : C.dark); ray.push([r, i]); } U.push((t) => ray.forEach(([r, i]) => { r.rotation.y = t * 2.5 + (i * Math.PI) / 6; })); for (let s = 0; s < 4; s++) for (let k = 0; k < 5; k++) cyl(g, 0.6 + s * 0.6, 1.08 + k * 0.06, 0.2, 0.2, 0.05, [C.red, C.gold, C.blue, C.white][s], 16); if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { y: 2.6, z: 0, w: 3.8, h: 0.6 }); U.push(pl.update); if (p.textoEm != null) surgir(pl.mesh, p.textoEm, U); } },
  boulangerie(g, p, U) { // vitrine sem forno; pão do vizinho + fita + desconto
    box(g, 0, 0.6, 0, 4.2, 1.2, 1.4, '#d8b483'); box(g, 0, 1.24, 0, 4.4, 0.08, 1.5, C.white);
    const four = grp(g, -3.2, 0, -0.6); box(four, 0, 1, 0, 1.4, 2, 1, '#6d6d6d'); box(four, 0, 1.1, 0.51, 1, 0.7, 0.02, C.dark); const x1 = box(four, 0, 1.1, 0.55, 1.4, 0.12, 0.03, C.red); x1.rotation.z = 0.7; const x2 = box(four, 0, 1.1, 0.55, 1.4, 0.12, 0.03, C.red); x2.rotation.z = -0.7; surgir(x1, p.sansFour ?? -1, U); surgir(x2, p.sansFour ?? -1, U);
    const pain = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.1, 4, 12), mat('#d99a4e')); pain.rotation.z = Math.PI / 2; g.add(pain); trajeto(pain, [5, 1.5, 0], [0, 1.5, 0], p.pain ?? -1, 0.9, U); U.push((t) => { pain.visible = t >= (p.pain ?? -1); });
    const ruban = grp(g, 0, 1.75, 0.1); box(ruban, 0, 0, 0, 0.12, 0.1, 0.5, C.red); for (const s of [-1, 1]) { const l = box(ruban, s * 0.18, 0.06, 0.2, 0.3, 0.16, 0.04, C.red); l.rotation.z = s * 0.5; } surgir(ruban, p.ruban ?? 1e9, U);
    const pl = placa(g, p.remise || '−10 %', { x: 1.8, y: 2.2, z: 0.3, w: 1.2, h: 0.55, bg: C.gold, fg: C.navy }); U.push(pl.update); surgir(pl.mesh, p.remiseEm ?? 1e9, U);
    if (p.prix) { const pp = placa(g, p.prix, { x: -1.8, y: 2.2, z: 0.3, w: 1.6, h: 0.5, bg: C.paper, fg: C.navy }); U.push(pp.update); surgir(pp.mesh, p.prixEm ?? -1, U); }
  },
  pieces(g, p, U) { // moedas de origem para destino
    const n = p.n ?? 8, de = p.de || [-3, 1.5, 0], para = p.para || [3, 1.5, 0];
    for (let i = 0; i < n; i++) { const c = monnaie(g, de[0], de[1], de[2]); c.rotation.x = Math.PI / 2; const t0 = (p.em ?? 0) + i * 0.12; U.push((t) => { const u = S((t - t0) / 0.8); c.visible = t >= t0; c.position.set(de[0] + (para[0] - de[0]) * u, de[1] + (para[1] - de[1]) * u + Math.sin(u * Math.PI) * 1.1, de[2] + (para[2] - de[2]) * u); c.rotation.y = t * 6; }); }
  },
  bouclier(g, p, U) { const q = grp(g, 0, 2, 0); const sh = new THREE.Shape(); sh.moveTo(0, 1.3); sh.lineTo(1.1, 0.9); sh.lineTo(0.95, -0.4); sh.quadraticCurveTo(0.6, -1.1, 0, -1.4); sh.quadraticCurveTo(-0.6, -1.1, -0.95, -0.4); sh.lineTo(-1.1, 0.9); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }), mat('#4a7fb3')); q.add(m); const pl = placa(q, p.texto || 'BOUCLIER', { y: 0.1, z: 0.22, w: 1.7, h: 0.45, bg: '#4a7fb3', fg: C.white }); U.push(pl.update); surgir(q, p.em ?? -1, U); },
  fleche(g, p, U) { const up = p.sens !== 'bas'; const q = grp(g, 0, 2, 0); box(q, 0, 0, 0, 0.5, 2, 0.3, p.cor || (up ? C.red : C.teal)); const c = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.95, 4), mat(p.cor || (up ? C.red : C.teal))); c.rotation.y = Math.PI / 4; c.position.y = up ? 1.4 : -1.4; if (!up) c.rotation.x = Math.PI; q.add(c); if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { y: 2.0, z: 0.32, w: 2.6, h: 0.55 }); U.push(pl.update); surgir(pl.mesh, p.em ?? -1, U); }
    surgir(q, p.corpoEm ?? p.em ?? -1, U); // corpoEm: a seta já está no corte; na palavra (em) entra o rótulo e a seta dá um tranco no sentido dela
    if (p.corpoEm != null && p.em != null) U.push((t) => { q.position.y = 2 + (up ? 1 : -1) * 0.35 * Math.sin(prog(t, p.em, 0.5) * Math.PI); }); },
  jauge(g, p, U) { // termômetro de preço com limiar; ponteiro sobe até o valor sem cruzar o limiar
    box(g, 0, 2.2, -0.05, 1.2, 3.6, 0.1, C.white); const tube = box(g, 0, 2.2, 0.02, 0.32, 3.2, 0.06, '#e3e7e8'); const fill = box(g, 0, 0.6, 0.06, 0.26, 0.1, 0.06, C.red);
    const seuil = box(g, 0, 3.4, 0.1, 1.1, 0.08, 0.08, C.gold); const ls = placa(g, p.seuilTexte || 'seuil', { x: 1.5, y: 3.4, z: 0.1, w: 1.8, h: 0.4, bg: C.gold, fg: C.navy }); U.push(ls.update);
    U.push((t) => { const u = prog(t, p.em ?? 0, 1.2) * (p.niveau ?? 0.55); fill.scale.y = Math.max(0.05, 3.1 * u); fill.position.y = 0.65 + (3.1 * u) / 2; });
    if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { x: -1.9, y: 1.2, z: 0.1, w: 2, h: 0.55 }); U.push(pl.update); if (p.textoEm != null) surgir(pl.mesh, p.textoEm, U); }
  },
  parking(g, p, U) { box(g, 0, 0.01, 0, 8, 0.02, 3.4, '#5b5f63'); for (const x of [-3.9, 0, 3.9]) box(g, x, 0.03, 0, 0.1, 0.02, 3.2, C.white); const l1 = placa(g, 'CAMION', { x: -1.95, y: 0.04, z: 1.2, w: 2, h: 0.5, bg: '#5b5f63', fg: C.white }); l1.mesh.rotation.x = -Math.PI / 2; U.push(l1.update); const car = grp(g, -1.95, 0, -0.2); box(car, 0, 0.45, 0, 1.4, 0.6, 0.9, '#e4b44a'); box(car, -0.1, 0.9, 0, 0.8, 0.4, 0.85, '#e4b44a'); for (const sx of [-0.45, 0.45]) for (const sz of [-0.45, 0.45]) { const w = cyl(car, sx, 0.2, sz, 0.18, 0.12, C.dark, 12); w.rotation.x = Math.PI / 2; } trajeto(car, [6, 0, -0.2], [-1.95, 0, -0.2], p.em ?? -1, 1.2, U); const tr = grp(g, 3.2, 0, -3); box(tr, 0, 1.2, 0, 3.4, 2, 1.4, C.grey); box(tr, 2.1, 0.9, 0, 1, 1.4, 1.4, C.blue); if (p.texto || p.textos?.length) { const pl = placa(g, p.textos?.length ? p.textos : p.texto, { y: 2.8, z: 0, w: 3.6, h: 0.55 }); U.push(pl.update); if (p.textoEm != null) surgir(pl.mesh, p.textoEm, U); } },
  table(g, p, U) { box(g, 0, 1, 0, p.w ?? 4.4, 0.12, p.d ?? 2, C.wood); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, sx * ((p.w ?? 4.4) / 2 - 0.2), 0.5, sz * ((p.d ?? 2) / 2 - 0.2), 0.12, 1, 0.12, '#7a5236'); },
  facture(g, p, U) { // fatura deitada sobre a mesa (vista de cima) com total e marca
    const q = grp(g, 0, 1.075, 0); q.rotation.x = -Math.PI / 2 + (p.incl ?? 0.35);
    box(q, 0, 0, -0.01, 2.2, 2.9, 0.02, '#dcd7cc');
    const head = placa(q, p.titre || 'FACTURE D’ÉLECTRICITÉ', { y: 1.22, z: 0.01, w: 2.1, h: 0.36, bg: '#2f6f9f', fg: C.white }); U.push(head.update);
    (p.lignes || []).forEach((l, i) => { const pl = placa(q, l, { y: 0.75 - i * 0.34, z: 0.01, w: 2.0, h: 0.28, bg: C.white, fg: '#40535c', peso: 600, alinhar: 'left' }); U.push(pl.update); });
    const tot = placa(q, p.total || [{ t: -1e9, texto: 'TOTAL À PAYER' }], { x: 0.25, y: -1.15, z: 0.012, w: 1.6, h: 0.42, bg: '#fff2c9', fg: C.navy }); U.push(tot.update);
    if (p.cercle != null) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 40), mat(C.red)); ring.scale.set(1.45, 0.5, 1); ring.position.set(0.25, -1.15, 0.03); q.add(ring); U.push((t) => { ring.visible = t >= p.cercle; ring.scale.set(1.45 * prog(t, p.cercle, 0.4), 0.5 * prog(t, p.cercle, 0.4), 1); }); }
    if (p.pose != null) { const r0 = -0.98, r1 = -Math.PI / 2 + (p.incl ?? 0); q.userData.entradaComposicao = { inicio: p.pose - 0.7, fim: p.pose + 0.05 }; U.push((t) => { const u = S((t - (p.pose - 0.7)) / 0.7); q.position.set(0, 1.97 + (1.075 - 1.97) * u, 0.5 * (1 - u)); q.rotation.x = r0 + (r1 - r0) * u; }); }
  },
  lettre(g, p, U) { const q = grp(g, 0, 2, 0); box(q, 0, 0, 0, 2.8, 1.8, 0.04, C.paper); const f = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.8, 4), mat('#efe2c0')); f.rotation.set(Math.PI, Math.PI / 4, 0); f.scale.set(1.28, 1, 0.02); f.position.set(0, 0.5, 0.03); q.add(f); const pl = placa(q, p.textos?.length ? p.textos : (p.texto || ''), { y: -0.25, z: 0.035, w: 2.4, h: 0.8, bg: C.paper, fg: C.navy }); U.push(pl.update); if (p.em != null) surgir(q, p.em, U); },
  famille_pieces(g, p, U) { // porquinho/pote das famílias financiando a obra
    const pot = cyl(g, 0, 0.7, 0, 0.8, 1.4, '#e3a3b0', 24); const pl = placa(g, p.texto || '', { y: 1.9, z: 0.6, w: 2.2, h: 0.45 }); U.push(pl.update);
  },
  levier(g, p, U) { // quatro alavancas numeradas que descem na fala
    const n = p.n ?? 4; box(g, 0, 0.4, 0, n * 1.6 + 0.6, 0.8, 1.2, C.navy);
    for (let i = 0; i < n; i++) { const q = grp(g, -((n - 1) * 1.6) / 2 + i * 1.6, 0.85, 0); const bar = box(q, 0, 0.8, 0, 0.14, 1.6, 0.14, C.grey); const knob = ball(q, 0, 1.6, 0, 0.22, [C.teal, C.gold, C.blue, C.red][i % 4]); const lab = placa(g, p.labels?.[i] || String(i + 1), { x: q.position.x, y: 0.45, z: 0.61, w: 1.4, h: 0.5, bg: C.navy, fg: C.white }); U.push(lab.update); const tl = p.em?.[i] ?? 1e9; U.push((t) => { q.rotation.x = -0.7 * prog(t, tl, 0.4) + 0.35; }); }
  },
  pompe(g, p, U) { box(g, 0, 0.6, 0, 1.4, 1.2, 0.6, C.white); const f = cyl(g, 0, 0.6, 0.31, 0.42, 0.04, C.grey, 20); f.rotation.x = Math.PI / 2; const hel = box(g, 0, 0.6, 0.34, 0.75, 0.08, 0.02, C.dark); U.push((t) => { hel.rotation.z = t * 8; }); },
  voiture(g, p, U) { const car = grp(g); box(car, 0, 0.55, 0, 2.6, 0.7, 1.3, '#4a8caf'); box(car, -0.2, 1.1, 0, 1.5, 0.5, 1.2, '#4a8caf'); for (const sx of [-0.85, 0.85]) for (const sz of [-0.62, 0.62]) { const w = cyl(car, sx, 0.25, sz, 0.25, 0.15, C.dark, 14); w.rotation.x = Math.PI / 2; } const borne = grp(g, 2.2, 0, 0); box(borne, 0, 0.8, 0, 0.5, 1.6, 0.4, '#5fb36b'); const cab = cabo(g, [2.1, 1.1, 0.2], [1.3, 0.8, 0.5], 0.3, C.dark); if (p.em != null) impulsos(g, cab, p.em, U, 2); },
  arbre_tombe(g, p, U) { const q = grp(g, -1, 0, 0); cyl(q, 0, 1.3, 0, 0.18, 2.6, '#7a5236', 10); ball(q, 0, 2.8, 0, 0.9, '#5b9a4a'); U.push((t) => { q.rotation.z = -1.2 * prog(t, p.em ?? 1e9, 0.9); }); const ps = pylone(g, 1.5, 0); const c = cabo(g, ps.bras[0], [-3.5, 2.2, 0], 0.5); },
  bougie(g, p, U) { cyl(g, 0, 0.5, 0, 0.12, 1, C.white, 12); const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.25, 10), new THREE.MeshStandardMaterial({ color: '#ffb84a', emissive: '#ff9a2a', emissiveIntensity: 0.9 })); f.position.y = 1.15; g.add(f); U.push((t) => { f.scale.y = 0.9 + 0.1 * Math.sin(t * 15); }); },
  soupe(g, p, U) { const b = cyl(g, 0, 0.18, 0, 0.45, 0.36, C.white, 20, 0.6); box(g, 0, 0.34, 0, 0.9, 0.02, 0.9, '#d98c3e'); },
  plaid(g, p, U) { const q = box(g, 0, 0.62, 0.05, 2.4, 0.08, 1.3, '#b44c4c'); q.rotation.x = -0.2; for (let i = 0; i < 4; i++) box(g, -0.9 + i * 0.6, 0.67, 0.05, 0.08, 0.09, 1.3, '#e9d7b8'); },
  europe(g, p, U) { carteEurope(g, p, U); },
  pot(g, p, U) { // caixa/pote com moedas e rótulo, pode ficar vazio
    const n = p.n ?? 0; box(g, 0, 0.6, 0, 1.6, 1.2, 1.2, '#b08a5a'); for (let i = 0; i < n; i++) monnaie(g, -0.4 + (i % 4) * 0.27, 1.25 + Math.floor(i / 4) * 0.06, 0);
    const pl = placa(g, p.textos?.length ? p.textos : (p.texto || ''), { y: 1.8, z: 0.2, w: 2.2, h: 0.5, bg: p.cor || C.navy, fg: C.white }); U.push(pl.update); if (p.em != null) surgir(pl.mesh, p.em, U);
  },
  pommes_import(g, p, U) { TIPOS.pommes(g, p, U); },
  cuisine(g, p, U) { // bancada, armários e geladeira sem texto
    for (let i = 0; i < 7; i++) { box(g, -4.5 + i * 1.5, 1, -4, 1.45, 2, 1, C.teal); box(g, -4.5 + i * 1.5, 2.08, -3.8, 1.5, 0.12, 1.4, C.white); box(g, -4.5 + i * 1.5, 3.4, -4.2, 1.4, 1.3, 0.6, '#e9d9b8'); }
    box(g, -6.4, 1.6, -3.6, 1.6, 3.2, 1.4, '#f2f2ee'); box(g, -5.7, 1.9, -2.88, 0.06, 0.8, 0.06, C.grey);
  },
  chaise(g, p, U) { box(g, 0, 0.45, 0, 0.6, 0.06, 0.6, C.wood); box(g, 0, 0.85, -0.28, 0.6, 0.8, 0.06, C.wood); for (const sx of [-0.25, 0.25]) for (const sz of [-0.25, 0.25]) box(g, sx, 0.22, sz, 0.05, 0.45, 0.05, '#7a5236'); },
  poele(g, p, U) { cyl(g, 0, 0.6, 0, 0.45, 1.0, C.dark, 18); cyl(g, 0, 2.2, 0, 0.1, 2.2, C.dark, 10); const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 10), new THREE.MeshStandardMaterial({ color: '#ff9a2a', emissive: '#ff7a1a', emissiveIntensity: 0.9 })); f.position.set(0, 0.55, 0.42); g.add(f); U.push((t) => { f.visible = t >= (p.em ?? -1); f.scale.y = 0.85 + 0.15 * Math.sin(t * 11); }); box(g, 0, 0.5, 0.44, 0.45, 0.4, 0.02, '#3b2a20'); },
};

register('objet_energie', {
  category: 'dados',
  label: 'Objetos de energia (França 09-11)',
  description: 'Usinas, rede, medidor Linky, termostato, cumulus, quadro elétrico, relógio HP/HC, calendário Tempo, nota de 100 € dividida, maçãs/mercado, ordem de mérito, mapa da Europa, truque do mágico, cassino, padaria sem forno, pilhas de taxas. Estados por tempo absoluto.',
  animationKinds: ['transformação'],
  params: {
    estilo: ['A', 'identidade visual do vídeo: A | B'],
    tipo: ['centrale', Object.keys(TIPOS).join(' | ')],
    texto: ['', 'texto fixo'], textos: [[], '[{t, texto}] textos que mudam na fala'],
    em: [null, 'instante principal'], ate: [null, 'fim de um processo'],
    vapeur: [true, 'vapor das torres'], echafaudage: [false, 'andaime de reparo'], n: [null, 'quantidade'], dur: [null, 'duração'], textoEm: [null, 'entrada do texto'],
    lumiere: [null, 'janelas acendem'], usine: [false, 'fábrica no bairro'], xs: [null, 'torres'], tx: [null, 'x do texto'], ty: [null, 'y do texto'], tw: [null, 'largura do texto'],
    solaireEm: [null, ''], etats: [null, 'estados [{t,on|pos}]'], parts: [null, 'billet: [{v,label|textos,em,cor,hl}]'], coupe: [null, 'billet: corte'], ciseaux: [null, 'billet: tesoura'], ecart: [null, ''], w: [null, ''], h: [null, ''], y: [null, ''],
    prixLocal: [null, ''], prixImport: [null, ''], importEm: [null, ''], toutCher: [null, ''], texteToutCher: [null, ''],
    tipos: [null, ''], allume: [null, ''], prix: [null, ''], prixFinal: [null, ''], alignement: [null, ''], fleche: [null, 'haut | bas'], flecheEm: [null, ''], cor: [null, ''], fg: [null, ''],
    calcaire: [null, ''], calcaireDur: [null, ''], creuses: [null, '[[de,ate]] horas'], heures: [null, '[[t,hora]]'], bleu: [null, ''], blanc: [null, ''], rouge: [null, ''], rotulos: [null, ''],
    ouvre: [null, ''], sonne: [null, ''], couches: [null, ''], blocs: [null, ''], couverture: [null, ''], largeur: [null, ''], signe: [null, ''], droite: [null, ''], gauche: [null, ''],
    sansFour: [null, ''], pain: [null, ''], ruban: [null, ''], remise: [null, ''], remiseEm: [null, ''], prixEm: [null, ''], de: [null, ''], para: [null, ''],
    sens: [null, 'haut | bas'], niveau: [null, ''], seuilTexte: [null, ''], titre: [null, ''], lignes: [null, ''], total: [null, ''], cercle: [null, ''], pose: [null, ''], incl: [null, ''],
    label: [null, ''], labels: [null, ''], marcas: [null, '[{texto, t, tipo: marca|circulo|sublinha, cor?}] destaques animados no texto'], pieds: [null, 'panneau: pés (padrão: só se y < 2)'], d: [null, ''], destaques: [null, 'europe: [{t,codigo,cor}]'], fleches: [null, 'europe: [{t,de,para,cor}]'],
  },
  make(g, p) {
    const U = [];
    const f = TIPOS[p.tipo];
    if (!f) throw new Error(`objet_energie: tipo "${p.tipo}" inexistente`);
    f(g, p, U);
    if (['cuisine'].includes(p.tipo)) g.userData.apoio = true; // cenário de fundo: não conta como sobreposição
    if (U.length) { g.userData.update = (t) => { for (const u of U) u(t); }; g.userData.update(-1e9); }
  },
});

// ajudantes reaproveitados por outros pacotes de objetos (ex.: dane_cz.js)
export { placa, surgir, trajeto, box, cyl, ball, grp, mat, prog, S as suave, clamp, back, temDOM, ATENUA, C as CORES, monnaie, maison, carteEurope, CENTROS };
