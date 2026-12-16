// Trecho dia_zero do makeCharacter.js do kit Modelos Animados (sem alterações na forma),
// mais uma gravata opcional (c.gravata) para o Davi.
import * as THREE from 'three';
import { buildSkeleton, DIMS, headSurface } from './skeleton.js';
import { rbox, sphere, cylinder, torus, mesh } from './helpers.js';
import { toonify, addOutlines, addHairDZ } from './diaZero.js';

const CREME = '#F1E4C8';
const LUVA = '#1d1b22';
export const FACE_DEFAULT = { grin: 0, eyeOpen: 1, browRaise: 0, browTilt: 0, smile: 0, mouthOpen: 0, look: [0, 0] };

function placeOnHead(group, x, y, lift) {
  const s = headSurface(x, y, lift);
  group.position.set(...s.pos);
  group.rotation.order = 'YXZ';
  group.rotation.set(s.pitch, s.yaw, 0);
  group.userData.base = s.pos.slice();
}

function buildFaceDZ(head, rig) {
  const INK = '#141217';
  for (const sx of [1, -1]) {
    const eye = new THREE.Group();
    placeOnHead(eye, sx * 0.088, 0.245, 0.003);
    head.add(eye);
    const e = mesh(sphere(0.034, 20, 16), INK, { scale: [0.82, 1.32, 0.32], parent: eye });
    e.userData.semContorno = true;
    const b = mesh(sphere(0.0105, 12, 10), '#ffffff', { pos: [0.010 * sx, 0.020, 0.010], parent: eye });
    b.material = new THREE.MeshBasicMaterial({ color: '#ffffff' }); b.userData.semContorno = true;
    rig.eyes.push(eye);
    const brow = new THREE.Group();
    placeOnHead(brow, sx * 0.092, 0.322, 0.004);
    head.add(brow);
    const bw = mesh(rbox(0.078, 0.019, 0.016, 0.008), INK, { parent: brow });
    bw.userData.semContorno = true;
    rig.brows.push(brow);
  }
  const mouth = new THREE.Group();
  placeOnHead(mouth, 0, 0.135, 0.003);
  head.add(mouth);
  rig.mouthLine = mesh(rbox(0.05, 0.011, 0.01, 0.005), INK, { parent: mouth });
  rig.mouthArc = new THREE.Group();
  mesh(torus(0.034, 0.0075, Math.PI, 10, 32), INK, { parent: rig.mouthArc });
  mouth.add(rig.mouthArc);
  rig.mouthOpen = mesh(sphere(0.046, 18, 14), '#3b1820', { scale: [1, 0.01, 0.35], parent: mouth });
  rig.lingua = mesh(sphere(0.026, 12, 10), '#e8707a', { pos: [0, -0.018, 0.006], scale: [1.2, 0.5, 0.3], parent: mouth });
  // sorriso aberto de vendedor (meia-lua com dentes e língua)
  rig.grin = new THREE.Group(); rig.grin.position.z = 0.012; mouth.add(rig.grin);
  const boca = new THREE.Mesh(new THREE.CircleGeometry(0.058, 40, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: '#3b1820' }));
  boca.scale.set(1, 0.85, 1); rig.grin.add(boca);
  const borda = new THREE.Mesh(new THREE.RingGeometry(0.058, 0.066, 40, 1, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: INK }));
  borda.scale.set(1, 0.85, 1); borda.position.z = 0.001; rig.grin.add(borda);
  const topo = new THREE.Mesh(new THREE.PlaneGeometry(0.132, 0.008), new THREE.MeshBasicMaterial({ color: INK })); topo.position.set(0, 0.002, 0.001); rig.grin.add(topo);
  const dentes = new THREE.Mesh(new THREE.PlaneGeometry(0.096, 0.016), new THREE.MeshBasicMaterial({ color: '#ffffff' })); dentes.position.set(0, -0.008, 0.002); rig.grin.add(dentes);
  const lingua = new THREE.Mesh(new THREE.CircleGeometry(0.03, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: '#e8707a' })); lingua.position.set(0, -0.046, 0.002); lingua.scale.set(1, 0.55, 1); rig.grin.add(lingua);
  rig.grin.traverse((o) => { o.userData.semContorno = true; });
  for (const m of [rig.mouthLine, rig.mouthOpen, rig.lingua]) m.userData.semContorno = true;
  rig.mouthArc.traverse((o) => { o.userData.semContorno = true; });
  return rig;
}

