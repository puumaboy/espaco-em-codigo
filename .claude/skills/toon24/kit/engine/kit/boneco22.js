// boneco22 — portado do artefato "boneco22" (go()). Mesmo desenho: cabeça branca, moicano, moletom azul claro, tênis verde.
import * as THREE from 'three';
const PELE = '#fff7e8', TINTA = '#1b1620';
const FC = .215, BU = .045;
const sm = (a, b, t) => { const n = Math.min(1, Math.max(0, (t - a) / (b - a))); return n * n * (3 - 2 * n); };
const zu = (i) => Math.sqrt(Math.max(0, 1 - Math.pow(2 * i - 1, 6)));
const ps = (i) => (.1 - .056 * sm(.12, .66, i)) * Math.min(1, zu(i) * 1.25);
const T_ = (i) => .066 * zu(i) * (.9 + .12 * i);

function solaGeo(rx, rz, depth) {
  const sh = new THREE.Shape();
  for (let a = 0; a < 40; a++) {
    const o = a / 40 * Math.PI * 2, c = Math.cos(o), s = Math.sin(o);
    const x = rx * c * (s < 0 ? 1 : .86), y = rz * s;
    a ? sh.lineTo(x, y) : sh.moveTo(x, y);
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: .0025, bevelThickness: .003, bevelSegments: 2, curveSegments: 12 });
  g.rotateX(-Math.PI / 2); return g;
}
function tenisGeo(i = 0, e = 1, t = 1) {
  const pos = [], idx = [];
  for (let c = 0; c <= 40; c++) {
    const h = i + (e - i) * c / 40, u = T_(h) * t, d = ps(h) * t, p = BU + (h - .5) * FC;
    for (let g = 0; g <= 28; g++) {
      const x = Math.PI * g / 28, f = Math.cos(x), m = Math.sin(x), S = 2.7;
      pos.push(u * Math.sign(f) * Math.pow(Math.abs(f), 2 / S), d * Math.pow(m, 2 / S), p);
    }
  }
  for (let c = 0; c < 40; c++) for (let h = 0; h < 28; h++) { const u = c * 29 + h, d = u + 29; idx.push(u, u + 1, d, u + 1, d + 1, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingBox();
  const ctr = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-ctr.x, -ctr.y, -ctr.z); g.userData.c = ctr; return g;
}

export function makeBoneco22({ hair = 'moicano' } = {}) {
  const root = new THREE.Group(); root.name = 'boneco22';
  const parts = {};   // grupos articuláveis
  const toon = (c, side) => new THREE.MeshToonMaterial({ color: c, side });
  const ink = new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide });
  const add = (parent, name, geo, mat, p, r = [0, 0, 0], s = [1, 1, 1], E = .012, bodyOrigin = null) => {
    const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); parent.add(m);
    if (E) { const o = new THREE.Mesh(geo, ink); o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.set(s[0] * (1 + E * 8), s[1] * (1 + E * 8), s[2] * (1 + E * 8)); parent.add(o); }
    return m;
  };
  const AZ = '#7ec3f0', AZ2 = '#4f9bd0', CAL = '#3b5f9e', BAR = '#6f94cf', VER = '#3fae5a', BR = '#f6f2ea';
  // pernas + tênis
  for (const f of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(f * .085, .4, 0); root.add(leg); parts['leg' + (f < 0 ? 'R' : 'L')] = leg;
    const L = (n, g, m, p, r, s, E) => add(leg, n, g, m, [p[0] - f * .085, p[1] - .4, p[2]], r, s, E);
    L('perna', new THREE.CapsuleGeometry(.052, .3, 6, 16), toon(CAL), [f * .085, .25, 0]);
    L('barra', new THREE.CylinderGeometry(.062, .062, .05, 20), toon(BAR), [f * .085, .115, 0]);
    L('sola', solaGeo(.062, .106, .022), toon(BR), [f * .09, 0, .045], [0, 0, 0], [1, 1, 1], .01);
    L('faixa_sola', solaGeo(.0635, .1075, .007), toon('#2b7a41'), [f * .09, .009, .045], [0, 0, 0], [1, 1, 1], 0);
    L('sola_baixo', solaGeo(.055, .099, .004), toon('#3a3a42'), [f * .09, -.003, .045], [0, 0, 0], [1, 1, 1], 0);
    const tn = tenisGeo(); L('tenis', tn, toon(VER, THREE.DoubleSide), [f * .09, .02 + tn.userData.c.y, tn.userData.c.z], [0, 0, 0], [1, 1, 1], .008);
    const bico = tenisGeo(.8, 1, 1.05); L('bico', bico, toon(BR), [f * .09, .02 + bico.userData.c.y, bico.userData.c.z], [0, 0, 0], [1, 1, 1], .006);
    const cf = tenisGeo(0, .2, 1.04); L('contraforte', cf, toon('#2b7a41'), [f * .09, .02 + cf.userData.c.y, cf.userData.c.z], [0, 0, 0], [1, 1, 1], 0);
    const A = (t) => BU + (t - .5) * FC;
    L('lingua', new THREE.BoxGeometry(.046, .07, .012), toon('#59c777'), [f * .09, .02 + ps(.3) + .005, A(.3)], [-.55, 0, 0], [1, 1, 1], .006);
  }
  // tronco
  const tronco = new THREE.Group(); root.add(tronco); parts.tronco = tronco;
  add(tronco, 'moletom', new THREE.CapsuleGeometry(.175, .22, 8, 24), toon(AZ), [0, .645, 0], [0, 0, 0], [1.02, 1, .84]);
  add(tronco, 'barra_moletom', new THREE.CylinderGeometry(.168, .172, .055, 32), toon(AZ2), [0, .415, 0], [0, 0, 0], [1.03, 1, .84], .008);
  add(tronco, 'bolso', new THREE.BoxGeometry(.2, .09, .03), toon(AZ2), [0, .5, .139], [-.1, 0, 0]);
  add(tronco, 'capuz_gola', new THREE.TorusGeometry(.115, .04, 14, 32), toon(AZ), [0, .87, 0], [Math.PI / 2 - .15, 0, 0]);
  add(tronco, 'capuz_costas', new THREE.SphereGeometry(.11, 24, 16), toon(AZ), [0, .86, -.12], [0, 0, 0], [1.1, .8, .7]);
  for (const f of [-1, 1]) {
    add(tronco, 'cordao', new THREE.CapsuleGeometry(.008, .12, 4, 8), toon(BR), [f * .04, .78, .145], [0, 0, f * .05], [1, 1, 1], 0);
    add(tronco, 'ponta_cordao', new THREE.SphereGeometry(.014, 10, 8), toon(BR), [f * .045, .705, .147], [0, 0, 0], [1, 1, 1], 0);
  }
  // braços (pivô no ombro)
  for (const f of [-1, 1]) {
    const arm = new THREE.Group(); arm.position.set(f * .2, .8, .02); root.add(arm); parts['arm' + (f < 0 ? 'R' : 'L')] = arm;
    const base = [f * .218, .645, .02], ox = f * .2, oy = .8;
    const L = (n, g, m, p, r, s, E) => add(arm, n, g, m, [p[0] - ox, p[1] - oy, p[2] - .02], r, s, E);
    L('manga', new THREE.CapsuleGeometry(.04, .24, 6, 16), toon(AZ), base, [0, 0, f * .12]);
    L('punho', new THREE.CylinderGeometry(.036, .036, .04, 16), toon(AZ2), [f * .248, .485, .025], [0, 0, f * .12], [1, 1, 1], .01);
    L('mao', new THREE.SphereGeometry(.048, 20, 14), toon(PELE), [f * .254, .44, .03], [0, 0, 0], [1, 1, 1], .01);
  }
  // cabeça
  const head = new THREE.Group(); head.position.set(0, .95, 0); root.add(head); parts.head = head;
  const H = (n, g, m, p, r, s, E) => add(head, n, g, m, [p[0], p[1] - .95, p[2]], r, s, E);
  H('cabeca', new THREE.SphereGeometry(.3, 48, 32), toon(PELE), [0, 1.12, 0], [0, 0, 0], [1, .97, 1], .012);
  const olhos = [];
  for (const f of [-1, 1]) {
    const o = H('olho', new THREE.SphereGeometry(1, 20, 14), toon(TINTA), [f * .095, 1.115, .272], [0, 0, 0], [.024, .038, .016], 0); olhos.push(o);
    H('brilho', new THREE.SphereGeometry(1, 10, 8), toon('#ffffff'), [f * .095 + .006, 1.128, .287], [0, 0, 0], [.007, .007, .004], 0);
    H('sobrancelha', new THREE.BoxGeometry(.09, .022, .014), toon(TINTA), [f * .1, 1.185, .265], [.35, 0, -f * .28], [1, 1, 1], 0);
  }
  H('boca', new THREE.BoxGeometry(.05, .011, .01), toon(TINTA), [.01, 1.03, .287], [-.15, 0, .03], [1, 1, 1], 0);
  const cab = '#5a3a22', hm = () => toon(cab, THREE.DoubleSide);
  if (hair === 'moicano') {
    for (const [m, S, T, v, A] of [[.2, 1.4, .07, .11, .55], [.1, 1.42, .075, .14, .2], [0, 1.43, .08, .17, 0], [-.1, 1.42, .075, .14, -.2], [-.2, 1.4, .07, .11, -.55]])
      H('espeto', new THREE.ConeGeometry(T, v, 18), hm(), [0, S + v / 2 - .04, m], [A, 0, 0], [1, 1, 1], .01);
    H('espeto_base', new THREE.CapsuleGeometry(.075, .3, 6, 12), hm(), [0, 1.385, 0], [Math.PI / 2, 0, 0], [1, .6, 1], .01);
  }
  return { root, parts, olhos };
}
