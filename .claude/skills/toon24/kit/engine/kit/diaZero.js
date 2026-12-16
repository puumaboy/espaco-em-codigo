// Cópia (trechos usados no teste) do diaZero.js do kit Modelos Animados.
import * as THREE from 'three';

const TINTA = '#151318';
const toonCache = new Map();
export function toonMat(color) {
  const key = new THREE.Color(color).getHexString();
  let m = toonCache.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0, flatShading: false }); toonCache.set(key, m); }
  return m;
}
const tintaMat = new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide });

export function toonify(root) {
  root.traverse((o) => {
    if (!o.isMesh || o.userData.contorno) return;
    const m = o.material;
    if (!m || m.isMeshBasicMaterial || m.transparent) return;
    o.material = toonMat(m.color);
  });
}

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
    o.updateWorldMatrix(true, false);
    o.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), s);
    const real = new THREE.Vector3(size.x * s.x, size.y * s.y, size.z * s.z);
    if (Math.max(real.x, real.y, real.z) < minimo) continue;
    const casca = new THREE.Mesh(g, tintaMat);
    casca.userData.contorno = true; casca.castShadow = false; casca.receiveShadow = false;
    const k = (dim) => 1 + (2 * espessura) / Math.max(dim, 1e-3);
    casca.scale.set(k(real.x), k(real.y), k(real.z));
    casca.position.copy(centro).sub(centro.clone().multiply(casca.scale));
    o.add(casca);
  }
}

export function addHairDZ(head, style, color, H) {
  if (!style || style === 'bald') return;
  const g = new THREE.Group();
  g.position.set(0, H.cy, 0);
  g.rotation.x = -0.35;
  head.add(g);
  const m = toonMat(color);
  const c = new THREE.Mesh(new THREE.SphereGeometry(1, 44, 24, 0, Math.PI * 2, 0, 1.15), m);
  c.scale.set(H.rx * 1.06, H.ry * 1.06, H.rz * 1.06);
  g.add(c);
  return g;
}
