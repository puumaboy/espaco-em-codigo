# Folhas da pré-checagem: cada linha = uma tomada (início | meio | fim | número, tempo e o que a fala diz).
# Chamado por tools/prechecagem.mjs: python prechecagem_folhas.py <pasta>
import sys, os, json, textwrap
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

d = sys.argv[1]
Q = json.load(open(os.path.join(d, 'quadros.json'), encoding='utf-8'))
M = json.load(open(os.path.join(d, 'marcas.json'), encoding='utf-8')) if os.path.exists(os.path.join(d, 'marcas.json')) else {}
W, H, LIN = 400, 225, 4  # 3 quadros de 400×225 + coluna de texto 720 = 1920; 4 linhas + cabeçalho
try:
    fb = _fonte('arialbd.ttf', 26); fr = _fonte('arial.ttf', 21)
except OSError:
    fb = fr = ImageFont.load_default()
for k in range(0, len(Q), LIN):
    sheet = Image.new('RGB', (1920, LIN * (H + 8)), '#111')
    dr = ImageDraw.Draw(sheet)
    for j, q in enumerate(Q[k:k + LIN]):
        y = j * (H + 8)
        for i, f in enumerate(q['fs']):
            im = Image.open(f).convert('RGB').resize((W, H)); sheet.paste(im, (i * W, y))
        if str(q['n']) in M:
            dr.rectangle([0, y, 3 * W - 1, y + H - 1], outline='#ff3030', width=6)
        x = 3 * W + 16
        dr.text((x, y + 8), f"Tomada {q['n']}   {q['ini']:.1f}–{q['fim']:.1f} s", fill='#ffd84a', font=fb)
        if str(q['n']) in M: dr.text((x, y + 40), 'ERRO: ' + ', '.join(sorted(set(M[str(q['n'])]))), fill='#ff6060', font=fr)
        for li, t in enumerate(textwrap.wrap(q['motivo'], 52)[:6]):
            dr.text((x, y + 72 + li * 25), t, fill='#e8e8e8', font=fr)
    sheet.save(os.path.join(d, f'folha{k // LIN + 1:03d}.jpg'), quality=82)
mov = {}
for q in Q:  # movimento real: diferença média de cinza entre o quadro e o gêmeo 0,1 s depois, em 160×90 (mesma métrica do MP4)
    ds = []; sps = []
    for f, g in q.get('pares', []):
        a = Image.open(f).convert('L').resize((160, 90)); b = Image.open(g).convert('L').resize((160, 90))
        pa, pb = a.tobytes(), b.tobytes(); ds.append(round(sum(abs(x - y) for x, y in zip(pa, pb)) / len(pa), 3))
        try:
            import numpy as np
            A = np.asarray(Image.open(f).convert('L').resize((960, 540)), np.int16); Bm = np.asarray(Image.open(g).convert('L').resize((960, 540)), np.int16)
            dd = np.abs(A - Bm).astype(np.float32); pad = np.pad(dd, 2, mode='edge'); viz = sum(pad[i:i + 540, j:j + 960] for i in range(5) for j in range(5)) / 25
            sps.append(int(((dd > 28) & (viz < 10)).sum()))
        except Exception: pass
        for x in (f, g):
            try: os.remove(x)
            except OSError: pass
    if ds: mov[q['n']] = ds
    if sps: mov['s' + str(q['n'])] = sps
json.dump(mov, open(os.path.join(d, 'movimento.json'), 'w', encoding='utf-8'))
for q in Q:
    for f in q['fs']:
        try: os.remove(f)
        except OSError: pass
print(f'{(len(Q) + LIN - 1) // LIN} folhas')
