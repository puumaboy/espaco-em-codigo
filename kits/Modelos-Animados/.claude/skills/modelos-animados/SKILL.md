---
name: modelos-animados
description: Assistente que cria vídeos animados em 3D toon (bonecos, cenários low-poly, câmera viva, infográficos 2D, trilha e efeitos) para QUALQUER nicho, do zero ao MP4 + thumbnail + SEO. Faz perguntas (formato 16:9 ou 9:16, canal de referência, vídeo modelo no computador, nicho/tema, idioma ou multilíngue, duração, voz, thumbnail), analisa a referência sem copiá-la, cria uma identidade visual própria, escreve o roteiro e ESPERA aprovação, gera áudio e legendas, monta, mostra prévia e entrega. Usar quando o usuário disser "executar", "começar", "criar vídeo", "novo vídeo", "modelos animados" ou chamar /modelos-animados.
---

# Modelos Animados — assistente de vídeo animado para qualquer nicho

Pasta do kit = a pasta onde este arquivo está, três níveis acima (`<KIT>`; tem `engine/`, `assets/`, `tools/`).
Use sempre caminhos absolutos dentro de `<KIT>`. Fale com o usuário em linguagem simples, no idioma dele.

**Regras que valem o tempo todo**
1. **Nunca copiar ninguém.** Do canal/vídeo de referência copiamos só a MECÂNICA (ritmo, estrutura, tipo de gancho, densidade de som). Roteiro, personagens, nomes, cores, fontes, bordões, vinhetas e thumbnails têm que ser NOSSOS e diferentes. Veja [análise da referência](references/analise-referencia.md).
2. **Chaves e senhas**: só no arquivo `<KIT>\.env` do próprio usuário (modelo: `.env.example`). Nunca escrever chave em outro arquivo, no chat, em log ou em URL. Nunca pedir a senha de nada.
3. **Duas paradas obrigatórias**: (a) roteiro aprovado ANTES de gerar áudio (áudio pago gasta crédito); (b) prévia aprovada ANTES do vídeo inteiro.
4. **Direitos**: efeitos sonoros só CC0/licença livre (créditos em `sfx\CREDITOS.md`); **música nunca baixada** da internet — a trilha é sempre a original sintetizada por `tools\som_dz.py`; imagem da web só com licença livre e crédito.
5. Tudo que for entregue fica em `<KIT>\videos\<AAAA-MM-DD>-<slug>\` (`Roteiro\`, `Audio\`, `Postar\`). Projeto de render em `<KIT>\projects\<slug>` (multilíngue: `<slug>-<idioma>`).
6. Ao terminar, apagar temporários (`_partes_*`, quadros de auditoria, rascunhos). Vídeos e áudios: só apagar perguntando.

## Fase 0 — Preparar o computador (só na primeira vez)
Siga [instalação](references/instalacao.md): conferir Node 22+, FFmpeg, Python 3.11+, Chrome/Edge; rodar `instalar.ps1`; baixar a biblioteca de efeitos CC0; e — se o usuário quiser que o assistente pesquise ou baixe coisas da internet — instalar/conectar a extensão do navegador ([navegador e downloads](references/navegador-e-downloads.md)). Rodar `node tools\check.mjs` e só seguir com "Tudo certo".

## Fase 1 — Entrevista (perguntas, uma rodada de cada vez, com AskUserQuestion)
Faça as perguntas de [entrevista](references/entrevista.md) e grave as respostas em `<KIT>\canal\perfil.json` (formato lá). Ordem:
1. **Formato**: horizontal 16:9 (1920×1080) ou vertical 9:16 (1080×1920).
2. **Canal de referência**: URL do canal/vídeo do YouTube, ou "não tenho canal de referência".
3. **Vídeo modelo no computador**: caminho do arquivo no Windows (ex.: `C:\Users\Nome\Videos\modelo.mp4`), ou "não tenho".
4. **Nicho e tema**: o assunto do canal; "já tenho tema" ou "proponha temas".
5. **Idioma**: um idioma ou **multilíngue** (o mesmo vídeo em vários idiomas, cada um com voz nativa).
6. **Duração** do vídeo (ex.: 60 s, 3 min, 8–10 min).
7. **Voz**: grátis online (edge-tts, multilíngue), grátis no PC (Kokoro), ElevenLabs (chave própria), DarkPlanner (chave própria) ou "já tenho o áudio".
8. **Thumbnail**: feita pelo Codex (gerador de imagem), prompt pronto para outra ferramenta, ou buscar referências na web.
Se já existir `canal\perfil.json` de uma sessão anterior, mostre o resumo e pergunte só o que muda.

## Fase 2 — Estudo da referência (se houver URL ou vídeo modelo)
Siga [análise da referência](references/analise-referencia.md): medir ritmo (palavras/s, pausas, tomadas por minuto, mudanças na tela), estrutura do roteiro, tipo de gancho, densidade de som e padrão de thumbnail/título. Resultado em `canal\analise-referencia.md` com duas colunas: **mecânica que vamos usar** × **cara deles que NÃO vamos usar**. Mostre um resumo de 5–8 linhas ao usuário.

## Fase 3 — Identidade própria (uma vez por canal) → mini-PARADA
Siga [identidade visual](references/identidade-visual.md): paleta de 5 cores, fonte, estilo dos bonecos, elenco fixo (nomes, roupas, cores, jeito de falar), cenários-base e o "objeto-assinatura" do canal. Grave em `canal\identidade.json`. Renderize um teste de 10 s (boneco + cenário + cartão 2D) e mostre. Ajuste até o usuário gostar. Nada de usar a paleta/elenco de outro canal.

## Fase 4 — Tema e roteiro → PARADA 1
1. Tema: se o usuário não tiver, proponha 5 (título, promessa, por que dá clique, 3 cenas fortes) a partir do nicho e da referência; registre o escolhido em `canal\temas-usados.md` (nunca repetir tema).
2. Escreva com [roteiro](references/roteiro.md) e salve em `videos\<data>-<slug>\Roteiro\`: `roteiro.txt` (leitura, com direção de cena), `roteiro_tts.txt` (só falas `LOCUTOR: texto` + `(pausa Xs)`), `vozes.txt`. Título em `Postar\Titulo.txt`.
3. Rode `python -I tools\ritmo.py roteiro <roteiro_tts.txt>` e mostre: título, duração prevista, estrutura e o roteiro.
4. **Pare e espere "aprovado".** Ajustes: revise e mostre de novo. Multilíngue: só traduza/adapte DEPOIS da aprovação do idioma principal (adaptar piadas e números, não traduzir palavra a palavra).

## Fase 5 — Áudio e legendas (SÓ depois da aprovação)
Siga [áudio](references/audio.md): gerar com o provedor escolhido (um áudio por idioma), conferir com Whisper que a voz leu certo, nivelar o volume, gerar o SRT e o alinhamento por palavra. Se o usuário trouxer o próprio áudio, só gerar/alinhar o SRT.

## Fase 6 — Montagem → PARADA 2 (prévia)
Siga [produção](references/producao.md) + [anti-retrabalho](references/anti-retrabalho.md) + [som](references/som.md).
- Cada frase vira AÇÃO na tela (o que a fala diz, a imagem mostra). Quem fala está em cena e mexe a boca.
- Tomadas vivas: o boneco muda de pose/expressão ou algo entra/cai/abre DENTRO da tomada; câmera sempre com intenção.
- Nada sobreposto (texto sobre rosto, objeto atravessando personagem). Rodar as checagens até 0 erros.
- **Prévia** dos primeiros 60–90 s em `Postar\PREVIA.mp4` → mostrar → só fazer o vídeo inteiro quando o usuário liberar.
- Multilíngue: reaproveitar as mesmas cenas; refazer só tempos (alinhamento do novo áudio), textos 2D e mix por idioma.

## Fase 7 — Entrega
Em `Postar\` (por idioma, sufixo `-<idioma>`): o MP4 final, `thumbnail.png` (+ variações A/B), `SEO.txt` (3 títulos, descrição com capítulos reais, tags ≤ 500 caracteres, 3 hashtags, comentário fixado) e `CREDITOS.txt` (efeitos CC0, vozes, imagens). Veja [thumbnail e SEO](references/thumbnail-e-seo.md). Conferir o MP4 (duração = áudio, resolução certa, volume −14 LUFS) e dizer ao usuário o que foi conferido e o que não deu para conferir.

## Usando o Codex junto (opcional, acelera)
Se o comando `codex` existir, ele pode: gerar a thumbnail (gerador de imagem), escrever assets/cenários novos em paralelo, revisar as folhas de conferência. Modelo de chamada e regras em [Codex](references/codex.md). Cada um mexe só nos SEUS arquivos.
