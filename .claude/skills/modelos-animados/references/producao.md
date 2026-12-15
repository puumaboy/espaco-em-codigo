# Produção no kit (do áudio pronto ao MP4)

Motor: Three.js (3D no navegador) + Puppeteer (captura) + FFmpeg. Comandos na raiz `<KIT>`; Python = `.venv\Scripts\python.exe -I`.
Leia antes: `catalog\RESUMO.md` (o que existe), `docs\storyboard.md` (formato), `docs\processos.md` e `docs\motion-3d-2d.md`. Exemplo funcionando: `projects\exemplo-casa` (vertical 9:16).

## 1. Projeto
```
node tools\novo-projeto.mjs "<titulo>"            → projects\<slug>\ (storyboard mínimo no formato de config\canal.json)
```
Copie para `projects\<slug>\`: `narracao.mp3/wav` (o nivelado), `alinhamento\` (Fase 5) e, se for usar o gerador por tomadas, `templates\literal\*` para `projects\<slug>\fonte\`.
No storyboard: `audio`, `duracao` (= áudio + 0,5 s), `palavras: "alinhamento/palavras.json"`, **`palavrasBoca: "alinhamento/palavras.json"`** (sem isso a boca não mexe), `identidade2d` e `estiloVisual` de `canal\identidade.json`, `legendas.ativo` (false se o canal não usa legenda queimada).

## 2. Mapa de cobertura ANTES de câmera (ver anti-retrabalho, trava 1)
`projects\<slug>\fonte\cobertura.md`: uma linha por fala com ação concreta → o que TEM que aparecer, como (asset/clipe/plano), se o asset existe. Asset que falta: criar antes (você ou o Codex, em `assets\scenery\<nicho>.js`).

## 3. Decupagem e storyboard
Duas formas (escolha uma por vídeo):
- **Gerador por tomadas** (`fonte\produzir.py` + `fonte\cenas*.py` do `templates\literal`): helpers `T(n)/F(n)` (início/fim do bloco n do SRT), `ws(n,'frase')` (início da frase), `w(n,'frase')`, `TOM(...)` (tomada com câmera e movimento). Gera `storyboard.json`, efeitos e plano.
- **Script próprio** (`fonte\gerar.py`) que escreve o `storyboard.json` direto, usando `tools\atuacao.py` (`batidas()`, `reacao()`), `tools\planos_seguros.py` (`plano()`) e `tools\camera_segura.py` (`checar(sb)`).

Regras de encenação:
- **Uma tomada por AÇÃO** (não por frase). Mediana 2,5–3,4 s; 14–22 tomadas/min em narrativa (Shorts: 1–2 s, até 40/min). Corte no gesto, não em todo início de frase.
- **Tomada viva**: ≥ 1,2 "batidas" por tomada (troca de pose/expressão, objeto entra/cai/abre, cartão aparece). Quando o boneco atua, câmera trava ou deriva 2–3°; empurrar a câmera em no máximo ~35 % do tempo.
- **Insertos** de 0,3–1,5 s (mão, objeto, papel) no som do contato. A cada ~30 s um plano longo (6–13 s) com ação contínua.
- Quem fala está em cena e de frente/3/4; reação segurada depois da piada.
- Cartões 2D nunca sobre rosto/mãos: número à direita, personagem no terço esquerdo (no 9:16: cartão em cima, personagem embaixo).
- Diálogo de 2: câmera por cima do ombro, deslocada; nunca colada atrás da cabeça.
- Quem já está sentado no corte entra sentado (o clipe `sit` parte do em pé: comece-o 1,5 s antes da tomada).
- Cenas especiais (debaixo d'água, espaço) precisam de domo/céu próprio.

## 4. Checagens rápidas (segundos; zerar antes de qualquer render)
```
PY tools\camera_segura.py projects\<p>       (câmera dentro/colada em personagem)
PY tools\tomadas_vivas.py projects\<p>       (tomadas mortas, ritmo de cortes)
node tools\validar.mjs projects\<p>
```
## 5. Checagens que renderizam quadros
```
node tools\sobreposicao.mjs projects\<p>
node tools\prechecagem.mjs projects\<p>          → 0 erros
PY tools\checar_mudancas.py projects\<p> --tudo   (1ª vez) → conferir folhas → --aceitar; depois só o que mudou
PY tools\cobertura.py projects\<p> videos\...\Roteiro\roteiro.txt   (fala → imagem; ver anti-retrabalho)
```
## 6. Prévia → PARADA
```
node tools\render.mjs projects\<p> --quadros                      (quadros soltos para olhar)
node tools\render.mjs projects\<p> --de 0 --ate 90 --saida videos\...\Postar\PREVIA.mp4
```
Mixe o som do mesmo trecho (`som_dz.py ... --ate 90`) e junte. Mostre ao usuário e só siga quando ele liberar.

## 7. Render final
```
node tools\render.mjs projects\<p> --sem-audio --saida projects\<p>\render\video.mp4 [--exigir-gpu] [--paralelo 2..4]
```
- Por partes enquanto escreve o resto: `--de A --ate B --saida _tmp\parteN.mp4`; corrigir trecho depois: `PY tools\remendar_video.py projects\<p> <mp4> <de> <ate>`.
- Sem placa de vídeo: `--cpu` (mais lento). `--paralelo` acima de 4 costuma saturar a GPU.
- Não rodar Whisper/mixagem pesada junto com o render.
- Junte com `mix_final.wav` (ver som.md) → `Postar\<slug>.mp4`.

## 8. Conferência do MP4
`PY tools\medir_video.py Postar\<slug>.mp4 projects\<p>\_medida --folhas` → cortes/min, batidas, câmera; olhe as folhas (início–meio–fim de cada tomada devem ser diferentes pela AÇÃO). Duração = áudio, resolução do formato escolhido, áudio −14 LUFS.

## Checklist por tomada
1. A tela mostra o que a fala diz neste instante?
2. Quem fala mexe a boca; expressão combina; reação segurada?
3. Número só depois de dito; HUD/valores certos?
4. Nada sobreposto ou cortado; nenhuma tomada abre vazia?
5. Continuidade (o que quebrou continua quebrado; prop temporário some quando o assunto acaba)?
6. Efeito sonoro no quadro do contato?
7. Algo novo em relação à tomada anterior?

## Multilíngue
Mesmo `gerar.py`/cenas; troque o alinhamento (os tempos mudam por idioma — use âncoras por frase `ws/w`, nunca segundos fixos), textos 2D traduzidos, `deixas.json` recalculado. Um projeto por idioma: `projects\<slug>-<idioma>`.
