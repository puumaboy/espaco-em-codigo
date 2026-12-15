# Finança — 3D com motion editorial 2D

## Direção obrigatória

Formato horizontal 16:9, 1920×1080, 30 fps. Preservar cenário, personagens, objetos, perspectiva, sombras e câmera 3D. Acrescentar camadas 2D com tipografia rígida, máscaras, cartões, recortes e transições. A referência After Effects/VoxStage descreve a linguagem visual; o vídeo é renderizado no motor deste kit.

## A fala controla a tela

1. Ler o SRT completo, mantendo texto, ordem, início e fim de cada bloco. Usar o áudio fornecido como relógio mestre.
2. Registrar por bloco: sentido, objeto principal, ação, consequência e continuidade. Linhas seguintes só compartilham o palco quando completam a mesma ideia.
3. Alinhar as palavras ao áudio. Não calcular a entrada de um nome ou valor como uma porcentagem arbitrária da duração da legenda.
4. Nomes e números completos entram quando a expressão termina. Para objetos e rótulos simples, a entrada pode acompanhar o início da palavra correspondente. Cargo, data, ressalva e condição precisam de suas próprias âncoras quando forem falados depois.
5. A legenda do bloco pode permanecer integral conforme pedido pelo criador. Isso não permite antecipar no cenário títulos, números ou objetos de frases futuras.
6. Manter a informação enquanto a fala desenvolve o mesmo ponto. Retirá-la ao mudar de assunto. Não reiniciar sua entrada em cada linha.
7. Omitir destaques com tempo insuficiente de leitura. A informação continua disponível na narração e na legenda. Não prolongá-los sobre um assunto diferente apenas para preencher a duração.

## Composição e movimento

- Um objeto principal e poucos apoios; escolher a partir da fala, sem moedas, cofres e gráficos automáticos.
- Preservar um palco durante as frases complementares; variar ações e enquadramento com propósito. Uma tomada contínua pode ultrapassar a duração sugerida pelo validador genérico.
- Usar câmera com aproximação ou deslocamento breve seguido de repouso para leitura; evitar passeio contínuo sem informação nova.
- Texto 2D não deve tapar rosto, mãos, contagem de objetos ou legenda. Usar o espaço lateral ou uma tela física do cenário; conferir os enquadramentos antes da renderização.
- Animar texto como uma peça rígida com entrada, máscara e saída. Não deformar letras.
- Gráfico somente quando o roteiro fornecer uma relação quantitativa representável. Exibir valores, unidade e base; não inventar séries. Para valores isolados, usar papel, documento, cartão ou tela.
- Preservar negações, condições e atribuições: uma declaração atribuída não vira afirmação independente do vídeo.

## Conferência e arquivos

Salvar `plano-animacao.md`, `auditoria-srt.json`, `alinhamento-palavras.json` e `eventos-editoriais.json` no projeto. A auditoria relaciona cada bloco à cena e cada destaque à expressão e ao tempo que o autorizam.

Verificar todas as legendas nos respectivos tempos. Testar destaques antes da entrada, durante a exibição e após a saída. Inspecionar imagens de todos os blocos e dos destaques, além de uma prévia em movimento. Conferir as contagens físicas quando a fala citar quantidades. No MP4 final, conferir resolução, duração, quadros, áudio e leitura integral do arquivo.

Referência realizada: `projects/inss-brl-05-11-v3`, com 112 blocos preservados, 52 cenas contínuas, 100 destaques e cinco transições de capítulo. Esses totais pertencem a esse vídeo; não são metas fixas para outros roteiros.

## Som nas próximas produções

Adicionar efeitos perceptíveis e moderados às entradas relevantes de objetos e textos importantes. O som acompanha o movimento ou contato, sem antecipar a informação. Preferir efeitos curtos e coerentes: papel para documentos, toque suave para assentamento, pequeno pop ou deslocamento para destaques selecionados. Evitar ruído contínuo, efeito em cada legenda e repetição mecânica. Não adicionar música automaticamente.

Manter a voz dominante, com efeitos perceptíveis em volume normal, sem redução automática durante a fala e com ajustes por deixa. Conferir o nível final depois das reduções e comparar voz versus mixagem; ausência de saturação não comprova presença sonora. Não reutilizar o perfil excessivamente baixo do vídeo alemão de 05-11; seguir references/som.md da skill. Guardar as deixas em `efeitos-sonoros.json`, com tempo absoluto, evento visual e função. Criar uma mixagem derivada sem cortar, acelerar ou duplicar a narração. Conferir volume, saturação, duração e inteligibilidade, distinguindo medições de audição. Consultar a skill `ilustrar-financas-3d` para o helper de mixagem e as instruções detalhadas. A referência V3 original não deve ser reexportada apenas por esta atualização de fluxo.

## Cenários e ações guiados pela narração — 08-11

Antes do storyboard, registrar lugar/espaço de cada fala no mapa de cobertura (ver `.claude/skills/modelos-animados/references/anti-retrabalho.md`).
