"""Mede a IMAGEM de um vídeo (referência ou episódio nosso) com a mesma régua:
cortes, duração das tomadas, movimento de câmera por tomada (parada / empurra / abre / panorâmica / fixa com ação),
% de quadros parados por minuto e folhas de contato com início-meio-fim de cada tomada.

uso: python medir_video.py <video.mp4> <pasta_saida> [--folhas] [--de s] [--ate s]
sai: <pasta_saida>/imagem.json (+ folhas/NN.jpg com --folhas)
Só precisa de ffmpeg + numpy + pillow (sem OpenCV)."""
import sys, os, json, subprocess, argparse
import numpy as np

L, A, FPS = 160, 90, 30

def ler(video, de, ate):
    cmd = ['ffmpeg', '-v', 'error']
    if de: cmd += ['-ss', str(de)]
    if ate: cmd += ['-to', str(ate)]
    cmd += ['-i', video, '-vf', f'fps={FPS},scale={L}:{A}:flags=area,format=gray', '-f', 'rawvideo', '-']
    p = subprocess.run(cmd, stdout=subprocess.PIPE, check=True)
    return np.frombuffer(p.stdout, np.uint8).reshape(-1, A, L)

def cortes(f):
    """corte = salto de diferença média + mudança de histograma, pico isolado"""
    x = f.astype(np.int16)
    d = np.abs(x[1:] - x[:-1]).mean((1, 2))                      # d[i]: quadro i -> i+1
    h = np.stack([np.bincount(q.ravel() >> 3, minlength=32) for q in f]).astype(np.float32) / (L * A)
    dh = np.abs(h[1:] - h[:-1]).sum(1)
    idx = []
    for i in range(len(d)):
        viz = np.concatenate([d[max(0, i - 8):i], d[i + 1:i + 9]])
        base = np.median(viz) if len(viz) else 0
        if (d[i] > 14 and d[i] > 3.5 * base + 4 and dh[i] > 0.25) or (d[i] > 30 and d[i] > 2.5 * base and dh[i] > 0.5):
            if idx and i + 1 - idx[-1] < 6:                       # < 0,2 s do anterior: fica o mais forte
                if d[i] > d[idx[-1] - 1]: idx[-1] = i + 1
            else: idx.append(i + 1)
    return idx, d

JAN = np.outer(np.hanning(A), np.hanning(L)).astype(np.float32)

def desloc(a, b, jan):
    """deslocamento global b em relação a a por correlação de fase (px, px, confiança)"""
    Fa = np.fft.rfft2(a * jan); Fb = np.fft.rfft2(b * jan)
    R = Fa * np.conj(Fb); R /= np.abs(R) + 1e-6
    r = np.fft.irfft2(R, s=a.shape)
    py, px = np.unravel_index(np.argmax(r), r.shape)
    conf = float(r[py, px])
    def sub(v, k, n):                                             # ajuste parabólico
        a0, a1, a2 = v[(k - 1) % n], v[k], v[(k + 1) % n]
        den = a0 - 2 * a1 + a2
        return 0.0 if abs(den) < 1e-9 else 0.5 * (a0 - a2) / den
    dy = py + sub(r[:, px], py, r.shape[0]); dx = px + sub(r[py, :], px, r.shape[1])
    if dy > a.shape[0] / 2: dy -= a.shape[0]
    if dx > a.shape[1] / 2: dx -= a.shape[1]
    return dx, dy, conf

def movimento(f, ini, fim, d):
    """mede a tomada [ini, fim): translação e zoom por segundo, atividade, % parado"""
    n = fim - ini
    passo = 3
    tx, ty, zz = [], [], []
    h2, w2 = A // 2, L // 2
    jq = np.outer(np.hanning(h2), np.hanning(w2)).astype(np.float32)
    for i in range(ini + 1, fim - passo - 1, passo):
        a = f[i].astype(np.float32); b = f[i + passo].astype(np.float32)
        dx, dy, c = desloc(a, b, JAN)
        if c < 0.03: continue
        tx.append(dx); ty.append(dy)
        q = []
        for (y0, x0) in ((0, 0), (0, w2), (h2, 0), (h2, w2)):
            q.append(desloc(a[y0:y0 + h2, x0:x0 + w2], b[y0:y0 + h2, x0:x0 + w2], jq))
        if min(c_ for _, _, c_ in q) > 0.04:
            # zoom: quadrantes se afastam do centro (direita-esquerda em x, baixo-cima em y)
            ex = ((q[1][0] + q[3][0]) - (q[0][0] + q[2][0])) / 2 / w2
            ey = ((q[2][1] + q[3][1]) - (q[0][1] + q[1][1])) / 2 / h2
            zz.append(-(ex + ey) / 2)                              # + = aproxima
    k = FPS / passo
    dd = d[ini:fim - 1] if fim - 1 > ini else np.array([0.0])
    med = lambda v: float(np.median(v)) if len(v) else 0.0
    # batidas: rajadas de movimento DENTRO da tomada (gesto, objeto, cartão entrando); câmera andando sozinha não conta
    bat = 0
    di = d[ini + 1:fim - 1]
    if len(di) >= 6:
        s = np.convolve(di, np.ones(5) / 5, 'same'); base = np.percentile(s, 30)
        acima = s > max(base * 1.8, base + 0.8); ult = -99
        for q in range(1, len(acima)):
            if acima[q] and not acima[q - 1] and q - ult > 12: bat += 1; ult = q
    return {
        'batidas': bat,
        'pan_x_%larg_s': round(med(tx) * k / L * 100, 2),
        'pan_y_%alt_s': round(med(ty) * k / A * 100, 2),
        'zoom_%_s': round(med(zz) * k * 100, 2),
        'atividade': round(float(dd.mean()), 2),
        'parado_%': round(float((dd < 0.30).mean() * 100), 1),
    }

