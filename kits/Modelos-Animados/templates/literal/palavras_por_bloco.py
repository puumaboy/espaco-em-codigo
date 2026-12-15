# Lista o SRT bloco a bloco com o instante de cada palavra — é a "partitura" para escrever as tomadas.
# Uso (na pasta do projeto): python fonte/palavras_por_bloco.py [de_bloco] [ate_bloco]
import json, sys
from collections import defaultdict
from pathlib import Path
P = Path(__file__).resolve().parent.parent
pal = json.loads((P / 'palavras.json').read_text(encoding='utf-8'))
pal = pal if isinstance(pal, list) else pal['palavras']
a = int(sys.argv[1]) if len(sys.argv) > 1 else 1
b = int(sys.argv[2]) if len(sys.argv) > 2 else 10 ** 6
d = defaultdict(list)
for x in pal: d[x['bloco']].append(x)
for n in sorted(d):
    if a <= n <= b:
        print(f"{n:>3} " + ' '.join(f"{x['palavra']}@{x['inicio']:.1f}" for x in d[n]))
