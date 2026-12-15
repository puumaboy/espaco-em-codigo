// Cenários e objetos do estilo toon (estilo low-poly limpo, cores do canal). Estados por tempo absoluto.
import * as THREE from 'three';
import { register } from './kit.js';

const COR = { noite: '#14213D', coral: '#FF6B35', gema: '#FFC93C', menta: '#7BDCB5', claro: '#F4F1EA', madeira: '#8a5a3a', tinta: '#151318' };
const mats = new Map();
const mat = (c, extra = {}) => { const k = c + JSON.stringify(extra); if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...extra })); return mats.get(k); };
const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const cubo = new THREE.BoxGeometry(1, 1, 1);
function box(g, x, y, z, w, h, d, c, m) { const o = new THREE.Mesh(cubo, m || mat(c)); o.position.set(x, y, z); o.scale.set(w, h, d); g.add(o); return o; }
function cyl(g, x, y, z, r, h, c, seg = 24, r2) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r2 ?? r, r, h, seg), mat(c)); o.position.set(x, y, z); g.add(o); return o; }
function ball(g, x, y, z, r, c, seg = 20) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), mat(c)); o.position.set(x, y, z); g.add(o); return o; }
function grp(g, x = 0, y = 0, z = 0) { const q = new THREE.Group(); q.position.set(x, y, z); g.add(q); return q; }
const clamp = (v) => Math.max(0, Math.min(1, v));
const suave = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const temDOM = () => typeof document !== 'undefined';

function canvasTex(w, h, desenha) {
  if (!temDOM()) return null;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  desenha(cv.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
function plano(g, w, h, tex, { basic = false, x = 0, y = 0, z = 0, cor = '#ffffff' } = {}) {
  const m = basic ? new THREE.MeshBasicMaterial({ map: tex, color: cor, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); g.add(o); return o;
}
// céu noturno com prédios e janelas acesas (para janelas e fundos)
function texCidadeNoite(semente = 1) {
  return canvasTex(1024, 512, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1230'); gr.addColorStop(1, '#2a3d78'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    let r = semente * 9301;
    const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(rnd() * W, rnd() * H * 0.4, 2, 2); }
    let x = 0;
    while (x < W) {
      const w = 60 + rnd() * 90, h = 160 + rnd() * 280; c.fillStyle = rnd() > 0.5 ? '#141c3d' : '#1a2550'; c.fillRect(x, H - h, w, h);
      for (let yy = H - h + 14; yy < H - 10; yy += 22) for (let xx = x + 8; xx < x + w - 10; xx += 18) if (rnd() > 0.45) { c.fillStyle = rnd() > 0.15 ? '#ffd27a' : '#fff1c7'; c.fillRect(xx, yy, 9, 12); }
      x += w + 4;
    }
  });
}

// ---------------- quarto (noite) ----------------
register('dz_quarto', {
  category: 'objetos', label: 'Quarto do protagonista (toon)', description: 'Quarto com cama, criado-mudo com abajur, janela para a cidade, pôster e prateleira. noite=true acende abajur e janela.',
  params: { noite: [true, 'abajur aceso e janela noturna'], parede: ['#d8cbb3', 'cor da parede'], cobertor: ['#3b5fb0', 'cor do cobertor'], coberto: [false, 'cobertor por cima de quem está deitado'] },
  make(g, p) {
    box(g, 0, 1.6, -2.6, 7, 3.2, 0.15, p.parede); box(g, -3.5, 1.6, 0, 0.15, 3.2, 5.4, p.parede); box(g, 3.5, 1.6, 0, 0.15, 3.2, 5.4, p.parede);
    box(g, 0, 0.06, -2.5, 7, 0.12, 0.06, '#efe7d6'); // rodapé
    // janela com a cidade
    const jan = grp(g, 1.4, 1.9, -2.5);
    box(jan, 0, 0, 0, 2.1, 1.5, 0.1, '#f1ece2'); plano(jan, 1.9, 1.3, texCidadeNoite(3), { basic: true, z: 0.06, cor: p.noite ? '#ffffff' : '#9ab8d8' });
    box(jan, 0, 0, 0.08, 0.06, 1.3, 0.04, '#f1ece2'); box(jan, 0, -0.8, 0.12, 2.3, 0.08, 0.25, '#f1ece2');
    // cama
    const cama = grp(g, -1.6, 0, -1.2);
    box(cama, 0, 0.25, 0, 1.4, 0.3, 2.3, p.noite ? '#6e4a33' : COR.madeira); box(cama, 0, 0.6, -1.12, 1.4, 0.9, 0.12, '#6e4a33');
    box(cama, 0, 0.48, 0.02, 1.32, 0.18, 2.2, '#f1ece2'); if (p.coberto) { box(cama, 0, 0.95, 0.38, 1.42, 0.08, 1.55, p.cobertor); box(cama, 0, 0.73, 0.38, 1.46, 0.46, 1.56, p.cobertor); box(cama, 0, 0.96, -0.42, 1.4, 0.08, 0.12, '#f1ece2'); } else box(cama, 0, 0.6, 0.35, 1.38, 0.1, 1.5, p.cobertor);
    const trav = ball(cama, 0, 0.62, -0.85, 0.3, '#ffffff'); trav.scale.set(1.6, 0.3, 0.75);
    // criado-mudo + abajur
    const cm = grp(g, -0.45, 0, -2.1);
    box(cm, 0, 0.3, 0, 0.55, 0.6, 0.45, '#8a5a3a'); cyl(cm, 0, 0.68, 0, 0.07, 0.16, '#3a3a44');
    const cupula = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.22, 20, 1, true), p.noite ? glow('#ffd28a') : mat('#f3e2b8')); cupula.material.side = THREE.DoubleSide; cupula.position.set(0, 0.86, 0); cm.add(cupula);
    if (p.noite) { const luz = new THREE.PointLight('#ffb867', 6, 6, 1.6); luz.position.set(0, 0.95, 0.15); cm.add(luz); }
    // pôster e prateleira
    const post = canvasTex(256, 360, (c, W, H) => { c.fillStyle = COR.noite; c.fillRect(0, 0, W, H); c.fillStyle = COR.coral; c.beginPath(); c.arc(W / 2, H * 0.42, 80, 0, Math.PI * 2); c.fill(); c.fillStyle = COR.gema; c.font = '900 64px Segoe UI'; c.textAlign = 'center'; c.fillText('ROCK', W / 2, H * 0.85); });
    if (post) plano(g, 0.7, 0.98, post, { x: -3.42, y: 1.9, z: -0.6 }).rotation.y = Math.PI / 2;
    box(g, -3.3, 2.4, 0.9, 0.3, 0.05, 1.3, '#8a5a3a');
    ['#d94f4f', '#3b7dd8', '#e8b33a', '#3ea87a', '#7b5bd6'].forEach((c, i) => box(g, -3.3, 2.58, 0.4 + i * 0.22, 0.22, 0.32, 0.12, c));
    // tapete
    const tap = cyl(g, 0.6, 0.012, 0.6, 1.1, 0.02, p.noite ? '#3c4f8a' : COR.menta, 40); tap.scale.z = 0.7;
  },
});

