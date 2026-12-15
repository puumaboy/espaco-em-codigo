"""Conferência FALA → IMAGEM (anti-retrabalho, 10/11/2026). Para cada fala do roteiro: tempo real no áudio,
a direção de cena [ ] que a precede e o QUADRO renderizado no meio da fala, lado a lado numa folha.
Serve para qualquer idioma: a direção [ ] fica em português e diz o que TEM que aparecer.
uso: python tools/cobertura.py projects/<p> <roteiro.txt> [--de S --ate S] [--video final.mp4]
  sem --video: renderiza os quadros pelo storyboard (render.mjs --tempos, uma sessão) — usar ANTES do render final
  com --video: extrai os quadros do MP4 pronto
saída: projects/<p>/render/cobertura/folhaNN.jpg + cobertura.json (preencher "ok"/"falta" por item na revisão)
"""
import json, os, re, subprocess, sys, unicodedata
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

def _fonte(nome, tam):
    import os
    from PIL import ImageFont
    for base in (os.path.join(os.environ.get('WINDIR', 'C:/Windows'), 'Fonts'), '/usr/share/fonts/truetype/dejavu', '/Library/Fonts'):
        try:
            return ImageFont.truetype(os.path.join(base, nome), tam)
        except OSError:
            pass
    return ImageFont.load_default()

KIT = Path(__file__).resolve().parent.parent
proj = Path(sys.argv[1]); P = proj if proj.is_absolute() else KIT / proj
rot = Path(sys.argv[2])
arg = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
DE, ATE = float(arg('--de', 0)), float(arg('--ate', 1e9)); VIDEO = arg('--video')
norm = lambda s: re.sub(r'[^a-z0-9 ]', ' ', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()).split()
blocos = json.load(open(P / 'alinhamento' / 'legendas-blocos.json', encoding='utf-8'))
pal = []   # (palavra normalizada, inicio, fim) na ordem do áudio
for b in blocos:
    ws = norm(b['palavra']); n = max(1, len(ws)); d = (b['fim'] - b['inicio']) / n
    pal += [(w, b['inicio'] + i * d, b['inicio'] + (i + 1) * d) for i, w in enumerate(ws)]
itens, direcoes, cur = [], [], 0
inicio = False
for l in open(rot, encoding='utf-8'):
    l = l.strip()
    if l.startswith('GANCHO'): inicio = True
    if not inicio or not l: continue
    if l.startswith('['):
        if not re.match(r'\[(HUD|SFX|Rótulo|CARTÃO)', l): direcoes.append(l.strip('[]'))
        continue
    m = re.match(r'([A-ZÁÉÍÓÚÂÊÔÃÕÇ ]{3,25}): (.+)$', l)
    if not m: continue
    quem, fala = m.group(1), re.sub(r'\[.*?\]', '', m.group(2))
    ws = norm(fala)
    if not ws: continue
    # acha a fala no áudio a partir do cursor (casamento das 3 primeiras palavras, tolerante)
    alvo = ws[:3]; achou = None
    for j in range(cur, min(len(pal), cur + 400)):
        if [x[0] for x in pal[j:j + len(alvo)]] == alvo: achou = j; break
    if achou is None:
        for j in range(cur, min(len(pal), cur + 400)):
            if pal[j][0] == ws[0]: achou = j; break
    if achou is None: direcoes = []; continue
    fim_j = min(len(pal) - 1, achou + len(ws) - 1)
    t0, t1 = pal[achou][1], pal[fim_j][2]; cur = fim_j + 1
    if DE <= t0 <= ATE:
        itens.append({"t": round((t0 + t1) / 2, 2), "de": round(t0, 2), "ate": round(t1, 2), "quem": quem, "fala": fala, "direcao": " | ".join(direcoes), "ok": None})
    direcoes = []
# v2: um quadro POR TOMADA (o meio da fala esconde ações que acontecem em outro trecho dela) — padrão; --por-fala volta ao modo antigo
if '--por-fala' not in sys.argv:
    sb = json.load(open(P / 'storyboard.json', encoding='utf-8'))
    falas = itens; itens = []
    for n, c in enumerate(sorted(sb['cenas'], key=lambda c: c['inicio']), 1):
        if not (DE <= c['inicio'] <= ATE): continue
        fs = [f for f in falas if f['de'] < c['fim'] and f['ate'] > c['inicio']]
        itens.append({"t": round((c['inicio'] + c['fim']) / 2, 2), "de": c['inicio'], "ate": c['fim'], "quem": f"tomada {n}",
                      "fala": ' / '.join(f"{f['quem']}: {f['fala']}" for f in fs) or '(sem fala)',
                      "direcao": ' | '.join(dict.fromkeys(f['direcao'] for f in fs if f['direcao'])) + (('  ·  motivo: ' + c['motivo']) if c.get('motivo') else ''), "ok": None})
out = P / 'render' / 'cobertura'; out.mkdir(parents=True, exist_ok=True)
for f in out.glob('*.png'): f.unlink()
ts = [i['t'] for i in itens]
if VIDEO:
    for t in ts:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', VIDEO, '-frames:v', '1', str(out / f't{t:07.2f}.png')])
else:
    env = dict(os.environ, NODE_OPTIONS='--preserve-symlinks --preserve-symlinks-main')
    for k in range(0, len(ts), 60):
        subprocess.run(['node', 'tools/render.mjs', str(proj), '--tempos', ','.join(map(str, ts[k:k + 60])), '--pasta-quadros', str(out)], cwd=KIT, env=env, check=True)
F = _fonte(r'segoeui.ttf', 17); FB = _fonte(r'seguibl.ttf', 17)
def quebra(d, txt, fonte, w):
    linhas, cur = [], ''
    for p in txt.split():
        if d.textlength(cur + ' ' + p, font=fonte) > w: linhas.append(cur); cur = p
        else: cur = (cur + ' ' + p).strip()
    return linhas + [cur]
POR = 8; W, H = 640, 360
for k in range(0, len(itens), POR):
    folha = Image.new('RGB', (W * 2, (H + 110) * (POR // 2)), '#111')
    for j, it in enumerate(itens[k:k + POR]):
        x, y = (j % 2) * W, (j // 2) * (H + 110)
        f = out / f"t{it['t']:07.2f}.png"
        if f.exists(): folha.paste(Image.open(f).convert('RGB').resize((W, H)), (x, y))
        d = ImageDraw.Draw(folha); ty = y + H + 4
        for ln in quebra(d, f"{it['quem']} · {it['de']:.1f}–{it['ate']:.1f}s · {it['fala']}", FB, W - 16)[:2]:
            d.text((x + 8, ty), ln, font=FB, fill='#FFC93C'); ty += 20
        ty -= 22
        for ln in quebra(d, 'MOSTRAR: ' + (it['direcao'] or '(sem direção — a imagem tem que ilustrar a fala)'), F, W - 16)[:4]:
            ty += 22; d.text((x + 8, ty), ln, font=F, fill='#e8e8e8')
    folha.save(out / f'folha{k // POR + 1:02d}.jpg', quality=85)
json.dump(itens, open(out / 'cobertura.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'{len(itens)} falas, {(len(itens) + POR - 1) // POR} folhas em {out}')
