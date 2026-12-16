// Cópia do helpers.js do kit Modelos Animados.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const geoCache = new Map();
const matCache = new Map();

export function mat(color) {
  const key = String(color);
  let m = matCache.get(key);
  if (!m) { m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, metalness: 0 }); matCache.set(key, m); }
  return m;
}
function cached(key, make) { let g = geoCache.get(key); if (!g) { g = make(); geoCache.set(key, g); } return g; }

export function rbox(w, h, d, r = 0.03) {
  const rad = Math.min(r, Math.min(w, h, d) / 2 - 1e-4);
  return cached(`rb:${w}:${h}:${d}:${rad}`, () => new RoundedBoxGeometry(w, h, d, 2, rad));
}
export function sphere(r, ws = 8, hs = 6) { return cached(`sp:${r}:${ws}:${hs}`, () => new THREE.SphereGeometry(r, ws, hs)); }
export function cylinder(rTop, rBottom, h, seg = 8) { return cached(`cy:${rTop}:${rBottom}:${h}:${seg}`, () => new THREE.CylinderGeometry(rTop, rBottom, h, seg)); }
export function torus(r, tube, arc = Math.PI * 2, rs = 4, ts = 10) { return cached(`to:${r}:${tube}:${arc}:${rs}:${ts}`, () => new THREE.TorusGeometry(r, tube, rs, ts, arc)); }

export function mesh(geometry, color, opts = {}) {
  const m = new THREE.Mesh(geometry, mat(color));
  m.castShadow = true; m.receiveShadow = true;
  if (opts.pos) m.position.set(...opts.pos);
  if (opts.rot) m.rotation.set(...opts.rot);
  if (opts.scale) { if (Array.isArray(opts.scale)) m.scale.set(...opts.scale); else m.scale.setScalar(opts.scale); }
  if (opts.parent) opts.parent.add(m);
  return m;
}
