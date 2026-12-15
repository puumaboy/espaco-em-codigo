// Boneco 3D arredondado (estilo do canal): cabeça grande, olhos pretos brilhantes, bochecha, moletom fofo, mãos de luva.
import * as THREE from './lib/three.module.js';
const TAU = Math.PI * 2;
const ell = (g, sx, sy, sz) => { g.scale(sx, sy, sz); return g; };

export const OUTFITS3 = {
  chefe: { hoodie: '#f0742f', pants: '#37405a', hair: '#2b211c', skin: '#fde6d0', mustache: true, s: 1.12, wide: 1.12 },
  lucio: { hoodie: '#3f86e0', pants: '#2f3a52', hair: '#5a3a2a', skin: '#fde6d0', s: 0.96 },
  w1: { hoodie: '#3f86e0', pants: '#37405a', hair: '#3a2a22', skin: '#fde6d0' },
  w2: { hoodie: '#3fae5e', pants: '#37405a', hair: '#6a4630', skin: '#f3c9a6' },
  w3: { hoodie: '#8a5ad6', pants: '#37405a', hair: '#1e1714', skin: '#e9b98f' },
  w4: { hoodie: '#e9c53a', pants: '#37405a', hair: '#8a5a2a', skin: '#fde6d0' },
  w5: { hoodie: '#2fb5b0', pants: '#37405a', hair: '#3a2a22', skin: '#e9b98f' },
  w6: { hoodie: '#d6455b', pants: '#37405a', hair: '#4a3424', skin: '#fde6d0' },
};

