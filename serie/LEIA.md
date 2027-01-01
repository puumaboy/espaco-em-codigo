# A Caixa da Minha Mãe (Remotion + React + TypeScript)

Todos os comandos rodam dentro da pasta `serie/`.

## Primeira vez
1. Instale o Node.js (nodejs.org, versão LTS).
2. No terminal, entre na pasta `serie/` e rode `npm install`.
3. Coloque as imagens (elas não vão para o GitHub, que é público):

| Arquivo | Onde | Para quê |
|---|---|---|
| `bryan.png` | `public/characters/bryan/identity/` | imagem oficial do Bryan e composição Teste |
| roupas do Bryan | `public/characters/bryan/outfits/<categoria>/` | referência de cada figurino |
| `carla.png` | `public/characters/` | composição Serie3D (Scene01) |
| falas `.mp3` | `public/audio/ep01/` | voz e sincronia labial |
| `musica.mp3` | `public/audio/ep01/` | música de fundo (opcional) |

Use uma imagem por personagem, sem outras pessoas no recorte.

## Comandos
| Comando | O que faz |
|---|---|
| `npm run estudio` | prévia no navegador |
| `npm run conferir` | procura erros no código |
| `npm run validar` | confere tempos, figurinos e continuidade, e lista os áudios que faltam |
| `npm run figurinos` | prancha com todas as roupas do Bryan em `saida/figurinos.png` |
| `npm run teste` | MP4 curto de teste |
| `npm run episodio` | `saida/ep01.mp4`, 1080x1920, 30 fps |
| `npx remotion render src/index.ts Serie3D output/video.mp4` | o seu Scene01 |

## Onde fica cada coisa
| Pasta | Conteúdo |
|---|---|
| `src/personagens/` | um arquivo por personagem e o `Boneco.tsx` |
| `src/figurinos/` | as roupas de cada personagem e as regras por atividade |
| `src/animacao/` | poses, movimentos e câmera |
| `src/cenarios/` | sótão, cozinha, quarto, sala, escola e rua; as luzes ficam em `base.tsx` |
| `src/episodios/` | o roteiro técnico de cada episódio |
| `src/cenas/` | montagem das cenas |

## Falas
Os nomes dos arquivos aparecem em `npm run validar`. O padrão é `cena_ordem_personagem.mp3`, por exemplo `c2_01_carla.mp3`.
Se o áudio for mais longo que o tempo da fala, ajuste a duração em `src/episodios/ep01.ts`.
Efeitos sonoros: acrescente na cena `efeitos: [{audio: 'audio/ep01/passos.mp3', em: 2}]`.
Sem o arquivo de áudio, o vídeo sai mudo naquele trecho, com legenda e boca de ensaio.

## Figurinos
A identidade do Bryan fica em `src/personagens/bryan.ts` e não muda. As roupas ficam em `src/figurinos/bryan.ts`.

Em cada cena, informe `momento` (quando acontece), `atividade` e, no ator, `figurino`:

```ts
{id: 'c2-treino', momento: 'dia2-manha', atividade: 'treino',
 atores: [{quem: 'bryan', figurino: 'training_bib-01', em: [0, 0, 0]}], ...}
```

Sem `figurino`, o personagem usa a roupa padrão. O `npm run validar` para a produção se:
- a roupa não combina com a atividade (`src/figurinos/regras.ts`);
- alguém troca de roupa no mesmo momento;
- o figurino não existe, não foi aprovado ou é de patrocinador sem marca.

Roupa nova: copie um bloco em `src/figurinos/bryan.ts`, rode `npm run figurinos`, veja a imagem e só então mude para `aprovado: true`.

## Episódio novo
1. Copie `src/episodios/ep01.ts` para `ep02.ts` e mude `id`, nome da constante, cenas e o caminho dos áudios.
2. Acrescente em `src/episodios/index.ts`.
3. Rode `npx remotion render src/index.ts ep02 saida/ep02.mp4`.

## O que ainda falta para ser 3D com os seus personagens
O `Boneco` é provisório: tem as cores e proporções, mas não o rosto oficial. Uma imagem PNG não vira modelo 3D sozinha. São necessários:
1. **Um modelo `.glb` por personagem**, feito no Blender ou numa ferramenta de imagem para 3D, e revisado.
2. **Esqueleto (rig)** para corpo, pernas e braços.
3. **Formas faciais (blendshapes)** para piscar, expressões e bocas.
4. **Animações** de andar e acenar, por exemplo do Mixamo.
5. Um adaptador no lugar do `Boneco`, que eu escrevo quando houver o primeiro `.glb`.

Sincronia labial hoje segue o volume do som. Por fonema, dá para usar o Rhubarb Lip Sync junto com os blendshapes.

## Licença
O Remotion é gratuito para pessoas e empresas pequenas. Confira as condições em remotion.dev/license.
