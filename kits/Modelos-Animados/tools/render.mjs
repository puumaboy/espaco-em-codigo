// Render do vídeo: abre o player num Chrome/Edge sem janela, tira um quadro por vez e junta tudo com o ffmpeg.
//
//   node tools/render.mjs projects/<nome>                 → projects/<nome>/render/video.mp4 (qualidade final)
//   node tools/render.mjs projects/<nome> --previa        → metade da resolução (padrão 960×540)
//   node tools/render.mjs projects/<nome> --quadros       → um PNG por cena em render/quadros/ (para olhar sem renderizar tudo)
//   node tools/render.mjs projects/<nome> --capa 1.2      → render/capa.png com o quadro do instante 1.2 s
//   node tools/render.mjs projects/<nome> --de 10 --ate 20  → só um trecho
//   opções: --cpu (força renderização por software), --saida arquivo.mp4

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { startServer } from './serve.mjs';
import { acharNavegador } from './navegador.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const valor = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const projetoArg = args.find((a) => !a.startsWith('--') && !/^[\d.]+$/.test(a) && a !== valor('saida') && a !== valor('capa') && a !== valor('de') && a !== valor('ate'));

if (!projetoArg) {
  console.error('Uso: node tools/render.mjs projects/<nome> [--previa | --quadros | --capa T] [--de S --ate S] [--cpu]');
  process.exit(1);
}
const projeto = projetoArg.replace(/\\/g, '/').replace(/\/$/, '');
const pasta = path.join(raiz, projeto);
const sbArq = path.join(pasta, 'storyboard.json');
if (!fs.existsSync(sbArq)) { console.error(`Não achei ${path.relative(raiz, sbArq)}.`); process.exit(1); }
const sb = JSON.parse(fs.readFileSync(sbArq, 'utf8'));

const navegador = acharNavegador();
if (!navegador) {
  console.error('Não encontrei Chrome, Edge ou Brave. Instale um deles ou defina CHROME_PATH com o caminho do executável.');
  process.exit(2);
}
if (spawnSync('ffmpeg', ['-version']).status !== 0) {
  console.error('O ffmpeg não está instalado (ou não está no PATH). Instale-o (ex.: winget install ffmpeg) e tente de novo.');
  process.exit(2);
}

const previa = flag('previa');
const escala = previa ? 0.5 : 1;
const W = Math.round((sb.formato?.largura || 1920) * escala);
const H = Math.round((sb.formato?.altura || 1080) * escala);
const fps = previa ? Math.min(sb.formato?.fps || 30, 24) : sb.formato?.fps || 30;
const duracao = sb.duracao;
const de = Number(valor('de') ?? 0);
const ate = Math.min(Number(valor('ate') ?? duracao), duracao);

