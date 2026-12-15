// makeCharacter(config): monta um personagem low-poly sobre o esqueleto único.
// Todos os personagens têm as MESMAS juntas (ver skeleton.js), então qualquer animação serve para qualquer um.
// Só mudam a "pele" (cores, roupa, cabelo, chapéu, rosto) e as proporções (height, build, headScale).

import * as THREE from 'three';
import { buildSkeleton, DIMS, headSurface } from './skeleton.js';
import { mat, rbox, sphere, cylinder, torus, ico, mesh } from './helpers.js';
import { detectiveHair, detectiveCoat, detectiveBeard } from './financeDetective.js';
import { avatarHair, avatarPolo } from './financeAvatar.js';
import { addHair, addHat, addGlasses, addFacialHair, addHeld } from './parts.js';
import { toonify, addOutlines, addBeanie, addHoodDZ, toonMat, addHairDZ, addGlassesDZ } from './diaZero.js';

const CREME = '#F1E4C8';   // cabeça-bola do estilo dia_zero
const LUVA = '#1d1b22';    // mãos em luva escura

export const DEFAULT_CONFIG = {
  name: 'pessoa',
  role: '',
  skin: '#e8b58a',
  height: 1,        // escala uniforme (adulto = 1, criança ≈ 0.65)
  build: 1,         // largura do corpo (0.85 magro ... 1.3 largo)
  headScale: 1,     // cabeça maior/menor
  visualStyle: 'classic', // classic | editorial
  top: { color: '#4a90d9', stripe: null, sleeves: 'short' },   // sleeves: short | long
  bottom: { color: '#3b4a6b', type: 'pants' },                 // type: pants | shorts | skirt
  shoes: '#4a3728',
  hair: { style: 'short', color: '#3b2a1e' },                  // ver HAIR_STYLES
  hat: { type: 'none', color: '#f5c518' },                     // ver HAT_TYPES
  face: { brow: '#2b1d14', mustache: false, beard: false, glasses: false, facialHairColor: '#2b1d14' },
  held: { R: 'none', L: 'none' },                              // ver HELD_ITEMS
  stoop: 0,         // graus de curvatura das costas em repouso (idosos ≈ 10)
};

function merge(base, extra) {
  const out = Array.isArray(base) ? [...base] : { ...base };
  for (const [k, v] of Object.entries(extra || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object') out[k] = merge(base[k], v);
    else out[k] = v;
  }
  return out;
}

function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h % 1000) / 1000;
}

export const FACE_DEFAULT = { eyeOpen: 1, browRaise: 0, browTilt: 0, smile: 0, mouthOpen: 0, look: [0, 0] };

// Constrói o rosto (olhos, sobrancelhas, nariz, boca) e devolve as peças móveis.
// Posições do rosto na cabeça redonda (x, y em coordenadas da junta "head").
const EYE_X = 0.1;
const EYE_Y = 0.24;
const BROW_Y = 0.315;
const MOUTH_Y = 0.09;

// Coloca um grupo deitado na superfície da cabeça (acompanha a curva) e guarda a posição base.
function placeOnHead(group, x, y, lift) {
  const s = headSurface(x, y, lift);
  group.position.set(...s.pos);
  group.rotation.order = 'YXZ';
  group.rotation.set(s.pitch, s.yaw, 0);
  group.userData.base = s.pos.slice();
}