const FACE_W = 640, FACE_H = 440;
function drawFace(g, S, O) {
  g.clearRect(0, 0, FACE_W, FACE_H);
  const expr = S.expr || 'neutral', blink = S.blink || 0, look = S.look || 0;
  const ex = [FACE_W * 0.3, FACE_W * 0.7], ey = FACE_H * 0.44;
  const mode = { laugh: 'wince', happy: 'arc', relief: 'arc', bliss: 'arc', smile: 'open', grin: 'open' }[expr] || 'open';
  const big = expr === 'shock' ? 1.18 : expr === 'angry' ? 0.86 : expr === 'squint' || expr === 'stern' ? 0.8 : 1;
  const lid = expr === 'squint' ? 0.55 : expr === 'stern' ? 0.78 : 1;
  g.lineCap = 'round'; g.lineJoin = 'round';
  // blush
  g.fillStyle = 'rgba(242,128,140,0.55)';
  for (const x of [FACE_W * 0.1, FACE_W * 0.9]) { g.beginPath(); g.ellipse(x, FACE_H * 0.68, 46, 30, 0, 0, TAU); g.fill(); }
  // eyes
  ex.forEach((x, i) => {
    if (mode === 'open') {
      const rx = 44 * big, ry = 64 * big * lid * (1 - Math.min(1, blink) * 0.92);
      g.fillStyle = '#17141c'; g.beginPath(); g.ellipse(x + look * 8, ey, rx, Math.max(3, ry), 0, 0, TAU); g.fill();
      if (ry > 12) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + look * 8 - 13, ey - ry * 0.35, 13 * big, 16 * big, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + look * 8 + 13, ey + ry * 0.3, 6, 7, 0, 0, TAU); g.fill(); }
    } else if (mode === 'arc') {
      g.strokeStyle = '#17141c'; g.lineWidth = 14; g.beginPath(); g.arc(x, ey + 16, 42, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    } else {
      const s = i ? -1 : 1; g.strokeStyle = '#17141c'; g.lineWidth = 12; g.beginPath(); g.moveTo(x - s * 28, ey - 24); g.lineTo(x + s * 22, ey); g.lineTo(x - s * 28, ey + 24); g.stroke();
    }
  });
  // sobrancelhas
  const brow = { angry: ['in', 18], stern: ['in', 9], pained: ['sad', 16], nervous: ['sad', 14], shock: ['up', 0], squint: ['in', 6] }[expr];
  if (brow) {
    g.strokeStyle = O.hair; g.lineWidth = 13; const by = ey - 98 - (brow[0] === 'up' ? 16 : 0), d = brow[1] * (brow[0] === 'sad' ? -1 : 1);
    ex.forEach((x, i) => { const inner = i ? -1 : 1; // lado interno (em direção ao centro)
      g.beginPath(); g.moveTo(x - inner * 36, by - d); g.lineTo(x + inner * 36, by + d); g.stroke(); });
  }
  // bigode
  if (O.mustache) { g.fillStyle = O.hair; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(FACE_W / 2 + s * 34, FACE_H * 0.73, 44, 17, s * -0.22, 0, TAU); g.fill(); } }
  // boca
  const mx = FACE_W / 2, my = FACE_H * (O.mustache ? 0.84 : 0.8);
  g.strokeStyle = '#3a1d1f'; g.fillStyle = '#4a1822'; g.lineWidth = 9;
  const mouth = { neutral: 'line', stern: 'frown', squint: 'line', angry: 'teeth', shock: 'o', pained: 'wob', nervous: 'wob', relief: 'smile', smile: 'smile', happy: 'smile', bliss: 'smile', grin: 'open', laugh: 'open' }[expr] || 'line';
  if (mouth === 'line') { g.beginPath(); g.moveTo(mx - 20, my); g.lineTo(mx + 20, my); g.stroke(); }
  else if (mouth === 'frown') { g.beginPath(); g.arc(mx, my + 20, 26, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else if (mouth === 'smile') { g.beginPath(); g.arc(mx, my - 10, 32, Math.PI * 0.12, Math.PI * 0.88); g.stroke(); }
  else if (mouth === 'o') { g.beginPath(); g.ellipse(mx, my + 4, 22, 28, 0, 0, TAU); g.fill(); }
  else if (mouth === 'wob') { g.beginPath(); for (let i = 0; i <= 8; i++) { const x = mx - 32 + i * 8, y = my + (i % 2 ? -7 : 7); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  else if (mouth === 'teeth') { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(mx - 40, my - 14, 80, 34, 8); g.fill(); g.stroke(); g.lineWidth = 4; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(mx - 40 + i * 16, my - 14); g.lineTo(mx - 40 + i * 16, my + 20); g.stroke(); } }
  else { g.beginPath(); g.moveTo(mx - 38, my - 14); g.quadraticCurveTo(mx, my + 54, mx + 38, my - 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f0707a'; g.beginPath(); g.ellipse(mx, my + 18, 17, 9, 0, 0, TAU); g.fill(); }
  if (S.sweat) { g.fillStyle = '#8fd0ff'; g.strokeStyle = '#17141c'; g.lineWidth = 5; g.beginPath(); g.ellipse(FACE_W * 0.88, FACE_H * 0.3, 13, 22, 0.2, 0, TAU); g.fill(); g.stroke(); }
}

export function makeChar(toon, key) {
  const O = OUTFITS3[key], root = new THREE.Group(), sc = O.s || 1;
  const body = new THREE.Group(); root.add(body);
  const M = { hood: toon({ color: O.hoodie }), hoodD: toon({ color: new THREE.Color(O.hoodie).multiplyScalar(0.78) }), pants: toon({ color: O.pants }), skin: toon({ color: O.skin }),
    hair: toon({ color: O.hair }), shoe: toon({ color: '#f4f4f6' }), cord: toon({ color: '#fbfbfb' }), mitt: toon({ color: '#f4dcc0' }) };
  const add = (geo, mat, x, y, z, parent = body) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const wd = O.wide || 1;
  // pernas + sapatos (pivô no quadril)
  const legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.17 * wd, 0.5, 0); body.add(g);
    add(new THREE.CylinderGeometry(0.115, 0.11, 0.42, 14), M.pants, 0, -0.22, 0, g);
    const sh = add(ell(new THREE.SphereGeometry(1, 16, 12), 0.15, 0.1, 0.24), M.shoe, 0, -0.45, 0.06, g); return g; });
  // tronco do moletom
  add(ell(new THREE.SphereGeometry(1, 28, 20), 0.43 * wd, 0.42, 0.36 * wd), M.hood, 0, 0.88, 0);
  add(new THREE.TorusGeometry(0.27, 0.09, 12, 28), M.hoodD, 0, 1.25, 0.02).rotation.x = Math.PI / 2;
  add(ell(new THREE.SphereGeometry(1, 16, 12), 0.22 * wd, 0.1, 0.03), M.hoodD, 0, 0.64, 0.355 * wd);       // bolso
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 8), M.cord, s * 0.1, 1.1, 0.33 * wd);  // cordões
  // braços
  const arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.4 * wd, 1.12, 0); body.add(g);
    add(new THREE.CylinderGeometry(0.115, 0.12, 0.38, 14), M.hood, 0, -0.2, 0, g);
    add(new THREE.SphereGeometry(0.15, 14, 12), M.mitt, 0, -0.44, 0, g); return g; });
  // cabeça
  const head = new THREE.Group(); head.position.set(0, 1.5, 0); body.add(head);
  const R = 0.46;
  add(new THREE.SphereGeometry(R, 36, 28), M.skin, 0, 0, 0, head);
  const hair = add(new THREE.SphereGeometry(R * 1.05, 36, 20, 0, TAU, 0, 1.42), M.hair, 0, 0.0, -0.03, head); hair.rotation.x = -0.28;
  add(ell(new THREE.SphereGeometry(1, 14, 10), 0.11, 0.07, 0.07), M.skin, -R * 0.99, -0.02, 0, head); add(ell(new THREE.SphereGeometry(1, 14, 10), 0.11, 0.07, 0.07), M.skin, R * 0.99, -0.02, 0, head);
  // decalque do rosto (calota esférica com textura)
  const cv = document.createElement('canvas'); cv.width = FACE_W; cv.height = FACE_H; const g2 = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const PL = 1.85;
  const face = new THREE.Mesh(new THREE.SphereGeometry(R * 1.006, 40, 20, Math.PI / 2 - PL / 2, PL, 1.0, 1.15), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  face.userData.ndSkip = false; face.userData.nd = null; head.add(face);
  const ch = { root, body, head, arms, legs, tex, g2, O, face, lastKey: '', sc };
  return ch;
}

