// Gráficos e documentos que vivem no mundo 3D (lousa, TV, painel, papel), animados pelo tempo absoluto da fala.
//
// Gramática adaptada de huashu-art-motion (t3_finance_chart, y2_vox; MIT) e dos playbooks de composição do Hypit:
//  - primeiro a régua (grade e eixo zero), depois os dados, por último um único destaque;
//  - cada valor assenta no instante em que é falado (`em`), nunca por fração do bloco;
//  - barras partem do zero; um item principal colorido, os demais em cinza;
//  - o número conta até o valor e só então mostra o resultado exato; sem "+"/"mais de" antes de assentar;
//  - dados de exemplo levam a marca "exemplo"; dados reais levam a fonte;
//  - o gráfico fica numa superfície do cenário, não num cartão sólido que parece slide.
// Tudo é função pura de t: o render chama userData.update(t) a cada quadro.
import * as THREE from 'three';
import { register, mat } from './kit.js';

const clamp = (v) => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
const quintOut = (u) => 1 - Math.pow(1 - clamp(u), 5);
const cubicOut = (u) => 1 - Math.pow(1 - clamp(u), 3);
const sineInOut = (u) => -(Math.cos(Math.PI * clamp(u)) - 1) / 2;
const lerp = (a, b, k) => a + (b - a) * k;
const temDOM = () => typeof document !== 'undefined';
// O player aplica bloom acima de 0,92 de luminância. Papel/tela a 100 % estouram e lavam o texto escuro;
// multiplicar a textura por 0,86 mantém o branco abaixo do limiar sem mudar a leitura.
const ATENUA = 0.86;

// mola curta para o ponto de um marco (pula e acomoda em ~0,45 s)
function mola(k, dur = 0.45, bounce = 0.25) {
  if (k <= 0) return 0;
  if (k >= dur) return 1;
  const u = k / dur;
  return 1 - Math.exp(-6 * u) * Math.cos(u * Math.PI * (2 + bounce * 4)) * (1 - u);
}

const TEMAS = {
  claro: { bg: '#FBF4E9', ink: '#183743', muted: '#5E7176', grade: 'rgba(24,55,67,.15)', zero: '#183743', principal: '#388E80', destaque: '#C9962E', cinza: '#BCC6C8', negativo: '#BC5748', faixa: 'rgba(24,55,67,.08)', selo: '#BC5748' },
  escuro: { bg: '#17323C', ink: '#F4EFE4', muted: '#A8BABE', grade: 'rgba(244,239,228,.17)', zero: '#F4EFE4', principal: '#5FB3A5', destaque: '#E8C060', cinza: '#4E636A', negativo: '#E07A69', faixa: 'rgba(244,239,228,.10)', selo: '#E8C060' },
};
const FONTE = '"Segoe UI", Arial, sans-serif';

function hexRgb(h) {
  const s = String(h).replace('#', '');
  const n = parseInt(s.length === 3 ? s.split('').map((c) => c + c).join('') : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function misturar(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const A = hexRgb(a), B = hexRgb(b);
  return `rgb(${Math.round(lerp(A[0], B[0], k))},${Math.round(lerp(A[1], B[1], k))},${Math.round(lerp(A[2], B[2], k))})`;
}

// escala "bonita" 1/2/2,5/5 × 10^k
function marcasEixo(min, max, n = 4) {
  const raw = (max - min) / n || 1;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const passo = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => s >= raw) || 10 * mag;
  const out = [];
  for (let v = Math.floor(min / passo) * passo; v <= max + passo * 0.999; v += passo) out.push(+v.toFixed(10));
  return out;
}

function formatador(p) {
  let nf;
  try { nf = new Intl.NumberFormat(p.localidade || 'pt-BR', { minimumFractionDigits: p.casas ?? 0, maximumFractionDigits: p.casas ?? 0 }); }
  catch { nf = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: p.casas ?? 0, maximumFractionDigits: p.casas ?? 0 }); }
  return (v) => `${p.prefixo || ''}${nf.format(v)}${p.sufixo || ''}`;
}

// texto numa largura máxima: reduz a fonte até caber (títulos nunca saem da superfície)
function caber(ctx, texto, peso, tam, largura, minimo = 0.6) {
  let s = tam;
  ctx.font = `${peso} ${s}px ${FONTE}`;
  while (s > tam * minimo && ctx.measureText(texto).width > largura) { s -= 2; ctx.font = `${peso} ${s}px ${FONTE}`; }
  return s;
}

// superfície de desenho + suporte 3D. Origem no chão, frente para +Z.
function montarSuporte(g, p, cw, chh) {
  const w = p.largura, h = p.altura;
  const suporte = p.suporte;
  const elev = p.elevacao ?? (suporte === 'painel' ? 0 : suporte === 'tv' ? 0.85 : 0.72);
  const moldura = suporte === 'tv' ? '#141a1f' : suporte === 'lousa' ? '#6B4A2E' : '#183743';
  const borda = suporte === 'tv' ? 0.05 : 0.08;
  const caixa = new THREE.Mesh(new THREE.BoxGeometry(w + borda * 2, h + borda * 2, suporte === 'tv' ? 0.08 : 0.07), mat(moldura));
  caixa.position.set(0, elev + h / 2, 0);
  g.add(caixa);
  if (suporte === 'lousa') {
    for (const sx of [-1, 1]) {
      const perna = new THREE.Mesh(new THREE.BoxGeometry(0.08, elev + h * 0.55, 0.08), mat(moldura));
      perna.position.set(sx * (w / 2 - 0.15), (elev + h * 0.55) / 2, -0.06);
      g.add(perna);
      const pe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.7), mat(moldura));
      pe.position.set(sx * (w / 2 - 0.15), 0.025, -0.06);
      g.add(pe);
    }
    const calha = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.04, 0.12), mat(moldura));
    calha.position.set(0, elev - 0.02, 0.08);
    g.add(calha);
  } else if (suporte === 'tv') {
    const pescoco = new THREE.Mesh(new THREE.BoxGeometry(0.14, elev, 0.1), mat('#20262c'));
    pescoco.position.set(0, elev / 2, -0.04);
    g.add(pescoco);
    const base = new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.2, w * 0.4), 0.05, 0.55), mat('#20262c'));
    base.position.set(0, 0.025, -0.04);
    g.add(base);
  }
  let tex = null;
  let ctx = null;
  if (temDOM()) {
    const cv = document.createElement('canvas');
    cv.width = cw; cv.height = chh;
    ctx = cv.getContext('2d');
    tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
  }
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial(tex ? { map: tex, color: new THREE.Color(ATENUA, ATENUA, ATENUA) } : { color: '#dddddd' }));
  plano.position.set(0, elev + h / 2, (suporte === 'tv' ? 0.08 : 0.07) / 2 + 0.003);
  plano.castShadow = false;
  g.add(plano);
  return { ctx, tex, plano };
}

