// Confere sobreposições na tela: pessoa×pessoa, objeto×pessoa, objeto×objeto, texto×item e texto×texto,
// além de texto tampado (raio da câmera). Uso:
//   node tools/sobreposicao.mjs projects/NOME [--passo 0.5] [--cenas 3,7] [--saida pasta]
// Exceções no storyboard (por objeto): "apoio": true (mesa, cenário, moldura, chão) e "sobrepor": ["id", ...]
// quando o contato é intencional (papel sobre a mesa, etiqueta pendurada na lâmpada, moeda entrando no pote).
import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs'; import { acharNavegador } from './navegador.mjs';
const raiz = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2); const proj = args.find((a) => !a.startsWith('--') && a.includes('projects'));
if (!proj) { console.error('Uso: node tools/sobreposicao.mjs projects/NOME [--passo 0.5] [--cenas 1,2] [--saida pasta]'); process.exit(1); }
const val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const passo = Number(val('--passo', 0.5)); const so = val('--cenas') ? new Set(val('--cenas').split(',').map(Number)) : null;
const P = path.join(raiz, proj); const out = path.join(P, 'render', val('--saida', 'sobreposicao')); fs.mkdirSync(out, { recursive: true });
const sb = JSON.parse(fs.readFileSync(path.join(P, 'storyboard.json'), 'utf8'));
const W = 960, H = 540;
// limites (fração da área da menor caixa, ou da caixa indicada)
const LIM = { pessoas: 0.08, objetoPessoa: 0.12, objetos: 0.15, textoItem: 0.06, textos: 0.02 };
const inter = (a, b) => Math.max(0, Math.min(a.direita, b.direita) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.baixo, b.baixo) - Math.max(a.y, b.y));
const area = (a) => Math.max(1, (a.direita - a.x) * (a.baixo - a.y));
const livre = (a, b) => a.sobrepor.includes(b.id) || b.sobrepor.includes(a.id) || (a.dono && a.dono === b.id) || (b.dono && b.dono === a.id) || (a.dono && a.dono === b.dono);
function comparar(cx) {
  const achados = [];
  for (let i = 0; i < cx.length; i++) for (let j = i + 1; j < cx.length; j++) {
    const a = cx[i], b = cx[j]; if (a.id === b.id || livre(a, b)) continue;
    const ov = inter(a.r, b.r); if (!ov) continue;
    const ta = a.tipo, tb = b.tipo; const tipos = [ta, tb].sort().join('+');
    const txt = (x) => x.tipo === 'texto' || x.tipo === 'rotulo';
    let regra = null, frac = 0;
    if (txt(a) && txt(b)) { frac = ov / Math.min(area(a.r), area(b.r)); if (frac > LIM.textos) regra = 'textos_sobrepostos'; }
    else if (txt(a) || txt(b)) { const t = txt(a) ? a : b; frac = ov / area(t.r); if (frac > LIM.textoItem) regra = 'texto_sobre_item'; }
    else if (tipos === 'personagem+personagem') { frac = ov / Math.min(area(a.r), area(b.r)); if (frac > LIM.pessoas) regra = 'pessoas_sobrepostas'; }
    else if (tipos === 'objeto+personagem') { const p = ta === 'personagem' ? a : b; frac = ov / area(p.r); if (frac > LIM.objetoPessoa) regra = 'objeto_sobre_pessoa'; }
    else { frac = ov / Math.min(area(a.r), area(b.r)); if (frac > LIM.objetos) regra = 'objetos_sobrepostos'; }
    if (regra) achados.push({ regra, a: a.texto ? `${a.id} «${a.texto}»` : a.id, b: b.texto ? `${b.id} «${b.texto}»` : b.id, fracao: +frac.toFixed(2) });
  }
  return achados;
}
const server = await startServer(0);
const browser = await puppeteer.launch({ executablePath: acharNavegador(), headless: 'new', args: ['--no-sandbox', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization'], defaultViewport: { width: W, height: H, deviceScaleFactor: 1 } });
const todos = []; const fotos = new Set();
try {
  const janela = 120;
  for (let a0 = 0; a0 < sb.duracao; a0 += janela) {
    const cenas = sb.cenas.map((c, i) => ({ ...c, n: i + 1 })).filter((c) => c.inicio >= a0 && c.inicio < a0 + janela && (!so || so.has(c.n)));
    if (!cenas.length) continue;
    const page = await browser.newPage();
    await page.goto(`http://localhost:${server.port}/engine/player.html?projeto=${proj}&render=1&w=${W}&h=${H}&de=${a0}&ate=${Math.min(sb.duracao, a0 + janela + 20)}`, { waitUntil: 'load' });
    await page.waitForFunction('window.__pronto || window.__erro', { timeout: 120000 });
    const err = await page.evaluate(() => window.__erro); if (err) throw new Error(err);
    if (!(await page.evaluate(() => typeof window.__caixasCenaV2 === 'function'))) throw new Error('engine/player.js sem window.__caixasCenaV2');
    for (const c of cenas) {
      let k = 0;
      for (let t = c.inicio + 0.3; t < c.fim - 0.05; t += passo, k++) {
        const cx = await page.evaluate((x) => window.__caixasCenaV2(x), t);
        const ach = comparar(cx);
        if (k % 2 === 0) { // oclusão por raio a cada 2 passos (mais lenta)
          const r = await page.evaluate((x) => window.__auditoriaComposicaoV2(x, { oclusao: true }).problemas.filter((p) => ['texto_tampado', 'rotulos_sobrepostos', 'rotulo_sobre_personagem'].includes(p.tipo)), t);
          for (const p of r) ach.push({ regra: p.tipo, a: p.id || (p.textos || [])[0] || p.texto, b: (p.por || [])[0] || (p.textos || [])[1] || p.id || '', fracao: null });
        }
        for (const x of ach) {
          todos.push({ cena: c.n, t: +t.toFixed(2), ...x });
          if (!fotos.has(c.n)) { fotos.add(c.n); await page.evaluate((x) => window.renderAt(x), t); await page.screenshot({ path: path.join(out, `c${String(c.n).padStart(3, '0')}_${t.toFixed(1)}s.png`) }); }
        }
      }
    }
    await page.close();
    process.stdout.write(`\r${Math.min(sb.duracao, a0 + janela).toFixed(0)}s`);
  }
} finally { await browser.close(); server.server.close(); }
fs.writeFileSync(path.join(out, 'sobreposicoes.json'), JSON.stringify(todos, null, 1));
const resumo = new Map();
for (const x of todos) { const k = `cena ${x.cena}: ${x.regra} — ${x.a} × ${x.b}`; const v = resumo.get(k) || { n: 0, t: x.t, max: 0 }; v.n++; v.max = Math.max(v.max, x.fracao || 0); resumo.set(k, v); }
console.log(`\n${todos.length} ocorrências em ${new Set(todos.map((x) => x.cena)).size} cenas (passo ${passo}s)`);
for (const [k, v] of resumo) console.log(`${k}  (${v.n}×, desde ${v.t}s${v.max ? `, até ${Math.round(v.max * 100)}%` : ''})`);
process.exit(todos.length ? 2 : 0);