const ARM_POSE = {
  hang: (s) => [0, 0, s * 0.12], hip: (s) => [0, 0, s * 0.8], point: (s) => [-0.35, 0, s * 1.5], up: (s) => [0, 0, s * 2.85], lift: (s) => [-0.5, 0, s * 2.4],
  belly: (s) => [-0.95, 0, -s * 0.3], cheek: (s) => [-0.9, 0, s * 2.2], cross: (s) => [-1.25, 0, -s * 0.9], reach: (s) => [-1.5, 0, s * 0.1], wave: (s) => [0, 0, s * 2.6], temple: (s) => [-0.8, 0, s * 2.3],
};
export function poseChar(ch, S, camPos, pos, scale = 1) {
  const O = ch.O, sc = (O.s || 1) * scale;
  ch.root.position.set(pos[0], pos[1], pos[2]); ch.root.scale.setScalar(sc);
  const yaw = Math.atan2(camPos[0] - pos[0], camPos[2] - pos[2]);
  ch.root.rotation.y = yaw * 0.85 + (S.facing || 0) * 0.35;
  ch.root.rotation.z = (S.tilt || 0) * Math.PI / 180;
  ch.body.position.y = (S.bob || 0) * 3.2;
  ch.head.rotation.z = (S.headTilt || 0) * Math.PI / 180;
  ch.head.rotation.x = (S.nod || 0) * Math.PI / 180;
  const sit = S.sit || 0;
  ch.body.position.y -= 0.36 * sit;
  ch.legs.forEach((g) => { g.rotation.x = -1.5 * sit; });
  [['L', 0], ['R', 1]].forEach(([k, i]) => { const pose = (ARM_POSE[S[k] || 'hang'] || ARM_POSE.hang)(i ? 1 : -1); const sw = S[k] === 'wave' ? 0.35 * Math.sin(S.wv || 0) * (i ? 1 : -1) : 0;
    ch.arms[i].rotation.set(pose[0], pose[1], pose[2] + sw); });
  const key = [S.expr, S.blink, S.look, S.sweat].join('|');
  if (key !== ch.lastKey) { ch.lastKey = key; drawFace(ch.g2, S, O); ch.tex.needsUpdate = true; }
}