function buildFace(head, skin, browColor, editorial, avatar = false, detective = false, dz = false) {
  const rig = { eyes: [], brows: [] };
  if (dz) return buildFaceDZ(head, rig);

  for (const sx of [1, -1]) {
    const eye = new THREE.Group();
    placeOnHead(eye, sx * EYE_X, EYE_Y, 0.004);
    head.add(eye);
    if(avatar){
      mesh(sphere(.055,20,14),'#f6f3ee',{scale:[1,1.15,.35],parent:eye});
      mesh(sphere(.035,20,14),detective?'#6599ad':'#322e2b',{pos:[0,-.001,.018],scale:[.9,1.14,.38],parent:eye});
      mesh(sphere(.021,12,10),'#111318',{pos:[0,0,.027],scale:[1,1.2,.22],parent:eye});
      mesh(sphere(.009,8,8),'#ffffff',{pos:[-.010,.014,.033],parent:eye});
    } else {
    mesh(sphere(editorial ? 0.030 : 0.042), '#1d1a1a', { scale: [1, 1.25, 0.45], parent: eye });
    mesh(sphere(editorial ? 0.007 : 0.013), editorial ? '#e6ded3' : '#ffffff',
      { pos: editorial ? [0.006 * sx, 0.011, 0.013] : [0.012 * sx, 0.018, 0.016], parent: eye });
    }
    if(detective) eye.scale.set(.82,.80,.96);
    rig.eyes.push(eye);

    const brow = new THREE.Group();
    placeOnHead(brow, sx * EYE_X, BROW_Y, 0.006);
    head.add(brow);
    mesh(rbox(0.085, editorial ? 0.015 : 0.022, 0.025, editorial ? 0.007 : 0.01), browColor, { parent: brow });
    rig.brows.push(brow);

    mesh(sphere(0.045), skin, { pos: [sx * DIMS.head.rx * 0.98, DIMS.head.cy - 0.02, 0], scale: [0.6, 1, 0.8], parent: head });
  }
  const nose = headSurface(0, 0.17, 0.01);
  mesh(sphere(editorial ? 0.027 : 0.035), skin, { pos: nose.pos, scale: [1, 1, 0.9], parent: head });

  const mouth = new THREE.Group();
  placeOnHead(mouth, 0, MOUTH_Y, 0.004);
  head.add(mouth);
  rig.mouthLine = mesh(rbox(0.08, 0.014, 0.014, 0.005), '#3a1f1f', { parent: mouth });
  rig.mouthArc = new THREE.Group();
  mesh(torus(0.05, 0.009, Math.PI, 4, 10), '#3a1f1f', { parent: rig.mouthArc });
  mouth.add(rig.mouthArc);
  rig.mouthOpen = mesh(sphere(0.045), '#4a1818', { scale: [1, 0.01, 0.4], parent: mouth });
  if (avatar) {
    const n=32, positions=new Float32Array((n+1)*3), indices=[];
    for(let i=0;i<n;i++)indices.push(0,1+i,1+(i+1)%n);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));geo.setIndex(indices);
    rig.speakingMouth=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:'#442027',side:THREE.DoubleSide}));
    rig.speakingMouth.position.z=.015;mouth.add(rig.speakingMouth);
    rig.smileTeeth=mesh(rbox(.055,.009,.008,.003),'#f6f1e8',{pos:[0,.009,.019],parent:mouth});
  }
  return rig;
}


// Rosto do estilo dia_zero: olhos ovais altos com brilho, sobrancelha grossa, boca de traço; sem nariz/orelha.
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
  mesh(torus(0.034, 0.0065, Math.PI, 6, 16), INK, { parent: rig.mouthArc });
  mouth.add(rig.mouthArc);
  rig.mouthOpen = mesh(sphere(0.046, 18, 14), '#3b1820', { scale: [1, 0.01, 0.35], parent: mouth });
  rig.lingua = mesh(sphere(0.026, 12, 10), '#e8707a', { pos: [0, -0.018, 0.006], scale: [1.2, 0.5, 0.3], parent: mouth }); rig.lingua.userData.semContorno = true;
  for (const m of [rig.mouthLine, rig.mouthOpen]) m.userData.semContorno = true;
  rig.mouthArc.traverse((o) => { o.userData.semContorno = true; });
  return rig;
}

