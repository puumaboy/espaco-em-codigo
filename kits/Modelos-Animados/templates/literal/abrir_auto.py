# Lê o relatório da pré-checagem e põe em fonte/abrir.json as tomadas com texto/personagem cortado (o gerador abre 18 % o enquadramento delas).
# Uso (na pasta do projeto): python fonte/abrir_auto.py   → depois rode produzir.py e a pré-checagem só nessas tomadas (--cenas).
import json
from pathlib import Path
P = Path(__file__).resolve().parent.parent
pb = json.loads((P / 'render' / 'prechecagem' / 'problemas.json').read_text(encoding='utf-8'))
C = json.loads((P / 'storyboard.json').read_text(encoding='utf-8'))['cenas']
ids = sorted({p['cena'] for p in pb if p['tipo'] in ('texto_cortado', 'personagem_cortado')})
f = P / 'fonte' / 'abrir.json'
A = set(json.loads(f.read_text(encoding='utf-8'))) if f.exists() else set()
A |= {round(C[i - 1]['inicio'], 2) for i in ids}
f.write_text(json.dumps(sorted(A)), encoding='utf-8')
print('abrir:', ids, '→', len(A), 'tomadas no total')
print('confira só elas: node tools/prechecagem.mjs projects/' + P.name + ' --cenas ' + ','.join(map(str, ids)))