// ---------------- cozinha (manhã) ----------------
register('dz_cozinha', {
  category: 'objetos', label: 'Cozinha (toon)', description: 'Cozinha clara: armários, bancada, geladeira com calendário (dia), mesa com cadeiras e janela iluminada.',
  params: { dia: [0, 'número no calendário da geladeira'], parede: ['#cfe5d7', 'cor da parede'], armario: ['#2f7f73', 'cor dos armários'] },
  make(g, p) {
    box(g, 0, 1.6, -2.6, 8, 3.2, 0.15, p.parede); box(g, -4, 1.6, 0, 0.15, 3.2, 5.4, p.parede); box(g, 4, 1.6, 0, 0.15, 3.2, 5.4, p.parede); box(g, 0, 3.2, 0, 8.2, 0.1, 5.4, '#f4f1ea');
    for (let i = 0; i < 4; i++) { const x = -0.5 + i * 0.95; box(g, x, 0.45, -2.2, 0.92, 0.9, 0.7, p.armario); box(g, x, 0.6, -1.84, 0.12, 0.03, 0.03, '#e8e2d4'); box(g, x, 2.25, -2.35, 0.92, 0.75, 0.4, '#f1ece2'); }
    box(g, 0.93, 0.93, -2.2, 3.9, 0.07, 0.75, '#f4f1ea');
    // janela clara
    const jan = grp(g, 0.9, 1.6, -2.5); box(jan, 0, 0, 0, 1.6, 0.9, 0.06, '#f4f1ea'); box(jan, 0, 0, 0.04, 1.45, 0.78, 0.02, null, glow('#fff9ea'));
    // geladeira com calendário
    const gel = grp(g, -2.6, 0, -2.05);
    box(gel, 0, 1.0, 0, 0.95, 2.0, 0.8, '#f2f2ee'); box(gel, 0, 1.32, 0.41, 0.93, 0.02, 0.01, '#c9c9c4'); box(gel, -0.36, 1.55, 0.43, 0.05, 0.45, 0.05, '#bdbdb8'); box(gel, -0.36, 0.75, 0.43, 0.05, 0.45, 0.05, '#bdbdb8');
    const cal = canvasTex(200, 240, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = '#d6453a'; c.fillRect(0, 0, W, 64); c.fillStyle = '#fff'; c.font = '800 40px Segoe UI'; c.textAlign = 'center'; c.fillText('DIA', W / 2, 48); c.fillStyle = '#1b1b22'; c.font = '700 130px Segoe UI'; c.fillText(String(p.dia), W / 2, 200); });
    if (cal) plano(gel, 0.3, 0.36, cal, { x: 0.12, y: 1.6, z: 0.415 });
    // mesa + cadeiras
    const mesa = grp(g, 1.3, 0, 0.2);
    box(mesa, 0, 0.76, 0, 1.6, 0.07, 0.95, '#b06a3b'); for (const [x, z] of [[-0.7, -0.38], [0.7, -0.38], [-0.7, 0.38], [0.7, 0.38]]) box(mesa, x, 0.37, z, 0.07, 0.74, 0.07, '#8a4f2a');
    for (const x of [-0.45, 0.45]) { const c = grp(mesa, x, 0, -0.75); box(c, 0, 0.45, 0, 0.45, 0.06, 0.45, '#2f7f73'); box(c, 0, 0.75, -0.2, 0.45, 0.6, 0.05, '#2f7f73'); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) box(c, a, 0.22, b, 0.04, 0.44, 0.04, '#24655b'); }
    // piso xadrez
    const piso = canvasTex(512, 512, (c, W) => { const n = 8, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? '#e8dfcc' : '#cdbfa3'; c.fillRect(i * s, j * s, s, s); } });
    if (piso) { piso.wrapS = piso.wrapT = THREE.RepeatWrapping; piso.repeat.set(4, 3); const pl = plano(g, 8, 5.4, piso, { y: 0.004 }); pl.rotation.x = -Math.PI / 2; pl.receiveShadow = true; }
  },
});

