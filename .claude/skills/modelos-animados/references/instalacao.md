# Fase 0 — preparar o computador

Faça só se faltar `node_modules\` ou `.venv\` na pasta do kit, ou se a autochecagem falhar.

1. Conferir (mostre ao usuário o que tem e o que falta):
   - `node -v` → 22.12 ou maior
   - `ffmpeg -version` e `ffprobe -version`
   - `python --version` (ou `py --version`) → 3.11+
   - Chrome ou Edge instalado (o render usa o navegador sem janela)
   - espaço livre: ~3 GB (+2 GB com Whisper; +0,4 GB com efeitos). Se o disco C: estiver cheio, sugira extrair o kit em outro disco.
2. O que faltar: **peça autorização** e mostre o comando (o usuário pode rodar ou deixar você rodar):
   - Node: `winget install OpenJS.NodeJS.LTS`
   - FFmpeg: `winget install Gyan.FFmpeg`
   - Python: `winget install Python.Python.3.12`
   Depois de instalar, o terminal precisa ser reaberto (o PATH muda).
3. Instalação do kit (na pasta do kit):
   `powershell -ExecutionPolicy Bypass -File instalar.ps1` — faz `npm ci`, cria `.venv`, instala `requirements.txt`, cria `.env` vazio e roda a autochecagem.
   - `-IA` também instala o Whisper local (conferência da voz e legenda por palavra — recomendado). Com placa NVIDIA, instale antes o torch com CUDA pelo site do PyTorch para ficar rápido.
   - `-Efeitos` baixa a biblioteca de efeitos CC0 do Freesound (~400 MB, leva alguns minutos; peça autorização antes).
4. `node tools\check.mjs` precisa terminar sem "✗". Teste visual: `node tools\render.mjs projects\exemplo-casa --quadros` e abra 2–3 quadros de `projects\exemplo-casa\render\quadros`.
5. Codex (opcional): `codex --version`. Se não tiver e o usuário quiser: `npm install -g @openai/codex` e `codex login` (o usuário faz o login).
6. Navegador para pesquisa/downloads (opcional): veja [navegador e downloads](navegador-e-downloads.md).

Problemas comuns
- `npm ci` falha por rede/proxy → tentar de novo; persistindo, `npm install`.
- Render reclama do navegador → defina `CHROME_PATH` com o caminho do chrome.exe/msedge.exe.
- `ffmpeg` não encontrado logo após instalar → fechar e abrir o terminal/app.
- Render lento sem placa de vídeo → use `--previa` para testes e renderize o final por partes.
