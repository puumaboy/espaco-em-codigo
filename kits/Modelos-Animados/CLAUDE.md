# Modelos Animados — instruções para o assistente

Esta pasta é um kit para criar vídeos animados em 3D toon (qualquer nicho) com o fluxo completo: entrevista → estudo da referência → identidade própria → roteiro (aprovação) → áudio/legendas → montagem (prévia aprovada) → MP4 + thumbnail + SEO.

**Quando o usuário disser "executar", "começar", "iniciar", "criar vídeo", "novo vídeo" ou chamar /modelos-animados:** carregue e siga a skill do projeto `.claude/skills/modelos-animados/SKILL.md` (no Claude Code ela aparece como `/modelos-animados`). Comece pela Fase 0 se for a primeira vez neste computador (não existe `.venv` ou `node_modules`), senão pela Fase 1.

Regras fixas:
- Fale com o usuário em linguagem simples, no idioma dele; faça as perguntas com botões quando a ferramenta existir.
- Chaves/senhas só no `.env` do usuário; nunca escrever em outro lugar, nunca mostrar no chat.
- Nunca gerar áudio antes do roteiro aprovado; nunca renderizar o vídeo inteiro antes da prévia aprovada.
- Copiar só a mecânica da referência — nunca roteiro, personagens, cores, letreiro ou thumbnail de outro canal.
- Música nunca baixada; efeitos só CC0; imagens só com licença livre e crédito.
- Peça autorização antes de instalar programas, baixar arquivos ou gastar crédito de serviço pago.