// --------------------------------------------------------------------------------------------
// grafico_mundo
// --------------------------------------------------------------------------------------------
function janelasGrafico(p) {
  const d = p.dados || [];
  const jan = [[p.de, p.de + 0.9]];
  const db = p.duracaoBarra ?? 0.7;
  if (p.tipo === 'linha') {
    const [a, b] = tempoLinha(p);
    jan.push([a, b + 0.8]);
    for (const m of p.marcos || []) { const th = instanteMarco(p, m.indice); jan.push([th, th + 0.8]); }
  } else {
    for (const it of d) if (Number.isFinite(it.em)) jan.push([it.em - db, it.em + 0.05]);
  }
  if (Number.isFinite(p.destaqueEm)) jan.push([p.destaqueEm, p.destaqueEm + 0.4]);
  if (Number.isFinite(p.conclusaoEm)) jan.push([p.conclusaoEm, p.conclusaoEm + 0.45]);
  if (Number.isFinite(p.totalEm)) jan.push([p.totalEm - 0.5, p.totalEm + 0.05]);
  return jan;
}

// linha: o traço chega a cada ponto no seu `em`; sem `em`, percorre de..ate pelo eixo x
function tempoLinha(p) {
  const d = p.dados || [];
  const todos = d.length > 1 && d.every((x) => Number.isFinite(x.em));
  if (todos) return [d[0].em - 0.35, d.at(-1).em];
  const a = p.inicioTraco ?? p.de + 0.7;
  return [a, Number.isFinite(p.ate) ? p.ate : a + 1.6];
}
function progressoLinha(p, t) { // índice fracionário do ponto alcançado
  const d = p.dados || [];
  const n = d.length - 1;
  if (n < 1) return 0;
  const [a, b] = tempoLinha(p);
  if (t <= a) return 0;
  if (t >= b) return n;
  if (d.every((x) => Number.isFinite(x.em))) {
    if (t < d[0].em) return 0;
    for (let i = 0; i < n; i++) if (t < d[i + 1].em) return i + sineInOut((t - d[i].em) / (d[i + 1].em - d[i].em));
    return n;
  }
  return n * sineInOut((t - a) / (b - a));
}
function instanteMarco(p, indice) {
  const d = p.dados || [];
  if (Number.isFinite(d[indice]?.em)) return d[indice].em;
  const [a, b] = tempoLinha(p);
  const n = Math.max(1, d.length - 1);
  return a + (b - a) * (Math.acos(1 - 2 * clamp(indice / n)) / Math.PI);
}

function desenharGrafico(ctx, p, t, C, fmt) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const d = p.dados || [];
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  const mx = 80;
  // bandeira + título (tema legível desde o início; a conclusão substitui no instante falado)
  ctx.fillStyle = C.destaque; ctx.fillRect(mx, 46, 110, 14);
  const trocou = Number.isFinite(p.conclusaoEm) && p.conclusao && t >= p.conclusaoEm;
  const titulo = trocou ? p.conclusao : p.titulo;
  const kT = trocou ? cubicOut((t - p.conclusaoEm) / 0.35) : 1;
  ctx.save(); ctx.globalAlpha = kT; ctx.textBaseline = 'top'; ctx.fillStyle = C.ink;
  caber(ctx, titulo, 800, 66, W - mx * 2);
  ctx.fillText(titulo, mx, 76 + (1 - kT) * 14); ctx.restore();
  const kS = cubicOut(seg(t, p.de, p.de + 0.45));
  if (p.subtitulo && kS > 0) {
    ctx.save(); ctx.globalAlpha = kS; ctx.textBaseline = 'top'; ctx.fillStyle = C.muted;
    caber(ctx, p.subtitulo, 500, 36, W - mx * 2); ctx.fillText(p.subtitulo, mx, 160); ctx.restore();
  }
  // rodapé: fonte e marca de exemplo (ficam desde a régua)
  ctx.save(); ctx.globalAlpha = kS; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.muted;
  if (p.fonte) { caber(ctx, p.fonte, 500, 30, W * 0.62); ctx.fillText(p.fonte, mx, H - 34); }
  if (p.ilustrativo) {
    const txt = p.marcaExemplo || 'exemplo';
    ctx.font = `700 30px ${FONTE}`; const tw = ctx.measureText(txt).width + 30;
    ctx.strokeStyle = C.selo; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(W - mx - tw, H - 72, tw, 48, 8); ctx.stroke();
    ctx.fillStyle = C.selo; ctx.textAlign = 'right'; ctx.fillText(txt, W - mx - 15, H - 37);
  }
  ctx.restore();

  const F = { x: mx + 10, y: 250, w: W - mx * 2 - 20, h: H - 250 - 150 };
  if (p.tipo === 'composicao') return desenharComposicao(ctx, p, t, C, fmt, F);

  const vals = d.map((x) => Number(x.valor) || 0);
  const zero = p.tipo === 'barras' || p.eixoZero !== false;
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (zero) { lo = Math.min(0, lo); hi = Math.max(0, hi); }
  else { const pad = (hi - lo) * 0.15 || 1; lo -= pad; hi += pad; }
  const ticks = marcasEixo(lo, hi * (zero ? 1.08 : 1), 4);
  const y0 = ticks[0], y1 = ticks.at(-1);
  const yS = (v) => F.y + F.h - ((v - y0) / (y1 - y0 || 1)) * F.h;
  // régua: linhas horizontais da esquerda para a direita, eixo zero sólido
  const kG = seg(t, p.de + 0.1, p.de + 0.75);
  ctx.save(); ctx.font = `500 30px ${FONTE}`; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
  ticks.forEach((v, i) => {
    const q = quintOut(seg(kG, i * 0.12, i * 0.12 + 0.6));
    if (q <= 0) return;
    const y = Math.round(yS(v)) + 0.5, eZero = Math.abs(v) < 1e-9;
    ctx.strokeStyle = eZero ? C.zero : C.grade; ctx.lineWidth = eZero ? 4 : 2;
    ctx.beginPath(); ctx.moveTo(F.x, y); ctx.lineTo(F.x + F.w * q, y); ctx.stroke();
    ctx.globalAlpha = q; ctx.fillStyle = C.muted; ctx.fillText(fmtEixo(v, p), F.x + F.w, y - 10); ctx.globalAlpha = 1;
  });
  ctx.restore();
  if (p.tipo === 'linha') return desenharLinha(ctx, p, t, C, fmt, F, yS, vals);
  return desenharBarras(ctx, p, t, C, fmt, F, yS, vals);
}

