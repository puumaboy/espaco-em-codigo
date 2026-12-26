# Arquivo Aberto (documentário 16:9, 1920×1080)
Mesa de arquivo com fotos coladas em sépia, Ken Burns lento, etiqueta de máquina de escrever digitada, carimbo e grão de filme. Um plano novo a cada frase.

Cena: `## cena: nome | foto=a,b,c | rotulo=x / y / z | carimbo=TEXTO | cam=in|out|esq|dir`
- `foto`: nomes dos arquivos de `imagens/<projeto>/` sem número e extensão (ex.: `01_gota.jpg` → `gota`). A lista alterna a cada frase.
- Fotos: só sem rosto de pessoa real, sem texto legível e sem marca. Regere o `index.json` da pasta ao adicionar imagens.
- Exemplo: `roteiros/theranos-25min/roteiro.md` (use `make video MODEL=arquivo-aberto AUDIO=narracao.mp3 SCRIPT=roteiros/theranos-25min/roteiro.md LONGO=--longo`).
