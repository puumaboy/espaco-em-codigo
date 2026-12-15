# Catálogo de assets — Kit de vídeo 3D simples

> Gerado automaticamente por `npm run catalog` a partir do código em `assets/`. Não edite à mão.
> Você (Claude) é o **diretor**: escolhe personagens e animações deste catálogo e escreve só o roteiro de cenas.
> **Não reescreva os personagens nem as animações.** Se faltar algo, crie um asset novo em `assets/` e rode `npm run catalog`.

## 1. Como usar

```js
import * as THREE from 'three';
import { makePreset, animate, moveSpeed } from './assets/index.js';

const guia = makePreset('construtor');            // personagem pronto
scene.add(guia.root);                             // guia.root é um THREE.Group
guia.root.position.set(0, 0, 0);
guia.root.rotation.y = Math.PI / 2;               // vira para +X (padrão: olha para +Z)

// A CADA FRAME, com t em segundos (nunca use relógio/requestAnimationFrame para animar):
animate(guia, [
  [ { clip: 'walk', start: 0, end: 3 },
    { clip: 'point', start: 3, end: 6, params: { dir: 'up' } } ],           // camada 0: corpo
  [ { clip: 'talk', start: 1, end: 6, mask: ['head', 'face'] } ],           // camada 1: sobrepõe só cabeça/rosto
], t);

// Enquanto ele anda, mova o personagem na velocidade certa (pés não patinam):
guia.root.position.x = moveSpeed(guia, 'walk') * Math.min(t, 3);
```

- **Variações**: `makePreset('construtor', { name: 'construtor2', top: { color: '#c0392b' }, hat: { color: '#ffffff' } })`. Dê um `name` único para cada cópia (muda o ritmo do piscar).
- **Personagem novo do zero**: `makeCharacter({ ... })` (ver opções na seção 4).
- **Um clip só**: `playClip(personagem, 'wave', t)`.
- **Resultado é função pura de `t`**: pode renderizar qualquer frame em qualquer ordem (obrigatório para gerar vídeo frame a frame no HyperFrames/Remotion).
- Prévia visual: `npm run preview` e abra http://localhost:5173 (escolha personagem, animação e expressão).

## 2. Convenções

| Item | Valor |
|---|---|
| Unidades | metros; pés em y = 0 |
| Direção | o personagem olha para **+Z**; `root.rotation.y` gira o personagem |
| Lado | esquerdo do personagem = **+X** |
| Altura | adulto ≈ 1.72 m; criança usa escala ≈ 0.64 |
| Esqueleto | o MESMO para todos: hips, spine, chest, neck, head, armL, forearmL, handL, armR, forearmR, handR, legL, shinL, footL, legR, shinR, footR |
| Grupos de máscara | `torso`, `head`, `face`, `armL`, `armR`, `arms`, `legs`, `legL`, `legR` |
| Escala dos clips | `seatHeight` e afins estão em metros do personagem **antes** da escala `height` |

## 3. Personagens prontos

| id | papel sugerido | altura aprox. | chapéu | cabelo | camisa | veste | na mão |
|---|---|---|---|---|---|---|---|
| `construtor` | Protagonista / narrador. Mestre de obras: explica o passo a passo da construção. | 1.72 m | hardhat | short | #f28c28 (manga curta) | pants | — |
| `engenheiro` | Especialista técnico. Entra para explicar cálculo, projeto e normas. Já vem com prancheta na mão esquerda. | 1.75 m | hardhat | short | #7fb3d5 (manga longa) | pants | clipboard (esquerda) |
| `engenheira` | Especialista técnica / supervisora de obra. Voz de autoridade amigável. | 1.65 m | hardhat | ponytail | #ff8a3d (manga longa) | pants | — |
| `servente` | Ajudante de obra. Faz o trabalho braçal (cava, carrega, empurra). Já vem com pá na mão direita. | 1.72 m | hardhat | short | #9aa0a6 (manga curta) | shorts | shovel (direita) |
| `homem` | Morador / pessoa comum (dono da casa, passante, curioso fazendo a pergunta do vídeo). | 1.72 m | — | fringe | #5fae6b (manga curta) | pants | — |
| `mulher` | Moradora / pessoa comum (vizinha, mãe, passageira). | 1.63 m | — | long | #d96c8c (manga curta) | skirt | — |
| `velhinho` | Idoso curioso ou sábio. Bom para perguntas ("como isso se sustenta?") e humor. | 1.62 m | — | sides | #8a6d4b (manga longa) | pants | — |
| `velhinha` | Idosa curiosa ou sábia. Boa para reações e comentários simpáticos. | 1.55 m | — | bun | #b08fd0 (manga longa) | skirt | — |
| `crianca` | Criança curiosa (menino). Faz as perguntas ingênuas que puxam a explicação. | 1.1 m | cap | short | #f2d13a (manga curta) | shorts | — |
| `menina` | Criança curiosa (menina). Faz perguntas e reage com surpresa. | 1.07 m | — | ponytail | #e8586a (manga curta) | skirt | — |
| `motorista` | Motorista (carro, ônibus, caminhão, metrô). Use com a animação sit (params: { arms: "wheel" }). | 1.72 m | cap | short | #34495e (manga curta) | pants | — |

Dicas de elenco: `construtor` é o protagonista/narrador; `engenheiro`/`engenheira` explicam o técnico; `servente` faz o braçal; `homem`, `mulher`, `velhinho`, `velhinha`, `crianca`, `menina` são moradores/curiosos que fazem as perguntas; `motorista` dirige. Mantenha o MESMO personagem para o MESMO papel durante o vídeo inteiro (consistência).

## 4. Opções para criar/ajustar personagens (`makeCharacter` / overrides de `makePreset`)

