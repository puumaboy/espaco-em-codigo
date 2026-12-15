"""Checagem incremental (melhoria 2): roda sobreposição + pré-checagem SÓ nas tomadas que mudaram desde a última checagem aceita.
uso:
  python tools/checar_mudancas.py projects/<proj>            → checa as tomadas novas/alteradas (e gera folhas só delas)
  python tools/checar_mudancas.py projects/<proj> --aceitar  → marca o estado atual como revisado (depois de conferir as folhas)
  python tools/checar_mudancas.py projects/<proj> --tudo     → checa tudo (primeira vez)
Uma tomada "mudou" se o JSON dela, o dos cartões 2D que aparecem nela ou o das vizinhas (corte) mudou.
"""
import hashlib, json, os, subprocess, sys
from pathlib import Path
KIT = Path(__file__).resolve().parent.parent
proj = Path(sys.argv[1]); P = proj if proj.is_absolute() else KIT / proj
sb = json.load(open(P / 'storyboard.json', encoding='utf-8'))
cenas = sorted(sb['cenas'], key=lambda c: c['inicio'])
ed = sb.get('editorial', [])
def h(c, i):
    viz = [cenas[j].get('inicio') for j in (i - 1, i + 1) if 0 <= j < len(cenas)]
    cart = [e for e in ed if e['de'] < c['fim'] and e['ate'] > c['inicio']]
    return hashlib.sha1(json.dumps([c, cart, viz], sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:16]
hs = [h(c, i) for i, c in enumerate(cenas)]
cache_f = P / '.checagem_cache.json'
cache = set(json.load(open(cache_f))) if cache_f.exists() else set()
if '--aceitar' in sys.argv:
    json.dump(sorted(cache | set(hs)), open(cache_f, 'w')); print(f'{len(hs)} tomadas marcadas como revisadas.'); sys.exit()
mud = [i + 1 for i, x in enumerate(hs) if '--tudo' in sys.argv or x not in cache]
print(f'{len(mud)} de {len(hs)} tomadas para checar: {mud[:40]}{" …" if len(mud) > 40 else ""}')
if not mud: sys.exit()
env = dict(os.environ, NODE_OPTIONS='--preserve-symlinks --preserve-symlinks-main')
lista = ','.join(map(str, mud))
r1 = subprocess.run(['node', 'tools/sobreposicao.mjs', str(proj), '--cenas', lista], cwd=KIT, env=env, capture_output=True, text=True)
r2 = subprocess.run(['node', 'tools/prechecagem.mjs', str(proj), '--cenas', lista], cwd=KIT, env=env, capture_output=True, text=True)
GRAVES = ('rotulo_sobre', 'texto_sobre', 'camera', 'objeto_sobre_pessoa', 'corte_sem_mudanca', 'tomada_parada', 'vazia')
linhas = [l for l in (r1.stdout + r2.stdout).splitlines() if any(g in l for g in GRAVES)]
print('\n'.join(sorted(set(linhas))) or 'sem erros graves (texto/objeto sobre personagem, câmera, corte sem mudança)')
print('folhas: ' + str(P / 'render' / 'prechecagem') + '  → confira e rode com --aceitar')
