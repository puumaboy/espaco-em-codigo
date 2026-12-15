// Animações literais por palavra (revisão do usuário em 09-11: "interpretar o SRT de verdade").
// rebanho × gente, colheitadeira, grãos caindo no caminhão, pratos que se multiplicam, silos, tela da bolsa com gráfico vivo,
// moeda que troca (R$ → US$) e dispara, sequência de itens (milho → trigo → batata…) que entram e saem e podem disparar,
// X vermelho que carimba, contador de número, camadas. Estados por tempo absoluto.
import * as THREE from 'three';
import { register } from './kit.js';
import { placa, surgir, box, cyl, ball, grp, mat, prog, suave, clamp, back, temDOM, ATENUA, CORES as C } from './energia_fr.js';

const txt = (v) => (Array.isArray(v) ? v : [{ t: -1e9, texto: v || '' }]);
const lerp = (a, b, k) => a + (b - a) * k;

// ---------- modelos simples e reconhecíveis ----------
function vaca(g, x, z, s = 0.55, cor = '#f2eee4') {
  const q = grp(g, x, 0, z); q.scale.setScalar(s);
  box(q, 0, 1.0, 0, 1.8, 0.85, 0.8, cor); box(q, 1.05, 1.15, 0, 0.5, 0.5, 0.5, cor); box(q, 1.32, 1.05, 0, 0.12, 0.25, 0.4, '#e8b8a8');
  box(q, -0.3, 1.2, 0.41, 0.5, 0.4, 0.01, '#3a3a3a'); box(q, 0.4, 0.9, -0.41, 0.4, 0.35, 0.01, '#3a3a3a');
  for (const xx of [-0.7, 0.7]) for (const zz of [-0.28, 0.28]) box(q, xx, 0.35, zz, 0.14, 0.7, 0.14, '#e8e2d4');
  return q;
}
function pessoa(g, x, z, cor) { const q = grp(g, x, 0, z); cyl(q, 0, 0.45, 0, 0.2, 0.9, cor, 10); ball(q, 0, 1.08, 0, 0.18, '#e2b898', 12); return q; }
function item(g, tipo) {
  const q = grp(g);
  if (tipo === 'milho') { const e = cyl(q, 0, 0.55, 0, 0.17, 0.85, '#e6c34a', 14); for (let i = 0; i < 6; i++) { const f = box(q, Math.cos(i) * 0.14, 0.55 + Math.sin(i * 3) * 0.2, Math.sin(i) * 0.14, 0.05, 0.05, 0.05, '#f2d36a'); } for (const s of [-1, 1]) { const f = box(q, s * 0.16, 0.35, 0, 0.08, 0.7, 0.05, '#7fae55'); f.rotation.z = s * 0.35; } }
  else if (tipo === 'trigo') { for (let k = 0; k < 5; k++) { const h = grp(q, (k - 2) * 0.12, 0, 0); h.rotation.z = (k - 2) * 0.08; cyl(h, 0, 0.45, 0, 0.012, 0.9, '#c9a24a', 5); for (let i = 0; i < 6; i++) { const gr = ball(h, (i % 2 ? 0.035 : -0.035), 0.95 + i * 0.06, 0, 0.04, '#e0b552', 6); gr.scale.y = 1.6; } } }
  else if (tipo === 'batata') { const b = ball(q, 0, 0.4, 0, 0.36, '#b88a54', 12); b.scale.set(1.3, 0.85, 1); for (let i = 0; i < 5; i++) ball(q, Math.cos(i * 1.3) * 0.38, 0.4 + Math.sin(i * 2) * 0.15, Math.sin(i * 1.3) * 0.25, 0.03, '#7a5a34', 5); }
  else if (tipo === 'tomate') { ball(q, 0, 0.42, 0, 0.38, '#d8432f', 16); for (let i = 0; i < 5; i++) { const f = box(q, Math.cos(i * 1.25) * 0.08, 0.8, Math.sin(i * 1.25) * 0.08, 0.16, 0.03, 0.05, '#5f9a4a'); f.rotation.y = i * 1.25; } }
  else if (tipo === 'feijao') { cyl(q, 0, 0.18, 0, 0.5, 0.3, C.white, 24, 0.38); const t = ball(q, 0, 0.34, 0, 0.45, '#5a3a2a', 16); t.scale.y = 0.25; for (let i = 0; i < 8; i++) { const b = ball(q, Math.cos(i) * 0.25, 0.42, Math.sin(i) * 0.25, 0.06, '#6b3a2a', 8); b.scale.set(1.4, 0.8, 1); } }
  else if (tipo === 'arroz') { cyl(q, 0, 0.18, 0, 0.5, 0.3, '#4a8caf', 24, 0.38); const t = ball(q, 0, 0.36, 0, 0.45, '#f4efe4', 16); t.scale.y = 0.35; }
  else if (tipo === 'ovo') { for (let i = 0; i < 3; i++) { const o = ball(q, (i - 1) * 0.42, 0.4, 0, 0.2, '#f3e3c8', 14); o.scale.y = 1.3; } }
  else if (tipo === 'soja') { for (let i = 0; i < 14; i++) ball(q, Math.cos(i * 2.4) * 0.3 * Math.sqrt(i / 14), 0.12 + (i % 3) * 0.08, Math.sin(i * 2.4) * 0.3 * Math.sqrt(i / 14), 0.09, '#e8d48a', 8); }
  else if (tipo === 'carne') { const m = ball(q, 0, 0.3, 0, 0.45, '#b8322a', 14); m.scale.set(1.3, 0.35, 0.9); const f = ball(q, 0.42, 0.3, 0, 0.12, '#f2e6d8', 8); f.scale.set(1, 0.4, 2.2); }
  else if (tipo === 'cafe') { box(q, 0, 0.45, 0, 0.55, 0.9, 0.3, '#4a2a1a'); box(q, 0, 0.5, 0.152, 0.5, 0.22, 0.005, C.gold); }
  else if (tipo === 'leite') { box(q, 0, 0.5, 0, 0.45, 1.0, 0.45, C.white); const t = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.25, 4), mat('#4a8caf')); t.rotation.y = Math.PI / 4; t.position.y = 1.12; q.add(t); }
  else if (tipo === 'frango') { const c = ball(q, 0, 0.45, 0, 0.32, '#e0a85a', 12); c.scale.set(1, 1.2, 1); cyl(q, 0, 0.05, 0, 0.07, 0.35, '#f4efe4', 8); ball(q, 0, -0.12, 0, 0.1, '#f4efe4', 8); q.rotation.z = 0.5; }
  else if (tipo === 'porco') { const m = ball(q, 0, 0.3, 0, 0.42, '#e8a090', 14); m.scale.set(1.3, 0.35, 0.9); const o = cyl(q, -0.35, 0.3, 0, 0.1, 0.18, '#f4efe4', 8); o.rotation.z = Math.PI / 2; }
  else if (tipo === 'alface') { for (let i = 0; i < 6; i++) { const f = ball(q, Math.cos(i) * 0.12, 0.35 + (i % 3) * 0.08, Math.sin(i) * 0.12, 0.3 - i * 0.02, i % 2 ? '#7fbf4a' : '#5f9a3a', 10); f.scale.y = 0.7; } }
  else if (tipo === 'acucar' || tipo === 'aveia' || tipo === 'biscoito' || tipo === 'iogurte' || tipo === 'chocolate' || tipo === 'limpeza' || tipo === 'molho' || tipo === 'oleo' || tipo === 'papel') {
    const cor = { acucar: '#f2f2ee', aveia: '#d9b98a', biscoito: '#c9873a', iogurte: '#f0d0e0', chocolate: '#5a3220', limpeza: '#4a8caf', molho: '#d8432f', oleo: '#e6c34a', papel: '#f4f4f0' }[tipo];
    if (tipo === 'iogurte') { cyl(q, 0, 0.35, 0, 0.3, 0.7, cor, 16, 0.24); box(q, 0, 0.71, 0, 0.5, 0.03, 0.5, '#c9cfd3'); }
    else if (tipo === 'limpeza' || tipo === 'oleo' || tipo === 'molho') { cyl(q, 0, 0.5, 0, 0.24, 1.0, cor, 14); cyl(q, 0, 1.1, 0, 0.09, 0.25, C.white, 10); }
    else if (tipo === 'papel') { for (let i = 0; i < 2; i++) { const r = cyl(q, (i - 0.5) * 0.5, 0.3, 0, 0.24, 0.55, cor, 16); } }
    else if (tipo === 'chocolate') { box(q, 0, 0.12, 0, 1.0, 0.18, 0.5, '#8a2b3a'); box(q, 0.25, 0.13, 0, 0.5, 0.19, 0.51, cor); }
    else { box(q, 0, 0.5, 0, 0.6, 1.0, 0.35, cor); box(q, 0, 0.55, 0.18, 0.55, 0.3, 0.005, C.red); } }
  else if (tipo === 'contrato') { const f = box(q, 0, 0.6, 0, 0.8, 1.05, 0.03, '#fffbf2'); for (let i = 0; i < 5; i++) box(q, 0, 0.9 - i * 0.14, 0.02, 0.6, 0.04, 0.005, '#9aa6ab'); const cn = cyl(q, 0.28, 0.2, 0.06, 0.03, 0.5, '#2a3238', 8); cn.rotation.z = 0.7; }
  else if (tipo === 'escudo') { const sh = new THREE.Shape(); sh.moveTo(0, 0.55); sh.lineTo(0.45, 0.38); sh.lineTo(0.4, -0.15); sh.quadraticCurveTo(0.25, -0.45, 0, -0.58); sh.quadraticCurveTo(-0.25, -0.45, -0.4, -0.15); sh.lineTo(-0.45, 0.38); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), mat('#4a8caf')); m.position.y = 0.65; q.add(m); box(q, 0, 0.7, 0.13, 0.32, 0.08, 0.01, C.white); box(q, 0, 0.7, 0.13, 0.08, 0.32, 0.01, C.white); }
  else if (tipo === 'dolar') { const c = cyl(q, 0, 0.6, 0, 0.5, 0.1, '#7fbf7f', 32); c.rotation.x = Math.PI / 2; const a2 = cyl(q, 0, 0.6, 0.051, 0.4, 0.01, '#e9f5e9', 32); a2.rotation.x = Math.PI / 2; box(q, 0, 0.6, 0.06, 0.08, 0.5, 0.01, '#2f7d3a'); for (const yy of [0.72, 0.6, 0.48]) box(q, 0, yy, 0.06, 0.3, 0.05, 0.01, '#2f7d3a'); }
  else if (tipo === 'racao') { box(q, 0, 0.5, 0, 0.7, 1.0, 0.45, '#c9b28a'); box(q, 0, 0.55, 0.23, 0.6, 0.3, 0.005, '#7a5236'); for (let i = 0; i < 5; i++) ball(q, -0.2 + i * 0.1, 1.02, 0, 0.06, '#e6c34a', 6); }
  else if (tipo === 'calendario') { box(q, 0, 0.6, 0, 0.9, 1.0, 0.05, C.white); box(q, 0, 1.05, 0.01, 0.9, 0.2, 0.05, C.red); for (let i = 0; i < 12; i++) box(q, -0.3 + (i % 4) * 0.2, 0.75 - Math.floor(i / 4) * 0.2, 0.03, 0.12, 0.12, 0.005, '#9aa6ab'); }
  else ball(q, 0, 0.4, 0, 0.35, C.gold, 12);
  return q;
}

