// PRÉ-CHECAGEM antes do render final (pedido do usuário em 09-11: "tem que ter uma forma mais eficiente").
// Em 2–5 min, sem gerar vídeo, junta tudo o que antes só aparecia depois de renderizar:
//   1) checagens de TEMPO no storyboard (rápidas, sem navegador):
//      - palco_vazio:     a tomada abre sem nenhum elemento por > 0,5 s;
//      - texto_adiantado: um número aparece na tela > 1 s antes de o narrador falar esse número;
//      - repeticao:       o mesmo texto aparece em tomadas vizinhas (a regra inegociável: cada tomada traz novidade);
//      - camera_lenta:    a câmera anda pouco na tomada (vira "quadro parado"); % estimado por minuto.
//   2) composição a cada 0,5 s no player (texto cortado/pequeno, personagem cortado, placa vazia);
//   3) TRÊS quadros por tomada (início +0,2 s, meio, fim) → folhas de contato para revisão visual.
// Uso (na raiz do kit):
//   node tools/prechecagem.mjs projects/X [--de 60 --ate 180] [--cenas 3,7,12] [--sem-quadros] [--sem-composicao] [--passo 0.5]
// Saída: projects/X/render/prechecagem/{relatorio.txt, problemas.json, folhaNN.jpg}. Código de saída 1 se houver erro.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync, spawnSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs'; import { acharNavegador } from './navegador.mjs';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const proj = args[0]; if (!proj) { console.error('uso: node tools/prechecagem.mjs projects/X [opções]'); process.exit(2); }
const P = path.join(root, proj);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DE = +opt('--de', 0), ATE = +opt('--ate', 1e9), PASSO = +opt('--passo', 0.5), VMIN = +opt('--vel-min', 0.1);
const SO = opt('--cenas', null) ? new Set(opt('--cenas').split(',').map(Number)) : null;
const semQuadros = args.includes('--sem-quadros'), semComp = args.includes('--sem-composicao');
const out = path.join(P, 'render', 'prechecagem'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });

const sb = JSON.parse(fs.readFileSync(path.join(P, 'storyboard.json'), 'utf8'));
const cenas = sb.cenas.map((c, i) => ({ ...c, n: i + 1 })).filter((c) => c.fim > DE && c.inicio < ATE && (!SO || SO.has(c.n)));
const palFile = path.join(P, sb.palavrasBoca || 'palavras.json');
const PAL = fs.existsSync(palFile) ? JSON.parse(fs.readFileSync(palFile, 'utf8')) : [];
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
const PN = PAL.map((w) => ({ p: norm(w.palavra), t: w.inicio })).filter((w) => w.p);
const problemas = []; const add = (n, t, sev, tipo, msg) => problemas.push({ cena: n, t: +(+t).toFixed(2), sev, tipo, msg });

