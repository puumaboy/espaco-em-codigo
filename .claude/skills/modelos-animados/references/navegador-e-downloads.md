# Navegador, pesquisa e downloads

Quando o assistente precisa da internet: estudar o canal de referência, conferir fatos/números do roteiro, achar imagens de referência ou baixar efeitos sonoros livres.

## Qual navegador usar
- **App Claude (desktop), aba Code**: já tem navegador embutido — não precisa instalar nada.
- **Claude Code no terminal ou VS Code**: instale a extensão **Claude** no Google Chrome (Chrome Web Store, publicada pela Anthropic), entre com a mesma conta do Claude e, no Claude Code, ative a integração com o Chrome (comando `/chrome`, ou iniciar com `claude --chrome`). Se o comando não existir, atualize o Claude Code (`claude update`). Sem extensão, o assistente ainda consegue ler páginas com a busca/leitura web normal.
- **Codex**: use a busca web dele (em versões recentes, iniciar com `codex --search`).

O assistente deve pedir para o usuário fazer login quando um site exigir — nunca digitar senha por ele.

## O que pode ser baixado
| Pode | Não pode |
|---|---|
| Efeitos sonoros **CC0** (Freesound com filtro CC0: `tools\baixar_sfx_cc0.py`) | Música de qualquer lugar (a trilha é sempre a original do kit) |
| Imagens com licença livre (Wikimedia Commons, Pexels, Pixabay, Unsplash) + crédito | Thumbnails, personagens ou trechos de vídeo de outros canais para usar no vídeo |
| Dados e fatos de fontes confiáveis (anotar a fonte) | Qualquer coisa que peça login/pagamento sem o usuário aprovar |
| Metadados do canal de referência (títulos, views) para estudo | Arquivo executável de site desconhecido |

Antes de baixar qualquer arquivo: diga ao usuário o nome, a origem e o tamanho e espere o "pode".
Tudo baixado vai para uma pasta própria (`canal\_estudo\`, `sfx\<categoria>\` ou `videos\...\Referencias\`) e a licença/fonte é anotada (`CREDITOS`).

## Ferramentas opcionais
- `yt-dlp` (`pip install yt-dlp` no `.venv`): lista vídeos de um canal sem baixar (`--flat-playlist -J`). Baixar vídeo de terceiros só para estudo privado, se o usuário pedir e os termos do site permitirem; nunca reutilizar no vídeo.
