// Boneco "toon" novo do estilo22: cabeça grande e redonda, olhos ovais brilhantes,
// moletom liso, braços e pernas em cápsula, mãos de pele, tênis. Mesmo esqueleto do kit DZ.
import * as THREE from 'three';
import { buildSkeleton } from './skeleton.js';
import { toonMat, addOutlines } from './diaZero.js';

const B = {
  ankle: .075, shin: .17, thigh: .17, spine: .05, abdomen: .1, chest: .16, neck: .02,
  hipHalf: .06, shoulderX: .135, shoulderDrop: .035, upperArm: .145, forearm: .135,
  headR: .215, headCy: .205,
};
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16);
const sphG = (r, ws = 28, hs = 20) => new THREE.SphereGeometry(r, ws, hs);
const basic = (c) => new THREE.MeshBasicMaterial({ color: c });
const darker = (c, k = .82) => { const x = new THREE.Color(c); x.multiplyScalar(k); return '#' + x.getHexString(); };

export function makeToon(c) {
  c = { height: 1, skin: '#f6d2b0', hair: 'short', hairc: '#2b1b12', top: '#e86a4a', pants: '#3b4a6b', shoe: '#f4f1ea', ...c };
  const { root, joints: J } = buildSkeleton();
  // reposiciona as juntas com as proporções novas
  J.hips.position.set(0, B.ankle + B.shin + B.thigh, 0);
  J.spine.position.set(0, B.spine, 0); J.chest.position.set(0, B.abdomen, 0);
  J.neck.position.set(0, B.chest, 0); J.head.position.set(0, B.neck, 0);
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    J['arm' + s].position.set(sx * B.shoulderX, B.chest - B.shoulderDrop, 0);
    J['forearm' + s].position.set(0, -B.upperArm, 0); J['hand' + s].position.set(0, -B.forearm, 0);
    J['leg' + s].position.set(sx * B.hipHalf, 0, 0); J['shin' + s].position.set(0, -B.thigh, 0); J['foot' + s].position.set(0, -B.shin, 0);
  }
  const mk = (geo, col, parent, pos = [0, 0, 0], sc = [1, 1, 1], rot = [0, 0, 0], mat) => {
    const m = new THREE.Mesh(geo, mat || toonMat(col)); m.position.set(...pos); m.scale.set(...sc); m.rotation.set(...rot);
    m.castShadow = true; parent.add(m); return m;
  };
  const top = c.top, pants = c.pants, skin = c.skin;
  const suit = !!c.suit;
  // quadril + tronco (moletom ou paletó)
  mk(sphG(.13), pants, J.hips, [0, .01, 0], [1.05, .78, .82]);
  mk(cap(.128, .13), top, J.spine, [0, .1, 0], [1.06, 1, .84]);
  mk(new THREE.TorusGeometry(.125, .022, 10, 28), darker(top, .9), J.spine, [0, -.005, 0], [1.06, .84, 1], [Math.PI / 2, 0, 0]);
  if (suit) {
    const v = mk(new THREE.CircleGeometry(.07, 3), '#ffffff', J.chest, [0, .07, .112], [.9, 1.3, 1], [0, 0, -Math.PI / 2], basic('#f6f6f6'));
    v.userData.semContorno = true;
    if (c.tie) { mk(new THREE.BoxGeometry(.03, .12, .012), c.tie, J.chest, [0, .02, .116]); mk(new THREE.BoxGeometry(.035, .025, .015), c.tie, J.chest, [0, .085, .116]); }
    for (const sx of [-1, 1]) mk(sphG(.012, 8, 6), '#222', J.chest, [0, -.06 + sx * .0, .118 + (sx > 0 ? 0 : 0)], [1, 1, .5]);
  } else {
    // capuz atrás do pescoço, cordões e bolso canguru
    mk(new THREE.TorusGeometry(.085, .035, 10, 24), darker(top, .9), J.chest, [0, .15, -.015], [1.1, 1, 1], [Math.PI / 2 - .25, 0, 0]);
    for (const sx of [-1, 1]) { mk(cap(.006, .07), '#f4f1ea', J.chest, [sx * .04, .1, .112], [1, 1, 1], [-.2, 0, sx * .1]); mk(sphG(.01, 8, 6), '#f4f1ea', J.chest, [sx * .043, .055, .118]); }
    mk(new THREE.BoxGeometry(.14, .06, .02), darker(top, .9), J.spine, [0, .06, .108], [1, 1, 1], [-.12, 0, 0]);
  }
  if (c.skirt) mk(new THREE.CylinderGeometry(.1, .17, .14, 20), c.skirt, J.hips, [0, -.05, 0]);
  // braços
  const sleeve = c.sleeves === 'short' ? skin : top;
  for (const s of ['L', 'R']) {
    mk(sphG(.05), top, J['arm' + s], [0, -.005, 0]);
    mk(cap(.043, .11), top, J['arm' + s], [0, -.075, 0]);
    mk(cap(.039, .1), sleeve, J['forearm' + s], [0, -.065, 0]);
    if (sleeve === top) mk(new THREE.TorusGeometry(.036, .012, 8, 18), darker(top, .88), J['forearm' + s], [0, -.12, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    mk(sphG(.048), skin, J['hand' + s], [0, -.025, .005], [1, 1.08, .9]);
    mk(cap(.016, .02), skin, J['hand' + s], [s === 'L' ? -.035 : .035, -.01, .025], [1, 1, 1], [0, 0, s === 'L' ? .6 : -.6]);
    // pernas
    mk(cap(.056, .12), pants, J['leg' + s], [0, -.08, 0]);
    mk(cap(.05, .11), pants, J['shin' + s], [0, -.075, 0]);
    mk(new THREE.CylinderGeometry(.052, .052, .03, 18), darker(pants, .85), J['shin' + s], [0, -.15, 0]);
    const sh = mk(new THREE.SphereGeometry(.06, 20, 14), c.shoe, J['foot' + s], [0, -.035, .035], [1, .75, 1.55]);
    mk(new THREE.BoxGeometry(.11, .022, .19), darker(c.shoe, .7), J['foot' + s], [0, -.068, .035]);
  }
  // pescoço e cabeça
  mk(cap(.04, .02), skin, J.neck, [0, .01, 0]);
  const H = new THREE.Group(); H.position.set(0, B.headCy, 0); J.head.add(H);
  const R = B.headR, ky = .97, kz = .95;
  mk(sphG(R, 40, 30), skin, H, [0, 0, 0], [1, ky, kz]);
  const surf = (x, y) => kz * R * Math.sqrt(Math.max(.02, 1 - (x / R) ** 2 - (y / (R * ky)) ** 2));
  for (const sx of [-1, 1]) mk(sphG(.045, 14, 10), skin, H, [sx * R * .97, -.01, 0], [.55, 1, .8]);
  // rosto
  const eyes = [], brows = [];
  for (const sx of [-1, 1]) {
    const ex = sx * .072, ey = .015;
    const eg = new THREE.Group(); eg.position.set(ex, ey, surf(ex, ey) - .004); eg.userData.base = [ex, ey]; H.add(eg);
    const e = mk(sphG(.031, 20, 16), '#141218', eg, [0, 0, 0], [1, 1.38, .45], [0, 0, 0], basic('#141218')); e.userData.semContorno = true;
    const hl = mk(sphG(.0105, 10, 8), '#ffffff', eg, [.011, .017, .012], [1, 1, .5], [0, 0, 0], basic('#ffffff')); hl.userData.semContorno = true;
    const hl2 = mk(sphG(.005, 8, 6), '#ffffff', eg, [-.009, -.016, .012], [1, 1, .5], [0, 0, 0], basic('#ffffff')); hl2.userData.semContorno = true;
    eyes.push(eg);
    const by = .085, bx = sx * .074;
    const b = mk(cap(.0085, .04), c.hairc === '#eeeeee' ? '#9a9a9a' : darker(c.hairc, .8), H, [bx, by, surf(bx, by) + .002], [1, 1, .6], [0, 0, Math.PI / 2], basic(darker(c.hairc, .7)));
    b.userData.base = [bx, by]; b.userData.semContorno = true; brows.push(b);
    const bl = mk(sphG(.03, 14, 10), '#f39a92', H, [sx * .125, -.045, surf(sx * .125, -.045) - .008], [1.2, .7, .3], [0, sx * .5, 0], basic('#f6a39b'));
    bl.userData.semContorno = true;
  }
  const my = -.075, mz = surf(0, my);
  const mouthLine = mk(cap(.006, .03), '#3a1e1e', H, [0, my, mz + .003], [1, 1, .5], [0, 0, Math.PI / 2], basic('#3a1e1e'));
  const mouthArc = mk(new THREE.TorusGeometry(.024, .0065, 8, 20, Math.PI), '#3a1e1e', H, [0, my, mz + .003], [1, 1, .5], [0, 0, Math.PI], basic('#3a1e1e'));
  const mouthOpen = mk(sphG(.03, 16, 12), '#5a1a22', H, [0, my - .006, mz - .006], [1, 1, .4], [0, 0, 0], basic('#5a1a22'));
  const lingua = mk(sphG(.017, 12, 8), '#ef7c86', mouthOpen, [0, -.012, .006], [1.2, .7, 1], [0, 0, 0], basic('#ef7c86'));
  const grin = new THREE.Group(); grin.position.set(0, my, mz - .002); H.add(grin);
  { const g1 = mk(new THREE.CircleGeometry(.04, 20, Math.PI, Math.PI), '#5a1a22', grin, [0, .006, .004], [1, .9, 1], [0, 0, 0], basic('#5a1a22')); g1.userData.semContorno = true;
    const g2 = mk(new THREE.PlaneGeometry(.07, .014), '#fff', grin, [0, -.001, .006], [1, 1, 1], [0, 0, 0], basic('#ffffff')); g2.userData.semContorno = true; }
  for (const m of [mouthLine, mouthArc, mouthOpen, lingua]) m.userData.semContorno = true;
  // cabelo
  const hc = c.hairc, hm = toonMat(hc);
  const hairCap = (k = 1) => mk(new THREE.SphereGeometry(R * 1.045, 36, 20, 0, Math.PI * 2, 0, Math.PI * .47 * k), hc, H, [0, .005, -.004], [1, ky, kz], [-.42, 0, 0]);
  if (c.hair !== 'bald') {
    hairCap(c.hair === 'long' ? 1.08 : 1);
    if (c.hair === 'short' || c.hair === 'swoop') {
      // franja lateral em mecha
      mk(sphG(.09, 18, 12), hc, H, [-.05, .14, .13], [1.5, .55, .75], [.35, .2, .35]);
      mk(sphG(.07, 16, 10), hc, H, [.09, .16, .1], [1.2, .5, .8], [.3, -.3, -.25]);
    }
    if (c.hair === 'long') {
      mk(sphG(R * 1.02, 28, 20), hc, H, [0, -.06, -.07], [1.03, 1.15, .72]);
      for (const sx of [-1, 1]) mk(cap(.045, .17), hc, H, [sx * .19, -.11, .02], [1, 1, .8], [0, 0, sx * .08]);
      mk(sphG(.09, 18, 12), hc, H, [0, .15, .12], [1.9, .5, .8], [.4, 0, 0]);
      for (const sx of [-1, 1]) { const l = mk(cap(.004, .018), '#141218', H, [sx * .1, .055, surf(sx * .1, .055)], [1, 1, .5], [0, 0, sx * -.9], basic('#141218')); l.userData.semContorno = true; }
    }
    if (c.hair === 'bun') { mk(sphG(.075, 18, 12), hc, H, [0, .2, -.09]); mk(sphG(.09, 18, 12), hc, H, [0, .15, .12], [1.9, .5, .8], [.4, 0, 0]); }
    if (c.hair === 'thin') { /* só a calota */ }
  } else {
    if (!c.hat) for (const sx of [-1, 1]) mk(sphG(.06, 14, 10), hc, H, [sx * .17, -.01, -.13], [.55, .8, .9]);
  }
  if (c.pig) for (const sx of [-1, 1]) { mk(sphG(.06, 14, 10), hc, H, [sx * .23, .02, -.06], [1, 1.25, 1]); mk(sphG(.022, 10, 8), c.bow || '#ff4f8b', H, [sx * .2, .09, -.04]); }
  if (c.bow) { for (const sx of [-1, 1]) mk(sphG(.04, 12, 8), c.bow, H, [sx * .045 + .1, .19, .1], [1.3, .8, .7]); mk(sphG(.02, 8, 6), c.bow, H, [.1, .19, .12]); }
  if (c.hat) { mk(new THREE.CylinderGeometry(R * .88, R * .95, .13, 28), c.hat, H, [0, .2, -.01], [1, 1, kz], [-.15, 0, 0]); mk(new THREE.CylinderGeometry(R * 1.35, R * 1.35, .018, 30), c.hat, H, [0, .145, .01], [1, 1, 1], [-.15, 0, 0]); mk(new THREE.CylinderGeometry(R * .9, R * .96, .03, 28), '#3a2a1a', H, [0, .155, -.004], [1.01, 1, kz * 1.01], [-.15, 0, 0]); }
  if (c.glasses) for (const sx of [-1, 1]) { const g = mk(new THREE.TorusGeometry(.04, .006, 8, 22), '#151318', H, [sx * .072, .015, surf(sx * .072, .015) + .006], [1, 1, 1], [0, 0, 0], basic('#151318')); g.userData.semContorno = true; }
  if (c.beard) mk(new THREE.SphereGeometry(R * 1.01, 30, 18, 0, Math.PI * 2, Math.PI * .55, Math.PI * .45), c.beard, H, [0, -.01, .005], [1, ky, kz], [.15, 0, 0]);
  if (c.mustache) for (const sx of [-1, 1]) mk(sphG(.03, 14, 10), c.mustache, H, [sx * .026, -.048, surf(sx * .026, -.048) - .006], [1.3, .6, .6], [0, 0, sx * -.35]);
  root.scale.setScalar(c.height);
  addOutlines(root, .0065, .02);
  return { root, joints: J, faceRig: { eyes, brows, mouthOpen, lingua, mouthLine, mouthArc, grin }, headGroup: H };
}
