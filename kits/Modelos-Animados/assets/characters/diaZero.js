// Estilo "dia_zero" (estilo toon): boneco cabeça-bola com sombreamento toon e contorno de tinta.
// Usado por makeCharacter quando config.visualStyle === 'dia_zero'.
import * as THREE from 'three';

const TINTA = '#151318';
let gradiente = null;
function gradientMap() {
  if (gradiente) return gradiente;
  // 4 faixas: sombra, meio-tom, luz, brilho
  const tons = new Uint8Array([90, 150, 215, 255]);
  const data = new Uint8Array(tons.length * 4);
  tons.forEach((v, i) => data.set([v, v, v, 255], i * 4));
  gradiente = new THREE.DataTexture(data, tons.length, 1, THREE.RGBAFormat);
  gradiente.minFilter = gradiente.magFilter = THREE.NearestFilter;
  gradiente.generateMipmaps = false;
  gradiente.needsUpdate = true;
  return gradiente;
}

const toonCache = new Map();
export function toonMat(color) {
  const key = new THREE.Color(color).getHexString();
  let m = toonCache.get(key);
  if (!m) {
    // liso e suave como na referência (sem facetas), com leve brilho
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0, flatShading: false });
    toonCache.set(key, m);
  }
  return m;
}

const tintaMat = new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide });

// Troca os materiais padrão por toon (mantém MeshBasic/transparentes como estão).
export function toonify(root) {
  root.traverse((o) => {
    if (!o.isMesh || o.userData.contorno) return;
    const m = o.material;
    if (!m || m.isMeshBasicMaterial || m.transparent) return;
    o.material = toonMat(m.color);
  });
}

// Contorno por casco invertido: uma cópia preta, levemente maior, renderizada só por trás.
// A espessura é aproximadamente constante (em metros) em cada eixo da peça.
export function addOutlines(root, espessura = 0.011, minimo = 0.03) {
  const alvos = [];
  root.traverse((o) => {
    if (!o.isMesh || o.userData.contorno || o.userData.semContorno) return;
    if (o.material?.isMeshBasicMaterial || o.material?.transparent) return;
    alvos.push(o);
  });
  const s = new THREE.Vector3();
  for (const o of alvos) {
    const g = o.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const size = g.boundingBox.getSize(new THREE.Vector3());
    const centro = g.boundingBox.getCenter(new THREE.Vector3());
    // escala mundial aproximada da peça (inclui cabeça ampliada, altura do personagem etc.)
    o.updateWorldMatrix(true, false);
    o.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), s);
    const real = new THREE.Vector3(size.x * s.x, size.y * s.y, size.z * s.z);
    if (Math.max(real.x, real.y, real.z) < minimo) continue;
    const casca = new THREE.Mesh(g, tintaMat);
    casca.userData.contorno = true;
    casca.castShadow = false;
    casca.receiveShadow = false;
    const k = (dim, esc) => 1 + (2 * espessura) / Math.max(dim, 1e-3) / 1; // em unidades reais
    casca.scale.set(k(real.x), k(real.y), k(real.z));
    // escala em torno do centro da geometria
    casca.position.copy(centro).multiplyScalar(1).sub(centro.clone().multiply(casca.scale));
    o.add(casca);
  }
}

// Gorro (beanie) com barra dobrada, ajustado à cabeça elipsoide.
export function addBeanie(head, color, H) {
  const g = new THREE.Group();
  g.position.set(0, H.cy, 0);
  g.rotation.x = -0.32;
  head.add(g);
  const cor = toonMat(color);
  const escuro = toonMat(new THREE.Color(color).multiplyScalar(0.82));
  const ABRE = 0.92; // abertura da copa: barra acima das sobrancelhas
  const copa = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, ABRE), cor);
  copa.scale.set(H.rx * 1.07, H.ry * 1.14, H.rz * 1.07);
  copa.position.y = 0.012;
  g.add(copa);
  const yb = H.ry * 1.14 * Math.cos(ABRE) + 0.012;
  const rb = Math.sin(ABRE);
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.075, 32, 1, true), escuro);
  barra.material = escuro.clone(); barra.material.side = THREE.DoubleSide;
  barra.scale.set(H.rx * 1.1 * rb, 1, H.rz * 1.1 * rb);
  barra.position.y = yb + 0.01;
  g.add(barra);
  // canelado da barra
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, 0.01), escuro);
    r.position.set(Math.sin(a) * H.rx * 1.12 * rb, yb + 0.01, Math.cos(a) * H.rz * 1.12 * rb);
    r.rotation.y = a;
    r.userData.semContorno = true;
    g.add(r);
  }
  return g;
}