export function applyFaceState(character, state = {}) {
  const f = { ...FACE_DEFAULT, ...state };
  const rig = character.faceRig;
  const eyeOpen = THREE.MathUtils.clamp(f.eyeOpen, 0, 1.3);
  rig.eyes.forEach((eye) => {
    eye.scale.set(1, Math.max(0.08, eyeOpen), 1);
    const base = eye.userData.base;
    eye.position.x = base[0] + f.look[0] * 0.015;
    eye.position.y = base[1] + f.look[1] * 0.015;
  });
  rig.brows.forEach((brow, i) => {
    const sx = i === 0 ? 1 : -1;
    brow.position.y = brow.userData.base[1] + f.browRaise * 0.03;
    brow.rotation.z = sx * f.browTilt * THREE.MathUtils.degToRad(24);
  });
  const open = THREE.MathUtils.clamp(f.mouthOpen, 0, 1);
  const smile = THREE.MathUtils.clamp(f.smile, -1, 1);
  rig.mouthOpen.scale.set(1 + Math.max(0, smile) * 0.35, Math.max(0.01, open * 0.9), 0.4);
  rig.mouthOpen.visible = open > 0.05;
  rig.lingua.visible = open > 0.35;
  rig.mouthLine.visible = open <= 0.05 && Math.abs(smile) < 0.25;
  rig.mouthArc.visible = open <= 0.05 && Math.abs(smile) >= 0.25;
  rig.mouthArc.rotation.z = smile >= 0 ? Math.PI : 0;
  rig.mouthArc.scale.set(1, 0.45 * Math.abs(smile) + 0.05, 1);
  rig.mouthArc.position.y = smile >= 0 ? 0.01 : -0.015;
  const grin = f.grin > 0.05;
  rig.grin.visible = grin; rig.grin.scale.setScalar(0.6 + 0.4 * Math.min(1, f.grin));
  if (grin) { rig.mouthLine.visible = rig.mouthArc.visible = rig.mouthOpen.visible = rig.lingua.visible = false; }
}

const capsula = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);