// ---------------- rua do bairro ----------------
function casinha(g, x, z, w, cor, telhado = '#c8593a') {
  const q = grp(g, x, 0, z);
  box(q, 0, 1.5, 0, w, 3, 4, cor);
  const tel = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 1.4, 4), mat(telhado)); tel.position.set(0, 3.7, 0); tel.rotation.y = Math.PI / 4; tel.scale.z = 4 / w; q.add(tel);
  box(q, -w * 0.22, 1.0, 2.02, 0.9, 2.0, 0.05, '#7a4a2b');
  box(q, w * 0.22, 1.7, 2.02, 1.1, 0.9, 0.05, '#cfe3f0'); box(q, w * 0.22, 1.7, 2.05, 1.2, 0.08, 0.06, '#ffffff');
  return q;
}
register('dz_rua', {
  category: 'objetos', label: 'Rua do bairro (toon)', description: 'Rua com asfalto e faixa, calçada, casinhas coloridas, casa da vizinha com muro e portão, ponto de ônibus, poste e árvores. Rua no eixo x; calçada em z 0..2.4; casas atrás (z<0).',
  params: { noite: [false, 'luz do poste acesa'] },
  make(g, p) {
    box(g, 0, 0.0, 5.3, 60, 0.04, 6, '#3d4048'); for (let i = -14; i <= 14; i++) box(g, i * 2.2, 0.025, 5.3, 1.1, 0.01, 0.14, '#f1ece2');
    box(g, 0, 0.09, 1.2, 60, 0.18, 2.4, '#d8d2c6'); box(g, 0, 0.1, 2.43, 60, 0.2, 0.1, '#bdb6a8');
    box(g, 0, 0.02, -2.5, 60, 0.04, 2.4, '#7fb069'); // grama na frente das casas
    const cores = ['#f2c14e', '#7bb3e0', '#f08a7a', '#9ad1b4', '#e9d5a7', '#c8a2d8'];
    [-18, -11, -4, 4, 11, 18].forEach((x, i) => casinha(g, x, -6, 6, cores[i]));
    // casa da vizinha: muro baixo + portão (x≈6.5)
    box(g, 9.2, 0.6, -0.35, 4.5, 1.2, 0.25, '#e9e2d0'); box(g, 2.8, 0.6, -0.35, 2.2, 1.2, 0.25, '#e9e2d0');
    const port = grp(g, 5.2, 0, -0.35); for (let i = 0; i < 11; i++) box(port, -0.95 + i * 0.19, 0.65, 0, 0.05, 1.2, 0.05, '#2c3e3a'); box(port, 0, 1.25, 0, 2.1, 0.07, 0.07, '#2c3e3a'); box(port, 0, 0.15, 0, 2.1, 0.06, 0.06, '#2c3e3a');
    // ponto de ônibus (x≈-6)
    const pt = grp(g, -6, 0.18, 1.6);
    for (const x of [-1.1, 1.1]) box(pt, x, 1.2, -0.5, 0.08, 2.4, 0.08, '#9aa3ad');
    box(pt, 0, 2.42, -0.2, 2.6, 0.08, 1.1, '#2f7f73'); box(pt, 0, 1.3, -0.55, 2.2, 1.6, 0.03, '#cfe3f0'); box(pt, 0, 0.5, -0.35, 2, 0.08, 0.4, '#8a5a3a');
    const placa = canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#2f7f73'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = '800 64px Segoe UI'; c.textAlign = 'center'; c.fillText('PONTO', W / 2, 86); });
    if (placa) plano(pt, 0.8, 0.4, placa, { x: 1.5, y: 2.3, z: 0.0 });
    box(pt, 1.5, 1.2, 0, 0.06, 2.4, 0.06, '#9aa3ad');
    // poste e árvores
    const pos = grp(g, 1.0, 0.18, 2.1); cyl(pos, 0, 3, 0, 0.08, 6, '#7b8794', 12); box(pos, 0.5, 5.9, 0, 1.1, 0.08, 0.1, '#7b8794'); const lamp = box(pos, 1.0, 5.8, 0, 0.35, 0.12, 0.25, null, p.noite ? glow('#ffe2a0') : mat('#f1ece2'));
    for (const x of [-14, -1.5, 14]) { const a = grp(g, x, 0.18, 0.5); cyl(a, 0, 1, 0, 0.13, 2, '#7a5236', 10); ball(a, 0, 2.6, 0, 1.0, '#4f9a5a', 18); ball(a, 0.55, 2.2, 0.2, 0.7, '#5aa865', 16); }
  },
});