function fmtEixo(v, p) {
  try { return new Intl.NumberFormat(p.localidade || 'pt-BR', { maximumFractionDigits: 2, notation: Math.abs(v) >= 1e5 ? 'compact' : 'standard' }).format(v); }
  catch { return String(v); }
}

function corItem(p, C, i, t) {
  const it = p.dados[i];
  const base = it.cor || ((Number(it.valor) || 0) < 0 ? C.negativo : C.principal);
  if (!(p.destaque >= 0) || !Number.isFinite(p.destaqueEm)) return base;
  const k = sineInOut(seg(t, p.destaqueEm, p.destaqueEm + 0.35));
  if (i === p.destaque) return misturar(base, it.cor || C.destaque, k);
  return misturar(base, C.cinza, k);
}

function desenharBarras(ctx, p, t, C, fmt, F, yS, vals) {
  const n = vals.length;
  const slot = F.w / n;
  const bw = Math.min(220, slot * 0.58);
  const db = p.duracaoBarra ?? 0.7;
  const y0 = yS(0);
  vals.forEach((v, i) => {
    const em = p.dados[i].em;
    const a = em - db;
    const q = Number.isFinite(em) ? seg(t, a, em) : 0;
    const x = F.x + slot * (i + 0.5);
    // rótulo do eixo x entra quando a barra começa (não antecipa o próximo item)
    if (q > 0) {
      ctx.save(); ctx.globalAlpha = cubicOut(q / 0.3); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      caber(ctx, String(p.dados[i].rotulo ?? ''), 700, 34, slot * 0.94); ctx.fillText(String(p.dados[i].rotulo ?? ''), x, F.y + F.h + 22); ctx.restore();
    }
    if (q <= 0) return;
    const e = quintOut(q);
    const y = yS(v * e);
    ctx.fillStyle = corItem(p, C, i, t);
    ctx.fillRect(x - bw / 2, Math.min(y, y0), bw, Math.abs(y0 - y));
    // valor conta junto e assenta exato na palavra
    const txt = q >= 1 ? fmt(v) : fmt(v * e);
    ctx.save(); ctx.font = `800 40px ${FONTE}`; ctx.textAlign = 'center'; ctx.fillStyle = C.ink;
    ctx.globalAlpha = seg(q, 0.05, 0.35);
    if (v < 0) { ctx.textBaseline = 'top'; ctx.fillText(txt, x, y + 12); }
    else { ctx.textBaseline = 'alphabetic'; ctx.fillText(txt, x, y - 16); }
    ctx.restore();
  });
}

