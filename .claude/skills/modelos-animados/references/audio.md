# Áudio e legendas (só depois do roteiro aprovado)

Use o Python do kit: `PY=<KIT>\.venv\Scripts\python.exe` (criado pelo `instalar.ps1`). Rode sempre com `-I`.
Saída por vídeo em `videos\<data>-<slug>\Audio\` (multilíngue: `Audio\<idioma>\`):
`<slug>.mp3` (nivelado, o que vai para o vídeo), `<slug>.srt`, `_bruto.mp3`.

## 1. Mapa de vozes — `canal\vozes.json`
```json
{ "provedor": "edge", "idioma": "pt-BR",
  "locutores": { "NARRADOR": "pt-BR-AntonioNeural", "BETO": "pt-BR-FranciscaNeural" } }
```
Multilíngue: um arquivo por idioma (`canal\vozes.en-US.json` …) e copie o do idioma da vez para `canal\vozes.json` antes de gerar. Antes do roteiro final, gere 1 frase com o nome de cada personagem e confira (nome ambíguo sai errado).

## 2. Provedores
**A) Grátis online, multivoz, 70+ idiomas — edge-tts** (sem chave; o texto vai para o serviço de voz da Microsoft)
```
PY -I tools\tts\edge_multivoz.py vozes pt-BR          (lista vozes; troque pt-BR por en-US, es-MX, de-DE…)
PY -I tools\tts\edge_multivoz.py gerar Roteiro\roteiro_tts.txt Audio\_bruto.mp3 [--velocidade -5%]
```
Gera MP3 + SRT com as pausas marcadas e respiro automático na troca de locutor.

**B) Grátis no computador — Kokoro** (offline; 1 voz por vídeo; en, es, fr, it, pt, ja, zh, hi)
`node tools\voz.mjs diagnostico` → `node tools\voz.mjs instalar` → `node tools\voz.mjs gerar projects\<p> --voz <id>` (ver `docs\voz.md`). Já sai com tempos por palavra.

**C) ElevenLabs** (pago, multilíngue, melhor qualidade) — a pessoa cola a PRÓPRIA chave em `.env` (`ELEVENLABS_API_KEY=`). `node tools\voz.mjs configurar-paga` → `node tools\voz.mjs vozes` → escolher → `gerar`. Para várias vozes, gere uma linha por locutor e junte com ffmpeg (mesma lógica do edge_multivoz).

**D) DarkPlanner** (pago, multivoz) — a pessoa preenche no `.env` `DARKPLANNER_API_KEY`, `DARKPLANNER_BASE` e `DARKPLANNER_MULTIVOZ_ID` da conta DELA, e põe os slugs em `canal\vozes.json`.
```
PY -I tools\tts\dp.py montar Roteiro\roteiro_tts.txt Roteiro\multivoz.txt   (confere rótulos; PARA se sobrar algum)
PY -I tools\tts\dp.py gerar Roteiro\multivoz.txt <slug> Audio\_dp
```
Nunca mande "NARRADOR:" no texto — a API lê tudo.

**E) Áudio próprio** — o usuário põe o MP3/WAV em `Audio\`. Se não tiver SRT: transcreva (`tools\tts\transcrever.py`) e monte o SRT com o texto do roteiro.

Cada geração paga gasta crédito: gere UMA vez; para corrigir uma palavra, gere só aquela linha e emende com `tools\tts\emendar.py` nas pausas em volta.

## 3. Conferência (obrigatória)
1. `PY -I tools\tts\transcrever.py Audio\_bruto.mp3 Audio\_transcricao.json --idioma pt` — procure nomes de locutor lidos em voz alta, a palavra "pausa", palavras trocadas.
2. Ritmo: `PY -I tools\ritmo.py audio Audio\_bruto.mp3 --palavras <N>`. Se as pausas saíram curtas, abra respiros sem gastar crédito: `PY -I tools\respiros.py Audio\_bruto.mp3 Audio\_resp.mp3 "<t>:<seg>,…" Audio\_bruto.srt`.

## 4. Nivelar o volume (sempre)
`PY -I tools\tts\nivelar.py Audio\_bruto.mp3 Audio\_bruto.srt Audio\<slug>.mp3` — iguala as falas (narrador e personagens no mesmo nível), comprime de leve e normaliza (−16 LUFS). Meta: desvio por bloco ≤ 1,5 dB. Copie o SRT para `Audio\<slug>.srt`.

## 5. Alinhamento por palavra (o motor precisa disso para boca e cortes)
```
PY -I tools\audio_lib\alinhar_srt.py --audio Audio\<slug>.mp3 --srt Audio\<slug>.srt --idioma pt --saida projects\<slug>\alinhamento
```
Gera `alinhamento-palavras.json`, `palavras.json` e `legendas-blocos.json`. Copie o áudio para `projects\<slug>\narracao.mp3` (ou `.wav`). Use `--modelo medium` ou `large-v3` se o idioma alinhar mal (o modelo é baixado uma vez para `<KIT>\.whisper`).

## 6. Locutores
Cruze o SRT com o `roteiro_tts.txt` e grave `projects\<slug>\fonte\locutores.json` (bloco → locutor). Quem fala precisa estar em cena com a boca mexendo naquele trecho.
