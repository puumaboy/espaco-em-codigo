# Referência do `storyboard.json`

O storyboard é o **roteiro de cenas** do vídeo: um arquivo JSON em `projects/<nome>/storyboard.json`. O motor (`engine/`) lê esse arquivo e desenha cada quadro; você **não escreve código**, só descreve o que aparece e quando. Valide sempre com `node tools/validar.mjs projects/<nome>` antes de renderizar.

Todos os tempos são em **segundos desde o início do vídeo** (não desde o início da cena).

## Legendas sincronizadas ao SRT

Quando o criador fornecer SRT e pedir seus blocos completos na tela, use `legendas.modo: "srt"`. O arquivo indicado por `palavras` deve conter um item por bloco, com `palavra` igual ao texto integral, `inicio` e `fim` iguais aos tempos originais. O player respeita as pausas entre os blocos e quebra o texto conforme a largura disponível. Use o áudio entregue pelo criador e determine as cenas a partir desses mesmos blocos.

## Estrutura geral

### Camada editorial 2D sobre o cenário 3D

O campo opcional `editorial`, na raiz do storyboard, adiciona motion 2D sem substituir o cenário. Todos os tempos são absolutos. Tipos disponíveis: `headline`, `metric`, `name`, `percent`, `quote`, `icon`, `tag`, `arrow` e `transicao`.

```json
"editorial": [
  {
    "id": "nome-do-entrevistado", "tipo": "name",
    "texto": "Nome da pessoa", "sub": "Cargo mencionado",
    "de": 12.4, "subDe": 14.1, "ate": 19.6,
    "x": 1120, "y": 155, "w": 665,
    "origem": { "bloco": 3, "frase": "Nome da pessoa", "borda": "end" }
  }
]
```

`x`, `y`, `w` e `h` usam a base de 1920×1080 e escalam com o vídeo. `size` controla a fonte; `cor`, a cor de destaque. `de` é a entrada e `ate` é a saída exclusiva. `subDe` permite que o cargo de um cartão `name` entre após o nome. `entrada` ajusta a duração do movimento de entrada. `rotulo` e `sub` complementam uma `metric`. `percent` exige `valor` e usa base 100%; só utilizar se a relação estiver no roteiro. `icon` usa `icone`: `check`, `cross`, `comment`, `clock`, `shield`, `bell`, `arrow`, `play`, `plus` ou `cycle`.

Textos e valores devem vir de âncoras reais da fala, conforme `docs/motion-3d-2d.md`. `origem` documenta essa associação. O player desenha cada estado pelo tempo absoluto; renderizar fora de ordem não altera o resultado.

Personagens aceitam `aparece` e `some` em segundos absolutos, para revelar pessoas quando uma contagem for falada. `camera.duracaoMovimento` limita a duração da trajetória. Pelo padrão aprovado em 09-11, a câmera não fica parada:
- **Tomada rápida:** `duracaoMovimento` igual à duração da tomada, para a câmera andar do começo ao fim.
- **`camera.planos`:** `[{t, pos, olha, para:{pos, olha}, dur, deriva?}]` faz cortes secos dentro da mesma cena, com enquadramento e movimento próprios.
- **`camera.deriva`:** `{push|pull|orbita|lateral|sobe, max?}` mantém o movimento depois da trajetória.

Objetos e estados continuam entre as tomadas, porque são função do tempo absoluto.

```json
{
  "versao": 1,
  "titulo": "Como uma casa fica de pé",
  "formato": { "largura": 1920, "altura": 1080, "fps": 30 },
  "duracao": 32.5,
  "audio": "narracao.wav",
  "palavras": "palavras.json",
  "legendas": { "ativo": true, "palavrasPorBloco": 1, "posicaoY": 0.84, "corDestaque": "#ffd60a" },
  "ambiente": { "horario": "dia", "chao": "grama", "nuvens": true },
  "cenas": [ ... ]
}
```

