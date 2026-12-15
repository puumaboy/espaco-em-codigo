# Entrevista inicial

Use a ferramenta de perguntas com botões (AskUserQuestion no Claude Code; no Codex, pergunte em texto numerado). No máximo 2–3 perguntas por rodada. Sempre aceite resposta livre ("Outro").

## Rodada 1 — formato e referência
1. **"Qual formato do vídeo?"**
   - Horizontal 16:9 (YouTube normal) → 1920×1080, 30 fps
   - Vertical 9:16 (Shorts, Reels, TikTok) → 1080×1920, 30 fps
2. **"Tem um canal de referência? Cole a URL."**
   - "Vou colar a URL" → peça a URL (canal `youtube.com/@...` ou vídeo `youtube.com/watch?v=...`)
   - "Não tenho canal de referência" → pule a parte de canal da Fase 2
3. **"Tem um vídeo modelo no computador para eu analisar?"**
   - "Sim, vou passar o caminho" → peça o caminho completo. Dica para o usuário: no Explorador do Windows, clique com o botão direito no arquivo → **Copiar como caminho** e cole aqui. Aspas no começo e no fim podem ficar.
   - "Não tenho"
   Confira se o arquivo existe (`ffprobe`). Se o caminho tiver espaço ou acento, use aspas.

## Rodada 2 — conteúdo
4. **"Qual é o nicho do canal?"** (ex.: curiosidades, finanças, história, saúde, tecnologia, infantil, motivacional, true crime leve, ciência, esportes…)
5. **"Já tem o tema deste vídeo?"** — "Tenho tema" / "Proponha temas para mim"
6. **"Qual a duração?"** — 60 s / 3 min / 8–10 min / outro

## Rodada 3 — idioma e voz
7. **"Em que idioma?"**
   - Um idioma só (qual?)
   - **Multilíngue**: lista de idiomas (ex.: pt-BR, en-US, es-MX, de-DE). Um vídeo por idioma, mesmas cenas.
8. **"Como quer a voz?"**
   - Grátis online — edge-tts (vozes neurais, 70+ idiomas, várias vozes no mesmo vídeo, sem chave)
   - Grátis no computador — Kokoro (offline; inglês, espanhol, francês, italiano, português, japonês, chinês, hindi)
   - ElevenLabs (melhor qualidade; precisa da chave DA PESSOA no `.env`)
   - DarkPlanner (multivoz; precisa da chave DA PESSOA no `.env`)
   - Já tenho o áudio (coloco o MP3/WAV na pasta `Audio`)

## Rodada 4 — entrega
9. **"Como fazer a thumbnail?"**
   - Codex gera a imagem (precisa do Codex instalado e logado)
   - Me dê um prompt pronto (para usar no gerador de imagem que eu já uso)
   - Busque referências na web e monte a partir dos quadros do vídeo
10. **"Qual o nome do canal?"** (se não tiver, proponha 5 nomes curtos e únicos)

## Arquivo `canal/perfil.json`
```json
{
  "nomeCanal": "",
  "nicho": "",
  "formato": { "largura": 1920, "altura": 1080, "fps": 30, "rotulo": "16:9" },
  "referencia": { "url": "", "videoModelo": "" },
  "idiomas": ["pt-BR"],
  "duracaoAlvoSegundos": 480,
  "voz": { "provedor": "edge|kokoro|elevenlabs|darkplanner|proprio" },
  "thumbnail": "codex|prompt|web",
  "criadoEm": "AAAA-MM-DD"
}
```
Depois de gravar, atualize `config/canal.json` (`nomeCanal`, `idioma`, `nicho`, `formatoPadrao`) para os projetos novos já nascerem no formato certo.