// ---------------- pátio da escola ----------------
register('dz_escola', {
  category: 'objetos', label: 'Pátio da escola (toon)', description: 'Pátio com muro e placa da escola, quadra pintada no chão, bancos, bebedouro e árvore.',
  params: { nome: ['E.E. JARDIM AURORA', 'nome da escola (fictício)'] },
  make(g, p) {
    box(g, 0, 1.6, -5, 26, 3.2, 0.3, '#e9d5a7'); box(g, 0, 3.25, -5, 26.4, 0.15, 0.4, '#c8593a');
    for (let i = -5; i <= 5; i++) box(g, i * 2.3, 1.9, -4.84, 1.2, 1, 0.04, '#cfe3f0');
    const pl = canvasTex(1024, 160, (c, W, H) => { c.fillStyle = '#2f7f73'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.font = '800 92px Segoe UI'; c.textAlign = 'center'; c.fillText(p.nome, W / 2, 112); });
    if (pl) plano(g, 6, 0.95, pl, { y: 2.9, z: -4.83 });
    box(g, 0, 0.01, 1, 18, 0.02, 9, '#7aa7c7'); for (const [x, w, d] of [[0, 16, 0.08], [0, 0.08, 8]]) box(g, x, 0.025, 1, w, 0.01, d, '#f4f1ea');
    const circ = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.04, 6, 48), mat('#f4f1ea')); circ.rotation.x = Math.PI / 2; circ.position.set(0, 0.03, 1); g.add(circ);
    for (const x of [-7, 7]) { const b = grp(g, x, 0, -3.6); box(b, 0, 0.45, 0, 2.2, 0.08, 0.5, '#8a5a3a'); for (const xx of [-0.9, 0.9]) box(b, xx, 0.22, 0, 0.08, 0.44, 0.4, '#5a3a24'); }
    const a = grp(g, -10, 0, -3); cyl(a, 0, 1.2, 0, 0.16, 2.4, '#7a5236', 10); ball(a, 0, 3, 0, 1.3, '#4f9a5a', 18);
  },
});