| Campo | Valores |
|---|---|
| `duracao` | segundos; use a duração do áudio + 0,3 a 1 s de folga (`voz.json` e `frases.json` ajudam) |
| `audio` / `palavras` | nomes dos arquivos gerados por `node tools/voz.mjs gerar` (ficam na pasta do projeto) |
| `legendas` | padrão: **uma palavra por vez**, branca com contorno preto, pequena, no terço inferior (composição horizontal). Opções: `palavrasPorBloco` (1 a 3), `maiusculas` (false), `corDestaque` (cor da palavra falada; padrão branca), `posicaoY` (0.84 em horizontal), `tamanho` (1) |
| `ambiente.horario` | `dia`, `tarde`, `nublado` |
| `ambiente.chao` | `grama`, `terra`, `areia`, `concreto`, `asfalto`, `madeira`, `piso` (padrão pelo `fundo`; não existe chão vazio) |
| `ambiente.clima` | `limpo` (padrão) ou `chuva` (céu escuro, riscos de chuva e menos luz) |
| `ambiente.fundo` | **sempre existe um cenário de fundo** (nunca cor sólida): `campo` (padrão: colinas com pinheiros), `cidade` (prédios com janelas), `floresta`, `deserto`, `litoral`, `industrial`, `interior` (sala). Veja a tabela de escolha em `docs/processos.md` |
| `ambiente.decoracao` | `false` desliga os tufos de grama e flores (já ficam desligados em cenas com `rua_reta`/`cruzamento`) |
| `qualidade` | `alta` (padrão: sombra suave, oclusão de luz, brilho e correção de cor) ou `basica` (mais rápida, sem pós-processamento) |

As **cenas** devem cobrir o vídeo inteiro sem buracos: a primeira começa em `0`, cada uma começa onde a anterior termina e a última termina em `duracao`. Cada cena pode repetir `ambiente` para mudar o horário/chão só nela.

## Cena

```json
{
  "inicio": 0, "fim": 5.6,
  "transicao": "flash",
  "objetos":     [ ... ],
  "personagens": [ ... ],
  "camera":      { ... },
  "textos":      [ ... ]
}
```

`transicao` (opcional, vale no início da cena): `corte` (padrão), `flash` (clarão branco rápido), `fade` (vem do preto). Use `flash` em cortes de capítulo.

**Cada cena é montada do zero**: o que não estiver listado nela não aparece. Para manter a continuidade (a mesma casa, as mesmas árvores), repita o objeto com o mesmo `asset`, `pos` e `params`.

### Sistema de coordenadas

- Metros. `x` para a direita, `y` para cima, `z` para perto da câmera padrão. O chão é `y = 0`.
- Assets e personagens olham para `+Z` quando `giro = 0`. `giro` é em graus (positivo gira para a esquerda do personagem).
- `pos` é `[x, z]` (no chão) ou `[x, y, z]` (ex.: em cima da calçada: `y = 0.2`; sobre o asfalto: `y = 0.06`).
- Um quarteirão típico: casas a ~8 m umas das outras; personagens a ~2–4 m da fachada.

### Objetos (cenário)

```json
{ "id": "casa", "asset": "casa_obra", "pos": [0, 0, 0], "giro": 0, "escala": 1,
  "variante": "verde", "params": { "progress": 1 },
  "etapa": [[8.3, 0], [13, 0.1]],
  "aparece": 6.2, "some": 12,
  "movimentos": [{ "de": 2, "ate": 6, "para": [10, 0] }] }
```

| Campo | O que faz |
|---|---|
| `id` | nome único **na cena** (a câmera e os personagens referenciam por ele) |
| `asset`, `variante`, `params` | do catálogo (`catalog/RESUMO.md`) |
| `escala` | multiplica o tamanho (use com moderação) |
| `etapa` | `[[tempo, 0..1], ...]`: etapa de obra, só nos assets "etapas" (`casa_obra`, `predio_estrutura`, `rua_camadas`, `corte_terreno`, `guindaste`, `caminhao_cacamba`) |
| `aparece` / `some` | o objeto surge com um "pop" no instante dado / desaparece. Ótimo para revelar um item junto da fala |
| `movimentos` | desloca o objeto em linha reta de `de` a `ate` até `para: [x, z]`; vira na direção do movimento; as rodas dos veículos giram sozinhas |

### Personagens

```json
{ "id": "guia", "preset": "construtor", "pos": [0, 0, 2], "giro": 0,
  "overrides": { "top": { "color": "#2d9cdb" } },
  "viraPara": [{ "em": 5.6, "alvo": "camera" }],
  "movimentos": [{ "de": 6, "ate": 9, "para": [4, 2], "clip": "walk" }],
  "acoes": [
    { "clip": "point", "de": 6.3, "ate": 8.3, "params": { "dir": "down" } },
    { "clip": "talk", "de": 5.6, "ate": 8.3, "fala": true, "camada": 1, "mascara": ["head", "face", "armL"] }
  ] }
```

