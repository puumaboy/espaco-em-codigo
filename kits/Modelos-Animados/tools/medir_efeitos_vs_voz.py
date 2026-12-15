"""Quanto cada efeito aparece sobre a voz na mixagem (mix - voz projetada), só os que caem na fala.
uso: python medir_efeitos_vs_voz.py deixas.json voz mix1.wav [mix2.wav ...] --ate 240"""
import json, subprocess, sys
import numpy as np

SR = 32000
def ler(p, ate):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-t', str(ate), '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)

args = sys.argv[1:]; ate = float(args[args.index('--ate') + 1]); args = args[:args.index('--ate')]
deixas, voz_p, mixes = args[0], args[1], args[2:]
ef = [e for e in json.load(open(deixas, encoding='utf-8'))['efeitos'] if e['t'] < ate - 1]
v = ler(voz_p, ate)
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
w = int(.05 * SR)
for mp in mixes:
    m = ler(mp, ate); n = min(len(m), len(v)); m, vv = m[:n], v[:n]
    # alinha voz x mix (pode haver atraso de cabeçalho)
    c = np.correlate(m[SR * 20:SR * 23], vv[SR * 20 - 4000:SR * 23 + 4000], 'valid'); lag = int(c.argmax()) - 4000
    vv = np.roll(vv, lag)
    r = m - vv * (m @ vv / (vv @ vv))
    rel, salto = [], []
    for e in ef:
        i = int(e['t'] * SR); s = slice(i, i + int(.4 * SR))
        if db(vv[s]) < -40: continue                       # só os que caem na fala
        seg = r[s]; seg_env = max(db(seg[j:j + w]) for j in range(0, len(seg) - w, w // 2))
        voz_env = max(db(vv[s][j:j + w]) for j in range(0, len(seg) - w, w // 2))
        antes = db(r[max(0, i - int(.6 * SR)):max(1, i - int(.1 * SR))])
        rel.append(seg_env - voz_env); salto.append(seg_env - antes)
    rel, salto = np.array(rel), np.array(salto)
    lufs = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-t', str(ate), '-i', mp, '-af', 'ebur128', '-f', 'null', '-'],
                          capture_output=True, text=True).stderr
    I = [l for l in lufs.splitlines() if l.strip().startswith('I:')][-1].strip()
    print(f'{mp.split(chr(92))[-1]}: {len(rel)} efeitos na fala | efeito vs voz mediana {np.median(rel):.1f} dB, p90 {np.percentile(rel, 90):.1f} | '
          f'salto sobre a cama mediana {np.median(salto):.1f} dB | audíveis (>= -18 dB da voz e salto >= 3) {np.mean((rel >= -18) & (salto >= 3)):.0%} | {I}')