def tipo(m):
    z, px, py, at, par = m['zoom_%_s'], abs(m['pan_x_%larg_s']), abs(m['pan_y_%alt_s']), m['atividade'], m['parado_%']
    if par >= 70: return 'parada'
    if abs(z) >= 2.0 and abs(z) * 1.2 >= max(px, py): return 'empurra' if z > 0 else 'abre'
    if max(px, py) >= 2.0: return 'panoramica' if px >= py else 'sobe_desce'
    if abs(z) >= 0.8 or max(px, py) >= 0.8: return 'deriva_lenta'
    return 'fixa_com_acao'

def folhas(video, tomadas, pasta, de):
    from PIL import Image, ImageDraw, ImageFont
    os.makedirs(pasta, exist_ok=True)
    tmp = os.path.join(pasta, '_q'); os.makedirs(tmp, exist_ok=True)
    alvo = []
    for t in tomadas:
        n = t['q_fim'] - t['q_ini']
        alvo += [t['q_ini'] + min(2, n - 1), t['q_ini'] + n // 2, t['q_fim'] - 1 - min(2, n - 1)]
    for lote in range(0, len(alvo), 150):                         # expressão do select tem limite de tamanho
        sel = '+'.join(f'eq(n\\,{q})' for q in sorted(set(alvo[lote:lote + 150])))
        cmd = ['ffmpeg', '-v', 'error', '-y']
        if de: cmd += ['-ss', str(de)]
        cmd += ['-i', video, '-vf', f"fps={FPS},select='{sel}',scale=256:144", '-vsync', '0', '-frame_pts', '1',
                os.path.join(tmp, '%06d.jpg')]
        subprocess.run(cmd, check=True)
    try: fonte = ImageFont.truetype('arialbd.ttf', 13)
    except Exception: fonte = ImageFont.load_default()
    POR, COL = 20, 2
    for s in range(0, len(tomadas), POR):
        grupo = tomadas[s:s + POR]
        lin = (len(grupo) + COL - 1) // COL
        img = Image.new('RGB', (COL * 3 * 256 + (COL - 1) * 8, lin * 162), (20, 20, 24))
        dr = ImageDraw.Draw(img)
        for j, t in enumerate(grupo):
            n = t['q_fim'] - t['q_ini']
            qs = [t['q_ini'] + min(2, n - 1), t['q_ini'] + n // 2, t['q_fim'] - 1 - min(2, n - 1)]
            x0 = (j % COL) * (3 * 256 + 8); y0 = (j // COL) * 162
            for k, q in enumerate(qs):
                p = os.path.join(tmp, f'{q:06d}.jpg')
                if os.path.exists(p): img.paste(Image.open(p), (x0 + k * 256, y0 + 18))
            dr.text((x0 + 3, y0 + 2), f"#{t['n']}  {t['ini']:.1f}s  dur {t['dur']:.1f}s  {t['camera']}  "
                    f"zoom {t['zoom_%_s']:+.1f}  pan {t['pan_x_%larg_s']:+.1f}/{t['pan_y_%alt_s']:+.1f}", fill=(255, 220, 90), font=fonte)
        img.save(os.path.join(pasta, f'{s // POR + 1:02d}.jpg'), quality=82)
    for a in os.listdir(tmp): os.remove(os.path.join(tmp, a))
    os.rmdir(tmp)

def main():
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    ap = argparse.ArgumentParser()
    ap.add_argument('video'); ap.add_argument('saida')
    ap.add_argument('--regua', default='ese', choices=['ese', 'financas']); ap.add_argument('--folhas', action='store_true'); ap.add_argument('--de', type=float, default=0); ap.add_argument('--ate', type=float, default=0)
    a = ap.parse_args()
    os.makedirs(a.saida, exist_ok=True)
    f = ler(a.video, a.de, a.ate)
    dur = len(f) / FPS
    idx, d = cortes(f)
    lim = [0] + idx + [len(f)]
    tomadas = []
    for n, (i, j) in enumerate(zip(lim[:-1], lim[1:]), 1):
        if j - i < 2: continue
        m = movimento(f, i, j, d)
        t = {'n': n, 'ini': round(a.de + i / FPS, 2), 'fim': round(a.de + j / FPS, 2), 'dur': round((j - i) / FPS, 2), 'q_ini': i, 'q_fim': j, **m}
        t['camera'] = tipo(m); tomadas.append(t)
    du = np.array([t['dur'] for t in tomadas])
    cam = {}
    for t in tomadas: cam[t['camera']] = cam.get(t['camera'], 0) + t['dur']
    por_min = []
    for m0 in range(0, int(np.ceil(dur / 60))):
        tm = [t for t in tomadas if m0 * 60 <= t['ini'] - a.de < m0 * 60 + 60]
        dd = d[m0 * 60 * FPS:(m0 + 1) * 60 * FPS]
        por_min.append({'min': m0, 'cortes': len(tm), 'mediana_s': round(float(np.median([t['dur'] for t in tm])), 2) if tm else None,
                        'parado_%': round(float((dd < 0.30).mean() * 100), 1) if len(dd) else None})
    res = {
        'video': os.path.basename(a.video), 'dur_s': round(dur, 1), 'tomadas': len(tomadas),
        'tomada_media_s': round(float(du.mean()), 2), 'tomada_mediana_s': round(float(np.median(du)), 2),
        'p10_s': round(float(np.percentile(du, 10)), 2), 'p90_s': round(float(np.percentile(du, 90)), 2),
        'menos_de_1.5s_%': round(float((du < 1.5).mean() * 100), 1), 'de_1.5_a_3s_%': round(float(((du >= 1.5) & (du < 3)).mean() * 100), 1),
        'de_3_a_6s_%': round(float(((du >= 3) & (du < 6)).mean() * 100), 1), 'mais_de_6s_%': round(float((du >= 6).mean() * 100), 1),
        'maior_tomada_s': round(float(du.max()), 1),
        'quadros_parados_%': round(float((d < 0.30).mean() * 100), 1),
        'batidas_por_tomada': round(float(np.mean([t['batidas'] for t in tomadas])), 2),
        'tomadas_sem_batida_%': round(float(np.mean([t['batidas'] == 0 for t in tomadas]) * 100), 1),
        'mudancas_por_min': round((len(tomadas) + sum(t['batidas'] for t in tomadas)) / dur * 60, 1),
        'camera_%tempo': {k: round(v / dur * 100, 1) for k, v in sorted(cam.items(), key=lambda x: -x[1])},
        'por_minuto': por_min,
    }
    json.dump({'resumo': res, 'tomadas': tomadas}, open(os.path.join(a.saida, 'imagem.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps(res, ensure_ascii=False, indent=1))
    # régua v4 (QI e Força da referência, 3 min iniciais, 11/11/2026)
    cam = res['camera_%tempo']
    alvo = [('tomada_mediana_s', res['tomada_mediana_s'], 2.5, 3.4, 'ref 3,1-3,3'),
            ('batidas_por_tomada', res['batidas_por_tomada'], 1.2, 9, 'ref 1,2-1,8'),
            ('tomadas_sem_batida_%', res['tomadas_sem_batida_%'], 0, 26, 'ref 6-25'),
            ('mudancas_por_min', res['mudancas_por_min'], 36, 55, 'ref 38-43'),
            ('camera empurra %', cam.get('empurra', 0), 0, 25, 'ref 16-19'),
            ('camera fixa_com_acao %', cam.get('fixa_com_acao', 0), 30, 100, 'ref 32-45')]
    if a.regua == 'financas':      # narração pronta (sem pausas de ação): cobra só câmera e quadros parados
        pior = max((m['parado_%'] or 0) for m in por_min)
        alvo = [('camera empurra %', cam.get('empurra', 0), 0, 30, 'impostos V7: 49,5; referencia de animacao: 16-19'),
                ('pior minuto de quadros parados %', pior, 0, 15, 'meta unica da skill: <= 15 % por minuto'),
                ('tomadas_sem_batida_%', res['tomadas_sem_batida_%'], 0, 26, 'tomada em que nada muda alem da camera'),
                ('mudancas_por_min', res['mudancas_por_min'], 36, 60, 'cortes + mudancas dentro da tomada')]
    print('\nREGUA v4:')
    for nome, v, lo, hi, ref in alvo:
        print(f"  {'ok  ' if lo <= v <= hi else 'FORA'} {nome}: {v}  (alvo {lo}-{hi}; {ref})")
    if a.folhas: folhas(a.video, tomadas, os.path.join(a.saida, 'folhas'), a.de)

if __name__ == '__main__':
    main()