// Hood with a real open face aperture, attached to the animated head.
export function addHoodDZ(head, color, H) {
  const hood = new THREE.Group(); hood.name = 'capuz';
  hood.position.y = H.cy; head.add(hood);
  const opening = .94;
  const geo = new THREE.SphereGeometry(1, 40, 28, 0, Math.PI * 2, opening, Math.PI-opening);
  geo.rotateX(Math.PI/2); // polar opening faces +Z, as does the character
  const material = toonMat(color).clone(); material.side = THREE.DoubleSide;
  const shell = new THREE.Mesh(geo, material);
  const rx=H.rx*1.13, ry=H.ry*1.18, rz=H.rz*1.20;
  shell.scale.set(rx,ry,rz); hood.add(shell);
  // A sewn rim makes the opening read as cloth instead of hair or a helmet.
  const points=[];
  for(let i=0;i<=64;i++) {
    const a=i/64*Math.PI*2;
    points.push(new THREE.Vector3(rx*Math.sin(opening)*Math.cos(a),ry*Math.sin(opening)*Math.sin(a),rz*Math.cos(opening)));
  }
  const seam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),64,.012,8,false),toonMat(new THREE.Color(color).multiplyScalar(.84)));
  seam.userData.semContorno=true; hood.add(seam);
  return hood;
}

// Cabelo liso (sem facetas) e afastado da cabeça para não "brigar" com a pele.
export function addHairDZ(head, style, color, H) {
  if (!style || style === 'bald') return;
  const g = new THREE.Group();
  g.position.set(0, H.cy, 0);
  g.rotation.x = -0.35;
  head.add(g);
  const m = toonMat(color);
  const casca = (theta, k = 1.06) => {
    const c = new THREE.Mesh(new THREE.SphereGeometry(1, 44, 24, 0, Math.PI * 2, 0, theta), m);
    c.scale.set(H.rx * k, H.ry * k, H.rz * k);
    g.add(c); return c;
  };
  const bola = (r, x, y, z) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); b.position.set(x, y, z); g.add(b); return b; };
  if (style === 'short' || style === 'fringe') casca(1.15);
  else if (style === 'long' || style === 'bob') {
    casca(1.25);
    const nuca = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, Math.PI * 1.05, Math.PI * 0.9, 0.6, 1.5), m);
    nuca.scale.set(H.rx * 1.1, H.ry * 1.12, H.rz * 1.1); g.add(nuca);
  } else if (style === 'curly') {
    casca(1.2, 1.07);
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, el = 0.55 + 0.35 * ((i % 3) / 2);
      bola(0.075, Math.sin(a) * H.rx * 1.02 * Math.cos(el - 0.5), H.ry * 1.0 * Math.sin(el), Math.cos(a) * H.rz * 1.0 * Math.cos(el - 0.5));
    }
    bola(0.09, 0, H.ry * 1.08, 0);
  } else if (style === 'bun') {
    casca(1.2, 1.065);
    bola(0.085, 0, H.ry * 1.02, -H.rz * 0.45);
  } else if (style === 'ponytail') {
    casca(1.2, 1.065);
    const rabo = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.16, 6, 14), m);
    rabo.position.set(0, H.ry * 0.25, -H.rz * 1.05); rabo.rotation.x = 0.4; g.add(rabo);
  } else if (style === 'sides') {
    const lado = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 16, Math.PI * 0.5, Math.PI, 1.1, 0.7), m);
    lado.scale.set(H.rx * 1.06, H.ry * 1.06, H.rz * 1.06); g.add(lado);
  } else casca(1.15);
  return g;
}

// Óculos redondos lisos, alinhados aos olhos do estilo dia_zero.
export function addGlassesDZ(head, surface, color = '#1b1a20') {
  const m = toonMat(color);
  for (const sx of [1, -1]) {
    const s = surface(sx * 0.088, 0.258, 0.012);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.0085, 10, 40), m);
    aro.position.set(...s.pos); aro.rotation.order = 'YXZ'; aro.rotation.set(s.pitch, s.yaw, 0);
    aro.userData.semContorno = true;
    head.add(aro);
  }
  const b = surface(0, 0.262, 0.016);
  const ponte = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.03, 4, 8), m);
  ponte.position.set(...b.pos); ponte.rotation.z = Math.PI / 2; ponte.userData.semContorno = true;
  head.add(ponte);
}