| Campo | Valores |
|---|---|
| `skin` | cor hex (ex.: #f3cfae, #e0ac69, #c68642, #8d5524, #5c3a21) |
| `height` | escala uniforme (adulto 1, criança ≈ 0.64) |
| `build` | largura do corpo (0.85 magro … 1.3 largo) |
| `headScale` | cabeça maior/menor (crianças ≈ 1.18) |
| `top` | `{ color, stripe (cor das faixas ou null), sleeves: 'short' \| 'long' }` |
| `bottom` | `{ color, type: 'pants' \| 'shorts' \| 'skirt' }` |
| `shoes` | cor hex |
| `hair` | `{ style: 'bald' | 'short' | 'fringe' | 'long' | 'ponytail' | 'bun' | 'curly' | 'sides', color }` (com chapéu, o topo do cabelo some) |
| `hat` | `{ type: 'none' | 'hardhat' | 'cap', color }` |
| `face` | `{ brow, glasses, mustache, beard, facialHairColor }` |
| `held` | `{ R, L }` com 'none' | 'hammer' | 'clipboard' | 'shovel' | 'mug' |
| `stoop` | costas curvadas em graus (idosos ≈ 10) |

## 5. Animações

Todas funcionam em QUALQUER personagem. "Loop" repete; os demais tocam uma vez e **seguram a pose final**.

| clip | o que faz | loop | duração | afeta | parâmetros |
|---|---|---|---|---|---|
| `dz_pose` | Poses dirigidas por quadros [segundo local, pose], interpoladas suavemente. | sim | 1s |  | `quadros` (padrão []): undefined |
| `afagar` | Ergue a mão direita à frente, faz três afagos e recolhe. Altura/alcance em unidades do boneco. | não | 3.2s | arms | `side` (padrão "R"): undefined<br>`altura` (padrão 1.35): undefined<br>`alcance` (padrão 0.43): undefined |
| `present` | Gesto editorial sem fala: abre a mão, acompanha o objeto e retorna. | sim | 4.8s |  | — |
| `sip` | Leva uma caneca da altura do peito à boca e devolve. | sim | 7s |  | — |
| `check_bill` | Confere documento na mão esquerda e aponta detalhes com a direita. | sim | 4.4s |  | — |
| `idle` | Em pé parado, respirando e balançando de leve. Pose padrão quando nada está acontecendo. | sim | 4s | torso, head, arms, legs | — |
| `walk` | Andar em linha reta. Mova o personagem à frente na velocidade certa (use walkSpeed) para os pés não "patinarem". Desloca-se a 0.943 m/s (adulto, speed=1). | sim | 1s | torso, head, arms, legs | — |
| `run` | Correr. Mais rápido, braços dobrados, tronco inclinado e pequenos saltos. Desloca-se a 2.781 m/s (adulto, speed=1). | sim | 0.6s | torso, head, arms, legs | — |
| `wave` | Acenar com a mão (cumprimento). Bom para apresentar o personagem ou se despedir. | sim | 1.2s | armR, head, face | `side` (padrão "R"): 'R' acena com o braço direito, 'L' com o esquerdo |
| `point` | Apontar com o braço para mostrar algo. Pose de uma vez só: o braço sobe e fica apontando. | não | 0.5s | armR, head | `side` (padrão "R"): 'R' ou 'L': qual braço aponta<br>`dir` (padrão "forward"): forward | forwardUp | up | side (para fora do corpo) | down |
| `talk` | Falar gesticulando: mão direita e esquerda acompanham a fala, cabeça mexe, boca abre e fecha. Use enquanto toca a narração. | sim | 2.4s | armR, armL, head, face, torso | `mouthOpen` (padrão null): Opcional 0..1: abertura da boca vinda do áudio (lip-sync). Se omitido, usa fala simulada.<br>`balance` (padrão 0): Transferência de peso do apresentador, pés apoiados<br>`syncSpeech` (padrão false): Preservar movimento da boca sobre expressão emocional<br>`energy` (padrão 1): Intensidade dos gestos (0.5 calmo ... 1.5 empolgado) |
| `hammer` | Martelar (bater prego, construir). Funciona melhor com o item "hammer" na mão direita. | sim | 0.9s | armR, armL, torso, head, legs | `side` (padrão "R"): 'R' ou 'L': qual braço bate |
| `carry` | Carregar uma caixa/saco com os dois braços à frente. Use walking=1 para andar carregando, 0 para ficar parado. Desloca-se a 0.943 m/s (adulto, speed=1). | sim | 1s | torso, head, arms, legs | `walking` (padrão 1): 0 = parado carregando, 1 = andando carregando |
| `push` | Empurrar algo pesado à frente (carrinho de mão, parede, porta), inclinado e com passos curtos. Desloca-se a 0.597 m/s (adulto, speed=1). | sim | 1.2s | torso, head, arms, legs | — |
| `dig` | Cavar com a pá (use o item "shovel"). Abaixa, enfia, levanta. | sim | 1.6s | torso, head, arms, legs | — |
| `cheer` | Comemorar pulando com os braços para cima (sucesso, "funcionou!", final do vídeo). | sim | 0.8s | torso, head, arms, legs, face | — |
| `surprised` | Susto/surpresa: recua o corpo, abre os braços, olhos e boca arregalados. Pose de uma vez só. | não | 0.35s | torso, head, arms, face | — |
| `think` | Pensar: mão no queixo, cabeça inclinada, olhando para cima. Bom antes de uma explicação ou pergunta. | sim | 3s | torso, head, arms, face | — |
| `look_around` | Olhar ao redor, virando a cabeça e o corpo devagar para os lados. | sim | 4s | head, torso, face | — |
| `nod` | Balançar a cabeça dizendo "sim". | não | 0.9s | head, face | — |
| `shake_head` | Balançar a cabeça dizendo "não". | não | 0.9s | head, face | — |
| `shrug` | Dar de ombros ("não sei" / "talvez"): braços abertos e cabeça inclinada. Pose de uma vez só. | não | 0.45s | arms, head, torso, face | — |
| `crouch` | Agachar para olhar/mexer em algo no chão (inspecionar fundação, fiação, encanamento). | não | 0.6s | torso, head, arms, legs | — |
| `sit` | Sentar (cadeira, banco, banco do carro). Ajuste seatHeight à altura do assento e arms ao uso. | não | 0.5s | torso, head, arms, legs | `seatHeight` (padrão 0.34): Altura do assento em metros (unidades do personagem, antes da escala). 0.34 = pés tocam o chão.<br>`arms` (padrão "lap"): 'lap' (mãos no colo), 'wheel' (mãos no volante, para dirigir) ou 'table' (braços sobre a mesa) |
| `read_clipboard` | Ler/anotar na prancheta (use com engenheiro, que já tem prancheta na mão esquerda). | sim | 3s | arms, head, torso, face | — |

Regras da linha do tempo (`animate`):
- Cada **camada** é uma lista de segmentos `{ clip, start, end?, speed?, params?, fade?, mask?, expression? }` em ordem de início.
- Camada 0 = corpo base (sem segmento ativo → `idle`). Camadas seguintes **sobrepõem só** as juntas do clip; use `mask` (ex.: `['head','face']`, `['armR']`) para limitar.
- Entre segmentos seguidos da mesma camada há transição suave de `fade` segundos (padrão 0.3).
- `speed` acelera/desacelera o clip. Clips de um lado só aceitam `params: { side: 'L' }`.
- Para andar/correr/empurrar/carregar, mova `root.position` com `moveSpeed(personagem, clip, params)`.
- Lip-sync: no clip `talk`, passe `params: { mouthOpen }` (0..1, vindo do volume do áudio) a cada frame; sem isso a boca usa fala simulada.

## 6. Expressões

`br_serious`, `br_sad`, `br_joy`, `br_concern`, `br_surprise`, `br_thinking`, `neutral`, `happy`, `laugh`, `sad`, `angry`, `surprised`, `worried`, `thinking`, `sleepy`, `dormindo` — use `expression: 'happy'` no segmento (ou em `playClip`). O clip pode ter rosto próprio (ex.: `talk`); a expressão informada prevalece. Os personagens piscam sozinhos.

## 7. Cenário

Mesmas convenções dos personagens (metros, frente para **+Z**, origem no centro da base, `y = 0` é o chão). Todos os assets têm **variantes** prontas (`makeScenery('casa_simples', { variant: 'verde' })`) e parâmetros (`makeScenery('arvore_redonda', { height: 8, seed: 4 })`); o `seed` varia o formato de árvores, mantendo o mesmo resultado para o mesmo número.

```js
import { makeScenery, setProgress, updateScenery, rollWheels, setupEnvironment, makePreset } from './assets/index.js';

setupEnvironment(scene, { time: 'dia', area: 20 });          // céu, luz e sombra padrão ('dia' | 'tarde' | 'nublado')
const chao = makeScenery('chao', { type: 'grama', size: 60 }); scene.add(chao);
const casa = makeScenery('casa_simples', { variant: 'verde' });
casa.position.set(-8, 0, -6); casa.rotation.y = Math.PI / 2;  // gira a fachada (padrão: olha para +Z)
scene.add(casa);

const obra = makeScenery('casa_obra'); scene.add(obra);
setProgress(obra, t / 20);                                    // etapa 0..1 em função do tempo (frame a frame)

const taxi = makeScenery('carro_sedan', { variant: 'taxi' }); scene.add(taxi);
taxi.position.z = 4 * t; rollWheels(taxi, 4 * t);             // anda e as rodas giram juntas
updateScenery(betoneira, t);                                  // tambor da betoneira gira
```

**Alturas do piso** (onde pôr `personagem.root.position.y`): chão/grama 0; asfalto 0.06; calçada 0.20 (meio-fio); tabuleiro da ponte = parâmetro `height`.
**Escala de referência:** adulto 1.72 m; porta ≈ 2.1 m; pé-direito 2.8 m; carro 4.4 m.
**Peso:** cada malha é um objeto; prédios com muitas janelas têm 100–200. Evite muitas cópias dos maiores (`predio_apartamentos`, `predio_estrutura`) na mesma cena.
**Como animar:** `setProgress(obj, 0..1)` nos assets marcados "etapas"; `updateScenery(obj, t)` nos marcados "tempo"; `rollWheels(obj, metros)` em veículos, carrinho de mão e rolo compressor.

### Casas

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `casa_simples` | Casa térrea de telhado de duas águas, porta central, duas janelas na frente e chaminé. 6 × 7 m. | 6.8 × 8.3 × 5.2 m | `wall` ("#f2e2bf"): cor da parede<br>`roof` ("#d2693a"): cor das telhas<br>`door` ("#7a4a2b"): cor da porta<br>`trim` ("#ffffff"): cor de portas e janelas (molduras)<br>`chimney` (true): mostrar chaminé | `verde`, `azul`, `amarela` | — |
| `casa_colonial` | Casa grande de telhado de quatro águas com varanda de colunas, portas duplas e janelas com venezianas. 9 × 7 m (+2 m de varanda). | 10 × 9.8 × 5.3 m | `wall` ("#f6edd2"): cor da parede<br>`roof` ("#c8593a"): cor das telhas<br>`shutter` ("#3f7f5a"): cor das venezianas<br>`trim` ("#ffffff"): cor das colunas e molduras | `rosa`, `azul` | — |
| `sobrado` | Casa de dois andares com garagem, porta de entrada, sacada sobre a garagem e telhado de duas águas. 6,5 × 8 m, 5,6 m de parede. | 7.3 × 9.5 × 7.8 m | `wall` ("#e6dcc8"): cor da parede<br>`roof` ("#a8402c"): cor das telhas<br>`garage` ("#9aa3ad"): cor do portão da garagem<br>`trim` ("#ffffff"): cor das molduras | `cinza`, `salmao` | — |
| `casa_moderna` | Casa de linhas retas: dois volumes, laje plana, janelas grandes e garagem. 9 × 7 m, 6 m de altura. | 9.5 × 7.7 × 6.3 m | `wall` ("#f1f1ee"): cor do volume de baixo<br>`accent` ("#8f9aa5"): cor do volume de cima<br>`wood` ("#a9743f"): cor do portão e detalhes de madeira | `escura`, `quente` | — |

### Prédios e pontes

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `predio_apartamentos` | Prédio residencial com térreo de entrada, janelas e sacadas em cada andar, platibanda e caixa d'água. 14 × 10 m; cada andar 3 m. | 14.3 × 11.4 × 20.4 m | `floors` (6): número de andares (incluindo o térreo)<br>`wall` ("#e9d8b4"): cor da parede<br>`accent` ("#b9855a"): cor do térreo, sacadas e detalhes<br>`balconies` (true): sacadas na frente | `azul`, `rosa`, `alto` | — |
| `arranha_ceu` | Torre de escritórios com fachada de vidro, faixas de laje a cada andar, base (pódio), coroa e antena. 16 × 16 m; cada andar 4 m. | 22.1 × 22.2 × 71.8 m | `floors` (14): número de andares (cada um tem 4 m)<br>`glass` ("#5b8fb9"): cor do vidro<br>`band` ("#dfe7ee"): cor das faixas de laje | `verde`, `escuro`, `alto` | — |
| `loja` | Loja de rua com vitrine grande, porta de vidro, toldo listrado e letreiro. 8 × 8 m, 4 m de altura. | 8.4 × 9.6 × 4.3 m | `wall` ("#f0e6d2"): cor da parede<br>`awning` ("#d9473a"): cor do toldo (alterna com branco)<br>`sign` ("#3d6fb6"): cor do letreiro | `padaria`, `mercado` | — |
| `galpao` | Galpão industrial de telhado metálico, portão de enrolar, janelas altas e chaminé. 24 × 14 m, 6 m de parede. | 25 × 15 × 15.5 m | `wall` ("#c9cdd2"): cor das paredes<br>`roof` ("#6d7783"): cor do telhado<br>`door` ("#d9473a"): cor do portão | `azul`, `verde` | — |
| `ponte_viga` | Ponte de concreto sobre um rio: tabuleiro com pista, guarda-corpo, dois pilares com travessa e encontros nas pontas. Vão de 24 m ao longo de X, 8 m de largura. | 40.5 × 14 × 5.6 m | `length` (24): comprimento do vão em metros (ao longo de X)<br>`height` (4.5): altura do tabuleiro acima da água<br>`river` (true): mostrar o rio embaixo | `longa`, `baixa` | — |

### Em construção (animáveis)

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `casa_obra` | Casa sendo construída: setProgress(p) mostra fundação (0–0.12), pilares (–0.25), paredes de tijolo (–0.55), laje (–0.65), madeiramento (–0.82) e telhas (–1). 6 × 7 m. | 6.8 × 7.9 × 5 m | `progress` (1): etapa inicial 0..1 (depois use setProgress)<br>`brick` ("#b8573b"): cor dos tijolos<br>`tile` ("#d2693a"): cor das telhas | `fundacao`, `paredes`, `madeiramento` | etapas (`setProgress`) |
| `predio_estrutura` | Esqueleto de concreto (pilares e lajes) subindo andar por andar: setProgress(p) constrói de 0 a todos os andares. 15 × 10 m, andares de 3,2 m. | 16.2 × 11.2 × 26.4 m | `floors` (8): número de andares<br>`progress` (1): etapa inicial 0..1<br>`concrete` ("#b9b9b4"): cor do concreto | `baixo`, `meio` | etapas (`setProgress`) |
| `rua_camadas` | Bloco em corte mostrando as camadas de uma rua: solo compactado, sub-base de brita, base, asfalto base e capa de rolamento (+ faixa). setProgress(p) empilha as camadas. 8 × 8 m, 1,35 m de altura. | 8 × 8 × 1.4 m | `progress` (1): etapa inicial 0..1 | `subleito`, `quase` | etapas (`setProgress`) |
| `corte_terreno` | Bloco de solo em corte com grama, terra, argila e rocha — para explicar fundações e muros de arrimo. setProgress(p) revela as camadas de baixo para cima. 8 × 6 m, 2,4 m de altura. | 8 × 6 × 2.4 m | `progress` (1): etapa inicial 0..1 | `so_rocha` | etapas (`setProgress`) |
| `guindaste` | Guindaste de torre com lança, contrapeso, cabo e gancho. setProgress(p) gira a lança uma volta. Torre de 22 m. | 21 × 4 × 26.9 m | `height` (22): altura da torre<br>`jib` (16): comprimento da lança<br>`angle` (0): giro inicial da lança (radianos) | `baixo` | etapas (`setProgress`) |

### Árvores e plantas

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `arvore_redonda` | Árvore clássica de tronco marrom e copa arredondada de várias bolas. Altura padrão 5 m. | 3.8 × 3.2 × 4.4 m | `height` (5): altura total em metros<br>`leaf` ("#5fae4e"): cor da copa<br>`trunk` ("#8a5a34"): cor do tronco<br>`seed` (1): número que varia o formato da copa | `clara`, `escura`, `grande`, `outono` | — |
| `arvore_frutifera` | Árvore de copa redonda com frutas (bolinhas coloridas), tipo laranjeira ou macieira. 4 m. | 3.7 × 2.8 × 4.1 m | `fruit` ("#e8452c"): cor das frutas<br>`leaf` ("#4f9d4a"): cor da copa<br>`seed` (2): varia o formato | `laranja`, `limao` | — |
| `arvore_pinheiro` | Árvore em forma de cone, feita de camadas empilhadas. Altura padrão 6 m. | 3 × 3 × 6.2 m | `height` (6): altura total<br>`leaf` ("#2f7d4a"): cor da folhagem<br>`layers` (4): número de camadas (3 a 6) | `clara`, `alta`, `nevada` | — |
| `palmeira` | Palmeira de tronco levemente curvo em gomos e folhas compridas. 7 m. | 4.5 × 4.5 × 7.8 m | `height` (7): altura total<br>`leaf` ("#4faa52"): cor das folhas<br>`seed` (1): varia a curvatura | `baixa`, `alta` | — |
| `arbusto` | Moita baixa de bolas verdes, para cercas vivas e jardins. 1,2 m. | 1.8 × 1.6 × 1.5 m | `leaf` ("#4f9d4a"): cor<br>`flowers` (false): com florzinhas<br>`seed` (1): varia o formato | `florido`, `claro` | — |

### Ruas e terreno

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `rua_reta` | Trecho de rua com asfalto, faixa central, meio-fio e calçadas dos dois lados. Corre ao longo de Z. | 11.7 × 20 × 0.2 m | `length` (20): comprimento em metros (ao longo de Z)<br>`lanes` (2): número de faixas (2 ou 4)<br>`laneWidth` (3.4): largura de cada faixa<br>`sidewalk` (2.2): largura da calçada (0 = sem calçada)<br>`crosswalk` (false): faixa de pedestre no meio | `larga`, `sem_calcada`, `com_faixa` | — |
| `cruzamento` | Encontro de duas ruas em cruz, com faixas de pedestre nas quatro pontas e quarteirões de calçada nos cantos. 7 m de pista, braços de 8 m. | 27 × 27 × 0.2 m | `arm` (8): comprimento de cada braço a partir do centro do cruzamento<br>`lanes` (2): faixas por rua | `longo` | — |
| `chao` | Placa de chão quadrada com manchas de cor: grama, terra, areia, concreto ou asfalto. | 20 × 20 × 0.3 m | `type` ("grama"): 'grama' | 'terra' | 'areia' | 'concreto' | 'asfalto'<br>`size` (20): lado da placa em metros<br>`seed` (1): varia as manchas | `terra`, `areia`, `concreto`, `asfalto` | — |
| `campo_futebol` | Gramado listrado com linhas brancas (área, círculo central) e duas traves. 40 × 26 m (reduzido). | 30 × 44 × 2.8 m | `length` (40): comprimento (ao longo de Z)<br>`width` (26): largura (ao longo de X) | `pequeno` | — |

### Veículos

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `carro_sedan` | Carro de passeio com porta-malas (inclui variante passat98). 1,8 × 4,4 m. Rodas giram com rollWheels(); setProgress(0..1) abre a porta. | 2.1 × 4.5 × 1.5 m | `color` ("#d9473a"): cor da carroceria<br>`taxi` (false): luminoso de táxi no teto<br>`doorOpen` (0): abertura da porta 0..1 | `azul`, `branco`, `taxi`, `verde`, `passat98`, `cinza` | etapas (`setProgress`), rodas (`rollWheels`) |
| `carro_hatch` | Carro compacto de traseira alta. 1,8 × 3,8 m. setProgress(0..1) abre a porta. | 2.1 × 3.9 × 1.5 m | `color` ("#3d6fb6"): cor da carroceria<br>`doorOpen` (0): abertura da porta 0..1 | `vermelho`, `amarelo`, `preto`, `verde`, `prata`, `azul` | etapas (`setProgress`), rodas (`rollWheels`) |
| `carro_suv` | SUV encorpado (padrão Grau-Metallic) com rack de teto, caixas de roda pretas, grade cromada e porta animável (setProgress 0..1). 2,05 × 4,65 m. | 2.3 × 4.8 × 1.9 m | `color` ("#7a8490"): cor da carroceria<br>`doorOpen` (0): abertura da porta 0..1 | `grau`, `prata`, `azul`, `preto`, `branco`, `vermelho` | etapas (`setProgress`), rodas (`rollWheels`) |
| `onibus` | Ônibus urbano com janelões, letreiro e portas. 2,5 × 10 m, 3,1 m de altura. | 2.6 × 10.1 × 3.3 m | `color` ("#f2c94c"): cor da carroceria<br>`stripe` ("#3d6fb6"): cor da faixa | `vermelho`, `azul`, `verde` | rodas (`rollWheels`) |
| `caminhao_cacamba` | Caminhão basculante para terra e entulho. setProgress(0..1) levanta a caçamba. 2,5 × 10 m. | 2.6 × 9.1 × 2.9 m | `cab` ("#f28c28"): cor da cabine<br>`bed` ("#7b8794"): cor da caçamba<br>`tilt` (0): inclinação inicial da caçamba 0..1 | `amarelo`, `azul`, `levantada` | etapas (`setProgress`), rodas (`rollWheels`) |
| `betoneira` | Caminhão de concreto com tambor listrado que gira (updateScenery(obj, t)). 2,5 × 9 m. | 2.6 × 9.5 × 4.4 m | `cab` ("#f2f2f2"): cor da cabine<br>`drum` ("#f28c28"): cor do tambor | `verde`, `azul` | tempo (`updateScenery`), rodas (`rollWheels`) |
| `rolo_compressor` | Máquina de compactar asfalto e solo, com dois tambores de aço e cabine aberta. 1,9 × 3,6 m. Os tambores giram com rollWheels(). | 1.7 × 4.4 × 3.1 m | `color` ("#f2c94c"): cor do corpo | `laranja`, `azul` | rodas (`rollWheels`) |
| `vibroacabadora` | Máquina que espalha o asfalto quente em camada uniforme: caçamba na frente (recebe a massa do caminhão), esteiras e a régua alisadora atrás. 2,9 × 6 m. | 3.4 × 6 × 3.2 m | `color` ("#f2c94c"): cor do corpo | `laranja`, `azul` | — |
| `espargidor` | Caminhão-tanque que espalha o ligante asfáltico líquido (imprimação e pintura de ligação). setProgress(1) liga o jato e deixa a faixa escura atrás. 2,6 × 10 m. | 2.9 × 17.3 × 3.3 m | `cab` ("#f2f2f2"): cor da cabine<br>`tank` ("#2f3338"): cor do tanque<br>`spraying` (false): jato ligado | `jorrando`, `vermelho` | etapas (`setProgress`), rodas (`rollWheels`) |
| `veiculo_financas` | Modelos editoriais originais com marca, placa e carroceria distintas. | 1.9 × 3.8 × 1.5 m | `modelo` ("kwid"): modelo<br>`color` (null): cor<br>`rodagem` (null): intervalo e distância de rodagem<br>`desmontagem` (null): keyframes da vista explodida | — | rodas (`rollWheels`) |

### Objetos de rua e obra

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `cone` | Cone laranja com faixa branca e base quadrada. 0,6 m. | 0.4 × 0.4 × 0.7 m | `color` ("#f28c28"): cor do cone | `amarelo` | — |
| `barreira` | Cavalete com tábuas listradas vermelho/branco para isolar uma área. 2 × 1 m. | 2 × 0.7 × 1.1 m | `length` (2): comprimento | `longa` | — |
| `pilha_tijolos` | Pilha de tijolos sobre um pallet de madeira. 1,2 × 0,8 m, 0,8 m de altura. | 1.2 × 0.9 × 0.8 m | `brick` ("#b8573b"): cor dos tijolos<br>`rows` (6): fileiras de altura | `baixa`, `clara` | — |
| `saco_cimento` | Pilha de sacos de cimento com etiqueta azul. 0,6 m de lado. | 1.3 × 0.4 × 0.4 m | `count` (6): quantidade de sacos (1 a 12) | `um`, `muitos` | — |
| `carrinho_mao` | Carrinho de obra com caçamba, uma roda e dois cabos. 0,7 × 1,5 m. A roda gira com rollWheels(). | 0.7 × 2.1 × 0.7 m | `color` ("#f2c94c"): cor da caçamba | `azul`, `vermelho` | rodas (`rollWheels`) |
| `escada` | Escada de madeira inclinada (encostada). 2,4 m. | 0.6 × 0.7 × 2.4 m | `height` (2.4): altura | `alta` | — |
| `poste_luz` | Poste de rua com braço e lâmpada acesa. 6 m. | 0.3 × 1.5 × 6 m | `height` (6): altura<br>`color` ("#7b8794"): cor do poste | `baixo` | — |
| `semaforo` | Semáforo de poste com três luzes; escolha qual está acesa. | 0.4 × 0.5 × 3.9 m | `state` ("vermelho"): 'vermelho' | 'amarelo' | 'verde' | `amarelo`, `verde` | — |
| `placa_pare` | Placa octogonal vermelha em poste. 2,4 m. | 1.2 × 0.1 × 2.9 m | — | — | — |
| `banco` | Banco de madeira com pés de ferro. 1,6 × 0,6 m. | 1.6 × 0.6 × 1 m | `color` ("#a9743f"): cor da madeira | `verde` | — |
| `cerca` | Trecho de cerca de madeira com mourões e duas travas. 4 m (ajustável). | 4.1 × 0.1 × 1 m | `length` (4): comprimento<br>`color` ("#a9743f"): cor | `branca` | — |
| `muro` | Trecho de muro de alvenaria com capeamento. 4 m de comprimento, 2,2 m de altura. | 4.1 × 0.3 × 2.3 m | `length` (4): comprimento<br>`height` (2.2): altura<br>`color` ("#e8dcc4"): cor do reboco | `tijolo`, `cinza` | — |
| `hidrante` | Hidrante vermelho de calçada. 0,7 m. | 0.4 × 0.3 × 0.8 m | — | — | — |
| `lixeira` | Lixeira de rua com tampa. 0,9 m. | 0.6 × 0.7 × 0.9 m | `color` ("#4f9d5a"): cor | `azul`, `amarela` | — |
| `caixa_madeira` | Caixote de madeira com travessas em X. 0,8 m. | 0.9 × 0.9 × 0.8 m | `size` (0.8): lado | `grande` | — |
| `bueiro` | Grade de escoamento de água da chuva, ao nível do asfalto junto ao meio-fio. 0,9 × 0,5 m. | 0.9 × 0.6 × 0.1 m | — | — | — |
| `dz_quarto` | Quarto com cama, criado-mudo com abajur, janela para a cidade, pôster e prateleira. noite=true acende abajur e janela. | 7.2 × 5.4 × 3.2 m | `noite` (true): abajur aceso e janela noturna<br>`parede` ("#d8cbb3"): cor da parede<br>`cobertor` ("#3b5fb0"): cor do cobertor<br>`coberto` (false): cobertor por cima de quem está deitado | — | — |
| `dz_cozinha` | Cozinha clara: armários, bancada, geladeira com calendário (dia), mesa com cadeiras e janela iluminada. | 8.2 × 5.4 × 3.3 m | `dia` (0): número no calendário da geladeira<br>`parede` ("#cfe5d7"): cor da parede<br>`armario` ("#2f7f73"): cor dos armários | — | — |
| `dz_rua` | Rua com asfalto e faixa, calçada, casinhas coloridas, casa da vizinha com muro e portão, ponto de ônibus, poste e árvores. Rua no eixo x; calçada em z 0..2.4; casas atrás (z<0). | 62.7 × 19.8 × 6.2 m | `noite` (false): luz do poste acesa | — | — |
| `dz_escola` | Pátio com muro e placa da escola, quadra pintada no chão, bancos, bebedouro e árvore. | 26.4 × 10.7 × 4.3 m | `nome` ("E.E. JARDIM AURORA"): nome da escola (fictício) | — | — |
| `dz_cidade_noite` | Quarteirões de prédios baixos com janelas acesas, para a abertura "ouvindo uma cidade inteira". | 52.8 × 52.8 × 11.3 m | `semente` (7): variação<br>`raio` (22): raio da área | — | — |
| `dz_ondas` | Anéis que se expandem e somem a partir de um ponto (som). de/ate em segundos absolutos; vertical=true fica de pé (virado para +z). | 1.8 × 0.1 × 1.8 m | `cor` ("#FFC93C"): cor<br>`n` (3): anéis simultâneos<br>`periodo` (1.4): s por anel<br>`raio` (1.2): raio final (m)<br>`de` (-1000000000): início<br>`ate` (1000000000): fim<br>`vertical` (true): de pé<br>`espessura` (0.035): m | — | tempo (`updateScenery`) |
| `dz_calendario` | Calendário grande "DIA n". Em `em`, a folha do dia anterior (de) é arrancada e cai, revelando `para`. | 1.5 × 0.1 × 1.8 m | `de` (0): dia que sai<br>`para` (1): dia que fica<br>`em` (1000000000): instante do arranque<br>`largura` (1.4): m | — | tempo (`updateScenery`) |
| `dz_prancheta` | Prancheta com folha e caneta; texto opcional na folha. | 0.3 × 0 × 0.4 m | `texto` (""): título da folha | — | — |
| `dz_relampago` | Nuvem escura com clarões nos instantes `em` (lista de segundos). | 39 × 3.3 × 9 m | `em` ([]): instantes dos clarões<br>`largura` (30): m | — | tempo (`updateScenery`) |

### Formas e peças livres (para montar qualquer coisa)

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `forma` | Peça básica para montar qualquer coisa (tanque, bloco, pilar, bola, lâmpada, quadro...). Empilhe várias para criar máquinas, diagramas e cenários novos. Combine com "anim", "opacidade" e "fluxos". | 1 × 1 × 1 m | `tipo` ("caixa"): 'caixa' | 'cilindro' | 'esfera' | 'cone' | 'toro' | 'capsula'<br>`tamanho` ([1,1,1]): [largura, altura, profundidade] em metros<br>`cor` ("#8a95a3"): cor<br>`brilho` (false): superfície metálica/brilhante<br>`emissivo` (false): brilha sozinha (lâmpada, brasa, tela)<br>`apoiada` (true): true: a base fica no chão (y=0); false: centrada em y=0 | `tanque`, `bola`, `lampada` | — |
| `tubo` | Tubulação por pontos [x,y,z] (cano, fio, mangueira, veia). Use junto de um fluxo com "caminho" igual aos pontos para mostrar o que passa dentro, e "opacidade" 0.35 para enxergar o fluxo. | 3.3 × 0.3 × 2.3 m | `pontos` ([[0,0,0],[0,2,0],[3,2,0]]): lista de pontos [x,y,z] (relativos ao objeto)<br>`raio` (0.15): raio do tubo<br>`cor` ("#9aa7b5"): cor | `vermelho`, `azul`, `cobre` | — |

### Máquinas e processos animados

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `engrenagem` | Engrenagem que gira sozinha (eixo para a câmera, +Z). Use duas lado a lado com velocidades opostas e "fase" diferente para mostrar transmissão. update(t). | 2.4 × 0.4 × 2.4 m | `dentes` (12): número de dentes<br>`raio` (1): raio<br>`cor` ("#c9a227"): cor<br>`velocidade` (60): graus por segundo (negativo = outro sentido)<br>`fase` (0): ângulo inicial em graus | `prata`, `vermelha` | tempo (`updateScenery`) |
| `helice` | Hélice, pá de ventilador ou turbina que gira sozinha (eixo +Z). update(t). | 2.5 × 0.4 × 2.4 m | `pas` (4): número de pás<br>`raio` (1.2): raio<br>`cor` ("#e8eef5"): cor das pás<br>`velocidade` (360): graus por segundo | `turbina`, `ventilador` | tempo (`updateScenery`) |
| `esteira` | Esteira com material andando sobre ela (pedra, areia, grão, carvão...). Pode ser inclinada. update(t). | 6.4 × 1.1 × 1.1 m | `comprimento` (6): comprimento em metros<br>`largura` (0.9): largura<br>`inclinacao` (0): graus de subida<br>`material` ("pedra"): 'pedra' | 'brita' | 'areia' | 'terra' | 'concreto' | 'grao' | 'carvao'<br>`velocidade` (1): velocidade (1 = normal) | `subindo`, `graos`, `areia` | tempo (`updateScenery`) |
| `monte` | Pilha de pedra, areia, terra, grão, carvão ou asfalto. setProgress(0..1) faz o monte CRESCER (combine com um fluxo caindo em cima). | 3.2 × 3.1 × 1 m | `material` ("pedra"): 'pedra' | 'brita' | 'areia' | 'terra' | 'concreto' | 'grao' | 'carvao' | 'asfalto'<br>`raio` (1.6): raio da base<br>`progress` (1): tamanho inicial 0..1 | `areia`, `terra`, `grao`, `pequeno` | etapas (`setProgress`) |
| `tanque` | Reservatório (água, leite, grão, combustível) com casca transparente e o conteúdo visível. setProgress(0..1) muda o NÍVEL (encher/esvaziar). | 2.6 × 2.6 × 3.1 m | `raio` (1.2): raio<br>`altura` (3): altura<br>`liquido` ("#3fa5e0"): cor do conteúdo<br>`casca` ("#cfd8e3"): cor da casca<br>`nivel` (0.6): nível inicial 0..1 | `agua`, `leite`, `oleo`, `grao` | etapas (`setProgress`) |
| `misturador` | Tanque aberto com pás girando e o conteúdo sendo misturado (massa, tinta, concreto, comida). Visto de cima fica bonito. update(t). | 2.8 × 2.8 × 2.3 m | `raio` (1.4): raio<br>`conteudo` ("#9a8f7a"): cor da mistura<br>`pas` ("#f2c94c"): cor das pás<br>`velocidade` (90): graus por segundo | `tinta`, `concreto`, `massa` | tempo (`updateScenery`) |
| `escavadeira` | Escavadeira que cava, gira e despeja em ciclo (update). Para mostrar terraplenagem, mineração, obra. Cava na frente (+Z) e despeja à esquerda (-X, uns 5 m); ponha um "monte" lá. Use "fase" = -(início da cena) para o ciclo começar com a cena. | 3.6 × 10.2 × 3.9 m | `cor` ("#f2c94c"): cor do corpo<br>`ciclo` (6): segundos por ciclo de escavação<br>`fase` (0): segundos de deslocamento do ciclo (use -início da cena) | `laranja`, `rapida` | tempo (`updateScenery`) |
| `fabrica_processo` | Linha de processamento animada: 3 silos de matéria-prima, esteira subindo até um tambor rotativo aquecido (com chama), chaminé soltando fumaça e torre com bica de descarga. Serve para usinas, fábricas de cimento, de ração, de plástico etc. update(t). 22 × 14 m. Caminhão no ponto [9.5, 0, 3.6] (giro 0) recebe a carga. | 25.2 × 15 × 22 m | `material` ("pedra"): material nas esteiras: 'pedra' | 'areia' | 'grao' | 'carvao'<br>`carregando` (true): bica despejando material para o caminhão<br>`velocidade` (1): velocidade da linha | `graos`, `areia` | tempo (`updateScenery`) |

### Gráficos e documentos no mundo (animados pela fala)

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `grafico_mundo` | Barras, linha ou composição de um total desenhados numa superfície do cenário. A régua aparece em "de"; cada valor cresce e assenta no seu "em" (segundo absoluto da palavra); um item vira destaque e os outros ficam cinza em "destaqueEm". Barras partem do zero; dados de exemplo levam a marca "exemplo". | 3.4 × 0.7 × 2.7 m | `tipo` ("barras"): barras | linha | composicao (partes de um total, ex.: salário → descontos → líquido)<br>`suporte` ("lousa"): lousa (cavalete) | tv (tela com pé) | painel (só a superfície; use pos [x,y,z] para pendurar)<br>`tema` (""): claro | escuro (padrão: escuro na lousa/TV, claro no painel)<br>`largura` (3.2): largura da superfície (m)<br>`altura` (1.9): altura da superfície (m)<br>`elevacao` (null): altura da base da superfície em relação ao chão (m); padrão 0,72 lousa, 0,85 TV, 0 painel<br>`titulo` ("Tema do gráfico"): tema legível desde o início (nunca vazio)<br>`conclusao` (""): frase-conclusão que substitui o título quando dita (opcional)<br>`conclusaoEm` (null): segundo absoluto em que a conclusão é dita<br>`subtitulo` (""): indicador, unidade, base e período (ex.: "Inflação anual, % — IPCA")<br>`fonte` (""): linha de fonte para dados reais (ex.: "Fonte: IBGE")<br>`ilustrativo` (false): true quando os números são de exemplo: imprime a marca<br>`marcaExemplo` ("exemplo"): texto da marca de dados ilustrativos, no idioma do vídeo (exemplo | Beispiel | exemple)<br>`localidade` ("pt-BR"): formatação dos números: pt-BR | de-DE | fr-FR | en-US<br>`prefixo` (""): antes do número (ex.: "R$ ", "€ ")<br>`sufixo` (""): depois do número (ex.: " %", " €")<br>`casas` (0): casas decimais<br>`dados` ([{"rotulo":"A","valor":40,"em":1.2},{"rotulo":"B","valor":65,"em":2.1}]): barras/composicao: [{rotulo, valor, em, cor?}]; linha: [{rotulo, valor, em?}]<br>`de` (0.2): segundo absoluto em que subtítulo, fonte e régua aparecem<br>`ate` (null): linha sem "em" nos pontos: segundo em que o traço chega ao fim<br>`inicioTraco` (null): linha sem "em": início do traço (padrão de + 0,7)<br>`duracaoBarra` (0.7): barras/composicao: duração do crescimento, terminando no "em"<br>`eixoZero` (true): linha: false permite eixo sem zero (informe no subtítulo); barras sempre partem do zero<br>`destaque` (-1): índice do item principal (os demais ficam cinza)<br>`destaqueEm` (null): segundo absoluto do destaque<br>`marcos` ([]): linha: [{indice, texto, cor?}] — anotação quando o traço passa pelo ponto<br>`total` (null): composicao: total explícito (as partes precisam somar o total)<br>`totalEm` (null): composicao: segundo em que o total é falado (padrão: junto com a régua)<br>`rotuloTotal` ("Total"): composicao: rótulo do total, no idioma do vídeo | — | — |
| `documento_marcado` | Papel em pé com título e linhas texto → valor. Cada valor pode contar e assentar em "valorEm"; marcas (marca-texto, círculo, sublinhado, risco) e carimbo entram no "em" da expressão falada. O marca-texto fica por baixo do texto; traços e carimbo por cima. | 2.2 × 0.1 × 2.8 m | `estilo` ("folha"): folha | fatura | contracheque | extrato | contrato | formulario (rosa) — cor do cabeçalho<br>`largura` (2): largura do papel (m)<br>`altura` (2.6): altura do papel (m)<br>`elevacao` (0): altura da base do papel (m); para apoiar numa mesa, use a altura do tampo<br>`inclinacao` (0): graus de inclinação para trás (papel apoiado; 0 = em pé)<br>`prancheta` (true): mostra a prancheta com prendedor atrás do papel<br>`titulo` ("Documento"): cabeçalho legível desde o início<br>`subtitulo` (""): linha abaixo do cabeçalho (mês, número, titular)<br>`linhas` ([{"texto":"Item","valor":"R$ 100,00"}]): [{texto, valor?, valorEm?, cor?, forte?}] — no máximo ~8<br>`contagem` (0.5): duração (s) da contagem de cada valor até assentar no "valorEm"; 0 = sem contagem<br>`marcas` ([]): [{linha, tipo: marca-texto|circulo|sublinhado|risco, em, dur?, cor?, alvo?: valor|texto}]<br>`carimbo` (null): {texto, em, cor?, x?, y?, giro?} — entra com slam | — | — |
| `objet_energie` | Usinas, rede, medidor Linky, termostato, cumulus, quadro elétrico, relógio HP/HC, calendário Tempo, nota de 100 € dividida, maçãs/mercado, ordem de mérito, mapa da Europa, truque do mágico, cassino, padaria sem forno, pilhas de taxas. Estados por tempo absoluto. | 6 × 3.5 × 3.5 m | `estilo` ("A"): identidade visual do vídeo: A | B<br>`tipo` ("centrale"): centrale | chantier | parc | barrage | reseau | campagne | centrale_gaz | maison | quartier | usine | linky | thermostat | radiateur | machine | ampoule | interrupteur | billet | pommes | avion | ordre_merite | etiquette | panneau | calendrier | telephone | tv | ordinateur | cumulus | tableau | horloge | tempo | porte | canape | millefeuille | pile | mains | casino | boulangerie | pieces | bouclier | fleche | jauge | parking | table | facture | lettre | famille_pieces | levier | pompe | voiture | arbre_tombe | bougie | soupe | plaid | europe | pot | pommes_import | cuisine | chaise | poele<br>`texto` (""): texto fixo<br>`textos` ([]): [{t, texto}] textos que mudam na fala<br>`em` (null): instante principal<br>`ate` (null): fim de um processo<br>`vapeur` (true): vapor das torres<br>`echafaudage` (false): andaime de reparo<br>`n` (null): quantidade<br>`dur` (null): duração<br>`textoEm` (null): entrada do texto<br>`lumiere` (null): janelas acendem<br>`usine` (false): fábrica no bairro<br>`xs` (null): torres<br>`tx` (null): x do texto<br>`ty` (null): y do texto<br>`tw` (null): largura do texto<br>`solaireEm` (null): <br>`etats` (null): estados [{t,on|pos}]<br>`parts` (null): billet: [{v,label|textos,em,cor,hl}]<br>`coupe` (null): billet: corte<br>`ciseaux` (null): billet: tesoura<br>`ecart` (null): <br>`w` (null): <br>`h` (null): <br>`y` (null): <br>`prixLocal` (null): <br>`prixImport` (null): <br>`importEm` (null): <br>`toutCher` (null): <br>`texteToutCher` (null): <br>`tipos` (null): <br>`allume` (null): <br>`prix` (null): <br>`prixFinal` (null): <br>`alignement` (null): <br>`fleche` (null): haut | bas<br>`flecheEm` (null): <br>`cor` (null): <br>`fg` (null): <br>`calcaire` (null): <br>`calcaireDur` (null): <br>`creuses` (null): [[de,ate]] horas<br>`heures` (null): [[t,hora]]<br>`bleu` (null): <br>`blanc` (null): <br>`rouge` (null): <br>`rotulos` (null): <br>`ouvre` (null): <br>`sonne` (null): <br>`couches` (null): <br>`blocs` (null): <br>`couverture` (null): <br>`largeur` (null): <br>`signe` (null): <br>`droite` (null): <br>`gauche` (null): <br>`sansFour` (null): <br>`pain` (null): <br>`ruban` (null): <br>`remise` (null): <br>`remiseEm` (null): <br>`prixEm` (null): <br>`de` (null): <br>`para` (null): <br>`sens` (null): haut | bas<br>`niveau` (null): <br>`seuilTexte` (null): <br>`titre` (null): <br>`lignes` (null): <br>`total` (null): <br>`cercle` (null): <br>`pose` (null): <br>`incl` (null): <br>`label` (null): <br>`labels` (null): <br>`marcas` (null): [{texto, t, tipo: marca|circulo|sublinha, cor?}] destaques animados no texto<br>`pieds` (null): panneau: pés (padrão: só se y < 2)<br>`d` (null): <br>`destaques` (null): europe: [{t,codigo,cor}]<br>`fleches` (null): europe: [{t,de,para,cor}] | — | tempo (`updateScenery`) |
| `cena_viva` | gado×gente, colheitadeira, grãos no caminhão, pratos que se multiplicam, silos, tela da bolsa viva, moeda R$→US$ que dispara, sequência de itens (milho→trigo→batata…) que entram, saem e disparam, X vermelho, contador, camadas. | 2.5 × 1.2 × 0.9 m | `estilo` ("A"): A (padrão) | B (mercearia/noite/cartas): identidade visual do vídeo<br>`mesa` (null): sequencia: balcão sob os itens (padrão: sim)<br>`tipo` ("sequencia"): gado_gente | colheita | graos | pratos | silos | bolsa | moeda | sequencia | fardo | xis | contador | camadas<br>`em` (null): <br>`dur` (null): <br>`n` (null): <br>`cols` (null): <br>`passo` (null): <br>`y` (null): <br>`w` (null): <br>`h` (null): <br>`nVacas` (null): <br>`nGente` (null): <br>`emGente` (null): <br>`textoGado` (null): <br>`textoGente` (null): <br>`titulo` (null): <br>`series` (null): <br>`de` (null): <br>`para` (null): <br>`troca` (null): <br>`dispara` (null): <br>`cai` (null): moeda/sequencia: instante em que despenca<br>`texto` (null): <br>`marcas` (null): <br>`itens` (null): [{t, tipo, texto, cor?, escala?}]<br>`lado` (null): <br>`esp` (null): <br>`ate` (null): <br>`prefixo` (null): <br>`sufixo` (null): <br>`cor` (null): <br>`fg` (null): <br>`aparece` (null): <br>`nomes` (null): <br>`acende` (null):  | — | tempo (`updateScenery`) |

- `rua_camadas` empilha, de baixo para cima: solo compactado (subleito) → sub-base de brita → base de brita graduada → asfalto base (binder) → capa de rolamento (asfalto).
- `corte_terreno` empilha, de baixo para cima: rocha → argila → terra → grama.
- `casa_obra`: fundação (0–0.1) → pilares (–0.25) → paredes de tijolo (–0.55) → laje (–0.65) → madeiramento (–0.82) → telhas (–1).
- `predio_estrutura`: cada andar sobe (pilares, depois laje) em sequência até o último.

## 8. Limites conhecidos (seja honesto no roteiro)

- Corpo de peças rígidas (sem pele/skinning): braços e pernas não deformam; mãos sem dedos.
- Na caminhada o pé pode afundar até ~3 cm no chão no fim do passo e o pé de apoio desliza ~0.15 m/s: invisível em plano aberto, evite close nos pés.
- `sit` não cria a cadeira: posicione o assento em `seatHeight`; mãos em `arms: 'wheel'` não seguram um volante real.
- `think` levanta a mão esquerda até o queixo: com a prancheta do `engenheiro` fica estranho; use `read_clipboard`.
- Itens nas mãos são rígidos e não mudam a pose automaticamente (use `hammer` com martelo, `dig` com pá).
- Cenário: fachadas só têm janelas/portas "coladas" (sem buracos nas paredes) e não há interior das casas. O telhado não tem calhas nem beiral detalhado.
- `predio_apartamentos` e `predio_estrutura` têm muitas peças; não há estádio, metrô, elevador nem interior de prédio ainda.
- Veículos: sem interior detalhado e sem motorista. Para pôr o `motorista`, posicione-o dentro e use `sit` com `arms: 'wheel'`.
