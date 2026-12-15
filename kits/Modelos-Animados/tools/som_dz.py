"""Design de som do kit Modelos Animados: trilha original por ato + efeitos por deixa + mixagem final.

uso: python som_dz.py <deixas.json> <voz.mp3> <saida.wav> [--ate 95.2]

deixas.json:
{ "musica": [{"tipo": "noite|tema|tema_suave|triste|pulso|violao|synthwave|piano|dark|comico|stinger_titulo|stinger_dia|silencio", "de": s, "ate": s, "nivel": dB}],
  v5: "dropout_frases": ["fim da punchline"], "palavras": "alinhamento/palavras.json", "piso_efeitos_db": -12,
      efeitos tonais: trombone_fracasso | xilofone_plink | marimba_espanto | baixo_ironico | piano_nota | rimshot
  "efeitos": [{"tipo": "<nome>", "t": s, "dur": s, "nivel": dB, "pan": -1..1, "longe": 0..1}],
  "ambiente": [{"tipo": "noite|rua|cozinha|escola", "de": s, "ate": s, "nivel": dB}] }
Tudo sintetizado localmente (+ biblioteca lib:/hs: de tools/audio_lib e efeitos reais de sfx/). Voz = relógio mestre, nunca alterada.
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

SR = 48000
AUDIO_LIB = Path(__file__).resolve().parent / 'audio_lib'
SFX_DIR = Path(__file__).resolve().parent.parent / 'sfx'

_DECOD = {}
def _decod(p):  # v3: cada arquivo é decodificado UMA vez (antes: 1 ffmpeg por efeito — 600+ chamadas por episódio)
    k = str(p)
    if k not in _DECOD:
        _DECOD[k] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-t', '90', '-i', k, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                                 capture_output=True, check=True).stdout, np.float32)
    return _DECOD[k]
def arquivo(rel, ini=0.0, dur=None):
    p = SFX_DIR / rel
    if p.is_dir():
        p = sorted(p.glob('*.mp3'))[0]
    y = _decod(p)
    if ini == 'auto':  # começa no ataque do som (pula o silêncio inicial)
        e8 = np.abs(y[: len(y) // 6 * 6]).reshape(-1, 6).mean(1) if len(y) >= 6 else np.abs(y)   # ~8 kHz
        env = np.convolve(e8, np.ones(80) / 80, 'same'); idx = np.argmax(env > env.max() * 0.3) if env.size else 0
        ini = max(0.0, idx / 8000 - 0.03)
    i0 = int(float(ini) * SR); x = y[i0: i0 + int(dur * SR) if dur else None].astype(float).copy()
    f = min(len(x) // 4, int(0.02 * SR)); g = min(len(x) // 3, int(0.12 * SR))
    if f: x[:f] *= np.linspace(0, 1, f)
    if g: x[-g:] *= np.linspace(1, 0, g)
    return x
sys.path.insert(0, str(AUDIO_LIB))
import sfx_huashu  # noqa: E402
import dsp, sfx_gen as G  # noqa: E402

def T(d): return np.arange(int(d * SR)) / SR
def env_ad(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4))
def lp(x, fc):
    a = math.exp(-2 * math.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def _filtrar(x, resp):  # FFT com margem de 0,25 s (evita vazamento circular fim-começo)
    x = np.asarray(x, dtype=np.float32)
    if not x.size: return x.copy()
    mg = int(.25 * SR); N = len(x) + 2 * mg; z = np.zeros(N, np.float32); z[mg:mg + len(x)] = x
    f = np.fft.rfftfreq(N, 1 / SR); X = np.fft.rfft(z); X *= resp(f)
    return np.fft.irfft(X, N)[mg:mg + len(x)].astype(np.float32)
def lpf(x, fc): return _filtrar(x, lambda f: 1 / (1 + (f / fc) ** 4))
def hpf(x, fc): return _filtrar(x, lambda f: 1 - 1 / (1 + (f / max(fc, 1)) ** 4))
def bp(x, lo, hi): return _filtrar(x, lambda f: (1 / (1 + (f / hi) ** 4)) * (1 - 1 / (1 + (f / lo) ** 4)))
def norm(x, pk=0.9):
    x = np.asarray(x)
    if not x.size: return x.copy()
    m = np.abs(x).max(); return x * (pk / m) if m > 0 else x.copy()
def reverb(x, tempo=1.2, mix=0.3, seed=3):
    r = np.random.default_rng(seed); n = int(tempo * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / tempo); ir = lpf(ir, 4500); ir /= np.abs(ir).sum() ** 0.5 * 8
    L = len(x) + n; N = 1 << (L - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:L]  # convolução por FFT (rápida)
    out = np.zeros(L); out[: len(x)] += x * (1 - mix); out += y * mix * 3
    return out
def longe(x, k):  # distância: tira agudo, adiciona eco
    if k <= 0: return x
    return reverb(lpf(x, 6000 - 4800 * k), 0.8 + k, 0.25 + 0.45 * k)

# ---------------- efeitos sintetizados ----------------
_FX = {}
def fx(tipo, dur, seed):
    k = (tipo, round(float(dur), 3), seed)
    if k not in _FX: _FX[k] = np.asarray(_fx(tipo, dur, seed), float)
    x = _FX[k].copy()
    if tipo in STINGERS_TONAIS: return x          # v5: stinger tonal toca inteiro (não corta no 'dur')
    n = int(dur * SR)
    return x[:n] if len(x) >= n or tipo.startswith(('hs:', 'lib:')) is False else np.pad(x, (0, n - len(x)))

def _fx(tipo, dur, seed):
    r = np.random.default_rng(seed)
    if tipo.startswith('hs:'):
        return np.asarray(sfx_huashu.gerar(tipo[3:], dur, seed), float)
    if tipo.startswith('lib:'):
        rr = dsp.rng(seed); n = tipo[4:]
        x = {'whoosh': lambda: G.whoosh(max(dur, .25), rr, peak=.35), 'passo': lambda: G.stroll_step(rr), 'baque': lambda: G.push_thump(rr),
             'oof': lambda: G.oof(rr), 'whoa': lambda: G.whoa(rr), 'aplauso': lambda: G.applause(max(dur, 1), rr, people=20),
             'grilos': lambda: G.crickets(dur, rr, voices=4), 'passaros': lambda: G.bird_chirps(dur, rr, density=0.35),
             'brisa': lambda: G.breeze(dur, rr, level=0.6), 'criancas': lambda: G.babble(dur, rr, base=260, scale=1.25, rate=5.0, active=0.85)}[n]()
        x = np.asarray(x, float); return x.mean(axis=0) if x.ndim == 2 else x
    t = T(dur); n = len(t)
    if tipo == 'buzina':  # duas notas de buzina de ônibus (dur ≈ 0.32)
        s = sum(np.sign(np.sin(2 * np.pi * f * t)) * a for f, a in [(392, .5), (466, .4), (784, .12)])
        return lpf(s, 2800) * np.minimum(1, t / .01) * np.clip((dur - t) / .03, 0, 1)
    if tipo == 'plim':  # assinatura: sino cristalino + brilho subindo
        s = sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t / d) for f, a, d in [(2093, .6, .9), (3136, .35, .6), (4186, .2, .4), (1046, .25, 1.2)])
        sh = r.standard_normal(n) * np.exp(-t / .5) * 0.05; return s + hpf(sh, 5000)
    if tipo == 'tum':  # batida grave do poder dobrando
        f = 70 * np.exp(-t * 3) + 38; ph = 2 * np.pi * np.cumsum(f) / SR
        return np.sin(ph) * np.exp(-t / .35) + 0.25 * np.sin(2 * ph) * np.exp(-t / .2)
    if tipo == 'zumbido_sobe':
        f = 300 + 2500 * (t / dur) ** 2; ph = 2 * np.pi * np.cumsum(f) / SR
        return np.sin(ph) * 0.4 * (t / dur) ** 1.5 * np.clip((dur - t) / .05, 0, 1)
    if tipo == 'geladeira':
        s = np.sin(2 * np.pi * 60 * t) + .5 * np.sin(2 * np.pi * 120 * t) + .2 * np.sin(2 * np.pi * 180 * t) + .05 * lpf(r.standard_normal(n), 800)
        return s * np.minimum(1, t / .15) * np.clip((dur - t) / .2, 0, 1)
    if tipo == 'bebe':  # choro "ááá" agudo com vibrato e soluço (serra filtrada em formantes)
        out = np.zeros(n)
        for a0, b0 in [(0, .9), (1.05, 1.9)]:
            i0, i1 = int(a0 * SR), min(n, int(b0 * SR))
            if i0 >= n: break
            tt = np.arange(i1 - i0) / SR; f0 = 520 + 60 * np.sin(2 * np.pi * 6 * tt) - 80 * tt
            saw = 2 * ((np.cumsum(f0) / SR) % 1) - 1
            x = bp(saw, 800, 1300) + .6 * bp(saw, 2500, 3300); x *= np.sin(np.pi * tt / (b0 - a0)) ** .5
            out[i0:i1] += x
        return out
    if tipo == 'latido':
        out = np.zeros(n)
        for st in [0.0, 0.42]:
            i0 = int(st * SR); tt = np.arange(int(.22 * SR)) / SR
            f0 = 330 - 400 * tt; nz = r.standard_normal(len(tt))
            x = (np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) * .5 + bp(nz, 500, 2500) * .6) * np.exp(-tt / .07) * np.minimum(1, tt / .008)
            out[i0:i0 + len(x)] += x[: max(0, min(len(x), n - i0))]
        return bp(out, 250, 3500)
    if tipo == 'trovao':
        nz = r.standard_normal(n); x = lpf(nz, 180) * 4 + lpf(nz, 600) * np.exp(-t / .25)
        envl = np.minimum(1, t / .05) * np.exp(-t / (dur * .45)) * (1 + .5 * np.sin(2 * np.pi * 1.3 * t) ** 2)
        return x * envl
    if tipo == 'rebobinar':
        f = 900 + 2600 * (t / dur) ** .7; car = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3
        chirp = bp(r.standard_normal(n), 1500, 6000) * .5 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * t)))
        return (car + chirp) * np.minimum(1, t / .05) * np.clip((dur - t) / .1, 0, 1)
    if tipo == 'vazamento_fone':  # música abafada vazando do fone
        bpm = 118; beat = 60 / bpm; out = np.zeros(n)
        for k in range(int(dur / beat * 2) + 1):
            i = int(k * beat / 2 * SR)
            if i >= n: break
            kk = int(.12 * SR); tt = np.arange(kk) / SR
            hit = (np.sin(2 * np.pi * (80 if k % 4 == 0 else 200) * tt) * np.exp(-tt / .05) if k % 2 == 0 else r.standard_normal(kk) * np.exp(-tt / .02) * .4)
            out[i:i + kk] += hit[: n - i]
        notas = np.tile(np.repeat([523, 659, 587, 784], int(beat * SR) + 1), int(dur / beat / 4) + 2)[:n]
        mel = np.sin(2 * np.pi * np.cumsum(notas) / SR) * .15
        return bp(out + mel, 300, 2500)
    if tipo == 'rasgo':  # folha de papel arrancada
        nz = r.standard_normal(n); x = bp(nz, 1500, 7000) * (0.4 + 0.6 * (r.random(n) > 0.6)); return x * np.sin(np.pi * np.minimum(1, t / dur)) ** .6
    if tipo == 'tec':  # ponta de caneta na prancheta
        tt = t; return (bp(r.standard_normal(n), 1800, 6000) * np.exp(-tt / .012) + np.sin(2 * np.pi * 1300 * tt) * np.exp(-tt / .02) * .6)
    if tipo == 'tira_fone':  # plug/“puc” + música corta
        return np.sin(2 * np.pi * (500 - 300 * t / dur) * t) * np.exp(-t / .04) + bp(r.standard_normal(n), 2000, 7000) * np.exp(-t / .01) * .4
    if tipo == 'freio_ar':
        return bp(r.standard_normal(n), 2500, 9000) * np.minimum(1, t / .03) * np.exp(-t / (dur * .5))
    if tipo == 'motor_onibus':
        f = 48 + 10 * np.sin(2 * np.pi * .3 * t); ph = 2 * np.pi * np.cumsum(f) / SR
        return (np.sign(np.sin(ph)) * .3 + np.sin(2 * ph) * .3) * 0.8 + lpf(r.standard_normal(n), 400) * .3
    if tipo == 'pop':
        f = 900 - 500 * t / dur; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .05)
    if tipo == 'cidade_noite':  # zumbido distante de cidade
        return lpf(r.standard_normal(n), 300) * 2 + .3 * np.sin(2 * np.pi * 50 * t)
    # v5 — STINGERS TONAIS de piada (o Gemini ouviu nas referências: a piada ganha uma NOTA, não só um efeito)
    if tipo in STINGERS_TONAIS:
        return stinger_tonal(tipo, dur, seed)
    raise ValueError('efeito desconhecido: ' + tipo)

# ---------------- trilha original ----------------
NOTA = lambda m: 440 * 2 ** ((m - 69) / 12)
def marimba(f, d):
    t = T(d); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / .05)) * np.exp(-t / .35) * np.minimum(1, t / .002)
_PIZZ = {}
def pizz(f, d, seed=0):  # v3: cache — as mesmas notas se repetem centenas de vezes
    k = (round(f, 3), round(d, 4), seed)
    if k not in _PIZZ: _PIZZ[k] = _pizz(f, d, seed)
    return _PIZZ[k].copy()
def _pizz(f, d, seed=0):
    n = int(d * SR); p = max(2, int(SR / f)); buf = np.random.default_rng(seed).uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * np.exp(-np.arange(n) / SR / .4)
def pad(fs, d):
    t = T(d); s = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * .2 * t) * .3) + .3 * np.sin(2 * np.pi * f * 2.003 * t) for f in fs)
    return lpf(s, 1800) * np.minimum(1, t / .8) * np.minimum(1, (d - t) / .8)
def kick(d=0.35):  # bumbo macio (queda de 110 → 45 Hz)
    t = T(d); f = 45 + 65 * np.exp(-t / .04); x = np.sin(2 * np.pi * (np.cumsum(f) - f[0]) / SR) * np.exp(-t / .12)
    x[:96] *= np.linspace(0, 1, 96); x[-1200:] *= np.linspace(1, 0, 1200); return x
def sub_thump(d=0.45, f0=55):  # camada sub para impactos (referência: 46 % da energia dos efeitos abaixo de 120 Hz)
    t = T(d); f = f0 + 25 * np.exp(-t / .05); x = np.sin(2 * np.pi * (np.cumsum(f) - f[0]) / SR) * np.exp(-t / .18) * np.minimum(1, t / .003)
    x[-1200:] *= np.linspace(1, 0, 1200); return x
def bell(f, d):
    t = T(d); return sum(np.sin(2 * np.pi * f * k * t) * a * np.exp(-t / dd) for k, a, dd in [(1, .6, 1.5), (2.76, .25, .6), (5.4, .1, .3)])

# ---------------- v5: timbres novos (o Gemini ouviu nas referências a trilha TROCAR DE GÊNERO a cada fase) ----------------
_PIANO = {}
def piano(f, d):  # piano sintético: parciais levemente inarmônicos + martelo
    k = (round(f, 2), round(d, 3))
    if k not in _PIANO:
        t = T(d); B = 0.0004
        x = sum(np.sin(2 * np.pi * f * h * math.sqrt(1 + B * h * h) * t) * a * np.exp(-t / (dd / h ** .5))
                for h, a, dd in [(1, 1, 2.2), (2, .5, 1.6), (3, .25, 1.1), (4, .12, .8), (5, .06, .6)])
        x += np.random.default_rng(int(f)).standard_normal(len(t)) * np.exp(-t / .004) * .05
        x *= np.minimum(1, t / .003); x[-min(len(x), 2400):] *= np.linspace(1, 0, min(len(x), 2400))
        _PIANO[k] = x
    return _PIANO[k].copy()
def serra(f, d):
    t = T(d); return 2 * ((f * t) % 1) - 1
def nota_env(x, a=.005, r=.08):
    n = len(x); a_ = min(n, max(1, int(a * SR))); r_ = min(n - a_, max(1, int(r * SR)))
    x = x.copy(); x[:a_] *= np.linspace(0, 1, a_); x[-r_:] *= np.linspace(1, 0, r_); return x
def caixa(d=.18, seed=0):
    t = T(d); return bp(np.random.default_rng(seed).standard_normal(len(t)), 900, 7000) * np.exp(-t / .045) + np.sin(2 * np.pi * 190 * t) * np.exp(-t / .03) * .4

CALIB_TRILHA = {'violao': -0.3, 'synthwave': -2.4, 'piano': -2.8, 'dark': -0.4, 'comico': -6.1}   # medido 11/11/2026 (EBU R128 de faixa() × tema)
STINGERS_TONAIS = ('trombone_fracasso', 'xilofone_plink', 'marimba_espanto', 'baixo_ironico', 'piano_nota', 'rimshot')
def stinger_tonal(tipo, dur, seed):
    natural = {'trombone_fracasso': 2.1, 'xilofone_plink': .8, 'marimba_espanto': 1.2, 'baixo_ironico': 1.3, 'piano_nota': 2.6, 'rimshot': 1.4}
    n = int(max(dur, natural[tipo]) * SR); out = np.zeros(n)
    def put(x, t0, g=1.0):
        i = int(t0 * SR)
        if i < n: m = min(len(x), n - i); out[i:i + m] += x[:m] * g
    if tipo == 'trombone_fracasso':  # "uá-uá-uá-uááá" descendente com wah (fracasso)
        for k, (m, d) in enumerate([(58, .32), (57, .32), (56, .32), (55, 1.0)]):
            t = T(d); vib = 1 + (0.012 * np.sin(2 * np.pi * 6 * t) * (t > .25) if k == 3 else 0)
            s = 2 * ((np.cumsum(NOTA(m - 12) * vib) / SR) % 1) - 1
            wah = .5 + .5 * np.sin(2 * np.pi * (1 / d) * t - math.pi / 2)
            put(nota_env(lpf(s, 900) * .6 + bp(s, 500, 1600) * wah, .02, .08), sum(dd for _, dd in [(58, .32), (57, .32), (56, .32)][:k]))
    elif tipo == 'xilofone_plink':  # travessura: duas notas agudas subindo
        put(marimba(NOTA(84), .4), 0, .8); put(marimba(NOTA(91), .6), .09, .8)
    elif tipo == 'marimba_espanto':  # espanto: rolo rápido de acorde
        for k, m in enumerate([72, 76, 79, 84, 88]): put(marimba(NOTA(m), .9), k * .045, .6)
    elif tipo == 'baixo_ironico':  # narrador desmente: baixo acústico, quarta descendo
        put(pizz(NOTA(40), .5, 3), 0, 1.0); put(pizz(NOTA(35), .9, 4), .22, 1.0)
    elif tipo == 'piano_nota':  # cena fica emocional: uma nota de piano sozinha
        put(piano(NOTA(69), max(dur, 2.5)), 0, .9); put(piano(NOTA(57), max(dur, 2.5)), 0, .35)
    elif tipo == 'rimshot':  # ba-dum-tss
        put(caixa(.15, seed), 0, .6); put(kick(.3), .16, .8); put(caixa(.12, seed + 1), .16, .3)
        tt = T(1.0); put(hpf(np.random.default_rng(seed).standard_normal(len(tt)), 6000) * np.exp(-tt / .35) * .5, .34)
    return out

def faixa(tipo, d, seed=1):
    n = int(d * SR); out = np.zeros(n)
    def put(x, t0, g=1.0):
        i = int(t0 * SR)
        if i >= n: return
        m = min(len(x), n - i); out[i:i + m] += x[:m] * g
    if tipo == 'noite':  # Am - F - C - G lento, sino ocasional
        prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; seg = 4.0
        for k in range(int(d / seg) + 1):
            put(pad([NOTA(m) for m in prog[k % 4]], seg + 1.0), k * seg, .18)
            if k % 2 == 0: put(bell(NOTA([76, 72, 79, 74][k % 4]), 3.0), k * seg + 1.0, .12)
    elif tipo in ('tema', 'tema_suave'):  # tema brincalhão 104 BPM: marimba + pizz baixo + shaker
        bpm = 104; b = 60 / bpm
        mel = [72, 76, 79, 76, 77, 74, 71, 74, 72, 76, 79, 81, 79, 77, 76, 74]
        bas = [48, 48, 53, 55]; acor = [[60, 64, 67], [60, 64, 67], [65, 69, 72], [67, 71, 74]]
        compassos = int(d / (4 * b)) + 1
        for c in range(compassos):
            t0 = c * 4 * b
            put(pizz(NOTA(bas[c % 4] - 12), 4 * b, c), t0, .35); put(pizz(NOTA(bas[c % 4] - 12 + 7), 2 * b, c + 9), t0 + 2 * b, .25)
            for k in range(4):
                if tipo == 'tema' or k % 2 == 0: put(marimba(NOTA(mel[(c * 4 + k) % 16]), b), t0 + k * b + (b / 2 if (c + k) % 3 == 0 else 0), .28)
                put(np.random.default_rng(c * 7 + k).standard_normal(int(.05 * SR)) * np.exp(-np.arange(int(.05 * SR)) / SR / .015) * .05, t0 + k * b + b / 2)
                if k % 2 == 0: put(kick(), t0 + k * b, .22 if tipo == 'tema' else .12)   # v2: pulso marcado (referência: trilha percussiva)
            if tipo == 'tema': put(pad([NOTA(m) for m in acor[c % 4]], 4 * b), t0, .05)
        out = hpf(out, 35)
    elif tipo == 'pulso':  # v2: tensão/descoberta — grave pulsando em colcheias + tique agudo, sem melodia (deixa a voz livre)
        bpm = 112; b = 60 / bpm
        for i in range(int(d / (b / 2)) + 1):
            t0 = i * b / 2
            nt = np.sin(2 * np.pi * NOTA(33) * T(b / 2)) * np.exp(-T(b / 2) / .12); nt[:144] *= np.linspace(0, 1, 144); nt[-960:] *= np.linspace(1, 0, 960)
            put(nt, t0, .35 if i % 2 == 0 else .2)
            if i % 4 == 2: put(hpf(np.random.default_rng(i).standard_normal(int(.03 * SR)), 5000) * np.exp(-np.arange(int(.03 * SR)) / SR / .008), t0, .08)
            if i % 2 == 0: put(kick(), t0, .25)
        out = hpf(out, 30)
    elif tipo == 'triste':
        for k, ch in enumerate([[57, 60, 64], [53, 57, 60]]):
            put(pad([NOTA(m) for m in ch], 3.0), k * 2.6, .2)
        put(bell(NOTA(69), 3), 0.3, .1)
    elif tipo == 'stinger_titulo':  # riser 1 s + impacto + motivo de 3 notas (assinatura)
        rs = T(1.0); riser = bp(np.random.default_rng(5).standard_normal(len(rs)), 400, 8000) * (rs / 1.0) ** 2.5 * .6
        put(riser, 0.0)
        put(fx('tum', 1.2, 4) * .9, 1.0); put(fx('hs:crash', 1.2, 4) * .25, 1.0)
        for k, m in enumerate([79, 84, 88]): put(bell(NOTA(m), 2.2), 1.0 + k * 0.16, .35)
        put(pad([NOTA(60), NOTA(67), NOTA(76)], max(0.5, d - 1.0)), 1.0, .12)
    elif tipo == 'stinger_dia':  # motivo do dia (3 notas) + tum
        put(fx('tum', 0.9, 6) * .7, 0.0)
        for k, m in enumerate([79, 84, 88]): put(marimba(NOTA(m), .6), 0.05 + k * 0.13, .45)
    elif tipo == 'violao':  # v5 — personagem querida / amizade: dedilhado 84 BPM, C-G-Am-F
        b = 60 / 84; acs = [[48, 55, 60, 64, 67], [43, 55, 59, 62, 67], [45, 57, 60, 64, 69], [41, 53, 57, 60, 65]]
        padrao = [0, 2, 3, 4, 3, 2, 3, 1]
        for c in range(int(d / (4 * b)) + 1):
            ac = acs[c % 4]; t0 = c * 4 * b
            for k, idx in enumerate(padrao): put(pizz(NOTA(ac[idx]), 1.4, idx), t0 + k * b / 2, .32 if idx else .45)
        out = hpf(out, 50)
    elif tipo == 'synthwave':  # v5 — evolução/poder crescendo: arpejo serrilhado 110 BPM + bumbo 4/4 + palma
        b = 60 / 110; acs = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
        for c in range(int(d / (4 * b)) + 1):
            ac = acs[c % 4]; t0 = c * 4 * b
            put(nota_env(lpf(serra(NOTA(ac[0] - 24), 4 * b), 300), .01, .1), t0, .35)
            for k in range(16):
                put(nota_env(lpf(serra(NOTA(ac[k % 3] + (12 if k % 8 >= 4 else 0)), b / 4 * .9), 2400), .003, .03), t0 + k * b / 4, .09)
            for k in range(4):
                put(kick(), t0 + k * b, .3)
                if k % 2: put(caixa(.18, c * 4 + k), t0 + k * b, .12)
        out = hpf(out, 30)
    elif tipo == 'piano':  # v5 — emoção/reflexão: piano lento, Am-F-C-G
        b = 60 / 70; acs = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]
        mel = [76, 74, 72, 71, 72, 69, 67, 71]
        for c in range(int(d / (4 * b)) + 1):
            t0 = c * 4 * b
            for k, m in enumerate(acs[c % 4]): put(piano(NOTA(m), 4 * b + 1), t0 + k * .04, .16)
            put(piano(NOTA(mel[(2 * c) % 8]), 2 * b + 1), t0 + b, .22); put(piano(NOTA(mel[(2 * c + 1) % 8]), 2 * b + 1), t0 + 3 * b, .18)
    elif tipo == 'dark':  # v5 — isolamento/ameaça: drone grave sem bateria + sopro que respira
        t = T(d); lfo = .6 + .4 * np.sin(2 * np.pi * t / 7.0)
        dr = (np.sin(2 * np.pi * NOTA(33) * t) + .7 * np.sin(2 * np.pi * NOTA(33) * 1.003 * t) + .4 * np.sin(2 * np.pi * NOTA(40) * t)) * lfo
        nz = lpf(np.random.default_rng(seed).standard_normal(len(t)), 500) * (.5 + .5 * np.sin(2 * np.pi * t / 5.3)) * 1.5
        out += (dr * .25 + nz * .15) * np.minimum(1, t / 1.5)
        for k in range(int(d / 6) + 1): put(sub_thump(1.2, 40), k * 6 + 2, .35)
    elif tipo == 'comico':  # v5 — pastelão: oom-pah 120 BPM, tuba + marimba no contratempo
        b = .5; bas = [48, 43, 45, 41]; acs = [[64, 67, 72], [62, 67, 71], [64, 69, 72], [65, 69, 72]]
        for c in range(int(d / (4 * b)) + 1):
            t0 = c * 4 * b
            for k in range(4):
                if k % 2 == 0:
                    tb = lpf(np.sign(np.sin(2 * np.pi * NOTA(bas[c % 4] - 12 + (7 if k == 2 else 0)) * T(b * .6))), 500)
                    put(nota_env(tb, .01, .05), t0 + k * b, .3)
                else:
                    for m in acs[c % 4]: put(marimba(NOTA(m), b * .5), t0 + k * b, .14)
                put(caixa(.06, c + k) * .3, t0 + k * b + b / 2, .15)
        out = hpf(out, 40)
    elif tipo == 'silencio':
        pass
    return out

# ---------------- mixagem ----------------
def ler(path, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', str(path)] + (['-t', str(dur)] if dur else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).astype(float)
def dbg(db): return 10 ** (db / 20)

def adicionar(dst, x, t0, ganho=1.0):  # soma segura (início negativo, depois do fim, fonte vazia)
    i = int(round(t0 * SR)); src = max(0, -i); d0 = max(0, i)
    q = min(len(x) - src, len(dst) - d0)
    if q > 0: dst[d0:d0 + q] += x[src:src + q] * ganho
def bordas_suaves(x, entrada, saida):
    x = np.array(x, dtype=np.float32, copy=True)
    a = min(len(x), max(0, round(entrada * SR))); b = min(len(x) - a, max(0, round(saida * SR)))
    if a: x[:a] *= np.linspace(0, 1, a, dtype=np.float32)
    if b: x[-b:] *= np.linspace(1, 0, b, dtype=np.float32)
    return x
def repetir_suave(base, tamanho, cf=.12):  # loop com crossfade (sem clique na emenda)
    base = np.asarray(base, dtype=np.float32)
    if len(base) < 2: return np.zeros(tamanho, np.float32)
    f = min(max(1, round(cf * SR)), len(base) // 2); passo = len(base) - f
    sobe = np.linspace(0, 1, f, dtype=np.float32); out = np.zeros(tamanho, np.float32)
    for ini in range(0, tamanho, passo):
        m = min(len(base), tamanho - ini); tr = base[:m].copy()
        if ini: k = min(f, m); tr[:k] *= sobe[:k]
        if ini + passo < tamanho and m > passo: tr[passo:] *= 1 - sobe[:m - passo]
        out[ini:ini + m] += tr
    return out
def media_movel(x, w):  # soma acumulada: O(n)
    x = np.asarray(x)
    if not x.size: return x.copy()
    w = min(len(x), max(1, int(w))); c = np.empty(len(x) + 1); c[0] = 0; np.cumsum(x, dtype=np.float64, out=c[1:])
    y = (c[w:] - c[:-w]) / w; e = w // 2
    return np.pad(y, (e, len(x) - len(y) - e), mode='edge').astype(np.float32)

def main():
    deixas = json.load(open(sys.argv[1], encoding='utf-8')); voz_p = sys.argv[2]; saida = sys.argv[3]
    ate = float(sys.argv[sys.argv.index('--ate') + 1]) if '--ate' in sys.argv else None
    voz = ler(voz_p, ate).astype(np.float32)
    if not voz.size: raise ValueError('A voz está vazia.')
    n = len(voz) + int(1.5 * SR)
    L = np.zeros(n, np.float32); Rr = np.zeros(n, np.float32)
    def soma(x, t0, ganho_db, pan=0.0):
        gl = math.cos((pan + 1) * math.pi / 4) * 1.414; gr = math.sin((pan + 1) * math.pi / 4) * 1.414
        adicionar(L, x, t0, dbg(ganho_db) * gl); adicionar(Rr, x, t0, dbg(ganho_db) * gr)
    # envelope da voz: ducking, cavar, ambiente nas pausas, teto dos efeitos
    env = np.sqrt(media_movel(voz.astype(np.float64) ** 2, int(.05 * SR)))
    env_voz = np.pad(media_movel(env, int(.15 * SR)), (0, n - len(env)))
    envl = media_movel(env, int(.3 * SR)); falando = np.clip(envl / (envl.max() * .08 + 1e-9), 0, 1).astype(np.float32)
    falando = np.pad(falando, (0, n - len(falando)))
    # v2 — abre espaço para a voz: até ~6 dB a menos em 300–3500 Hz na trilha/ambiente/piso enquanto alguém fala
    def cavar(x, prof=0.5): return (x - bp(x, 300, 3500) * prof * falando).astype(np.float32)
    # v2 — dropout: silêncio (menos a voz) antes de uma revelação; [{de, ate}] — janelas se compõem pelo mínimo
    corte = np.ones(n, np.float32); f_ = max(1, round(.06 * SR))
    # v5 — dropout LITERAL e de PUNCHLINE (referências: ~1 por minuto; a trilha corta em seco NA palavra que pede silêncio)
    #   "palavras": caminho do alinhamento (lista {palavra, inicio, fim}); padrão: alinhamento/palavras.json ao lado das deixas
    #   automático: silêncio/pausa/congela/parou/calou/quieto → corta da palavra até +0,9 s ("dropout_auto": false desliga)
    #   "dropout_frases": ["fim da punchline", ...] → corta 0,8 s logo depois da última palavra da frase (o beat da piada)
    dropouts = list(deixas.get('dropout', []))
    pal_p = deixas.get('palavras') or str(Path(sys.argv[1]).resolve().parent / 'alinhamento' / 'palavras.json')
    pal = json.load(open(pal_p, encoding='utf-8')) if Path(pal_p).exists() else []
    if pal:
        import re, unicodedata
        tira = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
        # o alinhamento traz pontuação como "palavra" e separa "terça -feira": tira os vazios e quebra no hífen
        pal = [dict(p, palavra=pd) for p in pal for pd in re.split(r'[-\s]+', p['palavra']) if re.sub(r'[^a-z0-9]', '', tira(pd))]
        toks = [re.sub(r'[^a-z0-9]', '', tira(p['palavra'])) for p in pal]
        GATILHO = re.compile(r'^(silencio|pausa|congel\w*|parou|calou|calaram|quieto|quietos|mudo)$')
        lit = 0
        if deixas.get('dropout_auto', True):
            for i, tk in enumerate(toks):
                duplo = tk in ('para', 'parar', 'param', 'parou', 'pararam') and i + 1 < len(toks) and toks[i + 1] == 'de'   # "para de respirar"
                if GATILHO.match(tk) or duplo:
                    j = i + 1 if duplo else i
                    dropouts.append({'de': pal[i]['inicio'] - .03, 'ate': pal[j]['fim'] + .9}); lit += 1
        nf = 0
        for fr in deixas.get('dropout_frases', []):
            alvo = [re.sub(r'[^a-z0-9]', '', tira(w)) for w in re.split(r'[-\s]+', fr)]; alvo = [a for a in alvo if a]; L_ = len(alvo)
            achou = [i for i in range(len(toks) - L_ + 1) if toks[i:i + L_] == alvo]
            if not achou: print(f'  << AVISO dropout_frases: não achei "{fr}" no alinhamento'); continue
            fim = pal[achou[0] + L_ - 1]['fim']; prox = pal[achou[0] + L_]['inicio'] if achou[0] + L_ < len(pal) else fim + 1
            dropouts.append({'de': fim + .02, 'ate': max(fim + .5, min(fim + .8, prox + .25))}); nf += 1
        print(f'dropout v5: {lit} literais (palavra) + {nf} de punchline + {len(deixas.get("dropout", []))} manuais')
    deixas['_dropouts'] = dropouts
    for dp in dropouts:
        a_ = max(0, min(n, round(dp['de'] * SR))); b_ = max(0, min(n, round(dp['ate'] * SR)))
        if b_ <= a_: continue
        l_, r_ = max(0, a_ - f_), min(n, b_ + f_)
        corte[l_:a_] = np.minimum(corte[l_:a_], (a_ - np.arange(l_, a_)) / f_)
        corte[a_:b_] = 0
        corte[b_:r_] = np.minimum(corte[b_:r_], (np.arange(b_, r_) - b_) / f_)
    # v4 — respiro: pausa SUSTENTADA da fala (> ~0,6 s), 0..1 suave. Vão curto entre palavras não conta (não bombeia).
    # Medido em QI/Força da referência (11/11/2026): na pausa a mixagem fica só 5–6 dB abaixo da fala; a nossa ficava 13 dB abaixo.
    respiro = np.clip((media_movel((1 - falando).astype(np.float64), int(.6 * SR)) - .5) * 2, 0, 1)
    respiro = media_movel(respiro, int(.25 * SR)).astype(np.float32)
    sobe_trilha = dbg(deixas.get('trilha_pausa_db', 6)) - 1
    # trilha
    mus = np.zeros(n, np.float32); mus_st = np.zeros(n, np.float32); tem_mus = np.zeros(n, bool)
    for m in deixas.get('musica', []):
        if m['tipo'] != 'silencio': tem_mus[max(0, int(m['de'] * SR)):max(0, int(m['ate'] * SR))] = True
        if m['de'] >= n / SR: continue                      # v3: não sintetiza trilha fora do trecho
        m = dict(m, ate=min(m['ate'], n / SR + 0.5))
        d = m['ate'] - m['de']
        if d <= 0 or m['tipo'] == 'silencio': continue
        x = norm(faixa(m['tipo'], d, 1), 0.5)
        x = bordas_suaves(x, .25, .25) if m['tipo'] not in ('stinger_titulo', 'stinger_dia') else bordas_suaves(x, 0, .25)
        # stinger já entra alto e quase sempre cai numa pausa: fica FORA da subida do respiro (senão passa da voz)
        calib = CALIB_TRILHA.get(m['tipo'], 0)   # v5: mesmo 'nivel' = mesma loudness do 'tema' (noite/triste antigos continuam ~+7 dB: usar -25)
        adicionar(mus_st if m['tipo'].startswith('stinger') else mus, x, m['de'], dbg(m.get('nivel', -18) + calib + deixas.get('ganho_trilha_db', 9)))
    cob = float(tem_mus[:len(voz)].mean() * 100)
    print(f'trilha cobre {cob:.0f} % do tempo' + ('  << AVISO: meta v4 >= 85 % (a referência tem trilha contínua)' if cob < 85 else ''))
    print(f'respiros (pausas sustentadas da fala): {float((respiro[:len(voz)] > .5).mean() * 100):.0f} % do tempo  (referência: 20-25 %)')
    # v2 — timbre: trilha com mais grave e menos médio (referência: 46 % da energia < 120 Hz, só 14 % em 500–2000 Hz)
    mus = mus + 0.8 * lpf(mus, 140) - 0.35 * bp(mus, 500, 2000); mus_st = mus_st + 0.8 * lpf(mus_st, 140) - 0.35 * bp(mus_st, 500, 2000)
    # v4 — a trilha SOBE no respiro (trilha_pausa_db, padrão +6 dB; 0 desliga) e volta antes da próxima fala
    soma(cavar((mus * (1 + sobe_trilha * respiro) + mus_st) * (1 - 0.45 * falando)) * corte, 0, 0, 0); del mus, mus_st
    # v2 — piso: tom de sala contínuo (referência: cama presente 98 % do tempo)
    if deixas.get('piso', -34) is not None:
        sala = sorted((SFX_DIR / 'sala_tom').glob('*.mp3')) if (SFX_DIR / 'sala_tom').exists() else []
        base = repetir_suave(hpf(ler(sala[0]), 40), n, 1.0) if sala else lpf(np.random.default_rng(77).standard_normal(n), 900)
        base = bordas_suaves(norm(hpf(base, 40), .5), .5, 1.0)
        soma(cavar(base) * corte, 0, deixas.get('piso', -34), 0); del base
    # ambientes
    amb = np.zeros(n, np.float32)
    for a in deixas.get('ambiente', []):
        d = a['ate'] - a['de']
        if d <= 0: continue
        if a.get('arquivo'):
            base = repetir_suave(arquivo(a['arquivo'], a.get('ini', 0)), int(d * SR), 0.5)
        else:
            m2 = lambda a_, b_: a_[:min(len(a_), len(b_))] + b_[:min(len(a_), len(b_))]
            base = {'noite': lambda: m2(fx('lib:grilos', d, 11), .6 * fx('cidade_noite', d, 12)),
                    'rua': lambda: m2(fx('lib:brisa', d, 13), .7 * fx('lib:passaros', d, 14)),
                    'cozinha': lambda: .6 * fx('lib:passaros', d, 15),
                    'escola': lambda: m2(fx('lib:criancas', d, 16), .5 * fx('lib:brisa', d, 17))}[a['tipo']]()
        base = bordas_suaves(norm(np.asarray(base, np.float32), .5), .4, .4)
        adicionar(amb, base, a['de'], dbg(a.get('nivel', -30) + deixas.get('ganho_amb_db', 6)))
    # v2 — ambiente sobe ~4 dB nas pausas da fala (referência: cama sem fala ≈ −16 dB da voz; a nossa ficava em −24)
    soma(cavar(amb * (1 + 1.0 * (1 - falando))) * corte, 0, 0, 0); del amb
    # efeitos: barramento próprio com teto relativo à voz; "livre" fica fora do teto
    efx = [np.zeros(n, np.float32), np.zeros(n, np.float32)]; livre = [np.zeros(n, np.float32), np.zeros(n, np.float32)]
    GRAVES = ('tum', 'impacto', 'pancada', 'trovao', 'porta', 'queda', 'boom', 'slam', 'sub_drop', 'impacto_grave')
    # v5 (11/11/2026) — piso RELATIVO À VOZ: o Gemini (via Antigravity) ouviu o v1 do kit e disse "sem foley" em 2:00–4:00;
    # medido: efeitos sob a fala ficavam 20–36 dB abaixo da voz (referência ~ -9). O 'nivel' é absoluto e o arquivo é
    # normalizado por pico, então roupa/moeda/papel (pico curto, pouca energia) sumiam. Agora cada efeito que cai na fala
    # sobe até, no mínimo, piso_efeitos_db da voz local (máx. +12 dB). O teto continua valendo. null desliga;
    # "sem_piso": true por efeito; efeitos 'longe' e camas (plateia_murmurio, sala, ambiente) ficam de fora.
    piso_ef = deixas.get('piso_efeitos_db', -12)
    CAMAS = ('murmurio', 'sala_tom', 'ambiente', 'chuva', 'vento_cont', 'cidade')
    w50 = int(.05 * SR); subidos = []
    for k, e in enumerate(deixas.get('efeitos', [])):
        x = arquivo(e['arquivo'], e.get('ini', 0), e.get('dur')) if e.get('arquivo') else fx(e['tipo'], e.get('dur', 0.5), 100 + k)
        x = norm(np.asarray(x, np.float32), .9)
        if not x.size: continue
        if e.get('longe'): x = norm(longe(x, e['longe']), .9)
        nome = (e.get('arquivo') or e.get('tipo') or '').lower()
        if e.get('sub', any(g in nome for g in GRAVES)) and not e.get('longe'):
            s = sub_thump(); pk = int(np.abs(x[: int(.3 * SR)]).argmax())
            y = np.zeros(max(len(x), pk + len(s)), np.float32); y[:len(x)] += x; y[pk:pk + len(s)] += s * .7
            x = y * (.9 / max(.9, np.abs(y).max()))
        pan = e.get('pan', 0); gl = math.cos((pan + 1) * math.pi / 4) * 1.414; gr = math.sin((pan + 1) * math.pi / 4) * 1.414
        bus = livre if e.get('livre') else efx; gn = dbg(e.get('nivel', -14) + deixas.get('ganho_efeitos_db', 4))
        if piso_ef is not None and not e.get('sem_piso') and not e.get('longe') and not any(c in nome for c in CAMAS):
            a0 = max(0, int(e['t'] * SR)); dur = min(len(x), int(.6 * SR))
            if a0 < len(falando) and falando[a0:a0 + dur].max() >= .5:          # só quando cai na fala
                ex_env = np.sqrt(media_movel(x[:dur].astype(np.float64) ** 2, w50))
                ex = float(ex_env.max()) * gn; vz = float(env[a0:a0 + dur].max()) if a0 < len(env) else 0.0  # pico 50 ms da voz
                alvo = vz * dbg(piso_ef)
                if ex > 1e-9 and ex < alvo:
                    sobe = min(alvo / ex, dbg(deixas.get('piso_max_db', 18))); gn *= sobe; subidos.append(20 * math.log10(sobe))
        adicionar(bus[0], x, e['t'], gn * gl); adicionar(bus[1], x, e['t'], gn * gr)
    if subidos:
        print(f'piso v5: {len(subidos)} efeitos subidos sob a fala (mediana +{float(np.median(subidos)):.1f} dB, máx +{max(subidos):.1f})')
    # v2 — teto: durante a fala o envelope RMS dos efeitos fica <= teto_efeitos_db da voz (controle por envelope, não pico por amostra)
    teto = dbg(deixas.get('teto_efeitos_db', -2))
    e_env = np.sqrt(media_movel(0.5 * (efx[0].astype(np.float64) ** 2 + efx[1].astype(np.float64) ** 2), int(.03 * SR)))
    ativo = media_movel((falando >= .5).astype(np.float32), int(.24 * SR)) > 0      # retenção ±120 ms
    bruto = np.ones(n, np.float32)
    bruto[ativo] = np.minimum(1.0, env_voz[ativo] * teto / np.maximum(e_env[ativo], 1e-9))
    passo = SR // 1000; ini = np.arange(0, n, passo)
    red = (-20 * np.log10(np.maximum(np.minimum.reduceat(bruto, ini), 1e-8))).tolist()   # dB de redução por ms
    for j in range(1, len(red)): red[j] = max(red[j], red[j - 1] - 0.06)             # liberação 60 dB/s
    for j in range(len(red) - 2, -1, -1): red[j] = max(red[j], red[j + 1] - 0.6)     # ataque antecipado 600 dB/s
    g = (10 ** (-np.interp(np.arange(n), ini, red) / 20)).astype(np.float32)
    L += efx[0] * g + livre[0]; Rr += efx[1] * g + livre[1]; del efx, livre, g, bruto
    # voz
    soma(voz, 0, 0, 0)
    est = np.empty((n, 2), np.float32); est[:, 0] = L; est[:, 1] = Rr
    tmp = Path(saida).with_suffix('.tmp.f32'); est.tofile(tmp)
    base = ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', str(tmp)]
    med = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', str(tmp), '-af', 'loudnorm=I=-14:TP=-1:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(med[med.rindex('{'):med.rindex('}') + 1])
    ln = f"loudnorm=I=-14:TP=-1:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
    subprocess.run(base + ['-af', ln, '-ar', str(SR), '-c:a', 'pcm_s16le', saida], check=True)
    tmp.unlink()
    relatorio_v5(deixas, len(voz) / SR)
    print('mix salvo:', saida)

def relatorio_v5(deixas, dur):
    """Metas tiradas da escuta do Gemini nas referências (QI, Velocidade, IA 2004), 11/11/2026. Só avisa, não muda nada."""
    mnt = max(dur / 60, 1e-6); av = []
    dps = [d for d in deixas.get('_dropouts', deixas.get('dropout', [])) if d['de'] < dur]
    mus = [m for m in deixas.get('musica', []) if m['de'] < dur and m['tipo'] not in ('silencio',) and not m['tipo'].startswith('stinger')]
    tipos = {m['tipo'] for m in mus}; trechos = sorted(mus, key=lambda m: m['de'])
    maior = max((m['ate'] - m['de'] for m in trechos), default=0)
    ef = [e for e in deixas.get('efeitos', []) if e['t'] < dur]
    nome = lambda e: (e.get('arquivo') or e.get('tipo') or '').lower()
    tonais = sum(1 for e in ef if e.get('tipo') in STINGERS_TONAIS)
    cartoon = sum(1 for e in ef if any(k in nome(e) for k in ('cartoon', 'boing', 'slip', 'mola', 'slurp')) or e.get('tipo') in ('xilofone_plink', 'trombone_fracasso', 'rimshot'))
    print(f'metas v5 ({dur / 60:.1f} min): dropouts {len(dps) / mnt:.1f}/min | trilhas {len(tipos)} tipos, {len(trechos) / mnt:.1f} trocas/min, maior trecho {maior:.0f} s'
          f' | stingers tonais {tonais} | gags de desenho {cartoon / mnt:.1f}/min | efeitos {len(ef) / mnt:.0f}/min')
    if dur >= 120:
        if len(dps) / mnt < .7: av.append('dropouts < 0,7/min (referência ~1/min: corte seco na punchline e na palavra "silêncio/para")')
        if len(tipos) < min(5, 2 + int(dur // 120)): av.append(f'só {len(tipos)} tipos de trilha (referência troca de gênero a cada fase: violao, synthwave, piano, dark, comico, tema…)')
        if maior > 90: av.append(f'um trecho de trilha com {maior:.0f} s (referência: 15–75 s por fase)')
        if tonais < mnt * .3: av.append('poucos stingers tonais (trombone_fracasso, xilofone_plink, marimba_espanto, baixo_ironico, piano_nota, rimshot)')
        if cartoon / mnt < .5: av.append('gags de desenho < 0,5/min (referência cômica ~1/min, variando o som)')
    for a in av: print('  << AVISO v5:', a)

if __name__ == '__main__':
    main()
