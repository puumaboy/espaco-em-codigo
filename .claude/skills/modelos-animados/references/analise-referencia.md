# Estudo da referência — copiar a MECÂNICA, nunca a CARA

Objetivo: descobrir POR QUE a referência prende o público e transformar isso em números e regras. Depois fazemos do nosso jeito.

| Copiamos (mecânica) | NÃO copiamos (cara/identidade) |
|---|---|
| ritmo da fala (palavras/s, pausas) | roteiro, frases, bordões, piadas |
| tomadas por minuto, mudanças na tela | personagens, nomes, figurinos |
| estrutura (gancho → desenvolvimento → virada → fecho) | paleta, fontes, vinhetas, logotipo |
| tipo de gancho e de título (a fórmula) | o título em si, a thumbnail em si |
| densidade de som (efeitos/min, silêncios) | músicas, efeitos-assinatura |

Tudo o que for baixado/extraído para estudo fica em `<KIT>\canal\_estudo\` (privado; nunca publicar, nunca usar trecho no vídeo).

## A) Canal pela URL
1. Abra a página do canal (aba Vídeos e "Populares") com o navegador que estiver disponível (navegador embutido do app, extensão Claude in Chrome ou busca web). Se o `yt-dlp` estiver instalado (`pip install yt-dlp`), dá para listar sem baixar vídeo:
   `yt-dlp --flat-playlist -J "<url-do-canal>/videos" > canal\_estudo\lista.json` (título, duração, views).
2. Monte a tabela dos 15–30 vídeos: título, views, duração, data. Separe os 5 melhores e os 5 piores.
3. Padrões: fórmula do título (pergunta? número? "E se…"? lista?), tamanho, palavras que repetem; duração média dos que mais viram; frequência de postagem.
4. Thumbnails dos 5 melhores (só para estudo): composição, nº de palavras, rosto/expressão, contraste, antes→depois, setas, número grande.
5. Se for útil, abrir 1–2 vídeos e anotar: o que acontece nos primeiros 5 s, 30 s e 60 s.

## B) Vídeo modelo no computador (caminho do Windows)
Rode na ordem (tudo local, nada sai do computador):
1. Ficha técnica: `ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of json "<video>"`
2. Imagem (cortes, mudanças, movimento de câmera, folhas para olhar):
   `python -I tools\medir_video.py "<video>" canal\_estudo\video --folhas`
   (anote tomadas/min, tomada mediana em s, mudanças/min; abra as folhas e descreva o estilo: 2D, 3D, colagem, lettering…)
3. Fala: extraia o áudio (`ffmpeg -i "<video>" -vn -ac 1 -ar 16000 canal\_estudo\voz.wav`), transcreva
   `python -I tools\tts\transcrever.py canal\_estudo\voz.wav canal\_estudo\transcricao.json --idioma <xx>`
   e meça o ritmo `python -I tools\ritmo.py audio canal\_estudo\voz.wav --palavras <N palavras da transcrição>`
   (palavras/s, % do tempo com voz, pausas ≥ 1,2 s por minuto, maior trecho corrido).
4. Estrutura: a partir da transcrição, marque gancho, apresentação, blocos, clímax, virada, chamada final; quantas falas de personagem × narrador; frequência de piadas/revelações.
5. Som (de ouvido + forma de onda): música o tempo todo? troca de música por fase? silêncios antes de revelação? efeitos por minuto?

## Saída: `canal\analise-referencia.md`
```
# Referência: <nome/URL/arquivo>  (estudado em AAAA-MM-DD)
## Números
- palavras/s: … | voz no tempo: …% | pausas/min: …
- tomadas/min: … | tomada mediana: … s | mudanças na tela/min: …
- duração ideal: … | fórmula de título: …
## Estrutura que funciona
1. Gancho (0–Xs): …
…
## Vamos usar (mecânica)
- …
## NÃO vamos usar (é a cara deles)
- …
## Metas do nosso canal
- ritmo da fala: … | tomadas/min: … | efeitos/min: …
```
Essas metas substituem os números padrão das ferramentas (`ritmo.py` e `tomadas_vivas.py` vêm calibradas para narrativa de humor com ~1,9 palavra/s e ~17 tomadas/min; outros nichos podem pedir outros valores — registre os seus e compare com eles).

Sem referência nenhuma: use as metas padrão das ferramentas e proponha ao usuário um estilo a partir do nicho.