| Campo | O que faz |
|---|---|
| `preset` | um dos personagens do catálogo; `overrides` muda cores/chapéu/etc. (mesmos campos de `makePreset`) |
| `viraPara` | `[{ "em": t, "alvo": "camera" \| "<id>" \| [x, z] \| ângulo_em_graus }]`: o personagem gira suavemente para o alvo no instante `em`. **Use `camera` em quem fala para o público.** |
| `movimentos` | andar/correr em linha reta: `{ de, ate, para: [x, z], clip: "walk" \| "run" \| "push" \| "carry", velocidade }`. O motor ajusta a velocidade da passada para os pés não patinarem e vira o personagem na direção do movimento |
| `acoes` | animações: `{ clip, de, ate, params, expressao, velocidade, mascara, camada, fala }` |
| `acoes[].fala` | só com `clip: "talk"`: a boca abre e fecha **no ritmo das palavras da narração** (use no personagem que "está falando") |
| `acoes[].camada` | `0` = corpo base (padrão). `1` ou mais sobrepõem só as partes da `mascara` (ex.: falar com a cabeça e uma mão enquanto o corpo faz outra coisa) |
| `acoes[].mascara` | grupos: `head`, `face`, `arms`, `armL`, `armR`, `legs`, `torso` |
| `acoes[].expressao` | `neutral`, `happy`, `laugh`, `sad`, `angry`, `surprised`, `worried`, `thinking`, `sleepy` |

Sem nenhuma ação num trecho, o personagem fica em `idle` (respirando). As animações disponíveis e seus parâmetros estão em `catalog/RESUMO.md`.

### Câmera

Três tipos:

**`enquadrar`** (o mais usado): a câmera se posiciona sozinha para enquadrar um objeto ou personagem.

```json
{ "tipo": "enquadrar", "alvo": "casa", "plano": "geral",
  "angulo": 25, "elevacao": 14, "deriva": -18, "aproxima": 0.8, "fov": 38 }
```

| Campo | Significado |
|---|---|
| `alvo` | `id` de um objeto ou personagem da cena |
| `plano` | `geral` (mostra tudo), `medio` (cintura para cima / metade do objeto), `close` (rosto / detalhe), `topo` (de cima) |
| `angulo` | graus ao redor do alvo, **contados a partir da frente do alvo** (`giro`): `0` = de frente, `90` = lado, `180` = de costas |
| `elevacao` | graus de altura da câmera (0 = na altura do alvo; 40 = de cima) |
| `deriva` | quantos graus a câmera **gira em volta** do alvo durante a cena (movimento orbital suave) |
| `aproxima` | `0.8` = termina a cena 20% mais perto (dolly-in); `1.2` = afasta |

> **Cuidado com o `giro` do alvo.** Como `angulo: 0` é "de frente para o alvo", um personagem com `giro: 180` (olhando para a casa) fará a câmera ficar entre ele e a casa, possivelmente dentro da parede (tela cinza ou escura). Para mostrar um personagem de frente com o cenário atrás dele, use `giro: 0` e ponha-o à frente da casa (`z` maior que a casa). **Sempre confira com `node tools/render.mjs projects/<nome> --quadros`.**

**`fixa`**: posição escolhida por você.

```json
{ "tipo": "fixa", "pos": [10, 4, 12], "olha": "casa", "fov": 40 }
```

**`travelling`**: a câmera vai de um ponto a outro durante a cena.

```json
{ "tipo": "travelling",
  "de":   { "pos": [12, 3, 14], "olha": [0, 2, 0] },
  "para": { "pos": [4, 2, 8],  "olha": "casa" } }
```

### Textos na tela

```json
{ "texto": "POR QUE ELA NÃO AFUNDA?", "de": 0.2, "ate": 5.3, "estilo": "titulo" }
```

| `estilo` | Onde | Para quê |
|---|---|---|
| `titulo` | a partir de 5% da altura | a pergunta/gancho dos primeiros segundos |
| `destaque` | a partir de 17%, amarelo | uma ideia-chave (até ~30 caracteres) |
| `pergunta` | a partir de 6%, painel amarelo | **a pergunta final** para comentar |
| `rodape` | a partir de 93% | informação curta (fonte, "parte 2") |

**Use poucos textos**: o gancho no começo, no máximo uma ou duas ideias-chave e a pergunta final. A legenda já mostra o que é falado; o texto de destaque deve **acrescentar** (um número, um rótulo, uma provocação), nunca repetir. Quando há título/destaque na tela, a legenda desce um pouco sozinha.

### Mostrar o processo: fluxos, rastros, animação livre e transparência

Receitas prontas e o vocabulário completo estão em **`docs/processos.md`**. Aqui, o formato:

**`fluxos`** (partículas que mostram matéria/energia em movimento) — dentro da cena:
```json
"fluxos": [{ "material": "pedra", "origem": { "ancora": "cam", "desloca": [0,1.6,-4.6] }, "destino": [-5,0.5,0],
             "taxa": 45, "de": 28, "ate": 30.5, "dispersao": 0.3, "espalha": 0.6 }]
```
- `material`: `pedra`, `brita`, `areia`, `terra`, `concreto`, `asfalto`, `agua`, `fumaca`, `vapor`, `poeira`, `fogo`, `fagulha`, `ar`, `bolha`, `neve`, `eletricidade`, `luz`.
- `origem`/`destino`: `[x,y,z]` no mundo **ou** `{ "ancora": "id", "desloca": [dx,dy,dz] }` (segue o objeto/personagem e gira junto com ele; `desloca` é relativo ao centro da base do objeto).
- `caminho`: lista de pontos `[x,y,z]` (no lugar de origem/destino) para o fluxo **percorrer um cano, fio ou veia**; `velocidade` em m/s.
- Opcionais: `taxa` (partículas/s), `tamanho`, `dispersao` (espalhamento na origem), `espalha` (no destino), `vida` (s), `arco` (curva do jato), `subida`/`vento` (fumaça, vapor).
- Fumaça, vapor, poeira e fogo **sobem** da origem; sólidos e líquidos **caem/jorram** até o destino.

**`rastros`** — faixa que cresce atrás de uma máquina que se move (asfalto novo, trilha molhada, linha pintada):
```json
"rastros": [{ "seguir": "pav", "largura": 3.2, "altura": 0.07, "cor": "#222226", "recuo": 2.6, "de": 78, "ate": 84 }]
```
O objeto seguido precisa ter `movimentos` (a faixa vai do ponto inicial até onde ele chegou, menos `recuo`).

**`anim`** (em qualquer objeto) — animação livre, sempre em função do tempo:
```json
"anim": { "gira": 90, "eixo": "z", "oscila": { "eixo": "y", "amp": 0.4, "freq": 0.5 }, "escala": [[0,1],[3,1.4]], "pulsa": 0.05 }
```
`giro` (keyframes em graus), `gira` (graus/s contínuo), `eixo` (`x`,`y`,`z` do giro), `escala` (keyframes), `oscila`, `pulsa`. Para deslocar no chão, use `movimentos`. Para trajetórias em três eixos, use `anim.pos: [[tempo, [x,y,z]], ...]`. A interpolação é suave por padrão. Use `anim.suave: false` para interpolação linear.

**`opacidade`** (0 a 1, em qualquer objeto) — deixa transparente para ver por dentro (tubos, máquinas, tanques).

**Assets que se mexem sozinhos** (tocam em qualquer cena sem configurar nada): `escavadeira`, `esteira`, `misturador`, `engrenagem`, `helice`, `fabrica_processo`, `betoneira`. **Assets com nível/crescimento** (`etapa`): `monte`, `tanque`, `casa_obra`, `predio_estrutura`, `rua_camadas`, `corte_terreno`, `guindaste`, `caminhao_cacamba`.

### Elementos opcionais: setas, ícones e etiquetas

Só use **quando o vídeo exigir** (mostrar direção ou força, contrastar certo/errado, destacar um dado). Em excesso, poluem.

```json
"elementos": [
  { "tipo": "seta",     "direcao": "baixo", "ancora": "casa", "alturaRel": 0.55, "tamanho": 0.2, "pulsa": true, "de": 8.8, "ate": 12.6 },
  { "tipo": "icone",    "icone": "x", "pos": [0.5, 0.4], "tamanho": 0.22 },
  { "tipo": "etiqueta", "texto": "meio mais alto", "pos": [0.5, 0.3], "ponto": "#ffd60a" }
]
```

