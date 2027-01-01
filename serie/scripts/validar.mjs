// Confere falas, áudios, figurinos e continuidade antes de renderizar
import {existsSync} from 'node:fs';
import {build} from 'esbuild';

const pacote = await build({entryPoints: ['scripts/dados.ts'], bundle: true, write: false, format: 'esm', logLevel: 'error'});
const {episodios, guardaRoupa, regras} = await import(
  `data:text/javascript;base64,${Buffer.from(pacote.outputFiles[0].text).toString('base64')}`
);

let erros = 0;
const erro = (texto) => { console.log(`  ERRO ${texto}`); erros++; };

for (const ep of episodios) {
  console.log(`\n${ep.id} "${ep.titulo}": ${ep.cenas.reduce((s, c) => s + c.duracao, 0)} s`);
  const faltam = new Set();
  const noMomento = new Map(); // personagem + momento -> figurino
  const horarios = new Map(); // momento -> horário
  let anterior = null; // figurino do Bryan na tomada anterior

  console.log('\nContinuidade do Bryan (cena | local | horário | momento | atividade | figurino | anterior | troca)');
  for (const c of ep.cenas) {
    let fim = 0;
    for (const f of c.falas ?? []) {
      if (f.em < fim) erro(`${c.id}: "${f.texto}" começa antes da fala anterior acabar`);
      fim = f.em + f.dura;
      if (fim > c.duracao) erro(`${c.id}: "${f.texto}" passa do fim da cena`);
      if (f.audio && !existsSync(`public/${f.audio}`)) faltam.add(`public/${f.audio}  (${f.quem})`);
    }

    if (horarios.has(c.momento) && horarios.get(c.momento) !== c.horario) erro(`${c.id}: o momento "${c.momento}" já aparece com outro horário`);
    horarios.set(c.momento, c.horario);

    for (const a of c.atores) {
      const lista = guardaRoupa[a.quem] ?? [];
      const fig = a.figurino ? lista.find((f) => f.id === a.figurino) : lista[0];
      if (!fig) { erro(`${c.id}: o figurino "${a.figurino}" não existe para ${a.quem}`); continue; }
      if (!fig.aprovado) erro(`${c.id}: o figurino "${fig.id}" ainda não foi aprovado`);
      if (fig.categoria === 'sponsors' && !fig.marca) erro(`${c.id}: o figurino "${fig.id}" está sem a marca definida`);

      const chave = `${a.quem}|${c.momento}`;
      if (noMomento.has(chave) && noMomento.get(chave) !== fig.id) erro(`${c.id}: ${a.quem} troca de roupa no mesmo momento (${noMomento.get(chave)} para ${fig.id})`);
      noMomento.set(chave, fig.id);

      if (a.quem === 'bryan') {
        if (!regras[c.atividade].includes(fig.categoria)) erro(`${c.id}: "${fig.id}" não combina com a atividade "${c.atividade}" (use: ${regras[c.atividade].join(', ')})`);
        const troca = anterior && anterior !== fig.id ? 'SIM' : 'não';
        console.log(`  ${[c.id, c.cenario, c.horario, c.momento, c.atividade, fig.id, anterior ?? '-', troca].join(' | ')}`);
        anterior = fig.id;
      }
    }
  }
  if (faltam.size) console.log(`\nÁudios que ainda faltam (o vídeo sai sem voz neles):\n  ${[...faltam].join('\n  ')}`);
}

console.log('\nFigurinos do Bryan:');
for (const f of guardaRoupa.bryan) {
  const imagem = f.referencia && existsSync(`public/${f.referencia}`) ? 'com imagem' : 'sem imagem de referência';
  console.log(`  ${f.id}: ${f.aprovado ? 'aprovado' : 'aguardando aprovação'}, ${imagem}`);
}
console.log(erros ? `\n${erros} erro(s).` : '\nTudo certo.');
process.exit(erros ? 1 : 0);