// Aplica um estado de rosto: { eyeOpen, browRaise, browTilt, smile, mouthOpen, look:[x,y] }
export function applyFaceState(character, state = {}) {
  const f = { ...FACE_DEFAULT, ...state };
  const rig = character.faceRig;
  const eyeOpen = THREE.MathUtils.clamp(f.eyeOpen, 0, 1.3);
  rig.eyes.forEach((eye, i) => {
    eye.scale.set(character.config.avatar === 'canal-de' ? .82 : 1, Math.max(0.08, eyeOpen) * (character.config.avatar === 'canal-de' ? .80 : 1), 1);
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
  if (rig.lingua) rig.lingua.visible = open > 0.35;
  rig.mouthLine.visible = open <= 0.05 && Math.abs(smile) < 0.25;
  rig.mouthArc.visible = open <= 0.05 && Math.abs(smile) >= 0.25;
  rig.mouthArc.rotation.z = smile >= 0 ? Math.PI : 0;
  rig.mouthArc.scale.set(1, 0.45 * Math.abs(smile) + 0.05, 1);
  rig.mouthArc.position.y = smile >= 0 ? 0.01 : -0.015;
  if(rig.speakingMouth){
    const a=rig.speakingMouth.geometry.attributes.position, w=.046*(1+.22*Math.max(0,smile)),h=.006+open*.034;
    a.setXYZ(0,0,0,0);
    for(let i=0;i<32;i++){const ang=i/32*Math.PI*2,x=Math.cos(ang)*w,y=Math.sin(ang)*h+smile*.025*Math.cos(ang)**2;a.setXYZ(i+1,x,y,0);}
    a.needsUpdate=true;rig.speakingMouth.geometry.computeBoundingSphere();
    rig.speakingMouth.visible=open>.05;rig.mouthOpen.visible=false;
    rig.smileTeeth.visible=open>.18&&smile>.5;rig.smileTeeth.position.y=h*.50+smile*.005;
  }
}

export function makeCharacter(userConfig = {}) {
  const c = merge(DEFAULT_CONFIG, userConfig);
  const { root, joints } = buildSkeleton();
  const w = c.build;
  const D = DIMS;
  const editorial = c.visualStyle === 'editorial';
  const dz = c.visualStyle === 'dia_zero';
  if (dz) return makeCharacterDZ(c);
  const detective = c.avatar === 'canal-de';
  const avatar = c.avatar === 'canal-br' || detective;
  const long = c.top.sleeves === 'long';
  const bottomColor = c.bottom.color;
  const legsCovered = c.bottom.type === 'pants';

  // ---- tronco ----
  mesh(rbox(0.34 * w, 0.17, 0.22, 0.05), bottomColor, { pos: [0, 0.04, 0], parent: joints.hips });
  mesh(rbox(0.36 * w, avatar ? 0.29 : 0.23, 0.23, avatar ? 0.09 : 0.05), c.top.color, { pos: [0, 0.09, 0], parent: joints.spine });
  mesh(rbox(0.43 * w, avatar ? 0.38 : 0.33, 0.26, (avatar || editorial) ? 0.10 : 0.07), c.top.color, { pos: [0, 0.14, 0], parent: joints.chest });
  if (c.top.stripe) {
    mesh(rbox(0.445 * w, 0.045, 0.275, 0.012), c.top.stripe, { pos: [0, 0.2, 0], parent: joints.chest });
    mesh(rbox(0.445 * w, 0.045, 0.275, 0.012), c.top.stripe, { pos: [0, 0.07, 0], parent: joints.chest });
  }
  mesh(cylinder(0.05, 0.055, 0.1, 7), c.skin, { pos: [0, 0.03, 0], parent: joints.neck });

  if(detective) detectiveCoat(joints,c);
  else if(avatar) avatarPolo(joints,c.top.color);

  if(c.top.letter && typeof document!=='undefined') {
    const cv=document.createElement('canvas');cv.width=cv.height=256;const ct=cv.getContext('2d');ct.clearRect(0,0,256,256);ct.fillStyle='#fff5da';ct.font='900 220px Arial';ct.textAlign='center';ct.textBaseline='middle';ct.fillText(c.top.letter,128,137);
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
    const letter=new THREE.Mesh(new THREE.PlaneGeometry(.25,.25),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));letter.position.set(0,.14,.136);joints.chest.add(letter);
  }

  // ---- braços ----
  for (const side of ['L', 'R']) {
    mesh(sphere(0.07 * Math.sqrt(w)), c.top.color, { pos: [0, 0, 0], parent: joints['arm' + side] });
    mesh(rbox(0.115 * w, (avatar && !detective) ? 0.19 : 0.28, 0.115, 0.045), c.top.color, { pos: [0, (avatar && !detective) ? -0.075 : -0.12, 0], parent: joints['arm' + side] });
    if(avatar && !detective) mesh(rbox(.098*w,.14,.098,.035),c.skin,{pos:[0,-.20,0],parent:joints['arm'+side]});
    mesh(rbox(0.095 * w, 0.25, 0.095, 0.04), long ? c.top.color : c.skin, { pos: [0, -0.115, 0], parent: joints['forearm' + side] });
    mesh(sphere(0.055), c.skin, { pos: [0, -0.035, 0], parent: joints['hand' + side] });
  }

  // ---- pernas ----
  for (const side of ['L', 'R']) {
    mesh(rbox(0.145 * w, 0.32, 0.145, 0.05), c.bottom.type === 'skirt' ? c.skin : bottomColor, { pos: [0, -0.14, 0], parent: joints['leg' + side] });
    mesh(rbox(0.12 * w, 0.3, 0.12, 0.04), legsCovered ? bottomColor : c.skin, { pos: [0, -0.13, 0], parent: joints['shin' + side] });
    mesh(rbox(0.14 * w, 0.11, 0.25, 0.045), c.shoes, { pos: [0, -0.045, 0.05], parent: joints['foot' + side] });
  }
  if (c.bottom.type === 'skirt') {
    mesh(cylinder(0.2 * w, 0.28 * w, 0.26, 9), bottomColor, { pos: [0, -0.07, 0], parent: joints.hips });
  }

  // ---- cabeça ----
  const head = new THREE.Group();
  head.name = 'headGroup';
  if (avatar) head.scale.set(c.headScale*.94,c.headScale*1.04,c.headScale*.94);
  else if (editorial) head.scale.set(c.headScale * 0.80, c.headScale * 0.92, c.headScale * 0.88);
  else head.scale.setScalar(c.headScale);
  joints.head.add(head);
  mesh(avatar ? sphere(1,20,14) : ico(2), c.skin, { pos: [0, D.head.cy, 0], scale: [D.head.rx, D.head.ry, D.head.rz], parent: head });
  const faceRig = buildFace(head, c.skin, c.face.brow, editorial, avatar, detective);
  if(detective) detectiveHair(head,c.hair.color);
  else if(avatar) avatarHair(head,c.hair.color);
  else addHair(head, c.hair.style, c.hair.color, c.hat.type);
  addHat(head, c.hat.type, c.hat.color);
  if (c.face.glasses) addGlasses(head);
  if(detective) detectiveBeard(head);
  else addFacialHair(head, c.face, c.face.facialHairColor);

  addHeld(joints.handR, c.held.R);
  addHeld(joints.handL, c.held.L);

  // ---- escala e repouso ----
  root.scale.setScalar(c.height);
  const rest = {};
  const stoop = THREE.MathUtils.degToRad(c.stoop);
  if (stoop) {
    rest.spine = [stoop * 0.5, 0, 0];
    rest.chest = [stoop * 0.6, 0, 0];
    rest.head = [-stoop * 0.7, 0, 0];
  }

  if(avatar) root.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.flatShading=false;o.material.needsUpdate=true;}});
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const character = {
    name: c.name,
    config: c,
    root,
    joints,
    faceRig,
    rest,
    seed: hashSeed(c.name),
    heightScale: c.height,
  };
  root.name = `personagem:${c.name}`;
  root.userData.character = character;
  applyFaceState(character, FACE_DEFAULT);
  return character;
}

