# Roteiro — vale para qualquer nicho

O roteiro é o que segura o público. Escreva para ser **visto**: toda frase precisa virar uma ação na tela.

## 1. Ficha do vídeo (topo do `roteiro.txt`)
- **Título** (pergunta, promessa ou contraste) e **promessa** em 1 frase: o que o público vai saber/sentir no fim.
- **Fórmula do canal** (da análise da referência ou criada para o nicho). Exemplos de fórmula:
  - "E se…?" com escalada (algo dobra/cresce a cada etapa até o absurdo);
  - mistério → pistas → revelação;
  - linha do tempo (antes → hoje → futuro);
  - "como funciona" (montar a coisa peça por peça);
  - ranking/lista com virada no fim;
  - história de personagem (problema → tentativas → solução).
- **Escala ou progressão** com marcos concretos (números, datas, lugares) e uma comparação do dia a dia para cada um.
- **Conflito do meio** (quem paga o preço, o que dá errado) e **clímax** (o maior marco usado para resolver algo).
- **Fecho**: volta ao gancho (callback) + pergunta para os comentários + convite para o próximo vídeo.
- Ficção/exagero marcado; nada inventado apresentado como fato. Confira números e fatos em fontes (busca web) e anote as fontes no fim do `roteiro.txt`.

## 2. Estrutura (ajuste à duração)
| Bloco | Tempo (vídeo de 8–10 min) | Shorts (60 s) |
|---|---|---|
| Gancho: o pico, um fracasso engraçado ou a pergunta + imagem forte | 0–20 s | 0–3 s |
| Cartão-título / promessa | 20–25 s | — |
| Ponto de partida (o "antes", o normal) | ~30 s | 3–10 s |
| Descoberta / primeiros passos (cada passo: marco + situação + reação) | ~2 min | 10–30 s |
| Problema / complicação crescente | ~2,5 min | 30–45 s |
| Clímax | ~1,5 min | 45–55 s |
| Virada / consequência / emoção | ~1,5 min | — |
| Fecho + pergunta + chamada | ~30 s | 55–60 s |

## 3. Regras de escrita
- Frases curtas e faladas (6–10 palavras). Uma informação por frase. Ponto final é pausa.
- **Número sempre com comparação concreta** logo depois ("400 kg — o peso de um piano de cauda").
- Números e siglas **por extenso, como se fala** no idioma do vídeo (a voz lê errado "R$ 1.500" ou "km/h").
- Setup → realidade → punchline. Padrão de três com quebra. Humor pontual (1 piada a cada ~20–30 s se o tom permitir).
- Diálogo: falas de personagem curtas (1–8 palavras), cada um com seu jeito. No máximo ~25 % do texto em diálogo.
- Cada frase **filmável**. Direção de cena entre colchetes no `roteiro.txt` (não vai para a voz).
- **Pausas de ação** (onde a cena acontece sem fala): marque no `roteiro_tts.txt` em linha própria `(pausa 1.5s)` depois de piada/ação, `(pausa 2s)` antes de revelação, `(pausa 3s)` depois do título; no `roteiro.txt`, escreva o que acontece: `[AÇÃO 2s: a caixa abre e voam papéis]`.
- Proibido: copiar falas/bordões da referência, piadas ofensivas, violência gráfica, marcas reais em tom negativo, promessas enganosas (saúde/dinheiro).

## 4. Arquivos
`Roteiro\roteiro.txt` (para o usuário ler)
```
# FICHA …
## BLOCO 2 — Primeiro passo   [HUD: PASSO 1 · 10 %]
[Cozinha. Beto encara a geladeira.]
NARRADOR: Passo um.
BETO: Isso não vai dar certo.
[AÇÃO 1.5s: a porta da geladeira cai]
```
`Roteiro\roteiro_tts.txt` (para a voz; só falas)
```
NARRADOR: Passo um.
BETO: Isso não vai dar certo.
(pausa 1.5s)
```
Regras do TTS: uma fala por linha `LOCUTOR: texto`; nomes de locutor em MAIÚSCULAS, iguais aos de `canal\vozes.json`; chamados repetidos ("Beto! Beto!") em linhas separadas com `(pausa 0.7s)` entre eles; marcas de interpretação entre colchetes no início (`[sussurrando]`) só se o provedor aceitar — senão o script remove.
`Roteiro\vozes.txt`: perfil de cada voz (idade, timbre, ritmo) e a voz escolhida em cada provedor/idioma.

## 5. Ritmo antes de mostrar
`python -I tools\ritmo.py roteiro Roteiro\roteiro_tts.txt` → palavras, duração prevista, pausas por minuto. Compare com as metas de `canal\analise-referencia.md` (ou as padrão: ~1,8–2,1 palavras/s com pausas; 4–9 pausas ≥ 1,2 s por minuto; nenhum trecho corrido > 30 s). Ajuste o tamanho para bater a duração pedida.

## 6. Checklist (mostre marcado ao usuário)
- [ ] Gancho nos primeiros 5 s (Shorts: 2 s) e promessa até 25 s.
- [ ] Cada marco: número + comparação + situação filmável + reação.
- [ ] Algo novo a cada 20–30 s (piada, revelação, virada, número).
- [ ] Clímax usa algo plantado antes; fecho faz callback do começo.
- [ ] Pergunta para os comentários + chamada para o próximo vídeo.
- [ ] Fatos conferidos (fontes no fim); exageros marcados.
- [ ] Nada copiado da referência.

## 7. Multilíngue (só depois do idioma principal aprovado)
Para cada idioma: `Roteiro\<idioma>\roteiro_tts.txt` **adaptado** (piadas, unidades, moedas, exemplos locais; números por extenso naquele idioma), mesmas marcações de pausa e mesmos locutores. Mostre ao usuário o texto de cada idioma com a tradução de volta para o idioma dele, para conferir o sentido.
