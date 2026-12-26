# Histories Ocultas Studio: resumo completo do projeto

Canal: **Histories Ocultas** (true crime e mistério, PT-BR). Este projeto transforma um **roteiro em `.md`** e uma **narração `.mp3` feita pelo dono do canal** em vídeo MP4, tudo em código. Nunca se gera voz aqui: a narração é sempre do usuário.

Branch de trabalho: `claude/awesome-maxwell-lnuiwp` (repo `puumaboy/espaco-em-codigo`). Sem PR, a menos que o usuário peça.

---

## 1. Regras fixas

- Entrada: roteiro `.md` + `.mp3` do usuário. A voz do usuário nunca é alterada nem gerada.
- **Proibido:** fotos de pessoas reais, reprodução de obras reais, personagens conhecidos, marcas. Pessoas reais só como silhueta ou boneco sem rosto.
- Fatos conferidos, com fonte anotada no roteiro (`fonte:`). O que não foi confirmado fica marcado **[CONFIRMAR]**.
- Legenda: amarelo `#FFD83A` com contorno preto grosso, maiúsculas, Inter 900.
- Vinheta de abertura de 3 s (papel envelhecido, moldura dupla, "HISTORIES OCULTAS" em Abril Fatface, subtítulo "histórias reais que quase ninguém conta").
- Selo "DEIXE O LIKE!" só em vídeos longos (canto superior direito, ~6 s).
- Trilha original sintetizada, com sidechain, nível ~0,16. Áudio final em −14 LUFS.
- Narrativa: fato mais absurdo primeiro, algo novo na tela a cada 2–3 s, reviravolta no fim, final em loop, sem "obrigado por assistir" e sem pedido de inscrição.
- Sempre: **prévia (folha de contato) primeiro, depois PARAR e esperar aprovação** antes do render completo.

## 2. Os três modelos

| Modelo | Formato | Estado |
|---|---|---|
| **3 · Sobreviventes Impossíveis** | vertical 1080×1920, 45–90 s, canvas 2D, bonecos de cabeça redonda, legenda palavra por palavra | **Pronto e testado** (estilos `cartoon` e `vintage`) |
| **2 · Arquivo Aberto** | 16:9 1920×1080, documentário: fotos sépia coladas numa mesa, etiqueta de máquina de escrever, carimbo, grão | **Pronto e testado** (prévia de 20 s) |
| **1 · Caso 3D** | three.js, 16:9 longo ou vertical curto | **Não iniciado** |

## 3. Estrutura de pastas (`historiesocultas-studio/`)

- `Makefile`: `make setup`, `make video`, `make final`.
- `common/`: `align.py` (Whisper + alinhamento), `music.py`, `render.mjs`, `page.html`, `engine.js` (`renderFrame(t)`), `vinheta.js`, `subs.js`, `like.js`, `contact_sheet.py`, `meta.py`.
- `models/sobreviventes/`: `model.js`, `config.json`, `README.md`, `exemplo/` (roteiro + mp3 de 20 s).
- `models/arquivo-aberto/`: `model.js`, `config.json`, `README.md`.
- `imagens/theranos/`: 16 fotos geradas pelo usuário (`01_gota` … `16_tubos`) + `index.json`.
- `roteiros/theranos/roteiro.md`: versão curta (~6 min, 14 cenas).
- `roteiros/theranos-25min/roteiro.md`: versão longa (31 cenas, ~2.131 palavras ≈ 14 min).
- `out/` (não versionado): prévias e vídeos finais.

## 4. Como funciona o pipeline

1. **`make video MODEL=<modelo> AUDIO=<mp3> SCRIPT=<roteiro.md> [LONGO=--longo]`**: alinha o mp3 ao roteiro com faster-whisper ("small", int8), gera a prévia e a **folha de contato**, e **para**.
2. Aprovada a prévia: **`make final`**: renderiza as cenas em partes (Chromium headless + Playwright, quadros JPEG, determinístico por `window.renderFrame(t)`), junta com ffmpeg, mixa a trilha e normaliza (`loudnorm` −14 LUFS), libx264 crf20, AAC 160k, 30 qps, yuv420p.
3. Gera `publicacao.md`: título em MAIÚSCULAS, descrição do YouTube, tags, descrição do TikTok, categoria (Educação, não para crianças) e prompt de capa vertical 9:16 estilo Netflix.

Formato da cena no roteiro:
- Sobreviventes: `## cena: nome | bg=… | acao=… | humor=… | extra=… | cam=… | rotulo=… | carimbo=… | manchete=…`
- Arquivo Aberto: `## cena: nome | foto=a,b,c | rotulo=x / y / z | carimbo=TEXTO | cam=in|out|esq|dir`. A lista de fotos alterna a cada frase (plano novo a cada frase). O carimbo aparece no 1º plano da cena.

