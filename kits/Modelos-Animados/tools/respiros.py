"""Abre RESPIROS de ação na voz já gerada (sem gastar crédito) e desloca os SRTs junto.
Use quando o TTS encurtar as pausas marcadas no roteiro, ou para esticar uma virada de dia / pós-piada depois de ouvir.
A referência abre ~7 pausas >= 1,3 s por minuto; a virada de dia tem 3-6 s só de imagem e som.

uso: python respiros.py <voz.mp3|wav> <saida.mp3|wav> "<t>:<seg>,<t>:<seg>,..." [srt1 srt2 ...]
   t   = instante do áudio ORIGINAL onde a pausa entra (o programa procura o ponto mais silencioso em ±0,25 s)
   seg = segundos de silêncio a acrescentar
ex.: python respiros.py Audio/_bruto.mp3 Audio/02-sorte.mp3 "26.7:2.5,88.8:3,101.8:3" Audio/02-sorte.srt Audio/_blocos-tempo.srt
Os SRTs saem ao lado dos originais com o sufixo _respiros. Rode ANTES do alinhamento por palavra."""
import sys, re, subprocess, os
import numpy as np

SR = 48000

def ler(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], stdout=subprocess.PIPE, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()

def main():
    if len(sys.argv) < 4: sys.exit(__doc__)
    src, dst, spec, srts = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
    x = ler(src)
    pts = sorted((float(a), float(b)) for a, b in (p.split(':') for p in spec.split(',') if p.strip()))
    w = int(0.03 * SR); reais = []
    for t, seg in pts:                               # ponto mais silencioso em ±0,25 s (não corta palavra)
        a = max(0, int((t - 0.25) * SR)); b = min(len(x) - w, int((t + 0.25) * SR))
        if b <= a: reais.append((min(t, len(x) / SR), seg)); continue
        e = [float(np.abs(x[i:i + w]).mean()) for i in range(a, b, w // 2)]
        k = int(np.argmin(e)); reais.append(((a + k * (w // 2) + w // 2) / SR, seg))
        if min(e) > 0.01: print(f'AVISO: em {t:.2f} s não há silêncio por perto (nível {min(e):.3f}); confira se não cortou palavra')
    partes = []; ant = 0; f = int(0.008 * SR)
    for t, seg in reais:
        i = int(t * SR); p = x[ant:i].copy()
        if len(p) > f: p[-f:] *= np.linspace(1, 0, f)
        partes += [p, np.zeros(int(seg * SR), np.float32)]; ant = i
    p = x[ant:].copy()
    if len(p) > f and reais: p[:f] *= np.linspace(0, 1, f)
    y = np.concatenate(partes + [p])
    cod = ['-c:a', 'libmp3lame', '-b:a', '192k'] if dst.lower().endswith('.mp3') else ['-c:a', 'pcm_s16le']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-'] + cod + [dst], input=y.tobytes(), check=True)
    print(f'{len(reais)} respiros, +{sum(s for _, s in reais):.1f} s -> {dst} ({len(y) / SR:.1f} s)')
    # pontos reais (tempo ORIGINAL, segundos acrescentados): serve para deslocar um alinhamento/storyboard já existente
    import json
    json.dump([[round(t, 3), s] for t, s in reais], open(os.path.splitext(dst)[0] + '.respiros.json', 'w'))

    def desloca(t, fim=False):                       # o bloco que termina na pausa não estica; o que começa nela vai para depois
        return t + sum(s for p_, s in reais if (t > p_ + 0.02 if fim else t >= p_ - 0.02))
    def hms(t):
        ms = round(t * 1000); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
    def seg_(m):
        return int(m[0]) * 3600 + int(m[1]) * 60 + int(m[2]) + int(m[3]) / 1000
    pad = re.compile(r'(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)')
    for s in srts:
        txt = open(s, encoding='utf-8-sig').read()
        def troca(m):
            g = m.groups(); a = seg_(g[:4]); b = seg_(g[4:])
            na = desloca(a); nb = max(desloca(b, True), na + 0.05)
            return f'{hms(na)} --> {hms(nb)}'
        base, ext = os.path.splitext(s); out = base + '_respiros' + ext
        open(out, 'w', encoding='utf-8').write(pad.sub(troca, txt)); print('srt:', out)

if __name__ == '__main__':
    main()
