"""Troca um trecho do áudio da DarkPlanner por uma linha regenerada e corrige os SRTs.
uso: python emendar.py <orig.mp3> <nova_linha.mp3> <ini_s> <fim_s> "<texto novo>" <saida.mp3> <srt1> [srt2 ...]
Cada SRT é reescrito com sufixo _emendado.srt: legendas dentro de [ini, fim) viram uma só com o texto novo;
as seguintes andam pelo delta de duração."""
import sys, re, subprocess, numpy as np
orig, nova, ini, fim, texto, saida = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5], sys.argv[6]
srts = sys.argv[7:]
SR = 44100
def ler(p):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                        capture_output=True, check=True).stdout, np.float32).copy()
a, n = ler(orig), ler(nova)
env = np.convolve(np.abs(n), np.ones(441) / 441, 'same'); lim = env.max() * 0.03
idx = np.where(env > lim)[0]; n = n[max(0, idx[0] - 441): idx[-1] + 2205]          # tira silêncio das pontas (10 ms antes, 50 ms depois)
f = 220; n[:f] *= np.linspace(0, 1, f); n[-f:] *= np.linspace(1, 0, f)
i0, i1 = int(ini * SR), int(fim * SR)
out = np.concatenate([a[:i0], n, a[i1:]])
delta = len(n) / SR - (fim - ini)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', saida],
               input=out.astype(np.float32).tobytes(), check=True)
def ts(s): return float(s[:2]) * 3600 + float(s[3:5]) * 60 + float(s[6:8]) + float(s[9:12]) / 1000
def fmt(x): x = max(0, x); h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)) % 1000:03d}"
for p in srts:
    blocos = [b for b in re.split(r'\n\s*\n', open(p, encoding='utf-8').read().strip()) if '-->' in b]
    novos, pos = [], False
    for b in blocos:
        ls = b.splitlines(); k = next(j for j, l in enumerate(ls) if '-->' in l)
        s, e = [ts(x.strip()) for x in ls[k].split('-->')]; txt = '\n'.join(ls[k + 1:])
        if ini - 0.05 <= s < fim:
            if not pos: novos.append((ini, ini + len(n) / SR, texto)); pos = True
            continue
        if s >= fim: s, e = s + delta, e + delta
        novos.append((s, e, txt))
    dst = p.replace('.srt', '_emendado.srt')
    open(dst, 'w', encoding='utf-8').write('\n\n'.join(f"{i}\n{fmt(s)} --> {fmt(e)}\n{t}" for i, (s, e, t) in enumerate(novos, 1)) + '\n')
    print('srt', dst, len(novos))
print(f'emendado: {saida} | linha nova {len(n)/SR:.2f}s | delta {delta:+.2f}s | total {len(out)/SR:.2f}s')