const saidaDir = path.join(pasta, 'render');
// limpeza (pedido do usuário em 09-11): no Windows a pasta de trechos às vezes fica presa no fim do render; apaga as que sobraram de renders anteriores
if (!flag('worker')) try { for (const d of fs.readdirSync(saidaDir)) if (d.startsWith('_partes_')) { try { fs.rmSync(path.join(saidaDir, d), { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {} } } catch {}
fs.mkdirSync(saidaDir, { recursive: true });

// codificador de vídeo na placa de vídeo (NVENC) quando disponível; senão libx264 no processador
const nvenc = !flag('cpu-encode') && spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'lavfi', '-i', 'color=s=256x256:d=0.2', '-c:v', 'h264_nvenc', '-f', 'null', '-']).status === 0;
if (flag('exigir-gpu') && (flag('cpu') || flag('cpu-encode') || !nvenc)) {
  console.error('GPU exigida: o codificador NVENC precisa estar disponível e os modos CPU desligados. Nenhuma troca silenciosa para CPU foi feita.');
  process.exit(2);
}
const codecVideo = nvenc
  ? ['-c:v', 'h264_nvenc', '-preset', previa ? 'p3' : 'p6', '-tune', 'hq', '-rc', 'vbr', '-cq', previa ? '28' : '17', '-b:v', '0', '-maxrate', '60M', '-bufsize', '120M', '-g', String(fps), '-pix_fmt', 'yuv420p']
  : ['-c:v', 'libx264', '-preset', previa ? 'veryfast' : 'medium', '-crf', previa ? '28' : '17', '-g', String(fps), '-pix_fmt', 'yuv420p'];

// ---- render paralelo: divide o vídeo em N trechos (cada um com seu navegador), depois junta sem recodificar ----
const nPar = Math.max(1, Number(valor('paralelo') ?? (previa ? 2 : 4)));
if (nPar > 1 && !flag('worker') && valor('capa') === undefined && !flag('quadros') && !valor('tempos')) {
  const totalQ = Math.round((ate - de) * fps);
  const saidaFinal = valor('saida') || path.join(saidaDir, previa ? 'previa.mp4' : 'video.mp4');
  const tmp = path.join(saidaDir, `_partes_${Date.now()}`);
  fs.mkdirSync(tmp, { recursive: true });
  const prog = new Array(nPar).fill(0);
  const partes = [];
  const relatorios = [];
  const t0 = Date.now();
  console.log(`Render paralelo: ${nPar} trechos · codificador ${nvenc ? 'NVENC (placa de vídeo)' : 'libx264 (processador)'} · ${totalQ} quadros`);
  const mostrar = () => {
    const feitos = prog.reduce((a, b) => a + b, 0);
    const seg = (Date.now() - t0) / 1000;
    const falta = feitos > 0 ? (seg / feitos) * (totalQ - feitos) : 0;
    process.stdout.write(`\rQuadro ${feitos}/${totalQ}  (${Math.round((feitos / totalQ) * 100)}%)  faltam ~${Math.round(falta)}s   `);
  };
  try {
    await Promise.all(Array.from({ length: nPar }, (_, k) => new Promise((res, rej) => {
      const a = Math.floor((totalQ * k) / nPar);
      const b = Math.floor((totalQ * (k + 1)) / nPar);
      const arq = path.join(tmp, `parte${k}.mp4`);
      partes[k] = arq;
      const argsW = [process.argv[1], projetoArg, '--worker', '--sem-audio', '--de', String(de + a / fps), '--ate', String(de + b / fps), '--saida', arq,
        ...(previa ? ['--previa'] : []), ...(flag('cpu') ? ['--cpu'] : []), ...(flag('cpu-encode') ? ['--cpu-encode'] : []), ...(flag('exigir-gpu') ? ['--exigir-gpu'] : []), ...(flag('sem-recorte') ? ['--sem-recorte'] : [])];
      const ch = spawn(process.execPath, argsW, { stdio: ['ignore', 'pipe', 'inherit'], env: process.env });
      ch.stdout.on('data', (d) => {
        const m = String(d).match(/Quadro (\d+)\//g);
        if (m) { prog[k] = Number(m[m.length - 1].match(/\d+/)[0]); mostrar(); }
      });
      ch.on('close', (c) => (c === 0 ? (prog[k] = b - a, mostrar(), res()) : rej(new Error(`trecho ${k + 1} falhou (código ${c})`))));
    })));
    for (const arq of partes) {
      const rel = arq + '.render.json';
      if (fs.existsSync(rel)) relatorios.push(JSON.parse(fs.readFileSync(rel, 'utf8')));
    }
    console.log('\nJuntando os trechos e o áudio...');
    const lista = path.join(tmp, 'lista.txt');
    fs.writeFileSync(lista, partes.map((p) => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'));
    const audioArq = sb.audio ? path.join(pasta, sb.audio) : null;
    const temAudio = audioArq && fs.existsSync(audioArq) && !flag('sem-audio');
    const r = spawnSync('ffmpeg', [
      '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista,
      ...(temAudio ? ['-ss', String(de), '-i', audioArq, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad'] : []),
      '-c:v', 'copy', '-t', String(ate - de), '-movflags', '+faststart', saidaFinal,
    ], { stdio: 'inherit' });
    if (r.status !== 0) throw new Error('falha ao juntar os trechos');
    const relArq = path.join(saidaDir, path.basename(saidaFinal) + '.render.json'); // relatório fica no projeto, não ao lado do vídeo entregue
    fs.writeFileSync(relArq, JSON.stringify({ codificador: nvenc ? 'h264_nvenc' : 'libx264', gpuExigida: flag('exigir-gpu'), largura: W, altura: H, fps, quadros: totalQ, de, ate, processos: nPar, tempoTotalSegundos: (Date.now() - t0) / 1000, trechos: relatorios }, null, 2));
    try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 }); } catch (e) { console.warn('Aviso: não consegui apagar a pasta temporária', tmp, '-', e.message); }
    if (fs.existsSync(tmp)) console.warn('Aviso: a pasta temporária ficou:', tmp);
    const mb = (fs.statSync(saidaFinal).size / 1e6).toFixed(1);
    console.log(`Pronto: ${path.relative(raiz, saidaFinal)} (${W}×${H}, ${fps} fps, ${(ate - de).toFixed(1)}s, ${mb} MB) em ${Math.round((Date.now() - t0) / 60000)} min.`);
    process.exit(0);
  } catch (e) {
    console.error(`\nErro no render paralelo: ${e.message}`);
    process.exit(1);
  }
}

const { server, port } = await startServer(0);
const browser = await puppeteer.launch({
  executablePath: navegador,
  headless: 'new',
  args: [
    '--no-sandbox', '--hide-scrollbars', '--mute-audio', '--ignore-gpu-blocklist', '--enable-webgl',
    ...(flag('cpu') ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--enable-gpu-rasterization', '--disable-gpu-vsync', '--force_high_performance_gpu']),
    `--window-size=${W},${H}`,
  ],
  defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
});

let informacoesPagina = null;
let segundosCarregamento = null;
async function abrirPagina() {
  const iniciouPagina = Date.now();
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  page.on('console', (m) => { if (m.type() === 'error') console.error('[página]', m.text()); });
  const tempoCapa = valor('capa') === undefined ? null : Number(valor('capa'));
  const janelaRender = flag('quadros') || valor('tempos') || flag('sem-recorte') ? '' : `&de=${tempoCapa ?? de}&ate=${tempoCapa === null ? ate : tempoCapa + 1 / fps}`;
  await page.goto(`http://localhost:${port}/engine/player.html?projeto=${projeto}&render=1&w=${W}&h=${H}&ss=${valor('ss') || (previa ? 1 : 1.5)}${janelaRender}`, { waitUntil: 'load' });
  await page.waitForFunction('window.__pronto === true || window.__erro', { timeout: 120000 });
  const erro = await page.evaluate('window.__erro');
  if (erro) throw new Error(erro);
  informacoesPagina = await page.evaluate(() => window.__info);
  segundosCarregamento = (Date.now() - iniciouPagina) / 1000;
  if (flag('exigir-gpu') && (!/NVIDIA/i.test(informacoesPagina?.gpu || '') || /SwiftShader|llvmpipe|software|WARP|Basic Render/i.test(informacoesPagina?.gpu || ''))) {
    throw new Error('GPU exigida: o WebGL não confirmou a placa NVIDIA. Renderizador: ' + informacoesPagina?.gpu);
  }
  console.log(`3D: ${informacoesPagina?.gpu} · ${informacoesPagina?.cenasPreparadas}/${sb.cenas.length} cenas preparadas em ${segundosCarregamento.toFixed(2)}s`);
  return page;
}

async function fechar(code = 0) {
  await browser.close().catch(() => {});
  server.close();
  process.exit(code);
}

try {
  const page = await abrirPagina();

  if (valor('capa') !== undefined) {
    const t = Number(valor('capa'));
    await page.evaluate((x) => window.renderAt(x), t);
    const arq = valor('saida') || path.join(saidaDir, 'capa.png');
    await page.screenshot({ path: arq, type: 'png' });
    console.log(`Capa salva em ${path.relative(raiz, arq)} (instante ${t}s, ${W}×${H}).`);
    await fechar(0);
  }

  // v3: --tempos 12.5,40.2,... → um PNG por instante (para a conferência fala→imagem), numa sessão só
  if (valor('tempos')) {
    const dir = valor('pasta-quadros') || path.join(saidaDir, 'cobertura');
    fs.mkdirSync(dir, { recursive: true });
    const ts = String(valor('tempos')).split(',').map(Number).filter((x) => !Number.isNaN(x));
    for (const t of ts) {
      await page.evaluate((x) => window.renderAt(x), t);
      await page.screenshot({ path: path.join(dir, `t${t.toFixed(2).padStart(7, '0')}.png`), type: 'png' });
    }
    console.log(`${ts.length} quadros (cobertura) em ${dir}`);
    await fechar(0);
  }

  if (flag('quadros')) {
    const dir = path.join(saidaDir, 'quadros');
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    let i = 0;
    for (const [ini, fim] of sb.cenas.map((c) => [c.inicio, c.fim])) {
      i++;
      for (const [nome, t] of [['inicio', ini + Math.min(0.4, (fim - ini) * 0.15)], ['meio', (ini + fim) / 2]]) {
        await page.evaluate((x) => window.renderAt(x), t);
        const arq = path.join(dir, `cena${String(i).padStart(2, '0')}_${nome}.png`);
        await page.screenshot({ path: arq, type: 'png' });
      }
    }
    console.log(`${i * 2} quadros salvos em ${path.relative(raiz, dir)} (${W}×${H}).`);
    await fechar(0);
  }

  // vídeo completo (ou trecho)
  const audioArq = sb.audio ? path.join(pasta, sb.audio) : null;
  const temAudio = audioArq && fs.existsSync(audioArq) && !flag('sem-audio');
  if (sb.audio && !temAudio && !flag('sem-audio')) console.warn(`Aviso: áudio "${sb.audio}" não encontrado; o vídeo sai mudo.`);
  const saida = valor('saida') || path.join(saidaDir, previa ? 'previa.mp4' : 'video.mp4');
  const total = Math.round((ate - de) * fps);
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-vcodec', 'mjpeg', '-i', 'pipe:0',
    ...(temAudio ? ['-ss', String(de), '-i', audioArq] : []),
    ...codecVideo,
    ...(temAudio ? ['-c:a', 'aac', '-b:a', '192k', '-af', 'apad'] : []),
    '-t', String(ate - de), '-movflags', '+faststart', saida,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const terminou = new Promise((res) => ff.on('close', res));

  const inicio = Date.now();
  for (let i = 0; i < total; i++) {
    const t = de + i / fps;
    await page.evaluate((x) => window.renderAt(x), t);
    const buf = await page.screenshot({ type: 'jpeg', quality: previa ? 80 : 100, optimizeForSpeed: true });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (i % 60 === 0 || i === total - 1) {
      const seg = (Date.now() - inicio) / 1000;
      const falta = i > 0 ? (seg / i) * (total - i) : 0;
      process.stdout.write(`\rQuadro ${i + 1}/${total}  (${Math.round(((i + 1) / total) * 100)}%)  faltam ~${Math.round(falta)}s   `);
    }
  }
  ff.stdin.end();
  const code = await terminou;
  console.log('');
  if (code !== 0) throw new Error(`O ffmpeg terminou com erro (código ${code}).`);
  const composicaoConferida = await page.evaluate(() => window.__composicaoConferida || null);
  fs.writeFileSync(saida + '.render.json', JSON.stringify({ codificador: nvenc ? 'h264_nvenc' : 'libx264', gpuExigida: flag('exigir-gpu'), composicaoConferida: composicaoConferida, gpu3d: informacoesPagina?.gpu, cenasPreparadas: informacoesPagina?.cenasPreparadas, cenasTotais: sb.cenas.length, carregamentoSegundos: segundosCarregamento, capturaSegundos: (Date.now() - inicio) / 1000, largura: W, altura: H, fps, quadros: total, de, ate }, null, 2));
  const mb = (fs.statSync(saida).size / 1e6).toFixed(1);
  console.log(`Pronto: ${path.relative(raiz, saida)} (${W}×${H}, ${fps} fps, ${(ate - de).toFixed(1)}s, ${mb} MB).`);
  await fechar(0);
} catch (e) {
  console.error(`\nErro no render: ${e.message}`);
  await fechar(1);
}
