---
name: toon24
description: Produz vídeos 3D toon verticais (1080x1920, 30 fps) do canal "Só Por 24 Horas?" com o personagem Caio, relógio na tela e legendas, a partir de uma narração mp3 e um roteiro, usando o motor three.js do kit (kit/engine) e o pipeline em kit/pipeline. Use quando a pessoa pedir um vídeo do canal ou do Caio.
---

# toon24 (kit do canal Só Por 24 Horas?)

O kit completo está em `kit/` (engine, pipeline, exemplo). Todos os caminhos abaixo são relativos a `kit/`.
Chrome: ajuste `executable_path` em `engine/r.py` (aqui o Chromium do Playwright fica em `/opt/pw-browsers/chromium`). Renderização sem GPU, só em primeiro plano, nunca gerar áudio (a narração vem pronta).
Não renderize o vídeo completo sem a pessoa pedir.


Você vai produzir vídeos 3D toon verticais (1080x1920, 30 fps) do canal "Só Por 24 Horas?" a partir de uma narração em mp3. TODO o motor já está pronto nesta pasta. Não reescreva do zero e não use outra engine: leia os arquivos e use-os.

## O que é o vídeo
História curta em português: "Só por 24 horas, [regra]". Um protagonista (Caio) vive um dia em que uma regra muda, com relógio na tela. Cenas 3D de bonecos toon renderizadas em three.js dentro do Chrome headless. A narração já vem gravada (mp3). Você NUNCA gera áudio. O vídeo é um só, mesmo que a narração venha em partes (concatene os mp3 em nar.mp3).

## Estrutura da pasta
- engine/: motor three.js. part_head, part_scenes, part_decor, part_actors, part_animals, part_props, part_pose, part_frame concatenados nessa ordem formam o index.html. kit/ tem o personagem e o material toon. r.py renderiza frames com Playwright (window.renderFrame(f)). rend.sh renderiza em paralelo. sheet.py monta contact sheet para conferir.
- pipeline/: gen.py (gera beats a partir de defs/dN.py), tr2.py (transcrição ASR), align14.py (alinha ASR ao texto do roteiro), build14.py (atribui cena/pose/tipo por marcadores do roteiro), patch14.py (aplica o cfg nos beats), d14.py (exemplo de definição). Use o vídeo 14 como modelo de TUDO.
- exemplo/: beats.json, timeline_all.json, asr.json e cfg14.json de um vídeo real de 13 min. Abra para ver o formato.

## Requisitos
Node 20+, Python 3.10+, ffmpeg, Google Chrome (ajuste executable_path em r.py), pip install playwright sherpa-onnx numpy, npm install three (em engine/, o importmap espera ./node_modules/three). ASR: modelo sherpa-onnx-whisper-small (pt) no caminho usado em tr2.py. Máquina típica: 2 cores, sem GPU (swiftshader), ~4 fps de renderização.

## Fluxo (siga em ordem)
1. Copie engine/ para uma pasta de trabalho (ex.: v15/), coloque nar.mp3 e o roteiro em texto.
2. ASR: python3 tr2.py nar.mp3 asr.json (segmentos por silêncio, com t0, t1, txt).
3. Alinhe o ASR ao roteiro com difflib.SequenceMatcher (align14.py) para obter a legenda correta por segmento.
4. Gere as definições: para cada segmento, "cena:pose:tipo:texto[:convidado:poseConvidado]".
   - Cenas: A apto, R rua, E escritório, K cozinha, Q quarto, L loja, P praça (mais onibus, teatro, casaN, banheiro, ruaN no motor).
   - Tipos: b bigcap, c cap, f flash+bigcap, s carimbo ("!" no início = vermelho), g carimbo verde, t pensamento.
   - O texto NÃO pode conter ":" (quebra o parsing). Use "13H" em vez de "13:00".
   - Poses: idle, talk, angry, happy, think, walk, phone, play, cry, point, wave, wash, burden.
   - Atores: caio, marcelo2, mae, estag, tato, rita, alvaro, ex1..ex14. NÃO existe ator "bebe" (use ex9 para criança).
5. python3 gen.py N (lê defs/dN.py, escreve beats.json, timeline_all.json, asr_final.json, index.html). O gen força o primeiro beat e os dois últimos para o loop do rosto (cam0=6, close do rosto).
6. IMPORTANTE: cp beats.json beats.gen.json logo depois do gen e só então rode o patch (o patch lê beats.gen.json). Depois reconstrua index.html concatenando os part_*.js. beats.json é carregado por fetch, então editar o json basta, sem reconstruir.
7. Campos de beat: clk (minutos do relógio), cap, bigcap, think, stamp/stampSz/stampAt/stampCol/stampY, flash, a={ator:[x,z,ry,pose]}, f (foco), cam0 (6 = close do rosto), zoom, night, car, phone:'caio', sign ('m' MERCADO, 'f' FARMÁCIA, 'l' LIVRARIA), water, palm, gps, tag, weight/weight0, litT, camPos, dolly, noex, ext, dim.
8. Teste com poucos frames e confira visualmente (sheet.py): python3 r.py . out "0,100,200". Corrija antes de renderizar tudo.
9. Renderize tudo: edite N no rend.sh para o total de frames (duração x 30) e rode ./rend.sh 8 repetidamente em PRIMEIRO PLANO (cada chamada tem timeout de 570 s; ele só renderiza frames que faltam). Processos em segundo plano morrem, então não use background.
10. Encode: ffmpeg -framerate 30 -start_number 0 -i frames/f%04d.jpg -i nar.mp3 -c:v libx264 -preset veryfast -crf 26 -maxrate 4M -bufsize 8M -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart -shortest out.mp4
11. Apague os frames depois (cada ~0,3 MB, o disco é limitado).

## Regras de roteiro e estilo
- Gancho nos primeiros 5 s; números concretos; vilão; reviravolta; frases curtas; cena antes da explicação; clímax no fim; pergunta antes do loop. O vídeo termina com "Só por" para fechar o loop com o começo, e o primeiro frame é o close do rosto do personagem.
- Sem KS, sem pedir inscrição, sem CTA.
- O relógio na tela avança com a história (clk); depois da meia-noite segure 1439 até "No dia seguinte".
- Legendas (cap/bigcap) não podem sobrepor etiquetas e overlays; o tag/gauge ficam no canto superior direito.

## Armadilhas já resolvidas (não repita)
- Texto com ":" quebra o SEG.
- Se renderFrame der TypeError, confira se algum ator ou cena não existe no motor.
- Não deixe o part_frame.js sem casaN/ext/dim/camPos (copie do part_frame.js deste kit, que já tem tudo).
- crf 20 gera arquivos enormes (461 MB em 7 min); use crf 26 com maxrate 4M.
- Pose 'burden': inclinações pequenas, senão a cabeça fica gigante perto da câmera.

## O que entregar
Um mp4 final 1080x1920 com a narração. Depois, se eu pedir: título, descrição com hashtags, tags, categoria Entretenimento, "não é feito para crianças" e prompt de thumbnail (16:9 para vídeo longo, com o gancho escrito).

Comece lendo pipeline/d14.py, pipeline/build14.py e exemplo/beats.json para entender o formato, depois me peça o nar.mp3 e o roteiro.