export function makeCharacterDZ(c) {
  c = { height: 1, build: 1, headScale: 1, hair: { style: 'short', color: '#3b2a1e' }, ...c };
  const { root, joints } = buildSkeleton();
  const w = c.build, D = DIMS;
  const top = c.top.color, bot = c.bottom.color;
  const long = c.top.sleeves !== 'short';
  const pele = c.skin || CREME;

  mesh(rbox(0.30 * w, 0.17, 0.21, 0.075), bot, { pos: [0, 0.04, 0], parent: joints.hips });
  mesh(rbox(0.33 * w, 0.25, 0.23, 0.10), top, { pos: [0, 0.09, 0], parent: joints.spine });
  mesh(rbox(0.38 * w, 0.32, 0.25, 0.115), top, { pos: [0, 0.14, 0], parent: joints.chest });
  if (!c.camisa) {
    mesh(torus(0.095, 0.05, Math.PI * 2, 10, 24), c.top.collar || top, { pos: [0, 0.305, 0], rot: [Math.PI / 2, 0, 0], parent: joints.chest });
    mesh(cylinder(0.07, 0.08, 0.1, 14), c.top.collar || top, { pos: [0, 0.02, 0], parent: joints.neck });
  } else {
    // camisa social: pescoço de pele, gola de bico, carcela com botões, bolso, cinto
    const escuro = '#' + new THREE.Color(top).multiplyScalar(0.8).getHexString();
    mesh(cylinder(0.062, 0.07, 0.11, 14), pele, { pos: [0, 0.03, 0], parent: joints.neck });
    mesh(cylinder(0.082, 0.088, 0.05, 18), top, { pos: [0, 0.3, 0], parent: joints.chest });          // pé da gola
    for (const sx of [1, -1]) {                                                                        // pontas da gola
      const p = mesh(rbox(0.1, 0.085, 0.02, 0.008), top, { pos: [sx * 0.055, 0.29, 0.105], rot: [-0.3, sx * 0.35, sx * 0.62], parent: joints.chest });
      p.userData.gola = true;
    }
        for (const y of [0.1, 0.17]) { const b = mesh(sphere(0.011, 10, 8), '#f4f1ea', { pos: [0, y, 0.124], parent: joints.spine }); b.userData.semContorno = true; }
    const bolso = mesh(rbox(0.085, 0.085, 0.012, 0.01), escuro, { pos: [0.095, 0.17, 0.124], parent: joints.chest }); bolso.userData.semContorno = true;
    const caneta = mesh(cylinder(0.008, 0.008, 0.07, 8), '#2f6fd1', { pos: [0.115, 0.215, 0.13], parent: joints.chest }); caneta.userData.semContorno = true;
    mesh(rbox(0.35 * w, 0.055, 0.255, 0.025), '#3a2a20', { pos: [0, 0.06, 0], parent: joints.hips });  // cinto
    const fivela = mesh(rbox(0.06, 0.045, 0.014, 0.006), '#e8c14a', { pos: [0, 0.06, 0.13], parent: joints.hips }); fivela.userData.semContorno = true;
  }

  // gravata (torta) — peça nova para o Davi
  if (c.gravata) {
    const g = new THREE.Group(); g.position.set(0, 0.27, 0.13); g.rotation.z = c.gravataTorta ?? 0.18; joints.chest.add(g);
    mesh(rbox(0.05, 0.045, 0.02, 0.01), c.gravata, { parent: g });
    mesh(rbox(0.055, 0.2, 0.016, 0.012), c.gravata, { pos: [0, -0.12, 0.004], rot: [0.08, 0, 0], parent: g });
    mesh(rbox(0.04, 0.04, 0.016, 0.01), c.gravata, { pos: [0, -0.225, 0.012], rot: [0, 0, Math.PI / 4], parent: g });
  }

  for (const side of ['L', 'R']) {
    mesh(sphere(0.066 * Math.sqrt(w), 16, 12), top, { pos: [0, -0.005, 0], parent: joints['arm' + side] });
    mesh(capsula(0.05 * Math.sqrt(w), 0.19), top, { pos: [0, -0.12, 0], parent: joints['arm' + side] });
    mesh(capsula(0.045 * Math.sqrt(w), 0.17), long ? top : pele, { pos: [0, -0.11, 0], parent: joints['forearm' + side] });
    mesh(sphere(0.058, 16, 12), LUVA, { pos: [0, -0.04, 0.005], scale: [1, 1.12, 0.85], parent: joints['hand' + side] });
    mesh(sphere(0.022, 10, 8), LUVA, { pos: [side === 'L' ? 0.045 : -0.045, -0.02, 0.03], parent: joints['hand' + side] });
  }
  for (const side of ['L', 'R']) {
    mesh(capsula(0.058 * Math.sqrt(w), 0.22), bot, { pos: [0, -0.14, 0], parent: joints['leg' + side] });
    mesh(capsula(0.05 * Math.sqrt(w), 0.21), bot, { pos: [0, -0.13, 0], parent: joints['shin' + side] });
    mesh(rbox(0.125, 0.085, 0.245, 0.04), c.shoes, { pos: [0, -0.05, 0.05], parent: joints['foot' + side] });
    mesh(rbox(0.13, 0.03, 0.25, 0.012), c.sole || '#f4f1ea', { pos: [0, -0.088, 0.05], parent: joints['foot' + side] });
  }

  const head = new THREE.Group();
  head.scale.setScalar(c.headScale * 1.55);
  head.position.y = -0.035;
  joints.head.add(head);
  mesh(sphere(1, 48, 36), pele, { pos: [0, D.head.cy, 0], scale: [D.head.rx, D.head.ry * 1.02, D.head.rz * 1.05], parent: head });
  const faceRig = buildFaceDZ(head, { eyes: [], brows: [] });
  for (const sx of [1, -1]) {
    const s = headSurface(sx * 0.14, 0.17, 0.002);
    const b = mesh(sphere(0.03, 14, 10), c.blush || '#f08a7a', { pos: s.pos, scale: [1.3, 0.75, 0.25], parent: head });
    b.rotation.order = 'YXZ'; b.rotation.set(s.pitch, s.yaw, 0);
    b.material = new THREE.MeshBasicMaterial({ color: c.blush || '#f08a7a', transparent: true, opacity: 0.55, depthWrite: false });
  }
  addHairDZ(head, c.hair.style, c.hair.color, D.head);

  root.scale.setScalar(c.height);
  toonify(root);
  root.updateMatrixWorld(true);
  addOutlines(root, c.contorno ?? 0.0105);
  root.traverse((o) => { if (o.isMesh && !o.userData.contorno) { o.castShadow = true; o.receiveShadow = true; } });
  const character = { name: c.name, config: c, root, joints, faceRig };
  applyFaceState(character, FACE_DEFAULT);
  return character;
}