// ---------- estilo B ("mercearia"): embalagens diferentes das do estilo A, para cada vídeo ter objetos próprios ----------
const vidro = (c, o = 0.45) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: o, roughness: 0.15 });
function saco(q, cor, faixa) { box(q, 0, 0.5, 0, 0.62, 1.0, 0.36, cor); box(q, 0, 1.04, 0, 0.62, 0.1, 0.22, cor); box(q, 0, 0.47, 0.185, 0.5, 0.34, 0.006, '#fffaf0'); box(q, 0, 0.47, 0.19, 0.5, 0.07, 0.006, faixa); }
function itemB(g, tipo) {
  const q = grp(g);
  if (tipo === 'arroz') saco(q, '#c8a46e', '#2f7d5a');
  else if (tipo === 'acucar' || tipo === 'aveia') saco(q, '#f1ece0', tipo === 'acucar' ? '#4a8caf' : '#c9873a');
  else if (tipo === 'feijao') { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 22), vidro('#cfe6ef')); j.position.y = 0.45; q.add(j); cyl(q, 0, 0.33, 0, 0.27, 0.62, '#5a3a2a', 18); cyl(q, 0, 0.94, 0, 0.32, 0.09, '#cf7159', 22); }
  else if (tipo === 'leite') { cyl(q, 0, 0.42, 0, 0.26, 0.84, '#f7f7f2', 20); cyl(q, 0, 0.42, 0, 0.268, 0.3, '#4a8caf', 20); cyl(q, 0, 0.95, 0, 0.12, 0.22, '#f7f7f2', 14, 0.2); cyl(q, 0, 1.1, 0, 0.13, 0.07, '#e6ba57', 14); }
  else if (tipo === 'cafe') { cyl(q, 0, 0.4, 0, 0.3, 0.8, '#2b2b2b', 22); cyl(q, 0, 0.42, 0, 0.306, 0.34, '#c8382c', 22); cyl(q, 0, 0.83, 0, 0.31, 0.05, '#c9cfd3', 22); }
  else if (tipo === 'oleo' || tipo === 'molho') { const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.95, 0.34), vidro(tipo === 'oleo' ? '#e8c84a' : '#c8382c', 0.8)); b.position.y = 0.48; q.add(b); cyl(q, 0, 1.03, 0, 0.08, 0.16, '#2f7d5a', 12); box(q, 0, 0.45, 0.175, 0.3, 0.28, 0.006, '#fffaf0'); }
  else if (tipo === 'carne' || tipo === 'porco' || tipo === 'frango') { box(q, 0, 0.07, 0, 1.0, 0.12, 0.62, '#f4f4f0'); const m = ball(q, 0, 0.2, 0, 0.36, tipo === 'frango' ? '#e8b878' : tipo === 'porco' ? '#e8a090' : '#b8322a', 14); m.scale.set(1.15, 0.3, 0.7); box(q, 0.28, 0.16, 0.315, 0.32, 0.09, 0.006, '#e6ba57'); }
  else if (tipo === 'ovo') { box(q, 0, 0.1, 0, 1.0, 0.18, 0.5, '#c9b28a'); for (let i = 0; i < 6; i++) { const o = ball(q, -0.32 + (i % 3) * 0.32, 0.24, (Math.floor(i / 3) - 0.5) * 0.22, 0.11, '#f3e3c8', 12); o.scale.y = 1.25; } }
  else if (tipo === 'limpeza') { box(q, 0, 0.42, 0, 0.36, 0.84, 0.22, '#4ab0d9'); box(q, 0, 0.94, 0, 0.16, 0.2, 0.16, '#ffffff'); box(q, 0.13, 1.0, 0, 0.16, 0.06, 0.06, '#ffffff'); box(q, 0, 0.4, 0.115, 0.26, 0.3, 0.006, '#fffaf0'); }
  else if (tipo === 'papel') { for (let i = 0; i < 4; i++) cyl(q, (i % 2 - 0.5) * 0.34, 0.28, (Math.floor(i / 2) - 0.5) * 0.34, 0.16, 0.56, '#f4f4f0', 16); box(q, 0, 0.28, 0, 0.72, 0.16, 0.72, '#4a8caf'); }
  else if (tipo === 'biscoito') { const c = cyl(q, 0, 0.22, 0, 0.2, 0.95, '#c9873a', 18); c.rotation.z = Math.PI / 2; const f = cyl(q, 0, 0.22, 0, 0.205, 0.35, '#8a2b3a', 18); f.rotation.z = Math.PI / 2; }
  else if (tipo === 'iogurte') { cyl(q, 0, 0.3, 0, 0.26, 0.6, '#f8eef4', 18, 0.21); box(q, 0, 0.61, 0, 0.55, 0.03, 0.55, '#c9cfd3'); cyl(q, 0, 0.3, 0, 0.255, 0.18, '#a36a7a', 18, 0.235); }
  else if (tipo === 'chocolate') { box(q, 0, 0.07, 0, 0.95, 0.11, 0.46, '#d4a62a'); box(q, 0.1, 0.075, 0, 0.42, 0.115, 0.465, '#5a3220'); }
  else if (tipo === 'tomate' || tipo === 'batata') { cyl(q, 0, 0.16, 0, 0.45, 0.32, '#a77952', 18, 0.5); for (let i = 0; i < 4; i++) ball(q, Math.cos(i * 1.6) * 0.2, 0.38, Math.sin(i * 1.6) * 0.18, 0.17, tipo === 'tomate' ? '#d8432f' : '#b88a54', 12); }
  else if (tipo === 'alface') { box(q, 0, 0.18, 0, 0.85, 0.36, 0.5, '#a77952'); for (let i = 0; i < 4; i++) { const f = ball(q, -0.28 + i * 0.19, 0.42, 0, 0.17, i % 2 ? '#7fbf4a' : '#5f9a3a', 10); f.scale.y = 0.75; } }
  else if (tipo === 'calendario') { const a = box(q, 0, 0.45, -0.08, 0.95, 0.9, 0.04, '#3a4a55'); a.rotation.x = -0.25; const pg = box(q, 0, 0.5, 0.03, 0.85, 0.75, 0.02, '#e4ddcc'); pg.rotation.x = -0.25; const h = box(q, 0, 0.82, 0.12, 0.85, 0.16, 0.02, '#2f7d5a'); h.rotation.x = -0.25; for (const x of [-0.3, 0, 0.3]) cyl(q, x, 0.93, 0.15, 0.03, 0.08, '#c9cfd3', 8); }
  else if (tipo === 'contrato') { box(q, 0, 0.6, 0, 0.82, 1.15, 0.04, '#a77952'); box(q, 0, 0.56, 0.025, 0.7, 0.95, 0.01, '#ffffff'); box(q, 0, 1.13, 0.03, 0.34, 0.12, 0.05, '#9aa6ab'); for (let i = 0; i < 5; i++) box(q, 0, 0.88 - i * 0.14, 0.032, 0.52, 0.035, 0.004, '#9aa6ab'); }
  else if (tipo === 'dolar') { for (let i = 0; i < 4; i++) { const b = box(q, (i % 2) * 0.05, 0.05 + i * 0.07, (i % 2) * 0.03, 0.9, 0.06, 0.45, i % 2 ? '#8fc98f' : '#6fae6f'); b.rotation.y = (i - 1.5) * 0.08; } box(q, 0, 0.32, 0, 0.12, 0.02, 0.47, '#e6ba57'); }
  else if (tipo === 'prato') { cyl(q, 0, 0.04, 0, 0.62, 0.05, '#ffffff', 28, 0.5); for (let i = 0; i < 5; i++) ball(q, Math.cos(i * 2.2) * 0.2, 0.09, Math.sin(i * 2.2) * 0.15, 0.06, '#e6c34a', 8); }
  else return null;
  return q;
}
function moeda(g, rotulo, cor) {
  const q = grp(g); const c = cyl(q, 0, 0, 0, 0.75, 0.14, cor, 40); c.rotation.x = Math.PI / 2; const aro = cyl(q, 0, 0, 0.072, 0.62, 0.01, '#fff3c4', 40); aro.rotation.x = Math.PI / 2;
  const pl = placa(q, rotulo, { z: 0.08, w: 1.0, h: 0.6, bg: 'transparent', fg: '#3a2a10' }); return { q, pl };
}