// ---------------- cidade à noite (prédios com janelas acesas) ----------------
register('dz_cidade_noite', {
  category: 'objetos', label: 'Cidade à noite (toon)', description: 'Quarteirões de prédios baixos com janelas acesas, para a abertura "ouvindo uma cidade inteira".',
  params: { semente: [7, 'variação'], raio: [22, 'raio da área'] },
  make(g, p) {
    let r = p.semente * 7919; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    const tex = texCidadeNoite(p.semente);
    box(g, 0, 0.01, 0, p.raio * 2.4, 0.02, p.raio * 2.4, '#1c2440');
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      if (Math.abs(i) < 1 && Math.abs(j) < 1) continue;
      const x = i * 5 + (rnd() - 0.5) * 1.5, z = j * 5 + (rnd() - 0.5) * 1.5; if (Math.hypot(x, z) > p.raio) continue;
      const h = 2.5 + rnd() * (Math.hypot(x, z) > 12 ? 9 : 4), w = 2.2 + rnd() * 1.5;
      const q = grp(g, x, 0, z);
      box(q, 0, h / 2, 0, w, h, w, rnd() > 0.5 ? '#26315a' : '#2d3a68');
      // janelas acesas nas 4 faces
      for (const [rx, rz, ry] of [[0, w / 2 + 0.01, 0], [0, -w / 2 - 0.01, Math.PI], [w / 2 + 0.01, 0, Math.PI / 2], [-w / 2 - 0.01, 0, -Math.PI / 2]]) {
        for (let yy = 0.8; yy < h - 0.4; yy += 0.9) for (let k = -1; k <= 1; k++) if (rnd() > 0.45) {
          const jw = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.5), glow(rnd() > 0.2 ? '#ffcf73' : '#fff1c7'));
          const off = k * w * 0.28; jw.position.set(rx + (rz !== 0 ? off : 0), yy, rz + (rx !== 0 ? off : 0)); jw.rotation.y = ry; q.add(jw);
        }
      }
    }
    void tex;
  },
});

// ---------------- ondas sonoras animadas ----------------
register('dz_ondas', {
  category: 'objetos', label: 'Ondas sonoras (toon)', description: 'Anéis que se expandem e somem a partir de um ponto (som). de/ate em segundos absolutos; vertical=true fica de pé (virado para +z).',
  params: { cor: ['#FFC93C', 'cor'], n: [3, 'anéis simultâneos'], periodo: [1.4, 's por anel'], raio: [1.2, 'raio final (m)'], de: [-1e9, 'início'], ate: [1e9, 'fim'], vertical: [true, 'de pé'], espessura: [0.035, 'm'] },
  make(g, p) {
    const aneis = [];
    for (let i = 0; i < p.n; i++) {
      const m = new THREE.MeshBasicMaterial({ color: p.cor, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
      const a = new THREE.Mesh(new THREE.TorusGeometry(1, p.espessura, 8, 64), m);
      if (!p.vertical) a.rotation.x = Math.PI / 2;
      a.userData.semContorno = true; g.add(a); aneis.push(a);
    }
    g.userData.update = (t) => {
      const ativo = t >= p.de && t < p.ate + p.periodo;
      aneis.forEach((a, i) => {
        if (!ativo) { a.visible = false; return; }
        const fase = ((t - p.de) / p.periodo + i / p.n) % 1;
        const nasceu = t - p.de >= (i / p.n) * p.periodo * 0 && (t < p.ate || fase > ((p.ate - p.de) / p.periodo + i / p.n) % 1 - 1e-6 || true);
        const k = 0.12 + fase * 0.88;
        a.visible = nasceu; a.scale.setScalar(k * p.raio / 1);
        const fim = t > p.ate ? clamp(1 - (t - p.ate) / p.periodo) : 1;
        a.material.opacity = (1 - fase) * 0.9 * fim * suave((t - p.de) / 0.15);
        a.scale.z = 1;
      });
    };
    g.userData.update(-1e9);
  },
});

// ---------------- calendário de parede que arranca a folha ----------------
register('dz_calendario', {
  category: 'objetos', label: 'Calendário DIA (toon)', description: 'Calendário grande "DIA n". Em `em`, a folha do dia anterior (de) é arrancada e cai, revelando `para`.',
  params: { de: [0, 'dia que sai'], para: [1, 'dia que fica'], em: [1e9, 'instante do arranque'], largura: [1.4, 'm'] },
  make(g, p) {
    const W = p.largura, H = W * 1.25;
    const folha = (n) => canvasTex(400, 500, (c, w, h) => { c.fillStyle = '#fbf8f1'; c.fillRect(0, 0, w, h); c.fillStyle = '#d6453a'; c.fillRect(0, 0, w, 130); c.fillStyle = '#fff'; c.font = '800 84px Segoe UI'; c.textAlign = 'center'; c.fillText('DIA', w / 2, 98); c.fillStyle = '#1b1b22'; c.font = '700 290px Segoe UI'; c.fillText(String(n), w / 2, 420); });
    box(g, 0, H / 2, -0.03, W * 1.04, H * 1.03, 0.04, '#2b2b33');
    const fundo = folha(p.para), frente = folha(p.de);
    if (fundo) plano(g, W, H, fundo, { y: H / 2, z: 0.0 });
    const piv = grp(g, 0, H, 0.012);
    if (frente) { const f = plano(piv, W, H, frente, { y: -H / 2 }); f.material.side = THREE.DoubleSide; }
    for (const x of [-W * 0.3, W * 0.3]) { const anel = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 8, 20), mat('#9aa3ad')); anel.position.set(x, H, 0.03); g.add(anel); }
    g.userData.update = (t) => {
      const k = clamp((t - p.em) / 0.7);
      piv.visible = k < 1;
      piv.rotation.x = -suave(k) * 1.4; piv.position.y = H - k * k * H * 1.6; piv.position.z = 0.012 + k * 0.5; piv.rotation.z = k * 0.4;
    };
    g.userData.update(-1e9);
  },
});