// ---------------------------------------------------------------------------------------------
// Estilo dia_zero (estilo toon): cabeça-bola creme grande e lisa, contorno de tinta, gola grossa,
// membros finos em cápsula, mãos em luva escura, tênis coloridos. Identidade = cabelo/chapéu + roupa.
const capsula = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
function makeCharacterDZ(c) {
  const { root, joints } = buildSkeleton();
  const w = c.build;
  const D = DIMS;
  const top = c.top.color, bot = c.bottom.color;
  const long = c.top.sleeves !== 'short';
  const pele = c.skinDZ || c.skin || CREME;   // identidade própria: cada personagem com seu tom de pele

  // tronco (moletom/jaqueta arredondado)
  mesh(rbox(0.30 * w, 0.17, 0.21, 0.075), bot, { pos: [0, 0.04, 0], parent: joints.hips });
  mesh(rbox(0.33 * w, 0.25, 0.23, 0.10), top, { pos: [0, 0.09, 0], parent: joints.spine });
  mesh(rbox(0.38 * w, 0.32, 0.25, 0.115), top, { pos: [0, 0.14, 0], parent: joints.chest });
  // gola grossa que esconde o pescoço
  const gola = mesh(torus(0.095, 0.05, Math.PI * 2, 10, 24), c.top.collar || top, { pos: [0, 0.305, 0], rot: [Math.PI / 2, 0, 0], parent: joints.chest });
  mesh(cylinder(0.07, 0.08, 0.1, 14), c.top.collar || top, { pos: [0, 0.02, 0], parent: joints.neck });
  if (c.top.zip) mesh(rbox(0.018, 0.30, 0.012, 0.005), c.top.zip, { pos: [0, 0.135, 0.128], parent: joints.chest });
  // avental (vizinha): placa fina na frente do peito e do quadril, com bolso
  if (c.apron) {
    // avental inteiro: peitilho no peito + saia contínua na frente da barriga e do quadril
    mesh(rbox(0.22 * w, 0.17, 0.018, 0.012), c.apron, { pos: [0, 0.13, 0.13], parent: joints.chest });
    mesh(rbox(0.30 * w, 0.36, 0.018, 0.014), c.apron, { pos: [0, -0.05, 0.122], parent: joints.spine });
    mesh(rbox(0.11, 0.065, 0.01, 0.006), c.apronPocket || '#e0b04a', { pos: [0, -0.09, 0.133], parent: joints.spine });
    mesh(rbox(0.34 * w, 0.025, 0.24, 0.01), c.apronPocket || '#e0b04a', { pos: [0, 0.10, 0], parent: joints.spine });
  }

  // braços
  for (const side of ['L', 'R']) {
    mesh(sphere(0.066 * Math.sqrt(w), 16, 12), top, { pos: [0, -0.005, 0], parent: joints['arm' + side] });
    mesh(capsula(0.05 * Math.sqrt(w), 0.19), top, { pos: [0, -0.12, 0], parent: joints['arm' + side] });
    mesh(capsula(0.045 * Math.sqrt(w), 0.17), long ? top : pele, { pos: [0, -0.11, 0], parent: joints['forearm' + side] });
    mesh(sphere(0.058, 16, 12), LUVA, { pos: [0, -0.04, 0.005], scale: [1, 1.12, 0.85], parent: joints['hand' + side] });
    mesh(sphere(0.022, 10, 8), LUVA, { pos: [side === 'L' ? 0.045 : -0.045, -0.02, 0.03], parent: joints['hand' + side] });
  }
  // pernas
  for (const side of ['L', 'R']) {
    mesh(capsula(0.058 * Math.sqrt(w), 0.22), bot, { pos: [0, -0.14, 0], parent: joints['leg' + side] });
    mesh(capsula(0.05 * Math.sqrt(w), 0.21), bot, { pos: [0, -0.13, 0], parent: joints['shin' + side] });
    mesh(rbox(0.125, 0.085, 0.245, 0.04), c.shoes, { pos: [0, -0.05, 0.05], parent: joints['foot' + side] });
    mesh(rbox(0.13, 0.03, 0.25, 0.012), c.sole || '#f4f1ea', { pos: [0, -0.088, 0.05], parent: joints['foot' + side] });
  }

  // cabeça-bola
  const head = new THREE.Group();
  head.name = 'headGroup';
  head.scale.setScalar(c.headScale * 1.55);
  head.position.y = -0.035;
  joints.head.add(head);
  mesh(sphere(1, 48, 36), pele, { pos: [0, D.head.cy, 0], scale: [D.head.rx, D.head.ry * 1.02, D.head.rz * 1.05], parent: head });
  const faceRig = buildFaceDZ(head, { eyes: [], brows: [] });
  // Six-centimetre icing dab: child of the animated head, never a world-space prop.
  let mancha = null;
  if (c.mancha) {
    const radius = 0.03 / (c.height * c.headScale * 1.55);
    mancha = mesh(new THREE.IcosahedronGeometry(radius, 1), c.mancha.cor || '#f6d7e3', {
      pos: [0, 0.225, D.head.rz * 1.05 + radius * 0.48],
      scale: [1, 0.85, 0.72], parent: head,
    });
    mancha.name = 'mancha_nariz';
    mancha.userData.semContorno = true;
    mancha.visible = false;
  }
  // bochechas coradas (marca do estilo toon)
  for (const sx of [1, -1]) { const s = headSurface(sx * 0.14, 0.17, 0.002); const b = mesh(sphere(0.03, 14, 10), c.blush || '#f08a7a', { pos: s.pos, scale: [1.3, 0.75, 0.25], parent: head }); b.rotation.order = 'YXZ'; b.rotation.set(s.pitch, s.yaw, 0); b.material = new THREE.MeshBasicMaterial({ color: c.blush || '#f08a7a', transparent: true, opacity: 0.55, depthWrite: false }); }
  if (c.hat.type === 'gorro') addBeanie(head, c.hat.color, D.head);
  else if (c.hat.type === 'capuz') addHoodDZ(head, c.top.color, D.head);
  else {
    addHairDZ(head, c.hair.style, c.hair.color, D.head);
    if (c.hat.type && c.hat.type !== 'none') addHat(head, c.hat.type, c.hat.color);
  }
  if (c.face.glasses) addGlassesDZ(head, headSurface);
  // fone de ouvido (arco + conchas)
  if (c.fone) {
    const cor = c.fone === true ? '#1b1a20' : c.fone;
    const arco = mesh(torus(1, 0.035, Math.PI, 8, 32), cor, { pos: [0, D.head.cy, 0], scale: [D.head.rx * 1.24, D.head.ry * 1.28, 1], parent: head }); arco.name = 'fone_arco';
    for (const sx of [1, -1]) { const s = { pos: [sx * (D.head.rx + 0.043), D.head.cy, 0] }; const concha = mesh(cylinder(0.075, 0.075, 0.06, 20), cor, { pos: s.pos, rot: [0, 0, Math.PI / 2], parent: head }); concha.name = `fone_concha_${sx}`; mesh(cylinder(0.06, 0.06, 0.065, 20), c.foneDetalhe || '#FF6B35', { pos: [0, 0, 0], parent: concha }); }
  }
  // prancheta na mão esquerda (vizinha)
  if (c.prancheta) {
    const pr = new THREE.Group(); pr.name = 'prancheta'; pr.position.set(0.0, -0.1, 0.07); pr.rotation.set(-1.2, 0, 0); joints.handL.add(pr);
    mesh(rbox(0.24, 0.32, 0.018, 0.01), '#a8743f', { parent: pr });
    mesh(rbox(0.21, 0.27, 0.006, 0.004), '#fbf8f1', { pos: [0, -0.01, 0.012], parent: pr });
    mesh(rbox(0.09, 0.04, 0.02, 0.006), '#9aa3ad', { pos: [0, 0.15, 0.012], parent: pr });
  }
  if (c.held && c.held.R === 'mug') { addHeld(joints.handR, 'mug'); joints.handR.children.at(-1).name = 'caneca'; }

  root.scale.setScalar(c.height);
  const rest = {};
  const stoop = THREE.MathUtils.degToRad(c.stoop);
  if (stoop) { rest.spine = [stoop * 0.5, 0, 0]; rest.chest = [stoop * 0.6, 0, 0]; rest.head = [-stoop * 0.7, 0, 0]; }

  toonify(root);
  root.updateMatrixWorld(true);
  addOutlines(root, c.contorno ?? 0.0105);
  root.traverse((o) => { if (o.isMesh && !o.userData.contorno) { o.castShadow = true; o.receiveShadow = true; } });

  const character = { name: c.name, config: c, root, joints, faceRig, rest, seed: hashSeed(c.name), heightScale: c.height };
  character.updateTime = (t) => { if (mancha) mancha.visible = t >= (c.mancha.de ?? 0); };
  // Keep the occupied hand in a carrying pose after ALL clips/layers have blended.
  // The prop stays attached to that hand; only the free arm performs large gestures.
  character.constrainProps = () => {
    for (const [side, name] of [['L', 'prancheta'], ['R', 'caneca']]) {
      const prop = root.getObjectByName(name); if (!prop) continue;
      joints['arm' + side].rotation.set(-Math.PI / 3, 0, 0);
      joints['forearm' + side].rotation.set(-35 * Math.PI / 180, 0, 0);
      joints['hand' + side].rotation.set(0, 0, 0);
      root.updateMatrixWorld(true);
      const hand = joints['hand' + side];
      const desired = new THREE.Vector3(side === 'L' ? 0.25 : -0.25, 0.08, 0.64);
      prop.position.copy(hand.worldToLocal(joints.chest.localToWorld(desired)));
      const rotation = joints.chest.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(name === 'prancheta' ? -1.0 : 0, 0, 0)));
      prop.quaternion.copy(hand.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(rotation));
    }
  };
  character.constrainProps();
  root.name = `personagem:${c.name}`;
  root.userData.character = character;
  applyFaceState(character, FACE_DEFAULT);
  return character;
}