| Campo | O que faz |
|---|---|
| `tipo` | `seta` (azul, contorno preto), `icone` (cartoon com contorno preto), `etiqueta` (pílula branca com bolinha colorida, para rótulos e dados) |
| `direcao` (seta) | `direita`, `esquerda`, `cima`, `baixo`, `horizontal` (dupla), `vertical` (dupla) |
| `icone` | `x` (vermelho: errado), `v` (verde: certo), `alerta`, `interrogacao`, `exclamacao`, `coracao`, `estrela`, `lampada`, `relogio`, `dinheiro`, `fogo`, `proibido`, `raio` |
| `pos` | `[x, y]` em fração da tela (0 a 1); por exemplo `[0.5, 0.4]` é o centro, um pouco acima do meio |
| `ancora` | **id** de um objeto/personagem da cena: o elemento acompanha esse item na tela. Ajuste com `alturaRel` (0 = pé, 1 = topo), `y` (metros), `dx`/`dy` (fração da tela) |
| `tamanho` | fração da largura da tela (padrão 0.22; etiqueta 1 = tamanho normal do texto) |
| `cor` | cor da seta/ícone (padrão por tipo); na etiqueta, `ponto` é a cor da bolinha |
| `de` / `ate` | quando aparece (padrão: a cena inteira); entra com um "pop" e sai com fade |
| `pulsa` | pulsa de leve (chama atenção); setas balançam sozinhas na direção que apontam (`"balanca": false` desliga) |

Evite colocar elementos sobre o rosto de quem fala ou sobre a legenda (faixa ~62–74%).

### Efeitos de imagem

```json
"efeitos": [
  { "tipo": "pretoebranco", "de": 19.8, "ate": 22.2, "zoom": 1.1 },
  { "tipo": "zoom", "de": 5, "ate": 8, "para": 1.2 },
  { "tipo": "tremor", "de": 12, "ate": 12.8, "intensidade": 0.6 }
]
```

- `pretoebranco`: a imagem 3D vai a preto e branco com um zoom lento (use em momentos **ruins, perigosos ou dramáticos**: o problema, o erro, o desastre). Combine com um ícone `x` ou `alerta`.
- `zoom`: aproximação lenta (de 1 até `para`) para dar ênfase.
- `tremor`: a imagem treme (impacto, explosão, queda).
Os efeitos afetam só o 3D; legendas, textos e elementos continuam normais. Ao fim do intervalo voltam ao normal.

### Zonas da tela (horizontal 16:9)

Reserve margens laterais de 10% para a legenda e de pelo menos 5% para elementos importantes. Posicione título a partir de 5%, destaque em 17%, pergunta em 6% e legenda em aproximadamente 84% da altura. Distribua personagem, valores e ação ao longo da largura. Confira a composição em uma prévia reduzida.

## Ritmo (o que mantém as pessoas assistindo)

- Uma cena nova a cada **3 a 5 segundos** (nunca mais que 7). Cada corte deve mudar algo: ângulo, plano, alvo ou cenário.
- Cenas alinhadas com as **frases** da narração (`projects/<nome>/frases.json` dá o início e o fim de cada uma).
- A cada cena, algo se **move ou muda**: uma etapa de obra, um personagem que anda/aponta, um objeto que aparece.
- Os primeiros 3 segundos precisam ter o título/pergunta na tela.

## Fluxo de trabalho

```bash
node tools/validar.mjs projects/<nome>             # erros e avisos de qualidade
node tools/render.mjs projects/<nome> --quadros    # 2 imagens por cena para você olhar (rápido)
node tools/render.mjs projects/<nome> --previa     # vídeo rápido 960×540
node tools/render.mjs projects/<nome>              # render final 1920×1080
node tools/render.mjs projects/<nome> --capa 1.2   # capa.png do instante 1.2 s
```

Para ver no navegador com controles: `npm run preview` e abra `http://localhost:5173/engine/player.html?projeto=projects/<nome>`.


## Recursos de movimento adicionados em 06-11 (animated-shorts + huashu-art-motion)

Detalhes e regras de uso: skill `ilustrar-financas-3d`, seção "Direção dinâmica aprovada".

- `camera.acoes`: `[{ "t": 20.8, "tipo": "push"|"pull"|"glide"|"punch", "k": 0.2, "dx": 0.7, "dur": 0.9 }]`. Uma ação com função por plano: push e pull aproximam ou afastam (k = fração da distância), glide desloca de lado (dx em metros) e punch é o acento rápido (0,3 s).
- `camera.roll`: inclinação em graus, número fixo ou `[[t, graus], ...]`.
- `"transicao": "chicote"` + `"chicote": "direita"|"esquerda"`: giro rápido de câmera com borrão, por 9 quadros nos dois lados do corte.
- Efeito `{ "tipo": "tranco", "de", "ate", "intensidade", "quadros": 7 }`: impacto que alterna o sinal a cada quadro e some.
- `elementos[].entrada: "slam"`: o rótulo ou ícone cai com escala 1,55→0,94→1,0 em 0,17 s.
- Na raiz, `"camera": {"creep": 0.035}` e `"socos": [...]` existem, mas ficam desligados por padrão. O empurrão uniforme foi julgado "cara de PPT".