// ---------------- prancheta solta (props de mão) ----------------
register('dz_prancheta', {
  category: 'objetos', label: 'Prancheta (toon)', description: 'Prancheta com folha e caneta; texto opcional na folha.',
  params: { texto: ['', 'título da folha'] },
  make(g, p) {
    box(g, 0, 0, 0, 0.3, 0.4, 0.02, '#a8743f'); box(g, 0, 0.17, 0.015, 0.12, 0.05, 0.02, '#9aa3ad');
    const f = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#c0392b'; c.font = '800 30px Segoe UI'; c.textAlign = 'center'; c.fillText(p.texto, w / 2, 50); c.strokeStyle = '#b8c4d0'; for (let y = 80; y < h - 10; y += 30) { c.beginPath(); c.moveTo(16, y); c.lineTo(w - 16, y); c.stroke(); } });
    if (f) plano(g, 0.26, 0.33, f, { y: -0.02, z: 0.012 });
  },
});

// ---------------- relâmpago no horizonte ----------------
register('dz_relampago', {
  category: 'objetos', label: 'Relâmpago distante (toon)', description: 'Nuvem escura com clarões nos instantes `em` (lista de segundos).',
  params: { em: [[], 'instantes dos clarões'], largura: [30, 'm'] },
  make(g, p) {
    const nuvem = new THREE.MeshBasicMaterial({ color: '#2a3358', transparent: true, opacity: 0.95, toneMapped: false });
    for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), nuvem); b.position.set((i - 4) * p.largura / 9, 2 + Math.sin(i * 1.7), 0); b.scale.set(p.largura / 7, 2.2, 1.5); g.add(b); }
    const clarao = new THREE.MeshBasicMaterial({ color: '#eaf0ff', transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(p.largura * 1.3, 8), clarao); pl.position.set(0, 2, 1.6); g.add(pl);
    const raio = new THREE.Group(); g.add(raio);
    const pts = [[0, 3], [-0.6, 1.6], [0.3, 1.2], [-0.4, -0.6], [0.2, -1.2], [-0.3, -3]];
    for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; const s = new THREE.Mesh(new THREE.BoxGeometry(0.12, Math.hypot(x2 - x1, y2 - y1), 0.05), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); s.position.set((x1 + x2) / 2 + 3, (y1 + y2) / 2, 1.8); s.rotation.z = Math.atan2(x2 - x1, y2 - y1) * -1; raio.add(s); }
    const lista = Array.isArray(p.em) ? p.em : [p.em];
    g.userData.update = (t) => {
      let v = 0; for (const e of lista) { const d = t - e; if (d >= 0 && d < 0.5) v = Math.max(v, d < 0.08 ? 1 : d < 0.16 ? 0.3 : d < 0.24 ? 0.8 : (0.5 - d) * 2); }
      clarao.opacity = v * 0.75; raio.visible = v > 0.5;
    };
    g.userData.update(-1e9);
  },
});
