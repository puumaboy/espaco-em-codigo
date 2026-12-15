# Trabalhando junto com o Codex (opcional)

Se `codex --version` responder, o Codex pode trabalhar em paralelo. Ele usa a conta/assinatura DO USUÁRIO (login próprio do Codex) — nada de chave neste kit.

Chamada padrão (prompt por arquivo, sem interação):
```
codex exec --skip-git-repo-check -C "<KIT>" -s workspace-write - < projects\<p>\fonte\_pedido_<tarefa>.md > projects\<p>\fonte\_codex_<tarefa>.log 2>&1
```
Rode em segundo plano e continue o seu trecho. Se o usuário tiver um modelo preferido no Codex, acrescente `-m <modelo>`.

## Boas tarefas para o Codex
1. **Assets novos** do nicho (`assets\scenery\<nicho>_<slug>.js`): no pedido, liste cada objeto com id, tamanho em metros, cores HEX da paleta, partes animáveis e `params`; peça para rodar `npm run catalog` e `node tools\check.mjs` no fim.
2. **Um ato do vídeo** (`fonte\cenas_atoB.py`): passe o trecho do mapa de cobertura, as regras de `producao.md`/`anti-retrabalho.md`, os helpers disponíveis e a faixa de tempo. Ele mexe SÓ no arquivo dele.
3. **Revisão independente** das folhas de `tools\cobertura.py`: anexe cada folha com `-i <png>` e peça a lista de falhas no formato `tempo | fala | o que falta | gravidade`.
4. **Thumbnail** com o gerador de imagem (ver thumbnail-e-seo.md).
5. **SEO e créditos** a partir do roteiro e dos tempos reais.

## Regras
- Cada um escreve só nos seus arquivos; nunca os dois no mesmo arquivo.
- O pedido diz o que é "pronto" (comando de checagem que tem que passar).
- Confira o resultado (diff, checagem, imagem) antes de usar — o relatório dele não é prova.
- Nunca mande chaves, senhas ou dados pessoais no pedido.
