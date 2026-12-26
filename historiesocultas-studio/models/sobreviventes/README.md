# Sobreviventes Impossíveis (Short 1080×1920, 45–90 s)
Animação 2D em canvas: bonecos de cabeça redonda e corpo simples, cenários de cor chapada, zoom/panorâmica suaves, legenda palavra a palavra centralizada acima da parte baixa.

Chaves de cena: `bg` (por-do-sol tempestade selva riacho cabana lab copa close noite), `acao` (parado cai anda deitado corre aponta segura), `humor` (calmo medo triste decidido surpreso feliz), `extra` (aviao assentos fumaca morcego chuva raio@seg velocidade sol), `cam` (in out esq dir tremor), `n`, `x`, `y`, `esc`, `riscos=1`.

Exemplo (20 s, renderiza em cerca de 30 s):
`make video MODEL=sobreviventes AUDIO=models/sobreviventes/exemplo/narracao.mp3 SCRIPT=models/sobreviventes/exemplo/roteiro.md` e depois `make final`.

Cenários novos (desenhados em código, sem imagens): `bg=escritorio`, `bg=tribunal`, `bg=prisao`, `bg=jornal` (com `manchete=Texto`; jornal genérico "O DIÁRIO", marcado como ilustração).
`semrosto=1` desenha pessoas reais como manequins sem rosto.