const TIPOS = {
  // rebanho entra em fileiras (em) e grupo de pessoas menor (emGente); placas próprias
  gado_gente(g, p, U) {
    const nV = p.nVacas ?? 14, nP = p.nGente ?? 6;
    for (let i = 0; i < nV; i++) { const v = vaca(g, -4.6 + (i % 5) * 0.95, -1.6 + Math.floor(i / 5) * 1.0, 0.42); v.rotation.y = 0.3; surgir(v, (p.em ?? 0) + i * 0.05, U, 0.25); U.push((t) => { v.rotation.y = 0.3 + Math.sin(t * 1.5 + i) * 0.08; }); }
    const cores = ['#4a8caf', '#cf7159', '#e6ba57', '#6fa86a', '#8a5aa8', '#4c9f94'];
    for (let i = 0; i < nP; i++) { const q = pessoa(g, 2.0 + (i % 3) * 0.75, -1.0 + Math.floor(i / 3) * 0.9, cores[i % 6]); surgir(q, (p.emGente ?? 1) + i * 0.06, U, 0.25); }
    const a = placa(g, p.textoGado || 'Gado', { x: -2.7, y: 2.2, z: 0.4, w: 2.2, h: 0.55, bg: C.teal, fg: C.white }); U.push(a.update); surgir(a.mesh, p.em ?? 0, U);
    const b = placa(g, p.textoGente || 'Gente', { x: 2.75, y: 2.2, z: 0.4, w: 2.0, h: 0.55, bg: C.navy, fg: C.white }); U.push(b.update); surgir(b.mesh, p.emGente ?? 1, U);
    const gt = placa(g, '>', { x: 0.1, y: 1.35, z: 0.4, w: 0.9, h: 0.9, bg: C.gold, fg: C.navy }); U.push(gt.update); surgir(gt.mesh, (p.emGente ?? 1) + 0.3, U, 0.17);
  },
  // colheitadeira atravessa a lavoura; plantas atrás dela somem; contador opcional
  colheita(g, p, U) {
    const W = 7, D = 2.4; box(g, 0, 0.03, 0, W, 0.06, D, '#8a6a46');
    const ps = []; for (let x = -W / 2 + 0.2; x < W / 2; x += 0.35) for (let z = -D / 2 + 0.25; z < D / 2; z += 0.45) { const c = ball(g, x, 0.28, z, 0.2, '#c9b25a', 7); c.scale.y = 1.2; ps.push(c); }
    const cm = grp(g, -W / 2 - 1.5, 0, 0); box(cm, 0, 0.9, 0, 1.6, 1.0, 1.4, '#2f7d3a'); box(cm, -0.2, 1.75, 0, 0.8, 0.7, 1.0, '#9fc3d9'); const plat = box(cm, 1.05, 0.35, 0, 0.5, 0.25, D + 0.2, '#e6c34a'); const tubo = cyl(cm, -0.5, 1.6, -0.6, 0.08, 1.2, '#2f7d3a', 8); tubo.rotation.x = 1.0;
    for (const s of [-1, 1]) { const r = cyl(cm, -0.3, 0.45, s * 0.75, 0.45, 0.25, '#222', 14); r.rotation.x = Math.PI / 2; }
    const t0 = p.em ?? 0, d = p.dur ?? 3.0;
    U.push((t) => { const u = clamp((t - t0) / d); const x = -W / 2 - 1.5 + (W + 2.5) * u; cm.position.x = x; plat.rotation.x = Math.sin(t * 20) * 0.05; ps.forEach((c) => { c.visible = c.position.x > x + 1.1; }); });
  },
  // grãos caem do tubo num caminhão; monte cresce
  graos(g, p, U) {
    const tr = grp(g, 0.6, 0, 0); box(tr, 1.6, 0.75, 0, 0.9, 0.9, 1.2, C.red); box(tr, -0.4, 0.55, 0, 2.8, 0.5, 1.3, '#555'); for (const xx of [-1.2, 0.2, 1.6]) for (const zz of [-0.6, 0.6]) { const w = cyl(tr, xx, 0.25, zz, 0.25, 0.15, '#222', 12); w.rotation.x = Math.PI / 2; }
    const monte = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1, 24), mat('#e6c34a')); monte.position.set(0.2, 0.8, 0); tr.add(monte);
    const tubo = cyl(g, -1.2, 2.6, 0, 0.12, 1.4, '#7d8790', 10); tubo.rotation.z = 1.1; box(g, -2.6, 1.6, 0, 0.8, 3.2, 0.8, '#9aa6ab');
    const queda = []; for (let i = 0; i < 26; i++) { const b = ball(g, 0, 0, 0, 0.06, '#f2d36a', 6); queda.push(b); }
    const t0 = p.em ?? 0, d = p.dur ?? 2.2;
    U.push((t) => { const u = clamp((t - t0) / d); monte.scale.set(0.2 + 0.8 * u, Math.max(0.05, 1.1 * u), 0.2 + 0.8 * u); monte.position.y = 0.8 + 0.5 * u * 1.1 * 0.5;
      queda.forEach((b, i) => { const k = ((t * 1.6 + i / queda.length) % 1); b.visible = t >= t0 && u < 1; b.position.set(-0.6 + k * 0.9 + Math.sin(i) * 0.05, 2.2 - k * 1.3, Math.cos(i * 2) * 0.12); }); });
  },
  // pratos se multiplicam numa grade
  pratos(g, p, U) {
    const n = p.n ?? 24, cols = p.cols ?? 8;
    for (let i = 0; i < n; i++) { const q = grp(g, (i % cols - (cols - 1) / 2) * 0.95, 0, -Math.floor(i / cols) * 0.95); cyl(q, 0, 0.05, 0, 0.38, 0.05, C.white, 24); const a = ball(q, -0.12, 0.1, 0, 0.14, '#f4efe4', 10); a.scale.y = 0.4; const f = ball(q, 0.12, 0.1, 0, 0.14, '#5a3a2a', 10); f.scale.y = 0.4; surgir(q, (p.em ?? 0) + i * (p.passo ?? 0.06), U, 0.22); }
  },
  // silos (celeiro)
  silos(g, p, U) {
    for (let i = 0; i < (p.n ?? 4); i++) { const x = (i - ((p.n ?? 4) - 1) / 2) * 1.7; cyl(g, x, 1.8, 0, 0.7, 3.6, '#c9cfd3', 24); const t = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.6, 24), mat('#9aa6ab')); t.position.set(x, 3.9, 0); g.add(t); for (let k = 0; k < 6; k++) cyl(g, x, 0.4 + k * 0.6, 0, 0.71, 0.03, '#9aa6ab', 24); }
    box(g, 0, 4.4, 0, (p.n ?? 4) * 1.7, 0.08, 0.08, '#7d8790');
  },
  // tela da bolsa: gráfico vivo desenhado por quadro
  bolsa(g, p, U) {
    box(g, 0, 0.9, 0.3, 3.4, 0.08, 1.6, C.grey); box(g, 0, 0.45, 0.3, 0.2, 0.9, 0.2, C.dark);
    const q = grp(g, 0, 2.15, -0.2); q.rotation.x = -0.1; box(q, 0, 0, 0, 4.0, 2.4, 0.1, C.dark);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.2), new THREE.MeshBasicMaterial({ color: '#0f2a1f' })); mesh.position.z = 0.055; q.add(mesh);
    mesh.userData.textoComposicao = { texto: p.titulo || 'BOLSA', fontePixels: 60, alturaPixels: 580 };
    if (!temDOM()) return;
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 592; const x = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    mesh.material = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(ATENUA, ATENUA, ATENUA) });
    const series = p.series || [{ nome: 'SOJA', cor: '#7fffb0' }, { nome: 'MILHO', cor: '#f4c95d' }];
    let ult = -1;
    U.push((t) => { const fr = Math.floor(t * 15); if (fr === ult) return; ult = fr; const u = clamp((t - (p.em ?? 0)) / (p.dur ?? 2.5));
      x.fillStyle = '#0f2a1f'; x.fillRect(0, 0, 1024, 592); x.strokeStyle = 'rgba(255,255,255,0.12)'; x.lineWidth = 2; for (let k = 1; k < 6; k++) { x.beginPath(); x.moveTo(60, k * 90); x.lineTo(990, k * 90); x.stroke(); }
      x.fillStyle = '#ffffff'; x.font = '800 54px "Segoe UI", Arial'; x.fillText(p.titulo || 'BOLSA DE CHICAGO', 60, 70);
      series.forEach((s, j) => { x.strokeStyle = s.cor; x.lineWidth = 9; x.beginPath(); const N = Math.max(2, Math.floor(60 * u)); for (let i = 0; i <= N; i++) { const xx = 70 + (900 * i) / 60; const yy = 500 - i * (4.2 + j * 0.8) - Math.sin(i * 0.9 + j * 2 + t * 2) * 18 - (i > 40 ? (i - 40) * 6 : 0); i ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke();
        x.fillStyle = s.cor; x.font = '800 44px "Segoe UI", Arial'; x.fillText(`${s.nome} ▲`, 640 + j * 0, 150 + j * 60); });
      tex.needsUpdate = true; });
  },
  // moeda que troca (R$ → US$) e dispara para cima com rastro e seta
  moeda(g, p, U) {
    const r = moeda(g, p.de || 'R$', '#d9b24a'); r.q.position.set(0, 1.7, 0); U.push(r.pl.update);
    const d = moeda(g, p.para || 'US$', '#7fbf7f'); d.q.position.set(0, 1.7, 0); U.push(d.pl.update);
    const rastro = []; for (let i = 0; i < 10; i++) { const b = ball(g, 0, 0, -0.2, 0.18 - i * 0.012, i % 2 ? '#ffb347' : '#ffd36a', 8); b.material = new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffb347' : '#ffd36a', transparent: true, opacity: 0.85 }); rastro.push(b); }
    const seta = grp(g, 1.9, 0, -0.3); const cp = box(seta, 0, 1.2, 0, 0.3, 2.4, 0.2, '#4caf50'); const pt = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 4), mat('#4caf50')); pt.position.y = 2.6; pt.rotation.y = Math.PI / 4; seta.add(pt);
    const setaC = grp(g, 1.9, 2.3, -0.3); box(setaC, 0, -0.8, 0, 0.3, 1.6, 0.2, '#cf3b2c'); const ptc = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 4), mat('#cf3b2c')); ptc.position.y = -1.9; ptc.rotation.set(Math.PI, Math.PI / 4, 0); setaC.add(ptc);
    const tTroca = p.troca ?? 1e9, tDisp = p.dispara ?? 1e9;
    U.push((t) => {
      const giro = prog(t, tTroca - 0.15, 0.35); r.q.visible = giro < 0.5; d.q.visible = giro >= 0.5; const ang = giro * Math.PI; r.q.rotation.y = ang; d.q.rotation.y = ang - Math.PI;
      const k = clamp((t - tDisp) / 1.2); const kc = clamp((t - (p.cai ?? 1e9)) / 1.4); const y = 1.7 + 3.2 * k * k - 1.1 * suave(kc); r.q.position.y = d.q.position.y = y; setaC.visible = t >= (p.cai ?? 1e9); setaC.scale.y = Math.max(0.01, suave(kc)); d.q.rotation.z = Math.sin(t * 30) * 0.05 * (k > 0 && k < 1);
      rastro.forEach((b, i) => { b.visible = k > 0.02 && k < 1; b.position.set(Math.sin(t * 25 + i) * 0.08, y - 0.6 - i * 0.25, -0.2); });
      seta.visible = t >= tDisp; seta.scale.y = Math.max(0.01, suave((t - tDisp) / 0.8));
    });
    if (p.texto) { const pl = placa(g, txt(p.texto), { x: -1.75, y: 1.95, z: 0.2, w: 1.7, h: 0.75, bg: C.navy, fg: C.white, marcas: p.marcas }); U.push(pl.update); }
  },
  // sequência: cada item entra no centro na palavra e sai quando o próximo chega; com "lado" ficam lado a lado; "dispara" lança todos para cima
  sequencia(g, p, U) {
    const its = (p.itens || []).slice().sort((a, b) => a.t - b.t); const lado = !!p.lado; const n = its.length; const esp = p.esp ?? 2.2;
    const B = p.estilo === 'B'; const comMesa = p.mesa ?? true; const base = comMesa ? 0.86 : 0.8;
    if (comMesa) { const larg = lado ? n * esp - 0.3 : 2.4; box(g, 0, 0.42, 0, larg, 0.84, 1.1, B ? '#6b4a32' : '#8a6a4a'); box(g, 0, 0.86, 0, larg + 0.15, 0.06, 1.2, B ? '#d9b98a' : '#e9d4ae'); }
    its.forEach((it, i) => {
      const q = grp(g, 0, base, 0); const m = (B && itemB(q, it.tipo)) || item(q, it.tipo); m.scale.setScalar(it.escala ?? (comMesa ? 1.6 : 1.9));
      const lab = placa(g, it.texto || it.tipo, { x: 0, y: 0.35, z: 0.9, w: lado ? Math.min(2.0, esp - 0.3) : 2.0, h: 0.5, bg: it.cor || C.navy, fg: C.white }); U.push(lab.update);
      const prox = its[i + 1]?.t ?? 1e9; const xLado = (i - (n - 1) / 2) * esp;
      U.push((t) => {
        const a = clamp((t - it.t) / 0.3), saida = lado ? 0 : clamp((t - prox) / 0.18); const vis = t >= it.t && saida < 1;
        q.visible = lab.mesh.visible = vis; if (!vis) return;
        const s = back(a) * (1 - saida); const x = lado ? xLado : 0; const k = clamp((t - (p.dispara ?? 1e9) - i * 0.08) / 1.0); const kc = clamp((t - (p.cai ?? 1e9) - i * 0.08) / 0.7);
        q.position.set(x, base + 4.5 * k * k - 0.75 * kc * kc, 0); q.rotation.z = kc * 0.9 * (i % 2 ? 1 : -1); q.scale.setScalar(Math.max(0.001, s)); q.rotation.y = comMesa ? Math.sin(t * 0.8 + i) * 0.35 : ['calendario', 'contrato', 'escudo', 'dolar', 'cafe', 'leite', 'biscoito', 'acucar', 'aveia', 'racao'].includes(it.tipo) ? Math.sin(t * 1.2 + i) * 0.45 : t * 1.2 + i; lab.mesh.position.x = x; lab.mesh.scale.setScalar(Math.max(0.001, s)); lab.mesh.visible = k < 0.25;
      });
      if (p.cai != null) { const sc = grp(g, (lado ? xLado : 0) + 1.0, 2.6, -0.4); box(sc, 0, -0.8, 0, 0.18, 1.6, 0.1, '#cf3b2c'); const pc = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 4), mat('#cf3b2c')); pc.position.y = -1.85; pc.rotation.x = Math.PI; sc.add(pc); U.push((t) => { sc.visible = t >= p.cai + i * 0.08; sc.scale.y = Math.max(0.01, suave((t - p.cai - i * 0.08) / 0.5)); }); }
      if (p.dispara != null) { const seta = grp(g, (lado ? xLado : 0), 0, -0.4); box(seta, 0, 1.0, 0, 0.18, 2.0, 0.1, '#cf7159'); const pt = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 4), mat('#cf7159')); pt.position.y = 2.2; seta.add(pt); U.push((t) => { seta.visible = t >= p.dispara + i * 0.08; seta.scale.y = Math.max(0.01, suave((t - p.dispara - i * 0.08) / 0.6)); }); }
    });
  },
  // fardo: blocos "Imposto" caem do alto e assentam um sobre o outro em cima do ombro (x, y) do personagem
  fardo(g, p, U) {
    const its = (p.itens || []).slice().sort((a, b) => a.t - b.t); const hb = p.hb ?? 0.26, wb = p.wb ?? 0.95; const EB = p.estilo === 'B';
    its.forEach((it, i) => {
      const q = grp(g, 0, 0, 0); box(q, 0, 0, 0, wb, hb, 0.42, it.cor || (EB ? '#c8382c' : '#cf7159'));
      const lab = placa(q, it.texto || 'Imposto', { z: 0.215, w: wb - 0.08, h: hb - 0.05, bg: it.cor || (EB ? '#c8382c' : '#cf7159'), fg: '#ffffff' }); U.push(lab.update);
      const y1 = (p.y ?? 1.32) + hb / 2 + i * (hb + 0.01);
      U.push((t) => { const u = clamp((t - it.t) / 0.45); q.visible = t >= it.t; const k = u * u; q.position.set((p.x ?? 0) + (i % 2 ? 0.05 : -0.05), y1 + (1 - k) * 3.2, p.z ?? -0.55);
        const pulo = u >= 1 ? Math.max(0, 0.05 * Math.sin((t - it.t - 0.45) * 18) * Math.exp(-(t - it.t - 0.45) * 8)) : 0; q.position.y += pulo; q.rotation.z = (1 - k) * 0.4 * (i % 2 ? 1 : -1); });
    });
  },
  // X vermelho que carimba sobre a cena (contato intencional: declarar sobrepor)
  xis(g, p, U) { const q = grp(g, 0, p.y ?? 1.6, 0.6); if (p.estilo === 'B') { const r = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.16, 10, 40), mat('#d9382c')); q.add(r); const b = box(q, 0, 0, 0, 2.3, 0.3, 0.1, '#d9382c'); b.rotation.z = -0.75; } else for (const s of [-1, 1]) { const b = box(q, 0, 0, 0, 3.0, 0.42, 0.1, '#d9382c'); b.rotation.z = s * 0.75; } surgir(q, p.em ?? 0, U, 0.17); },
  // contador grande: número sobe de "de" a "ate" entre em e em+dur
  contador(g, p, U) {
    const fmt = (v) => Math.round(v).toLocaleString('pt-BR');
    const lista = []; const n = 18; for (let i = 0; i <= n; i++) lista.push({ t: (p.em ?? 0) + ((p.dur ?? 1) * i) / n, texto: `${p.prefixo || ''}${fmt((p.de ?? 0) + ((p.ate ?? 100) - (p.de ?? 0)) * suave(i / n))}${p.sufixo || ''}` });
    lista[0].t = -1e9;
    const EB = p.estilo === 'B'; const fr = EB ? box(g, 0, p.y ?? 2.6, 0.22, (p.w ?? 4.6) + 0.16, (p.h ?? 0.9) + 0.16, 0.06, '#e6ba57') : null;
    const ap = p.aparece ?? ((p.de ?? 0) === 0 ? (p.em ?? 0) - 0.05 : null); // contador de zero: só aparece na palavra (nunca "R$ 0" esperando a fala)
    const pl = placa(g, lista, { y: p.y ?? 2.6, z: 0.3, w: p.w ?? 4.6, h: p.h ?? 0.9, bg: p.cor || (EB ? '#2f4858' : C.navy), fg: p.fg || (EB ? '#ffe9a8' : C.white) }); U.push(pl.update);
    if (ap != null) { surgir(pl.mesh, ap, U); if (fr) surgir(fr, ap, U); } // a moldura entra junto (nunca caixa amarela vazia)
  },
  // camadas empilhadas; a primeira acende
  camadas(g, p, U) {
    const nomes = p.nomes || ['1ª camada', '2ª', '3ª', '4ª', '5ª']; const cores = [C.gold, C.blue, C.teal, C.red, C.navy];
    nomes.forEach((nm, i) => { const y = 0.35 + i * 0.6; const q = grp(g, 0, y, 0); box(q, 0, 0, 0, 3.6 - i * 0.35, 0.5, 1.6 - i * 0.12, cores[i % 5]); const pl = placa(q, nm, { z: 0.82 - i * 0.06, w: 2.4 - i * 0.2, h: 0.4, bg: cores[i % 5], fg: C.white }); U.push(pl.update);
      surgir(q, (p.em ?? 0) + (nomes.length - 1 - i) * 0.12, U, 0.25); U.push((t) => { q.position.x = i === 0 && t >= (p.acende ?? 1e9) ? Math.sin(prog(t, p.acende, 0.5) * Math.PI) * 0.0 : 0; q.position.z = i === 0 ? 0.6 * prog(t, p.acende ?? 1e9, 0.5) : 0; }); });
  },
};

