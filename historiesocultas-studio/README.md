# historiesocultas-studio

Vídeos PT-BR do canal **Histories Ocultas**. Entrada: roteiro `.md` + narração `.mp3` (gravada por você; o projeto nunca gera voz).

```
make setup                                   # uma vez: .venv (faster-whisper, numpy, pillow) e npm install
make video MODEL=sobreviventes AUDIO=narracao.mp3 SCRIPT=roteiro.md   # alinha, gera prévia e folha de contato; PARA
make final                                   # só depois do seu OK: render completo, trilha, mixagem, publicacao.md
```
Saída em `out/<roteiro>/`: `folha_de_contato.jpg`, `video_final.mp4`, `publicacao.md`.

## /common
- `align.py`: Whisper local com tempo por palavra, alinhado às palavras do roteiro.
- `engine.js`: `window.renderFrame(t)` (tudo é função de t, sem aleatório sem semente). `render.mjs` abre a página no Chromium (Playwright), salva JPEG e codifica por cena (H.264 crf 20, 30 qps), depois junta com `concat -c copy`.
- `vinheta.js` (3 s), `subs.js` (legenda amarela), `like.js` (selo, só longos: `LONGO=--longo`), `music.py` (trilha sintetizada, sidechain, nível 0,16), `meta.py` (texto de publicação).
- Se o Chromium do Playwright não for o do npm, use `CHROME=/caminho/do/chromium`.

## Formato do roteiro
Cabeçalho (`titulo`, `promessa`, `resumo`, `fontes`, `tags`) e cenas `## cena: nome | chave=valor | ...` seguidas da fala da cena. As fontes dos fatos vão em `fontes:`.

Modelos: `models/sobreviventes` (pronto, ver README dele). `caso3d` e `arquivo-aberto`: a fazer.