Máquina de render: 4 CPUs, sem GPU. Estimativa (não medida) para 25 min: cerca de 1 h.

## 5. Caso em produção: Theranos (vídeo longo, 16:9)

- Roteiro curto do usuário (~6 min) preservado em `roteiros/theranos/`.
- Roteiro longo em rascunho: 15 capítulos, hoje ~14 min. Para chegar a 25 min faltam capítulos pesquisados (como funcionam laboratórios clínicos e a regulação, cultura "fake it till you make it" do Vale do Silício, pacientes afetados e resultados anulados, imprensa e advogados, linha do tempo 2003–2023).
- Fatos verificados na web: documentário *You Can See Everything* (A24); Safeway (~US$ 350 mi, acordo encerrado em 2015); Walgreens (set/2013); capa da Fortune (jun/2014); SEC (mar/2018); veredito de jan/2022 (4 culpado, 4 inocente, 3 sem decisão); sentença de 135 meses + 3 anos de liberdade supervisionada; Balwani culpado em 12/12.
- **Ainda [CONFIRMAR]:** pena de Balwani, restituição de US$ 452 mi, data de entrada na prisão (30/mai/2023), números do protótipo Edison (240/15), 30% de falhas no controle de qualidade, data de dissolução, detalhes das pressões sobre denunciantes, entrada de Balwani em 2009.
- Removido por não ser confirmado: "34 dias", "Theranos 2.0" e a citação "por que eu enganaria você?".

## 6. Imagens

- **16 recebidas e aprovadas** (laboratório, gota de sangue, aparelho, tubos, escritório, farmácia, supermercado, sala de conselho, silhueta, jornal, documentos, corredor à noite, tribunal, fachada do tribunal, corredor e cela de prisão). Reduzidas para 1920×1080; moldura branca da foto do supermercado cortada.
- Observação: o jornal (`06`) tem texto borrado, mas algumas palavras saem legíveis ("WASHINGTON", "LONDON"). É genérico, mas vale conferir.
- **24 prompts novos enviados** (nº 17 a 40: quarto universitário, campus, garagem de startup, quadro branco, microscópio, centrífuga, pipetas, corredor de farmácia, fachada de supermercado, contrato, dinheiro, palco, gráfico no notebook, estacionamento, envelope, triturador, pilha de contratos, laudos anulados, sala de espera, mesa de provas, júri vazio, martelo, escadaria à noite, presídio por fora). Aguardando o usuário gerar e enviar. Estilo: prefixo "vintage archival photograph…, 16:9, no text, no logos, no faces".

## 7. Pendências (ordem sugerida)

1. Usuário decide: vídeo de **14 min** (texto atual) ou **25 min** (estender com capítulos pesquisados e fontes).
2. Usuário resolve os itens `[CONFIRMAR]` e **grava a narração em mp3** (ElevenLabs, voz dele).
3. Usuário gera as imagens 17–40 e envia.
4. Rodar `make video MODEL=arquivo-aberto … LONGO=--longo`, revisar a folha de contato, aguardar aprovação e só então `make final`.
5. Mapa, gráfico de valor da empresa e contador de números no Arquivo Aberto (ainda não feitos).
6. Construir o **Modelo 1 (Caso 3D)** com README e exemplo de 20 s.
7. Testar o selo "DEIXE O LIKE!" e ouvir a trilha com sidechain (ainda não verificados de ouvido).
8. Ambiente da sessão: o script de setup do ambiente "Padrão" falha (exit 127; o conteúdo é um texto de SKILL.md colado). O usuário precisa apagá-lo nas configurações do ambiente.

## 8. Histórico resumido

- **Fase A:** vários skills instalados; short da Juliane Koepcke (queda do voo LANSA 508, 24/12/1971) em estilo Dossier (rejeitado) e depois em cartoon SVG com Remotion, entregue como `VintageDossier-Pack/99-exports/juliane-koepcke-toon.mp4` (1080×1920, 65 s, voz do usuário inalterada, legenda corrigida).
- **Fase B:** prompt mestre do "historiesocultas-studio". Construídos o `common` e o Modelo 3 (testado com 20 s). O usuário disse "Isso não é vintage" e escolheu o visual **"como o vídeo do Dossiê vintage"** (mesa com fotos coladas, etiquetas e carimbos). Chegou o roteiro da Theranos; surgiram novos fundos (escritório, tribunal, jornal, prisão), 16:9 e o Modelo 2 com fotos reais geradas pelo usuário.

## 9. Compromissos do assistente

- Não gerar voz no ElevenLabs.
- Não afirmar que ouviu o áudio.
- Rotular ilustrações como "ilustração".
- Não inventar fatos; marcar o que falta confirmar.
- Fazer commit e push só na branch acima, sem MP4 nem saídas de render.
