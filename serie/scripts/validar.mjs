// Confere o roteiro técnico dos episódios antes de renderizar
import {existsSync, readFileSync, readdirSync} from 'node:fs';

let erros = 0;
const faltam = new Set();
for (const nome of readdirSync('src/episodios').filter((n) => /^ep\d+\.ts$/.test(n))) {
  const texto = readFileSync(`src/episodios/${nome}`, 'utf8');
  const total = [...texto.matchAll(/duracao: ([\d.]+)/g)].reduce((s, m) => s + Number(m[1]), 0);
  console.log(`${nome}: ${total} s`);
  for (const bloco of texto.split(/id: 'c\d/).slice(1)) {
    const dura = Number(bloco.match(/duracao: ([\d.]+)/)?.[1]);
    let fim = 0;
    for (const m of bloco.matchAll(/f\('(\w+)', ([\d.]+), ([\d.]+), [^\n]*?'(c\d_\d+_\w+)'/g)) {
      const [, quem, em, d, arquivo] = m;
      if (Number(em) < fim) { console.log(`  ERRO ${arquivo}: começa antes da fala anterior acabar`); erros++; }
      fim = Number(em) + Number(d);
      if (fim > dura) { console.log(`  ERRO ${arquivo}: passa do fim da cena`); erros++; }
      const caminho = `public/audio/${nome.replace('.ts', '')}/${arquivo}.mp3`;
      if (!existsSync(caminho)) faltam.add(`${caminho}  (${quem})`);
    }
  }
}
if (faltam.size) console.log(`Áudios que ainda faltam (o vídeo sai sem voz neles):\n  ${[...faltam].join('\n  ')}`);
process.exit(erros ? 1 : 0);
