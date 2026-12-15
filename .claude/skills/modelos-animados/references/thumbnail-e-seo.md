# Thumbnail e SEO

## Thumbnail (1280×720 PNG no 16:9; 1080×1920 capa no 9:16)
Antes de gerar: **mostre ao usuário 3 opções de TEXTO** (no idioma do vídeo + tradução se for outro idioma) e espere ele escolher. Depois gere.

Mecânica que costuma funcionar (adapte à análise da referência):
- 1 ideia em 1 segundo: **antes → depois** em 2 painéis (ou 3 para escalada), ou o pico absurdo num painel só.
- No máximo 3 palavras grandes (de preferência só o número/palavra-chave do tema), legível com 160 px de largura.
- Protagonista grande com expressão extrema FAZENDO a ação do tema; o "depois" brilha (escala, luz, partículas).
- Cores e letreiro da NOSSA identidade (`canal\identidade.json`), nunca o estilo da referência. Nada de logotipos, marcas d'água ou personagens de outros canais.

Como gerar (o que o usuário escolheu na entrevista):
- **Codex** (gerador de imagem): exporte 1–2 quadros do vídeo como referência de personagem
  (`node tools\render.mjs projects\<p> --tempos 12.5,48 --pasta-quadros Postar\_ref`), escreva o pedido em `Postar\_pedido_thumb.md` e rode
  `codex exec --skip-git-repo-check -C "<Postar>" -s workspace-write -i _ref\<q1>.png -i _ref\<q2>.png - < _pedido_thumb.md`
  pedindo `thumbnail.png` (2 painéis) e `thumbnail_b.png` (3 painéis ou painel único). Confira a imagem (texto certo, sem erro de letra) antes de entregar.
- **Prompt pronto**: entregue em `Postar\prompt_thumbnail.txt` um prompt detalhado (composição, personagem com figurino exato, cores em HEX, texto exato, estilo 3D toon, 16:9) para o usuário colar no gerador que ele usa.
- **Web + quadros**: pesquise referências de composição (só para estudo) e monte a capa a partir de quadros renderizados do próprio vídeo + texto (Pillow/ffmpeg), com a fonte e as cores da identidade.

## SEO — `Postar\SEO.txt` (no idioma do vídeo)
1. **Títulos**: o de `Titulo.txt` + 2 alternativas (≤ 70 caracteres, palavra-chave no começo).
2. **Descrição**: gancho em 2 linhas → resumo sem spoiler do final → capítulos com os tempos REAIS do vídeo (`00:00 …`) → pergunta para os comentários → convite para o próximo vídeo → nota de ficção/fontes se couber → créditos (vozes, efeitos CC0).
3. **Tags** (≤ 500 caracteres no total), **3 hashtags**.
4. **Comentário fixado**: pergunta que puxa resposta + pedido de sugestão de tema.
Multilíngue: um `SEO-<idioma>.txt` por idioma (adaptado, não traduzido palavra a palavra).

## `Postar\CREDITOS.txt`
Efeitos usados (de `sfx\CREDITOS.md`, só os que entraram no mix), vozes (provedor), imagens da web (fonte + licença). Música: "trilha original".
