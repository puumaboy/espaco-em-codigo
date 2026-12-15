# Anti-retrabalho — acertar antes do render

O erro mais caro é o vídeo pronto em que **a fala diz uma ação e a imagem não mostra** (a pessoa "pega o bilhete" e o bilhete não aparece; "a nota é 7" e não se vê a nota). Também caro: objeto nas costas do personagem, grupo de costas para quem fala, prop esquecido em cena, câmera cortando cabeça. Por isso: conferir **por trecho, logo depois de escrever o trecho**, e nunca começar o seguinte com falha aberta.

## Trava 1 — Mapa de cobertura antes de escrever câmera
`fonte\cobertura.md`:
| tempo | fala (resumo) | O QUE TEM QUE APARECER | como (asset/ação/plano) | asset existe? |
|---|---|---|---|---|
Ações que sempre exigem prova física: objeto que entra/sai (bolso, entrega, devolução); número/nota/resultado; toque entre personagens; algo que suja/quebra/cai; o que o personagem olha (tem que estar no quadro). "Não existe" → criar o asset ANTES da decupagem.

## Trava 2 — Regras de encenação
1. Quem fala: de frente ou 3/4 para a câmera. Grupo olha para o foco da cena.
2. Objeto nas mãos fica na frente/ao lado do corpo, nunca nas costas, nem tapando o rosto.
3. Prop de momento tem início E fim (aparece na fala que o cita, some quando o assunto acaba). Placa que "aparece" na fala não pode existir antes.
4. Ação narrada ganha plano de detalhe (0,5–1,5 s) no instante da fala.
5. Deitado (cama, maca, chão): alinhado ao móvel, sem atravessar nem flutuar.
6. Algo que "atravessa na frente" cruza perpendicular ao olhar e o personagem reage.
7. Objeto em movimento: câmera que SEGUE o objeto.
8. Câmera nunca dentro de objeto/personagem; close com o rosto inteiro.
9. Mesmo enquadramento de close no máximo 2× por minuto; variar ângulo nos diálogos.

## Trava 3 — Conferência fala → imagem (antes do render)
`PY tools\cobertura.py projects\<p> <Roteiro\roteiro.txt> [--de A --ate B]` → folhas com o quadro do meio de cada fala + a fala + "MOSTRAR: <direção de cena>".
Revisão dupla: você lê todas as folhas e, se houver Codex, ele revisa as mesmas folhas de forma independente (ver [Codex](codex.md)). Corrigir e rodar de novo só a faixa alterada. **Render só com 0 falhas.** Vale também para a prévia.

## Trava 4 — Render por trecho e remendo
Corrigir depois do render só por trecho (`tools\remendar_video.py`), sem refazer o vídeo e sem mexer no áudio.

## Ordem de um dia de produção (meta: 2–3 h do áudio aprovado à entrega)
1. Alinhamento + divisão em 3 atos (5 min).
2. Mapa de cobertura + lista de assets que faltam (15 min) → Codex cria assets em paralelo.
3. Atos escritos (você um, Codex outro, cada um no seu arquivo `fonte\cenas_atoX.py`).
4. Conferência de cada ato assim que fica pronto → corrigir → render do ato em segundo plano.
5. Prévia = primeiro ato renderizado → usuário aprova enquanto o resto anda.
6. Juntar atos + mix, folha final, SEO/thumbnail em paralelo.

## Regras aprendidas
Toda correção que o usuário pedir vira uma linha nova aqui (com data), para não repetir o erro no próximo vídeo.