register('cena_viva', {
  category: 'dados',
  label: 'Animações literais por palavra (09-11)',
  description: 'gado×gente, colheitadeira, grãos no caminhão, pratos que se multiplicam, silos, tela da bolsa viva, moeda R$→US$ que dispara, sequência de itens (milho→trigo→batata…) que entram, saem e disparam, X vermelho, contador, camadas.',
  animationKinds: ['transformação'],
  params: {
    estilo: ['A', 'A (padrão) | B (mercearia/noite/cartas): identidade visual do vídeo'], mesa: [null, 'sequencia: balcão sob os itens (padrão: sim)'],
    tipo: ['sequencia', Object.keys(TIPOS).join(' | ')], em: [null, ''], dur: [null, ''], n: [null, ''], cols: [null, ''], passo: [null, ''], y: [null, ''], w: [null, ''], h: [null, ''],
    nVacas: [null, ''], nGente: [null, ''], emGente: [null, ''], textoGado: [null, ''], textoGente: [null, ''], titulo: [null, ''], series: [null, ''],
    de: [null, ''], para: [null, ''], troca: [null, ''], dispara: [null, ''], cai: [null, 'moeda/sequencia: instante em que despenca'], texto: [null, ''], marcas: [null, ''], itens: [null, '[{t, tipo, texto, cor?, escala?}]'], lado: [null, ''], esp: [null, ''],
    ate: [null, ''], prefixo: [null, ''], sufixo: [null, ''], cor: [null, ''], fg: [null, ''], aparece: [null, ''], nomes: [null, ''], acende: [null, ''],
  },
  make(g, p) { const U = []; const f = TIPOS[p.tipo]; if (!f) throw new Error(`cena_viva: tipo "${p.tipo}" inexistente`); f(g, p, U); { g.userData.update = (t) => { for (const u of U) u(t); }; g.userData.update(-1e9); } },
});