function desenharLinha(ctx, p, t, C, fmt, F, yS, vals) {
  const n = vals.length;
  // calha à direita para os valores do eixo: o ponto final e seu valor não encostam em "15.000"
  const xs = vals.map((_, i) => F.x + 30 + ((F.w - 210) * i) / Math.max(1, n - 1));
  const pts = vals.map((v, i) => [xs[i], yS(v)]);
  // rótulos x: aparecem quando o traço chega
  const f = progressoLinha(p, t);
  const [ta] = tempoLinha(p);
  ctx.save(); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (let i = 0; i < n; i++) {
    const k = i === 0 ? seg(t, ta, ta + 0.3) : clamp((f - (i - 0.35)) / 0.35);
    if (k <= 0) continue;
    ctx.globalAlpha = k; caber(ctx, String(p.dados[i].rotulo ?? ''), 700, 32, (F.w / n) * 1.6);
    ctx.fillText(String(p.dados[i].rotulo ?? ''), xs[i], F.y + F.h + 22);
  }
  ctx.restore();
  if (t < ta) return;
  const iA = Math.floor(f), fr = f - iA;
  const vis = pts.slice(0, iA + 1);
  if (iA < n - 1) vis.push([lerp(pts[iA][0], pts[iA + 1][0], fr), lerp(pts[iA][1], pts[iA + 1][1], fr)]);
  const cab = vis.at(-1);
  const cor = corItem({ ...p, dados: [{ valor: 1, cor: p.dados[0]?.cor }], destaque: -1 }, C, 0, t);
  // área suave
  const grad = ctx.createLinearGradient(0, F.y, 0, F.y + F.h);
  const rgb = hexRgb(C.principal);
  grad.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},.22)`); grad.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
  ctx.save(); ctx.beginPath(); ctx.moveTo(vis[0][0], F.y + F.h); vis.forEach((q) => ctx.lineTo(q[0], q[1])); ctx.lineTo(cab[0], F.y + F.h); ctx.closePath(); ctx.fillStyle = grad; ctx.fill(); ctx.restore();
  ctx.save(); ctx.strokeStyle = p.dados[0]?.cor || cor; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); vis.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); ctx.restore();
  // cabeça + valor que acompanha o traço
  const vCab = iA < n - 1 ? lerp(vals[iA], vals[iA + 1], fr) : vals[n - 1];
  ctx.save(); ctx.fillStyle = p.dados[0]?.cor || C.principal; ctx.strokeStyle = C.bg; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cab[0], cab[1], 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.font = `800 42px ${FONTE}`; ctx.fillStyle = C.ink; ctx.textBaseline = 'alphabetic';
  const txt = f >= n - 0.0001 ? fmt(vals[n - 1]) : fmt(vCab);
  ctx.textAlign = cab[0] > F.x + F.w * 0.8 ? 'right' : 'left';
  ctx.fillText(txt, cab[0] + (ctx.textAlign === 'right' ? -22 : 22), cab[1] - 24);
  ctx.restore();
  // marcos: ponto pula → anel → linha guia → texto (um por vez é o ideal)
  for (const m of p.marcos || []) {
    const th = instanteMarco(p, m.indice);
    const k = t - th;
    if (k <= 0 || !pts[m.indice]) continue;
    const [x, y] = pts[m.indice];
    const s = mola(k);
    ctx.save(); ctx.fillStyle = m.cor || C.destaque;
    ctx.beginPath(); ctx.arc(x, y, 18 * Math.max(0, s), 0, Math.PI * 2); ctx.fill();
    const pr = seg(k, 0, 0.6);
    if (pr > 0 && pr < 1) { ctx.strokeStyle = m.cor || C.destaque; ctx.globalAlpha = 1 - pr; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 18 + pr * 40, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
    // texto no lado vazio do traço: linha subindo → acima à esquerda; descendo → acima à direita
    const ant = pts[m.indice - 1] || pts[m.indice], prox = pts[m.indice + 1] || pts[m.indice];
    const sobe = prox[1] - ant[1] < 0;
    const acima = y > F.y + F.h * 0.3;
    const ty = acima ? Math.max(F.y + 40, y - 110) : Math.min(F.y + F.h - 20, y + 110);
    let tx = (sobe === acima) ? x - 70 : x + 70;
    if (tx < F.x + 260) tx = x + 70;
    if (tx > F.x + F.w - 260) tx = x - 70;
    const lp = quintOut(seg(k, 0.12, 0.45));
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, tx, lp), lerp(y, ty, lp)); ctx.stroke();
    const fp = quintOut(seg(k, 0.3, 0.7));
    if (fp > 0) {
      ctx.globalAlpha = fp; ctx.fillStyle = C.ink; ctx.textBaseline = 'middle';
      ctx.textAlign = tx > x ? 'left' : 'right';
      caber(ctx, m.texto, 700, 36, F.w * 0.42);
      ctx.fillText(m.texto, tx + (tx > x ? 12 : -12), ty);
    }
    ctx.restore();
  }
}

function desenharComposicao(ctx, p, t, C, fmt, F) {
  const d = p.dados;
  const total = Number.isFinite(p.total) ? p.total : d.reduce((s, x) => s + (Number(x.valor) || 0), 0);
  const db = p.duracaoBarra ?? 0.6;
  const bh = Math.min(170, F.h * 0.42);
  const by = F.y + F.h * 0.36;
  // régua: faixa do total
  const kG = quintOut(seg(t, p.de + 0.1, p.de + 0.7));
  ctx.fillStyle = C.faixa; ctx.fillRect(F.x, by, F.w * kG, bh);
  ctx.strokeStyle = C.zero; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(F.x, by - 16); ctx.lineTo(F.x, by + bh + 16); ctx.stroke();
  // total no alto à direita (pode ser falado depois: totalEm)
  const tEm = Number.isFinite(p.totalEm) ? p.totalEm : p.de + 0.5;
  const kTot = seg(t, tEm - 0.5, tEm);
  if (kTot > 0) {
    ctx.save(); ctx.globalAlpha = seg(kTot, 0, 0.3); ctx.font = `800 44px ${FONTE}`; ctx.fillStyle = C.ink; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    ctx.fillText(`${p.rotuloTotal || 'Total'}: ${kTot >= 1 ? fmt(total) : fmt(total * quintOut(kTot))}`, F.x + F.w, by - 34); ctx.restore();
  }
  let acc = 0;
  let estreitos = 0;
  const textoNaFatia = C === TEMAS.escuro ? C.bg : '#FFFFFF';
  // fatias estreitas: a primeira desce mais, para a linha-guia das seguintes nunca cruzar um rótulo
  const nEstreitos = d.filter((x) => ((Number(x.valor) || 0) / (total || 1)) * F.w <= 260).length;
  d.forEach((it, i) => {
    const v = Number(it.valor) || 0;
    const x0 = F.x + (acc / (total || 1)) * F.w;
    const wFull = (v / (total || 1)) * F.w;
    acc += v;
    const largo = wFull > 260;
    const nivel = largo ? 0 : (nEstreitos - 1 - estreitos++) % 3;
    const q = Number.isFinite(it.em) ? seg(t, it.em - db, it.em) : 0;
    if (q <= 0) return;
    const e = quintOut(q);
    ctx.fillStyle = corItem(p, C, i, t);
    ctx.fillRect(x0, by, Math.max(0, wFull * e - 4), bh);
    const cx = x0 + wFull / 2;
    const rot = String(it.rotulo ?? '');
    ctx.save(); ctx.globalAlpha = seg(q, 0.1, 0.4);
    const txt = q >= 1 ? fmt(v) : fmt(v * e);
    if (largo) {
      // fatia larga: valor e rótulo dentro da própria fatia (embaixo fica livre para os rótulos estreitos)
      ctx.textAlign = 'center'; ctx.font = `800 46px ${FONTE}`; ctx.fillStyle = textoNaFatia; ctx.textBaseline = 'middle';
      ctx.fillText(txt, x0 + (wFull * e) / 2, by + bh / 2 - 22);
      caber(ctx, rot, 700, 32, wFull * 0.9); ctx.fillText(rot, x0 + (wFull * e) / 2, by + bh / 2 + 30);
    } else {
      // fatia estreita: linha-guia até "rótulo  valor" embaixo, alternando dois níveis para não colidir
      const ty = by + bh + 22 + nivel * 58;
      ctx.strokeStyle = C.muted; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, by + bh + 4); ctx.lineTo(cx, ty + 4); ctx.stroke();
      ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      ctx.font = `700 34px ${FONTE}`; ctx.fillStyle = C.ink;
      const rw = ctx.measureText(`${rot}  `).width;
      ctx.fillText(`${rot}  `, cx + 10, ty);
      ctx.font = `800 36px ${FONTE}`; ctx.fillStyle = it.cor || C.ink;
      ctx.fillText(txt, cx + 10 + rw, ty - 1);
    }
    ctx.restore();
  });
}

function validarGrafico(p, cena) {
  const out = [];
  const E = (msg) => out.push({ nivel: 'erro', msg });
  const A = (msg) => out.push({ nivel: 'aviso', msg });
  const d = p.dados || [];
  if (!['barras', 'linha', 'composicao'].includes(p.tipo)) E(`tipo "${p.tipo}" inválido (barras | linha | composicao).`);
  if (!['lousa', 'tv', 'painel'].includes(p.suporte)) E(`suporte "${p.suporte}" inválido (lousa | tv | painel).`);
  if (!String(p.titulo || '').trim()) E('gráfico sem "titulo": a superfície não pode ficar sem tema legível.');
  if (!Array.isArray(d) || !d.length) { E('gráfico sem "dados".'); return out; }
  if (d.some((x) => !Number.isFinite(Number(x.valor)))) E('todo item de "dados" precisa de "valor" numérico.');
  if (!Number.isFinite(p.de)) E('"de" (segundo absoluto em que a régua aparece) é obrigatório.');
  if (p.tipo !== 'linha' && d.some((x) => !Number.isFinite(x.em))) E('em barras/composicao, cada item precisa de "em": o segundo (alinhado por palavra) em que aquele valor é falado.');
  if (p.tipo === 'linha' && d.length < 2) E('linha precisa de pelo menos 2 pontos.');
  if (p.tipo === 'linha' && !d.every((x) => Number.isFinite(x.em)) && !Number.isFinite(p.ate)) A('linha sem "em" nos pontos nem "ate": o traço dura 1,6 s a partir de de+0,7. Ancore o último valor na fala.');
  if (p.tipo === 'barras' && d.length > 7) A(`${d.length} barras: acima de 7 a leitura cai; agrupe ou divida em dois planos.`);
  if (p.tipo === 'linha' && p.eixoZero === false && !/zero|0/i.test(p.subtitulo || '')) A('eixo vertical sem zero: informe isso no "subtitulo" (ex.: "eixo não começa em zero").');
  for (const x of d) if (Number.isFinite(x.em) && Number.isFinite(p.de) && x.em - (p.tipo === 'linha' ? 0.35 : (p.duracaoBarra ?? 0.7)) < p.de + 0.5) A(`valor "${x.rotulo}" começa antes da régua assentar (em ${x.em}s, régua em ${p.de}s): deixe ~0,5 s entre eles.`);
  if (!p.ilustrativo && !String(p.fonte || '').trim()) A('dados reais precisam de "fonte"; dados de exemplo usam "ilustrativo": true (marca "exemplo").');
  if (p.destaque >= 0 && !d[p.destaque]) E(`"destaque" ${p.destaque} não existe em dados.`);
  if (p.destaque >= 0 && !Number.isFinite(p.destaqueEm)) A('"destaque" sem "destaqueEm": os outros itens só ficam cinza quando houver o instante falado.');
  if (p.tipo === 'composicao') {
    if (d.some((x) => Number(x.valor) < 0)) E('composicao não aceita valores negativos.');
    const soma = d.reduce((s, x) => s + (Number(x.valor) || 0), 0);
    if (Number.isFinite(p.total) && Math.abs(soma - p.total) > Math.abs(p.total) * 0.005) E(`as partes somam ${soma}, mas "total" é ${p.total}: os números do quadro precisam bater.`);
  }
  const cores = new Set(d.map((x) => x.cor).filter(Boolean));
  if (cores.size > 4) A(`${cores.size} cores diferentes: use no máximo 3–4 com significado (perda, ganho, destaque).`);
  if (p.conclusao && !Number.isFinite(p.conclusaoEm)) A('"conclusao" sem "conclusaoEm": a conclusão só substitui o título quando for dita.');
  if (cena) {
    const tempos = [p.de, ...d.map((x) => x.em), p.destaqueEm, p.conclusaoEm, p.totalEm].filter(Number.isFinite);
    for (const tt of tempos) if (tt < cena.inicio - 0.05 || tt > cena.fim + 0.05) { A(`instante ${tt}s fora da cena (${cena.inicio}–${cena.fim}s); os tempos são absolutos.`); break; }
  }
  return out;
}

register('grafico_mundo', {
  category: 'dados',
  label: 'Gráfico no mundo (lousa, TV ou painel)',
  description: 'Barras, linha ou composição de um total desenhados numa superfície do cenário. A régua aparece em "de"; cada valor cresce e assenta no seu "em" (segundo absoluto da palavra); um item vira destaque e os outros ficam cinza em "destaqueEm". Barras partem do zero; dados de exemplo levam a marca "exemplo".',
  animationKinds: ['gráfico', 'transformação'],
  params: {
    tipo: ['barras', 'barras | linha | composicao (partes de um total, ex.: salário → descontos → líquido)'],
    suporte: ['lousa', 'lousa (cavalete) | tv (tela com pé) | painel (só a superfície; use pos [x,y,z] para pendurar)'],
    tema: ['', 'claro | escuro (padrão: escuro na lousa/TV, claro no painel)'],
    largura: [3.2, 'largura da superfície (m)'],
    altura: [1.9, 'altura da superfície (m)'],
    elevacao: [null, 'altura da base da superfície em relação ao chão (m); padrão 0,72 lousa, 0,85 TV, 0 painel'],
    titulo: ['Tema do gráfico', 'tema legível desde o início (nunca vazio)'],
    conclusao: ['', 'frase-conclusão que substitui o título quando dita (opcional)'],
    conclusaoEm: [null, 'segundo absoluto em que a conclusão é dita'],
    subtitulo: ['', 'indicador, unidade, base e período (ex.: "Inflação anual, % — IPCA")'],
    fonte: ['', 'linha de fonte para dados reais (ex.: "Fonte: IBGE")'],
    ilustrativo: [false, 'true quando os números são de exemplo: imprime a marca'],
    marcaExemplo: ['exemplo', 'texto da marca de dados ilustrativos, no idioma do vídeo (exemplo | Beispiel | exemple)'],
    localidade: ['pt-BR', 'formatação dos números: pt-BR | de-DE | fr-FR | en-US'],
    prefixo: ['', 'antes do número (ex.: "R$ ", "€ ")'],
    sufixo: ['', 'depois do número (ex.: " %", " €")'],
    casas: [0, 'casas decimais'],
    dados: [[{ rotulo: 'A', valor: 40, em: 1.2 }, { rotulo: 'B', valor: 65, em: 2.1 }], 'barras/composicao: [{rotulo, valor, em, cor?}]; linha: [{rotulo, valor, em?}]'],
    de: [0.2, 'segundo absoluto em que subtítulo, fonte e régua aparecem'],
    ate: [null, 'linha sem "em" nos pontos: segundo em que o traço chega ao fim'],
    inicioTraco: [null, 'linha sem "em": início do traço (padrão de + 0,7)'],
    duracaoBarra: [0.7, 'barras/composicao: duração do crescimento, terminando no "em"'],
    eixoZero: [true, 'linha: false permite eixo sem zero (informe no subtítulo); barras sempre partem do zero'],
    destaque: [-1, 'índice do item principal (os demais ficam cinza)'],
    destaqueEm: [null, 'segundo absoluto do destaque'],
    marcos: [[], 'linha: [{indice, texto, cor?}] — anotação quando o traço passa pelo ponto'],
    total: [null, 'composicao: total explícito (as partes precisam somar o total)'],
    totalEm: [null, 'composicao: segundo em que o total é falado (padrão: junto com a régua)'],
    rotuloTotal: ['Total', 'composicao: rótulo do total, no idioma do vídeo'],
  },
  validar: validarGrafico,
  make(g, p) {
    const temaNome = p.tema || (p.suporte === 'painel' ? 'claro' : 'escuro');
    const C = TEMAS[temaNome] || TEMAS.escuro;
    const cw = 1600, chh = Math.max(600, Math.round((cw * p.altura) / p.largura));
    const { ctx, tex, plano } = montarSuporte(g, p, cw, chh);
    plano.userData.textoComposicao = { texto: p.titulo, fontePixels: 30, alturaPixels: chh };
    if (!ctx) return;
    const fmt = formatador(p);
    const jan = janelasGrafico(p);
    let chave = null;
    const estado = (t) => {
      for (const [a, b] of jan) if (t >= a && t <= b) return `a${t.toFixed(4)}`;
      return `s${jan.filter(([a]) => t > a).length}`;
    };
    g.userData.update = (t) => {
      const k = estado(t);
      if (k === chave) return;
      chave = k;
      desenharGrafico(ctx, p, t, C, fmt);
      tex.needsUpdate = true;
    };
    g.userData.update(-1);
  },
});

// --------------------------------------------------------------------------------------------
// documento_marcado — papel, fatura, contracheque ou extrato com marcas que acompanham a fala
// --------------------------------------------------------------------------------------------
function contarTexto(texto, u) {
  if (u >= 0.999) return texto;
  const k = 1 - Math.pow(2, -10 * clamp(u));
  return String(texto).replace(/\d{1,3}(?:[.\s ]\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?/g, (m) => {
    const sep = m.match(/[.\s ](?=\d{3}\b)/)?.[0];
    const dec = m.includes(',') ? m.split(',').pop().length : 0;
    const limpo = Number(m.replace(/[.\s ](?=\d{3})/g, '').replace(',', '.'));
    if (!Number.isFinite(limpo) || limpo < 10 || (limpo >= 1980 && limpo <= 2035 && !dec && !sep)) return m;
    let s = (limpo * k).toFixed(dec);
    let [int, fr] = s.split('.');
    if (sep) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    return fr ? `${int},${fr}` : int;
  });
}

const DOC_ESTILOS = {
  folha: { topo: '#183743', papel: '#FFFBF2' },
  fatura: { topo: '#2E6F95', papel: '#FFFFFF' },
  contracheque: { topo: '#388E80', papel: '#FFFDF7' },
  extrato: { topo: '#5B4B8A', papel: '#FFFFFF' },
  contrato: { topo: '#6B4A2E', papel: '#FFF8EA' },
  formulario: { topo: '#B4507A', papel: '#FBE3EC' },
};

function janelasDoc(p) {
  const jan = [];
  for (const l of p.linhas || []) if (Number.isFinite(l.valorEm)) jan.push([l.valorEm - (p.contagem ?? 0.5), l.valorEm + 0.05]);
  for (const m of p.marcas || []) jan.push([m.em, m.em + (m.dur ?? DUR_MARCA[m.tipo] ?? 0.7) + 0.05]);
  if (p.carimbo?.em !== undefined) jan.push([p.carimbo.em, p.carimbo.em + 0.25]);
  return jan;
}
const DUR_MARCA = { 'marca-texto': 0.8, circulo: 0.65, sublinhado: 0.5, risco: 0.4 };

function desenharDoc(ctx, p, t) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const S = DOC_ESTILOS[p.estilo] || DOC_ESTILOS.folha;
  const ink = '#183743', muted = '#5E7176', vermelho = '#C0392B';
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = S.papel; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = S.topo; ctx.fillRect(0, 0, W, 150);
  ctx.fillStyle = '#FFFFFF'; ctx.textBaseline = 'middle';
  caber(ctx, p.titulo, 800, 64, W - 120); ctx.fillText(p.titulo, 60, 78);
  let y = 205;
  if (p.subtitulo) { ctx.fillStyle = muted; ctx.textBaseline = 'top'; caber(ctx, p.subtitulo, 500, 36, W - 120); ctx.fillText(p.subtitulo, 60, 180); y = 260; }
  const linhas = p.linhas || [];
  const passo = Math.min(118, (H - y - 80) / Math.max(1, linhas.length));
  const geo = [];
  const marcas = p.marcas || [];
  // 1) marca-texto por baixo do texto (o texto a ler fica por cima)
  linhas.forEach((l, i) => {
    const cy = y + passo * (i + 0.5);
    geo.push({ cy });
    for (const m of marcas) {
      if (m.linha !== i || m.tipo !== 'marca-texto' || t < m.em) continue;
      const k = sineInOut(seg(t, m.em, m.em + (m.dur ?? DUR_MARCA['marca-texto'])));
      ctx.save(); ctx.fillStyle = m.cor || 'rgba(255,214,10,.62)';
      const l = linhas[i]; ctx.save(); caber(ctx, String(l.texto ?? ''), l.forte ? 800 : 600, 46, W * 0.58); const tw = ctx.measureText(String(l.texto ?? '')).width; ctx.restore();
      const x0 = 48, x1 = Math.min(W - 44, 60 + tw + 16);
      ctx.beginPath();
      const xe = lerp(x0, x1, k);
      ctx.moveTo(x0, cy - passo * 0.36); ctx.lineTo(xe, cy - passo * 0.33); ctx.lineTo(xe + 6, cy + passo * 0.34); ctx.lineTo(x0 + 4, cy + passo * 0.37); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  });
  // 2) texto e valores
  linhas.forEach((l, i) => {
    const { cy } = geo[i];
    ctx.save(); ctx.textBaseline = 'middle'; ctx.fillStyle = ink;
    const forte = l.forte ? 800 : 600;
    caber(ctx, String(l.texto ?? ''), forte, 46, W * 0.58); ctx.fillText(String(l.texto ?? ''), 60, cy);
    if (l.valor !== undefined && l.valor !== '') {
      const vEm = l.valorEm;
      const cont = p.contagem ?? 0.5;
      const k = Number.isFinite(vEm) ? seg(t, vEm - cont, vEm) : 1;
      if (k > 0) {
        ctx.globalAlpha = seg(k, 0, 0.25);
        ctx.textAlign = 'right'; ctx.font = `800 48px ${FONTE}`; ctx.fillStyle = l.cor || ink;
        ctx.fillText(contarTexto(String(l.valor), cont > 0 ? k : 1), W - 60, cy);
        geo[i].vw = ctx.measureText(String(l.valor)).width;
      }
    }
    ctx.restore();
    if (i < linhas.length - 1) { ctx.strokeStyle = 'rgba(24,55,67,.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(56, cy + passo / 2); ctx.lineTo(W - 56, cy + passo / 2); ctx.stroke(); }
  });
  // 3) traços à mão por cima
  for (const m of marcas) {
    if (m.tipo === 'marca-texto' || t < m.em || !geo[m.linha]) continue;
    const k = seg(t, m.em, m.em + (m.dur ?? DUR_MARCA[m.tipo] ?? 0.6));
    const { cy } = geo[m.linha];
    ctx.save(); ctx.strokeStyle = m.cor || vermelho; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (m.tipo === 'circulo') {
      const alvoValor = m.alvo !== 'texto';
      ctx.font = `800 48px ${FONTE}`;
      const vw = geo[m.linha].vw ?? ctx.measureText(String(linhas[m.linha].valor ?? '')).width;
      ctx.font = `600 46px ${FONTE}`;
      const tw = ctx.measureText(String(linhas[m.linha].texto ?? '')).width;
      const cx = alvoValor ? W - 60 - vw / 2 : 60 + tw / 2;
      const rx = (alvoValor ? vw : tw) / 2 + 34, ry = passo * 0.48;
      ctx.lineWidth = 7;
      ctx.beginPath();
      const voltas = 1.08 * cubicOut(k);
      const N = 64;
      for (let j = 0; j <= N * voltas; j++) {
        const a = -Math.PI * 0.6 + (j / N) * Math.PI * 2;
        const w = 1 + 0.045 * Math.sin(j * 0.45 + m.linha);
        const px = cx + Math.cos(a) * rx * w, py = cy + Math.sin(a) * ry * w - (j / N) * 6;
        j ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
    } else if (m.tipo === 'sublinhado' || m.tipo === 'risco') {
      ctx.font = `600 46px ${FONTE}`;
      const tw = Math.min(W - 120, ctx.measureText(String(linhas[m.linha].texto ?? '')).width + 10);
      const yy = m.tipo === 'risco' ? cy + 2 : cy + passo * 0.32;
      ctx.lineWidth = m.tipo === 'risco' ? 6 : 7;
      ctx.beginPath(); ctx.moveTo(55, yy + 3); ctx.quadraticCurveTo(55 + tw * 0.5, yy - 4, 55 + tw * cubicOut(k), yy + 1); ctx.stroke();
    }
    ctx.restore();
  }
  // 4) carimbo: slam 1,55 → 0,94 → 1,0 em 0,17 s
  const c = p.carimbo;
  if (c && Number.isFinite(c.em) && t >= c.em) {
    const k = (t - c.em) / 0.17;
    const esc = k >= 1 ? 1 : k < 0.6 ? lerp(1.55, 0.94, cubicOut(k / 0.6)) : lerp(0.94, 1, (k - 0.6) / 0.4);
    ctx.save(); ctx.translate(W * (c.x ?? 0.68), H * (c.y ?? 0.8)); ctx.rotate(((c.giro ?? -12) * Math.PI) / 180); ctx.scale(esc, esc);
    ctx.globalAlpha = Math.min(1, 0.35 + k * 2) * 0.92;
    ctx.font = `900 92px ${FONTE}`; const tw = ctx.measureText(c.texto).width;
    ctx.strokeStyle = c.cor || vermelho; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-tw / 2 - 34, -70, tw + 68, 140, 14); ctx.stroke();
    ctx.fillStyle = c.cor || vermelho; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.texto, 0, 4);
    ctx.restore();
  }
}

function validarDoc(p, cena) {
  const out = [];
  const E = (msg) => out.push({ nivel: 'erro', msg });
  const A = (msg) => out.push({ nivel: 'aviso', msg });
  if (!String(p.titulo || '').trim()) E('documento sem "titulo".');
  const L = p.linhas || [];
  if (!L.length) E('documento sem "linhas": papel nunca fica vazio.');
  if (L.length > 8) A(`${L.length} linhas: acima de 8 o texto fica pequeno; mostre só as linhas citadas.`);
  for (const m of p.marcas || []) {
    if (!['marca-texto', 'circulo', 'sublinhado', 'risco'].includes(m.tipo)) E(`marca "${m.tipo}" inválida (marca-texto | circulo | sublinhado | risco).`);
    if (!L[m.linha]) E(`marca na linha ${m.linha}, que não existe.`);
    if (!Number.isFinite(m.em)) E('toda marca precisa de "em" (segundo absoluto da expressão que a sustenta).');
    if (m.tipo === 'circulo' && m.alvo !== 'texto' && L[m.linha] && (L[m.linha].valor === undefined || L[m.linha].valor === '')) E(`círculo no valor da linha ${m.linha}, que não tem valor (use "alvo": "texto").`);
    if (m.tipo === 'circulo' && Number.isFinite(L[m.linha]?.valorEm) && m.em < L[m.linha].valorEm) A(`círculo da linha ${m.linha} antes do valor assentar: o destaque vem depois do número.`);
  }
  const seq = (p.marcas || []).slice().sort((a, b) => a.em - b.em).map((m) => m.tipo);
  for (let i = 3; i < seq.length; i++) if (seq[i] === seq[i - 1] && seq[i] === seq[i - 2] && seq[i] === seq[i - 3]) { A(`quatro "${seq[i]}" seguidos: alterne o tipo de revelação (marca-texto, círculo, sublinhado, carimbo, câmera).`); break; }
  if (p.carimbo && (!String(p.carimbo.texto || '').trim() || !Number.isFinite(p.carimbo.em))) E('carimbo precisa de "texto" e "em".');
  if (cena) {
    const tempos = [...(p.marcas || []).map((m) => m.em), ...L.map((l) => l.valorEm), p.carimbo?.em].filter(Number.isFinite);
    for (const tt of tempos) if (tt < cena.inicio - 0.05 || tt > cena.fim + 0.05) { A(`instante ${tt}s fora da cena (${cena.inicio}–${cena.fim}s); os tempos são absolutos.`); break; }
  }
  return out;
}

register('documento_marcado', {
  category: 'dados',
  label: 'Documento com marcas (fatura, contracheque, extrato, contrato)',
  description: 'Papel em pé com título e linhas texto → valor. Cada valor pode contar e assentar em "valorEm"; marcas (marca-texto, círculo, sublinhado, risco) e carimbo entram no "em" da expressão falada. O marca-texto fica por baixo do texto; traços e carimbo por cima.',
  animationKinds: ['documento', 'transformação'],
  params: {
    estilo: ['folha', 'folha | fatura | contracheque | extrato | contrato | formulario (rosa) — cor do cabeçalho'],
    largura: [2.0, 'largura do papel (m)'],
    altura: [2.6, 'altura do papel (m)'],
    elevacao: [0, 'altura da base do papel (m); para apoiar numa mesa, use a altura do tampo'],
    inclinacao: [0, 'graus de inclinação para trás (papel apoiado; 0 = em pé)'],
    prancheta: [true, 'mostra a prancheta com prendedor atrás do papel'],
    titulo: ['Documento', 'cabeçalho legível desde o início'],
    subtitulo: ['', 'linha abaixo do cabeçalho (mês, número, titular)'],
    linhas: [[{ texto: 'Item', valor: 'R$ 100,00' }], '[{texto, valor?, valorEm?, cor?, forte?}] — no máximo ~8'],
    contagem: [0.5, 'duração (s) da contagem de cada valor até assentar no "valorEm"; 0 = sem contagem'],
    marcas: [[], '[{linha, tipo: marca-texto|circulo|sublinhado|risco, em, dur?, cor?, alvo?: valor|texto}]'],
    carimbo: [null, '{texto, em, cor?, x?, y?, giro?} — entra com slam'],
  },
  validar: validarDoc,
  make(g, p) {
    const w = p.largura, h = p.altura;
    const corpo = new THREE.Group();
    corpo.position.y = p.elevacao || 0;
    corpo.rotation.x = -((p.inclinacao || 0) * Math.PI) / 180;
    g.add(corpo);
    if (p.prancheta) {
      const placa = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.22, 0.04), mat('#8B5E3C'));
      placa.position.set(0, h / 2 + 0.06, -0.025);
      corpo.add(placa);
      const clip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.32, 0.16, 0.07), mat('#9AA3AB'));
      clip.position.set(0, h + 0.08, 0.02);
      corpo.add(clip);
    }
    let tex = null, ctx = null;
    const cw = 1200, chh = Math.round((cw * h) / w);
    if (temDOM()) {
      const cv = document.createElement('canvas');
      cv.width = cw; cv.height = chh;
      ctx = cv.getContext('2d');
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
    }
    const folha = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial(tex ? { map: tex, color: new THREE.Color(ATENUA, ATENUA, ATENUA) } : { color: '#dddddd' }));
    folha.position.set(0, h / 2, 0.002);
    corpo.add(folha);
    folha.userData.textoComposicao = { texto: p.titulo, fontePixels: 40, alturaPixels: chh };
    if (!ctx) return;
    const jan = janelasDoc(p);
    let chave = null;
    g.userData.update = (t) => {
      let k = null;
      for (const [a, b] of jan) if (t >= a && t <= b) { k = `a${t.toFixed(4)}`; break; }
      if (!k) k = `s${jan.filter(([a]) => t > a).length}`;
      if (k === chave) return;
      chave = k;
      desenharDoc(ctx, p, t);
      tex.needsUpdate = true;
    };
    g.userData.update(-1);
  },
});
