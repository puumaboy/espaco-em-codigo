# Direção de cena para finanças

O kit original WillianIA transforma uma explicação em ação dentro de um cenário 3D low-poly. A narração e seus tempos definem as cenas. O storyboard controla objetos, personagem, câmera, animações e legendas. Na adaptação, o objeto principal pode ser um saldo, um carrinho de compras ou uma dívida. O efeito precisa ser visível junto da frase que o explica.

## Vocabulário visual

O padrão atual combina **palco 3D e motion editorial 2D**, conforme `motion-3d-2d.md`. O pedido por linguagem After Effects/VoxStage não autoriza eliminar o 3D. Alinhe os destaques às palavras efetivamente faladas, preservando a continuidade entre linhas complementares. A legenda integral segue os tempos originais do SRT; os destaques têm seus próprios tempos dentro desses blocos.

Escolha o objeto a partir da fala, não a partir de uma associação genérica com finanças. Gráfico é um recurso opcional e só entra quando houver dados numéricos no roteiro que ele possa representar com fidelidade. Escreva os números no gráfico. Para um valor isolado, prefira um documento ou uma tela. Sem dados, use a ação concreta descrita: conferir um relatório, pagar uma conta, ajudar um familiar ou guardar dinheiro. Nunca use barras ou curvas apenas como decoração.

| Tema | O que se move e muda | Como montar com o catálogo |
|---|---|---|
| Orçamento e gastos invisíveis | Parte da renda passa para despesas e o saldo que sobra fica visível. | Fichas de `forma` em cilindro, bandejas de `forma` em caixa e etiquetas curtas. Desloque as fichas com `movimentos` e revele o total com `aparece`. |
| Preço e poder de compra | O preço unitário muda e a mesma quantia passa a levar menos unidades. | Faça o balcão e as embalagens com `forma`. Mantenha o dinheiro em quadro e retire apenas as unidades que deixam de caber no orçamento. |
| Parcelas e juros | Fatura, cartão, pagamentos e custo dos juros acompanham os valores da fala. | Se todos os valores necessários estiverem no roteiro, barras podem comparar os componentes com a mesma escala e valores visíveis. Sem esses dados, use faturas, documentos e movimentação de pagamentos, sem inventar taxas ou alturas. |
| Reserva e imprevistos | Fichas entram aos poucos, depois parte delas cobre uma despesa simulada. | Use `caixa_madeira` ou uma bandeja de `forma` com moedas. Mostre o depósito e a retirada com trajetórias distintas. |
| Negócio e margem | A receita entra, os custos saem e o resultado aparece. | Separe as fichas em bandejas. Use `esteira` apenas quando fizer parte do negócio mostrado. Identifique a unidade e o período. |
| Dois cenários de investimento | O mesmo ponto de partida segue os resultados e hipóteses informados no roteiro. | Use gráfico somente quando os dados permitirem a comparação, com valores, escala comum, aportes, prazo e custos. Sem dados, mostre o mecanismo com depósitos e documentos, sem sugerir uma rentabilidade numérica. |

### Composição

- **Ambiente**. Use `interior` para compras e orçamento, `cidade` para comércio e contexto econômico. Comece com o local reconhecível, aproxime para o detalhe e abra espaço para a consequência.
- **Elenco**. O perfil inicial usa `mulher` como guia, `homem` como personagem do cotidiano e `engenheira` para participações técnicas. Repita roupas e cores entre cenas.
- **Cores**. Azul-petróleo `#17354A` para bases, verde `#2E9D75` para saldo ou itens disponíveis, dourado `#F1C550` para dinheiro e terracota `#D3654C` para saída ou custo. Use posição e rótulos para que a leitura também funcione sem distinguir as cores.
- **Animação**. Combine pelo menos dois tipos por cena. Por exemplo, fichas atravessam o balcão (`movimentos`), itens entram ou saem (`aparece`/`some`/`anim`) e o personagem aponta (`point`). Câmera e fala conduzem o olhar.
- **Composição de objetos**. Monte moedas, etiquetas, cartões e barras com `forma`, como no exemplo. Confira `catalog/RESUMO.md` para os nomes aceitos pelo motor.

## Pesquisa e conferência de números

1. Registre país, moeda, data de referência e unidade de cada dado. No caso de taxa, anote período, base de cálculo e a distinção entre valores nominais e reais quando relevante.
2. Para informações atuais, busque fontes primárias do país e registre o link e a data em `ideia.md`. Exemplos de instituições por mercado são IBGE, Banco Central e CVM no Brasil, Destatis e Bundesbank na Alemanha, INSEE e Banque de France na França, GUS e NBP na Polônia, ČSÚ e ČNB na Tchéquia.
3. Identifique números criados para explicar uma conta como **simulação** ou **exemplo ilustrativo**. Declare as hipóteses e refaça as contas. Ao comparar, mantenha constantes as variáveis que a narrativa disser que são iguais.
4. Faça coincidir roteiro, texto em tela e legenda. Ao mudar de idioma, adapte moeda e convenções do país e gere novos tempos para a narração traduzida.
5. Explique consequências, limites e riscos quando forem parte do assunto. Use linguagem educativa e evite prometer ganhos, recomendar produtos para uma pessoa específica ou tratar uma projeção como resultado certo.

## Perfis de idioma

O perfil inicial é Brasil (`pt-BR`, `BRL`). Se o vídeo for para outro canal, registre o perfil em `ideia.md` e use o idioma no roteiro, nas legendas e na postagem. Use a moeda aplicável ao tema e confirme o suporte da voz e do alinhador antes de renderizar.

| Mercado | Idioma | Moeda de referência |
|---|---|---|
| Brasil | `pt-BR` | `BRL` |
| Alemanha | `de-DE` | `EUR` |
| França | `fr-FR` | `EUR` |
| Polônia | `pl-PL` | `PLN` |
| Tchéquia | `cs-CZ` | `CZK` |

## Composição horizontal

Use 1920×1080 a 30 fps. O quadro pode distribuir o personagem de um lado e o processo financeiro do outro, ou acomodar comparações lado a lado. Reserve espaço para os textos acima da ação e para a legenda em 84% da altura. Confira cada cena em 960×540 antes do render final.
