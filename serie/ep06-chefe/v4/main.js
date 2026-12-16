import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { makeChar, poseChar } from './char3d.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt, overlayAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const gradSoft = (() => { const d = new Uint8Array([175,175,175,255, 212,212,212,255, 238,238,238,255, 255,255,255,255]); const t = new THREE.DataTexture(d, 4, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toonSoft = (opts) => new THREE.MeshToonMaterial({ gradientMap: gradSoft, ...opts });
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
// Fábrica de sapatos: salão com esteiras, caixas, janelas, lâmpadas, relógio de parede e letreiro.
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
M.floor = texM(P.planks(5), 1, 1, '#f6dcb0'); M.wall = texM(P.plaster(8, 36), 1, 1, '#fff0c8'); M.wallB = texM(P.plaster(18, 28), 1, 1, '#f8e4b4');
M.glowWin = new THREE.MeshBasicMaterial({ color: '#ffe9b8', fog: true }); M.lamp = new THREE.MeshBasicMaterial({ color: '#fff0c4', fog: false });
M.belt = toon({ color: '#34343c' }); M.roller = toon({ color: '#6c6c76' }); M.clockF = toon({ color: '#f3efe4' }); M.black = toon({ color: '#1b1b20' });
const NC = { cast: false };
add(tbox(22, 0.3, 26, 3), M.floor, 0, -0.15, -3, world, NC);
add(tbox(22, 7.5, 0.5, 3), M.wall, 0, 3.75, -12.3, world, NC);
for (const s of [-1, 1]) add(tbox(0.5, 7.5, 26, 3), M.wallB, s * 11, 3.75, -3, world, NC);
add(tbox(22, 0.4, 26, 3), M.floor, 0, 7.5, -3, world, NC);
for (let i = 0; i < 7; i++) add(tbox(22, 0.35, 0.4, 1), M.beam, 0, 7.2, -11 + i * 3.6, world, NC);
// janelas altas com luz
for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { add(box(0.1, 2.2, 2.2), M.glowWin, s * 10.72, 4.6, -9 + i * 4.4, world, NC); add(tbox(0.18, 2.5, 0.14, 1), M.beam, s * 10.66, 4.6, -9 + i * 4.4, world, NC); }
// letreiro e relógio na parede do fundo
const signM = new THREE.MeshToonMaterial({ gradientMap: grad, map: (() => { const t = P.tex(P.shopSign('SAPATOS', false)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; })() });
add(new THREE.PlaneGeometry(5.6, 1.3), signM, -2.2, 4.4, -11.98, world, NC);
const clock = new THREE.Group(); clock.position.set(3.4, 4.4, -11.96); world.add(clock);
add(new THREE.CylinderGeometry(0.8, 0.8, 0.12, 32), M.clockF, 0, 0, 0, clock, NC).rotation.x = Math.PI / 2;
add(new THREE.TorusGeometry(0.8, 0.07, 8, 32), M.black, 0, 0, 0.04, clock, NC);
const hMin = new THREE.Group(); hMin.position.z = 0.1; clock.add(hMin); add(box(0.07, 0.62, 0.04), M.black, 0, 0.31, 0, hMin, NC);
const hHr = new THREE.Group(); hHr.position.z = 0.12; clock.add(hHr); add(box(0.09, 0.42, 0.04), M.black, 0, 0.21, 0, hHr, NC);
// esteiras com caixas de sapato andando
const belts = [];
for (const bx of [-3.4, 3.6]) {
  add(tbox(1.1, 0.8, 22, 2), M.belt, bx, 0.4, -2, world);
  for (let i = 0; i < 24; i++) add(new THREE.CylinderGeometry(0.06, 0.06, 1.06, 8), M.roller, bx, 0.84, -12 + i * 0.95, world, NC).rotation.z = Math.PI / 2;
  const cols = ['#d9534f', '#e0b13a', '#4f86c6', '#5aa469', '#b86bc2'];
  for (let i = 0; i < 12; i++) { const bx_ = add(tbox(0.5, 0.2, 0.3, 1), toon({ color: cols[i % 5] }), bx, 0.95, 0, world); belts.push({ m: bx_, i, n: 12, sx: bx }); }
}
// prateleiras de caixas ao fundo
for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) add(tbox(0.9, 0.7, 0.7, 1), toon({ color: ['#c98a3e', '#d9a441', '#a8692d'][(i + j) % 3] }), -9.2 + i * 3.7, 0.35 + j * 0.72, -11.4, world, NC);
// lâmpadas penduradas
for (const [x, z] of [[-3.4, -2], [3.6, -2], [-3.4, -8], [3.6, -8], [0, -5]]) { add(box(0.03, 2.4, 0.03), M.black, x, 6.2, z, world, NC); add(new THREE.ConeGeometry(0.55, 0.45, 14, 1, true), M.black, x, 5.0, z, world, NC); add(new THREE.SphereGeometry(0.2, 10, 8), M.lamp, x, 4.9, z, world, NC); }
// caixa do Lúcio (cai) e caixa onde o Armando senta
const boxG = new THREE.Group(); world.add(boxG);
add(tbox(0.7, 0.5, 0.5, 1), toon({ color: '#c98a3e' }), 0, 0, 0, boxG); add(tbox(0.74, 0.08, 0.54, 1), toon({ color: '#a8692d' }), 0, 0.27, 0, boxG);
const sitBox = add(tbox(0.9, 0.9, 0.9, 1), toon({ color: '#c98a3e' }), 0.3, 0.45, -1.95, world);
const spill = [];
for (let i = 0; i < 4; i++) spill.push(add(tbox(0.3, 0.14, 0.18, 1), toon({ color: ['#d9534f', '#4f86c6', '#e0b13a', '#5aa469'][i] }), 0, 0.07, 0, world));
// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const ovC = document.createElement('canvas'); ovC.width = W; ovC.height = H; const ovG = ovC.getContext('2d');
const ovTex = new THREE.CanvasTexture(ovC); ovTex.colorSpace = THREE.NoColorSpace;
function drawOverlay(f) {
  const O = overlayAt(f), g = ovG; g.clearRect(0, 0, W, H);
  // relógio analógico + hora (canto superior esquerdo)
  const cx = 130, cy = 150, r = 72; g.save();
  g.fillStyle = '#fffaf0'; g.strokeStyle = '#1b1b20'; g.lineWidth = 9; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke();
  const mm = O.mins % 60, hh = (O.mins / 60) % 12, a = (v) => v * Math.PI * 2 - Math.PI / 2;
  g.lineCap = 'round'; g.strokeStyle = '#1b1b20'; g.lineWidth = 8; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a(hh / 12)) * r * 0.5, cy + Math.sin(a(hh / 12)) * r * 0.5); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a(mm / 60)) * r * 0.78, cy + Math.sin(a(mm / 60)) * r * 0.78); g.stroke();
  g.fillStyle = '#1b1b20'; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill();
  const H2 = String(Math.floor(O.mins / 60)).padStart(2, '0') + ':' + String(Math.floor(mm)).padStart(2, '0');
  g.font = 'bold 40px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#1b1b20'; g.strokeText(H2, cx, cy + r + 50); g.fillStyle = '#ffffff'; g.fillText(H2, cx, cy + r + 50);
  // palavra-chave grande (cor por fase) + legenda pequena embaixo
  if (O.key) {
    g.font = '900 150px DejaVu Sans, sans-serif'; const kw = g.measureText(O.key).width, fit = Math.min(1, 940 / kw);
    const sc = (0.82 + 0.18 * O.pop) * fit; g.translate(W / 2, 470); g.scale(sc, sc);
    g.lineWidth = 26; g.strokeStyle = '#1b1b20'; g.strokeText(O.key, 0, 0); g.fillStyle = O.color; g.fillText(O.key, 0, 0);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.font = 'bold 54px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.lineWidth = 14; g.strokeStyle = '#1b1b20'; g.fillStyle = '#ffffff';
    const words = O.text.split(' '), lines = [''];
    for (const w_ of words) { const t = (lines[lines.length - 1] + ' ' + w_).trim(); if (g.measureText(t).width > 940 && lines[lines.length - 1]) lines.push(w_); else lines[lines.length - 1] = t; }
    lines.forEach((ln, i) => { const y = 1640 + (i - (lines.length - 1)) * 64; g.strokeText(ln, W / 2, y); g.fillText(ln, W / 2, y); });
  }
  g.restore(); ovTex.needsUpdate = true;
}
const dofU = { ov: { value: ovTex }, src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd, ov; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  vec4 fin(vec3 c){ vec4 o = texture2D(ov, vUv); vec3 s = linearToOutputTexel(vec4(c, 1.)).rgb; return vec4(mix(s, o.rgb, o.a), 1.); }
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = fin(texture2D(src, vUv).rgb); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = fin(acc/max(wsum,1e-3)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  clock.visible = true; hMin.rotation.z = -f * 0.05; hHr.rotation.z = -f * 0.004;
  const d = S.drop;
  if (S.carrying) { boxG.position.set(-0.55, 0.95, -4.9); boxG.rotation.set(0, 0, 0); }
  else { const y = lerp_(0.95, 0.25, d * d), rz = d * 0.35; boxG.position.set(-0.55 + d * 0.15, y, -4.9 + d * 0.2); boxG.rotation.set(0, 0.4 * d, rz); }
  spill.forEach((m, i) => { m.visible = f >= 262; const k = Math.min(1, Math.max(0, (f - 262) / 8)); m.position.set(-0.55 + (0.35 + i * 0.22) * k * (i % 2 ? 1 : -0.6), 0.07, -4.7 + 0.3 * k + i * 0.1); m.rotation.y = i * 0.9; });
  sitBox.visible = false; sitBox.position.y = 0.45 * Math.min(1, S.sit * 1.2);
  belts.forEach((b) => { const t = ((f * 0.011 + b.i / b.n) % 1); b.m.position.z = -11.5 + t * 21; });
}
const lerp_ = (a, b, t) => a + (b - a) * t;

const chars = new Map();
function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  chars.forEach((c) => { c.root.visible = false; });
  let ci = 0;
  list.forEach((a) => {
    if (a.is3d) {
      let ch = chars.get(a.id); if (!ch) { ch = makeChar(toonSoft, a.who); ch.face.userData.ndSkip = true; scene.add(ch.root); chars.set(a.id, ch); }
      ch.root.visible = true; poseChar(ch, a.S, [cam.position.x, cam.position.y, cam.position.z], [a.x, a.y, a.z]); return;
    }
    const c = getCard(ci++);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 1.35; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  drawOverlay(f);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