// ---------- números por extenso (pt) para casar texto da tela com a fala ----------
const U = ['zero', 'um', 'dois', 'tres', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
function ext(n) {
  if (n < 20) return [U[n]]; if (n < 100) return n % 10 ? [D[Math.floor(n / 10)], 'e', U[n % 10]] : [D[n / 10]];
  if (n === 100) return ['cem']; if (n < 1000) return n % 100 ? [C[Math.floor(n / 100)], 'e', ...ext(n % 100)] : [C[n / 100]];
  if (n < 1e6) { const m = Math.floor(n / 1000), r = n % 1000; const a = m === 1 ? ['mil'] : [...ext(m), 'mil']; return r ? [...a, ...(r < 100 || r % 100 === 0 ? ['e'] : []), ...ext(r)] : a; }
  return null;
}
function falado(n, t0, janela = 10) { // primeiro instante em [t0-3, t0+janela] em que a fala diz n (por extenso ou em algarismos)
  const alvo = ext(n); const dig = String(n);
  for (let i = 0; i < PN.length; i++) {
    const w = PN[i]; if (w.t < t0 - 3) continue; if (w.t > t0 + janela) break;
    if (w.p === dig) return w.t;
    if (alvo && alvo.every((x, k) => PN[i + k] && PN[i + k].p === x)) return w.t;
  }
  return null;
}
const numeros = (s) => [...String(s).replace(/(\d)\.(\d{3})/g, '$1$2').matchAll(/(?<![\d,])(\d{1,7})(?:,\d+)?/g)].map((m) => +m[1]).filter((x) => x >= 2 && x <= 9999999);

// ---------- textos de um objeto: [{t, texto}] ----------
const CHAVES = new Set(['texto', 'titulo', 'subtitulo', 'nome', 'preco', 'kg', 'conclusao', 'placa', 'br', 'eua', 'mercado', 'atacarejo', 'feira', 'textoBanca', 'textoLixo', 'verso', 'precoF', 'precoM', 'grande', 'pequenos', 'textos']);
function textos(o, ini) {
  const out = []; const ap = o.aparece ?? ini;
  const visit = (v, t, k) => {
    if (v == null) return;
    if (typeof v === 'string') { if (v.trim()) out.push({ t, texto: v }); return; }
    if (Array.isArray(v)) { for (const e of v) { if (e && typeof e === 'object' && 'texto' in e) visit(e.texto, Math.max(t, e.t ?? e.em ?? e.valorEm ?? t), 'texto'); else if (e && typeof e === 'object') visit(e, t, k); } return; }
    if (typeof v === 'object') for (const [kk, vv] of Object.entries(v)) if (CHAVES.has(kk) || kk === 'valor') visit(vv, Math.max(t, kk === 'valor' ? (v.valorEm ?? v.t ?? v.em ?? t) : (v.em ?? v.t ?? t)), kk);
  };
  const p = o.params || {}; const base = Math.max(ap, typeof p.em === 'number' && p.em < 1e8 && o.asset !== 'cena_viva' ? Math.min(p.em, 1e9) : ini, ini);
  for (const [k, v] of Object.entries(p)) if (CHAVES.has(k) || k === 'itens' || k === 'linhas' || k === 'rotulos' || k === 'dados' || k === 'etiquetas' || k === 'cortes') visit(v, base, k);
  if (o.asset === 'cena_viva' && p.tipo === 'contador') {
    out.push({ t: Math.max(ini, p.aparece ?? ((p.de ?? 0) === 0 ? (p.em ?? ini) - 0.05 : ini)), texto: `${p.prefixo || ''}${p.de ?? 0}${p.sufixo || ''}` });
    out.push({ t: (p.em ?? ini) + (p.dur ?? 1), texto: `${p.prefixo || ''}${p.ate ?? 100}${p.sufixo || ''}`, final: true });
  }
  return out.filter((x) => x.t < 1e8);
}
function primeiraEntrada(o, ini) { // quando o objeto passa a ter algo visível
  const p = o.params || {}; const ts = [];
  if (o.aparece != null) ts.push(o.aparece);
  if (p.itens?.length) ts.push(p.itens[0].t);
  else if (o.asset === 'cena_viva' && ['camadas', 'colheita', 'graos', 'pratos', 'gado_gente'].includes(p.tipo) && typeof p.em === 'number') ts.push(p.em);
  if (Array.isArray(p.ems)) ts.push(Math.min(...p.ems));
  if (p.tipo === 'logistica') ts.push(Math.min(p.brEm ?? ini, p.euaEm ?? ini));
  return ts.length ? Math.max(...ts.filter((x) => x != null)) === -Infinity ? ini : Math.min(...ts) : ini;
}

// ---------- 1) checagens de tempo ----------
const vizinhos = [];
for (const c of cenas) {
  const ini = c.inicio, fim = c.fim; const objs = (c.objetos || []).filter((o) => !/^ambiente/.test(o.asset) && !o.apoio);
  // palco vazio
  if (objs.length || (c.personagens || []).length) {
    const t0 = Math.min(...objs.map((o) => primeiraEntrada(o, ini)), ...((c.personagens || []).length ? [ini] : [1e9]));
    if (t0 > ini + 0.5 && t0 < 1e8) add(c.n, ini, 'erro', 'palco_vazio', `tomada abre vazia por ${(t0 - ini).toFixed(1)} s — o primeiro elemento só entra em ${t0.toFixed(2)} s («${c.motivo?.slice(0, 50) || ''}»)`);
    else if (t0 >= 1e8 && !(c.personagens || []).length) add(c.n, ini, 'aviso', 'palco_vazio', `nada aparece na tomada inteira («${c.motivo?.slice(0, 50) || ''}»)`);
  }
  // texto adiantado (número na tela antes de ser falado)
  const tx = objs.flatMap((o) => textos(o, ini).map((x) => ({ ...x, id: o.id })));
  for (const x of tx) for (const n of numeros(x.texto)) {
    const tf = falado(n, x.t, Math.min(10, fim - x.t + 4)); if (tf == null) continue;
    if (tf - x.t > 1.0 && tf < fim + 3) add(c.n, x.t, x.final ? 'erro' : 'aviso', 'texto_adiantado', `«${x.texto.replace(/\n/g, ' ')}» (${x.id}) aparece ${(tf - x.t).toFixed(1)} s antes de a fala dizer ${n}`);
  }
  // repetição com as 2 tomadas anteriores
  const set = new Set(tx.map((x) => x.texto.trim()).filter((s) => s.length > 3));
  for (const [k, ant] of vizinhos.entries()) for (const s of set) if (ant.set.has(s) && !/retomada/.test(c.motivo || '')) add(c.n, ini, 'aviso', 'repeticao', `texto «${s.replace(/\n/g, ' ').slice(0, 40)}» repete a tomada ${ant.n}`);
  vizinhos.push({ n: c.n, set }); if (vizinhos.length > 2) vizinhos.shift();
}
// corte sem mudança: tomada vizinha com o MESMO conteúdo (mesmas peças e mesmos textos) = só troca de ângulo → erro
const assin = (c) => JSON.stringify((c.objetos || []).filter((o) => !/^ambiente/.test(o.asset)).map((o) => {
  const q = { ...(o.params || {}) }; delete q.inicio; delete q.fim; return [o.asset, q.tipo || q.modo || '', JSON.stringify(q)]; }).sort()) + '|' + (c.personagens || []).map((x) => x.id).sort().join(',');
for (let i = 1; i < cenas.length; i++) { const A = cenas[i - 1], B = cenas[i]; if (B.n !== A.n + 1) continue;
  if (assin(A) === assin(B) && !/retomada/.test(B.motivo || '')) add(B.n, B.inicio, 'erro', 'corte_sem_mudanca', `corta da tomada ${A.n} para a ${B.n} sem mudar nada na cena (só a câmera) — junte as duas ou traga algo novo`); }
// reuso visual entre vídeos (catalog/identidades.json): estilo, fundo e apresentador não podem repetir os de outro vídeo
{ const reg = path.join(root, 'catalog', 'identidades.json'); const cfgF = path.join(P, 'fonte', 'config.json');
  if (fs.existsSync(reg) && fs.existsSync(cfgF)) { const R = JSON.parse(fs.readFileSync(reg, 'utf8')); const cfg = JSON.parse(fs.readFileSync(cfgF, 'utf8')); const eu = path.basename(P);
    const meu = { estilo: cfg.estilo || 'A', fundo: cfg.fundo || 'vide', apresentador: cfg.apresentador || 'guia' };
    for (const [nome, v] of Object.entries(R.videos || {})) { if (nome === eu) continue;
      for (const k of ['estilo', 'fundo', 'apresentador']) if (v[k] === meu[k]) add(0, 0, 'erro', 'reuso_visual', `${k} "${meu[k]}" já foi usado no vídeo ${nome} — crie um ${k} novo e registre em catalog/identidades.json`); }
    if (!(R.videos || {})[eu]) add(0, 0, 'aviso', 'reuso_visual', `registre este vídeo em catalog/identidades.json (estilo/fundo/apresentador)`); } }
// termo falado sem imagem: número ou nome próprio dito no bloco que não aparece em NENHUM texto de tela da tomada ou das vizinhas (aviso para revisão)
const termoSemImagem = () => { const blocosTxt = new Map(); for (const w of PAL) { (blocosTxt.get(w.bloco) || blocosTxt.set(w.bloco, []).get(w.bloco)).push(w); }
  const loc = (JSON.parse(fs.readFileSync(path.join(P, 'fonte', 'config.json'), 'utf8') || '{}').localidade || 'pt-BR');
  const textosCena = (c) => (c.objetos || []).flatMap((o) => textos(o, c.inicio).map((x) => norm(x.texto))).join(' ') + ' ' + norm(JSON.stringify((c.objetos || []).map((o) => o.params || {}))) + ' ' + norm([...(RT.get(c.n) || [])].join(' '));
  for (let i = 0; i < cenas.length; i++) { const c = cenas[i]; const viz = [cenas[i - 1], c, cenas[i + 1]].filter(Boolean).map(textosCena).join(' ');
    for (const b of c.blocosSrt || []) for (const [k, w] of (blocosTxt.get(b) || []).entries()) {
      if (w.inicio < c.inicio || w.inicio >= c.fim) continue; const bruto = String(w.palavra).replace(/[^\p{L}\p{N}]/gu, ''); if (bruto.length < 1) continue;
      const anterior = (blocosTxt.get(b) || [])[k - 1]; const inicioFrase = !anterior || /[.!?:]$/.test(String(anterior.palavra).trim()) || /^[.!?:]$/.test(String(anterior.palavra).trim());
      const proprio = !loc.startsWith('de') && /^\p{Lu}/u.test(bruto) && !inicioFrase && bruto.length >= 2;
      const letra = /^[A-Z]$/.test(bruto) && !inicioFrase; const numero = /^\d/.test(bruto);
      if ((proprio || letra || numero) && !viz.includes(norm(bruto))) add(c.n, w.inicio, 'aviso', 'termo_sem_imagem', `fala "${w.palavra}" e a palavra não aparece na tela — mostre (nome, sigla, letra ou número) ou confirme que a imagem já o representa`); } } };
// câmera lenta: deslocamento relativo por segundo de cada plano
const lento = new Map(); // minuto -> [s parados, s totais]
for (const c of cenas) {
  const cam = c.camera || {}; if (cam.tipo !== 'travelling' || !cam.de || !cam.para) continue;
  const pl = [{ t: c.inicio, a: cam.de.pos, b: cam.para.pos, o: cam.para.olha, dur: cam.duracaoMovimento ?? (c.fim - c.inicio) }, ...(cam.planos || []).map((p) => ({ t: p.t, a: p.pos, b: (p.para || p).pos, o: (p.para || p).olha, dur: p.dur ?? 1.2 }))];
  pl.forEach((q, j) => {
    const t1 = j + 1 < pl.length ? pl[j + 1].t : c.fim; const len = t1 - q.t; if (len <= 0) return;
    const dist = Math.hypot(...[0, 1, 2].map((k) => q.b[k] - (Array.isArray(q.o) ? q.o[k] : 0))) || 1;
    const mov = Math.hypot(...[0, 1, 2].map((k) => q.b[k] - q.a[k])) / dist; // fração da distância percorrida
    const vel = mov / Math.max(0.3, Math.min(len, q.dur)); // por segundo
    const parado = vel < VMIN ? len : Math.max(0, len - q.dur); // depois do movimento a câmera fica parada
    const m = Math.floor(q.t / 60); const e = lento.get(m) || [0, 0]; e[0] += parado; e[1] += len; lento.set(m, e);
    if (vel < VMIN && len > 1.2) add(c.n, q.t, 'aviso', 'camera_lenta', `plano de ${len.toFixed(1)} s com a câmera quase parada (anda ${(mov * 100).toFixed(0)} % da distância)`);
  });
}

// ---------- 2) composição + 3) quadros ----------
const quadros = []; const RT = new Map(); // textos reais da tela por tomada
const VAZ = {}; // tomadas que abrem só com cenário → instante do 1º conteúdo
if (!semComp || !semQuadros) {
  const server = await startServer(0);
  const browser = await puppeteer.launch({ executablePath: acharNavegador(), headless: 'new', args: ['--no-sandbox', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'], defaultViewport: { width: 640, height: 360 } });
  try {
    const janela = 120; const a0 = Math.max(0, Math.floor((cenas[0]?.inicio ?? 0) / janela) * janela);
    for (let a = a0; a < Math.min(sb.duracao, ATE); a += janela) {
      const lote = cenas.filter((c) => c.inicio >= a && c.inicio < a + janela); if (!lote.length) continue;
      const page = await browser.newPage();
      page.on('console', (m) => { if (m.type() === 'error') console.error('[página]', m.text()); });
      await page.goto(`http://localhost:${server.port}/engine/player.html?projeto=${proj.replace(/\\/g, '/')}&render=1&w=640&h=360&de=${a}&ate=${Math.min(sb.duracao, a + janela + 20)}`, { waitUntil: 'load' });
      await page.waitForFunction('window.__pronto || window.__erro', { timeout: 180000 });
      const err = await page.evaluate(() => window.__erro); if (err) throw new Error(err);
      for (const c of lote) {
        if (await page.evaluate(() => typeof window.__conteudoVisivel === 'function')) {
          const rt = RT.get(c.n) || new Set(); RT.set(c.n, rt);
          for (const u of [0.25, 0.55, 0.5, 0.85]) { const t = u < 0.6 && u !== 0.5 ? c.inicio + u : c.inicio + (c.fim - c.inicio) * u; if (t >= c.fim) continue;
            const r = await page.evaluate((x) => window.__conteudoVisivel(x), t); for (const x of r.textos || []) rt.add(x);
            if (u === 0.55 && r.area < 0.006 && !r.pessoas) { // só cenário: acha o 1º instante com conteúdo e grava em fonte/vazias.json (o gerador move o corte para lá)
              let tc = null; for (let x = t + 0.1; x < c.fim - 0.05; x += 0.1) { const q = await page.evaluate((y) => window.__conteudoVisivel(y), x); if (q.area >= 0.006 || q.pessoas) { tc = x; break; } }
              VAZ[c.motivo || String(c.n)] = tc == null ? null : +tc.toFixed(2);
              add(c.n, t, 'erro', 'palco_vazio', `MEDIDO na tela: aos ${(t - c.inicio).toFixed(2)} s só há cenário (peças ocupam ${(r.area * 100).toFixed(1)} % do quadro)${tc ? `; o 1º elemento aparece em ${tc.toFixed(2)} s — rode o gerador de novo (fonte/vazias.json move o corte)` : ' na tomada inteira'}`); } }
        }
        if (!semComp && page.evaluate && await page.evaluate(() => typeof window.__auditoriaComposicaoV2 === 'function')) {
          for (let t = c.inicio + 0.3; t < c.fim - 0.05; t += PASSO) {
            const rr = await page.evaluate((x) => { const a = window.__auditoriaComposicaoV2(x, { oclusao: false }); return { p: a.problemas, tx: (a.textos || []).map((y) => String(y.texto || '')) }; }, t); const r = rr.p;
            { const rt = RT.get(c.n) || new Set(); RT.set(c.n, rt); for (const x of rr.tx) if (x.trim()) rt.add(x); }
            const intencional = (id) => { const o = (c.objetos || []).find((x) => x.id === id); const q = o?.params || {};
              return (q.dispara != null && t >= q.dispara) || (q.cai != null && t >= q.cai) || (q.chega != null && t < q.chega + 2.5); }; // sai/entra do quadro de propósito
            for (const p of r) if (!(/cortad/.test(p.tipo) && intencional(p.id))) add(c.n, t, /cortad|vazia/.test(p.tipo) ? 'erro' : 'aviso', p.tipo, `${p.id || ''} ${p.texto ? '«' + String(p.texto).slice(0, 30) + '»' : ''}`.trim());
          }
        }
        if (!semQuadros) {
          const ts = [c.inicio + 0.2, (c.inicio + c.fim) / 2, c.fim - 0.15];
          const fs3 = [];
          const pares = [];
          for (const [k, t] of ts.entries()) {
            const nome = `c${String(c.n).padStart(3, '0')}_${k}`;
            await page.evaluate((x) => window.renderAt(x), t); const f = path.join(out, nome + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 80 }); fs3.push(f);
          }
          // movimento real na tela: pares de quadros 0,1 s separados em 10/30/50/70/90 % da tomada (métrica do MP4: diferença média de cinza em 160×90)
          for (const [k, u] of [0.1, 0.3, 0.5, 0.7, 0.9].entries()) {
            const t = c.inicio + (c.fim - c.inicio) * u, nome = path.join(out, `m${String(c.n).padStart(3, '0')}_${k}`);
            await page.evaluate((x) => window.renderAt(x), t); await page.screenshot({ path: nome + 'a.jpg', type: 'jpeg', quality: 80 });
            await page.evaluate((x) => window.renderAt(x), t + 0.1); await page.screenshot({ path: nome + 'b.jpg', type: 'jpeg', quality: 80 });
            pares.push([nome + 'a.jpg', nome + 'b.jpg']);
          }
          quadros.push({ n: c.n, ini: c.inicio, fim: c.fim, motivo: c.motivo || '', fs: fs3, pares });
        }
      }
      await page.close(); process.stdout.write(`\r${Math.min(sb.duracao, a + janela).toFixed(0)} s`);
    }
  } finally { await browser.close(); server.server.close(); }
}

// tomadas que abrem vazias: o gerador lê fonte/vazias.json e move o corte para 0,1 s antes do 1º conteúdo (só grava na passada completa)
if (!SO && DE === 0 && ATE >= 1e9 && !semQuadros) { const fv = path.join(P, 'fonte', 'vazias.json'); const ant = fs.existsSync(fv) ? JSON.parse(fs.readFileSync(fv, 'utf8')) : {}; fs.writeFileSync(fv, JSON.stringify({ ...ant, ...VAZ }, null, 1)); }
// ---------- termo falado sem imagem (com os textos reais da tela) ----------
termoSemImagem();
// ---------- idioma errado: texto na tela com letras, moeda ou palavras de OUTRO idioma (peças trazidas de vídeos de outros países) ----------
{ const L = String((JSON.parse(fs.readFileSync(path.join(P, 'fonte', 'config.json'), 'utf8') || '{}').localidade || 'pt-BR')).slice(0, 2).toLowerCase();
  const LETRAS = { pt: /[ěřůťďňľĺŕßäöœæøåčšžąęłő]/i, es: /[ěřůťďňľĺŕßäöœæøåčšžąęłőãõç]/i, en: /[ěřůťďňľĺŕßäöüœæøåčšžąęłőãõçñ]/i, de: /[ěřůťďňľĺŕœæøåčšžąęłőãõçñ]/i, fr: /[ěřůťďňľĺŕßäöœæøåčšžąęłőãõñ]/i, cs: /[ßäöüœæøåąęłőãõçñàâêîûèë]/i };
  const PAL_ = { pt: ['imposto', 'impostos', 'salário', 'você', 'não', 'reais', 'preço', 'conta', 'renda'], cs: ['poslanců', 'senátorů', 'daň', 'daně', 'korun', 'celkem', 'zaplatit', 'výplata', 'plat'], de: ['steuer', 'steuern', 'rechnung', 'gehalt', 'nicht', 'und', 'preis', 'miete'],
    fr: ['facture', 'payer', 'impôt', 'impôts', 'salaire', 'ttc', 'prix', 'loyer'], en: ['tax', 'taxes', 'salary', 'the', 'price', 'rent', 'bill'], es: ['impuesto', 'impuestos', 'sueldo', 'precio', 'factura'] };
  const MOEDA = { pt: /€|Kč|CHF|£/, cs: /R\$|€|CHF|£/, de: /R\$|Kč|£/, fr: /R\$|Kč|£/, en: /R\$|Kč/, es: /R\$|Kč/ };
  const alheias = new Set(Object.entries(PAL_).filter(([k]) => k !== L).flatMap(([, v]) => v).filter((x) => !(PAL_[L] || []).includes(x)));
  const visto = new Set();
  for (const c of cenas) { const todos = [...(RT.get(c.n) || []), ...(c.objetos || []).flatMap((o) => textos(o, c.inicio).map((x) => x.texto))];
    for (const tx of todos) { const s0 = String(tx).replace(/\n/g, ' '); const k = c.n + '|' + s0; if (visto.has(k)) continue; visto.add(k);
      const pals = s0.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean); const est = pals.filter((x) => alheias.has(x));
      if ((LETRAS[L] && LETRAS[L].test(s0)) || est.length) add(c.n, c.inicio, 'erro', 'idioma_errado', `«${s0.slice(0, 40)}» não é ${L}${est.length ? ' (' + est.join(', ') + ')' : ''} — peça trazida de outro vídeo/idioma: troque o texto (parâmetro da peça) pelo do vídeo`);
      else if (MOEDA[L] && MOEDA[L].test(s0)) add(c.n, c.inicio, 'aviso', 'idioma_errado', `«${s0.slice(0, 40)}» usa moeda de outro país — confirme que a fala cita essa moeda`); } } }
// ---------- sobreposição (tools/sobreposicao.mjs) dentro da pré-checagem ----------
if (!semComp) {
  const so2 = SO ? ['--cenas', [...SO].join(',')] : [];
  const r = spawnSync(process.execPath, [path.join(root, 'tools', 'sobreposicao.mjs'), proj, ...so2], { encoding: 'utf8', env: process.env, maxBuffer: 64 << 20 });
  for (const l of String(r.stdout || '').split('\n')) { const m = l.match(/^cena (\d+): (\w+) — (\S+) × (\S+)[^(]*\((\d+)×, desde ([\d.]+)s/); if (!m) continue;
    const n = +m[1]; if (DE > 0 || ATE < 1e9) { const c = cenas.find((x) => x.n === n); if (!c) continue; }
    const cena = sb.cenas[n - 1]; const ehX = (id) => (cena?.objetos || []).some((o) => o.id === id && o.params?.tipo === 'xis');
    if (ehX(m[3]) || ehX(m[4])) continue;
    const proprio = (id) => (cena?.objetos || []).some((o) => o.id === id && (o.sobrepor || []).includes(id)); if (m[3] === m[4] && proprio(m[3])) continue;
    add(n, +m[6], 'erro', m[2], `${m[3]} × ${m[4]}${m[3] === m[4] ? ' (a peça tampa o próprio texto)' : ''} (${m[5]}×)`); }
}
// ---------- folhas: 1 linha por tomada (início | meio | fim | o que a fala diz) ----------
if (quadros.length) {
  fs.writeFileSync(path.join(out, 'quadros.json'), JSON.stringify(quadros));
  const marc = {}; for (const p of problemas) if (p.sev === 'erro') (marc[p.cena] ||= []).push(p.tipo);
  fs.writeFileSync(path.join(out, 'marcas.json'), JSON.stringify(marc));
  const py = [path.join(root, '.venv', 'Scripts', 'python.exe'), path.join(root, '.venv', 'bin', 'python'), 'python'].find((x) => x === 'python' || fs.existsSync(x));
  execFileSync(py, [path.join(root, 'tools', 'prechecagem_folhas.py'), out], { stdio: 'inherit', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
  const mv = JSON.parse(fs.readFileSync(path.join(out, 'movimento.json'), 'utf8'));
  for (const q of quadros) { const d = mv[q.n]; if (!d) continue; q.mov = d;
    const sp = mv['s' + q.n] || []; if (sp.some((x, k) => x > 260 && (d[k] ?? 9) < 2.5)) add(q.n, q.ini, 'erro', 'tremor', `pontos piscando na tela parada (${Math.max(...sp)}) — superfícies no mesmo plano (z-fighting) ou cintilação: afaste as superfícies ≥ 0,02`);
    if (d.every((x) => x < 1.0)) add(q.n, q.ini, 'aviso', 'tomada_parada', `a tela quase não muda na tomada inteira (diferença ${d.map((x) => x.toFixed(1)).join(' / ')}; < 1,0 = parado)`); }
}

// ---------- relatório ----------
if (quadros.length) for (let i = problemas.length - 1; i >= 0; i--) if (problemas[i].tipo === 'camera_lenta') problemas.splice(i, 1); // com quadros, vale a medida real
const erros = problemas.filter((p) => p.sev === 'erro'), avisos = problemas.filter((p) => p.sev === 'aviso');
const agrupa = (L) => { const g = new Map(); for (const p of L) { const k = `${p.cena}|${p.tipo}|${p.msg}`; const e = g.get(k); if (e) e.n++; else g.set(k, { ...p, n: 1 }); } return [...g.values()].sort((a, b) => a.cena - b.cena); };
const linhas = [];
linhas.push(`PRÉ-CHECAGEM ${proj} — ${cenas.length} tomadas (${DE > 0 || ATE < 1e9 ? `${DE}–${Math.min(ATE, sb.duracao)} s` : 'vídeo inteiro'})`);
linhas.push(`${erros.length ? '✗' : '✓'} ${agrupa(erros).length} erro(s) · ${agrupa(avisos).length} aviso(s)`);
const medidos = quadros.filter((q) => q.mov);
if (medidos.length) { // amostra: 3 pares por tomada, ponderados pela duração
  const pm = new Map(); let P0 = 0, T0 = 0;
  for (const q of medidos) { const dur = q.fim - q.ini, fr = q.mov.filter((x) => x < 1.0).length / q.mov.length; const m = Math.floor(q.ini / 60); const e = pm.get(m) || [0, 0]; e[0] += fr * dur; e[1] += dur; pm.set(m, e); P0 += fr * dur; T0 += dur; }
  linhas.push(`Quadros parados (amostra, métrica do MP4): ${Math.round(100 * P0 / T0)}% — por minuto: ` + [...pm.entries()].sort((a, b) => a[0] - b[0]).map(([m, [p, t]]) => `${m}:${Math.round(100 * p / t)}%`).join(' ') + '   (aprovado: ~13 %)');
} else {
  const mins = [...lento.entries()].sort((a, b) => a[0] - b[0]);
  if (mins.length) linhas.push('Câmera parada por minuto (estimativa grosseira só pela câmera; rode com quadros para medir): ' + mins.map(([m, [p, t]]) => `${m}:${Math.round(100 * p / t)}%`).join(' '));
}
for (const [rot, L] of [['ERROS (corrigir antes do render)', erros], ['AVISOS', avisos]]) {
  if (!L.length) continue; linhas.push('', rot);
  for (const p of agrupa(L)) linhas.push(`  tomada ${p.cena} @${p.t}s  ${p.tipo}: ${p.msg}${p.n > 1 ? `  (${p.n}×)` : ''}`);
}
if (quadros.length) linhas.push('', `Folhas: ${path.relative(root, out)}\\folhaNN.jpg (início | meio | fim de cada tomada; borda vermelha = tomada com erro)`);
const rel = linhas.join('\n'); fs.writeFileSync(path.join(out, 'relatorio.txt'), rel, 'utf8'); fs.writeFileSync(path.join(out, 'problemas.json'), JSON.stringify(problemas, null, 1));
console.log('\n' + rel);
process.exit(erros.length ? 1 : 0);
