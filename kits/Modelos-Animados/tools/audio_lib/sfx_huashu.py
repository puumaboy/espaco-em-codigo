"""Efeitos sonoros portados de huashu-art-motion (MIT, alchaincyf) — scripts/audio/synth_艺术史速通.py.
Síntese pura em numpy, sem amostras. Adaptados ao nicho de finanças:
  tink     → preço/etiqueta que "acende", moeda tocando vidro, ideia (ding)
  swipe    → passagem rápida de cartão/papel, troca de rótulo
  queda    → slide whistle descendo: valor/saldo que cai, dinheiro que some
  subida   → boing ascendente: valor que sobe, juros que aumentam
  tick     → um clique de contador (use 'contador' para contagem de números)
  contador → sequência de ticks acelerando até o valor falado
  crash    → algo quebra: orçamento estoura, "quebrou"
  thump    → baque suave com brilho: valor/carimbo cai no objeto (par do slam visual)
  clap     → palma única (fecho positivo)
  kick     → batida grave curta (ênfase)
Uso no mixar_efeitos.py: tipo "hs:<nome>"."""
import numpy as np
import scipy.signal as ss

SR = 48000


def _t(d):
    return np.arange(max(2, int(d * SR))) / SR


def _bp(x, lo, hi, o=2):
    return ss.sosfilt(ss.butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)


def _hp(x, fc, o=2):
    return ss.sosfilt(ss.butter(o, fc, 'high', fs=SR, output='sos'), x)


def tink(r, d=0.35):
    t = _t(d)
    return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / tau)
               for f, a, tau in ((5720, 1, .12), (6506, .6, .09), (6315, .25, .1), (5490, .35, .08), (1533, .1, .05)))


def swipe(r, d=0.2):
    t = _t(d)
    return _bp(r.standard_normal(len(t)), 2500, 9000) * np.sin(np.pi * t / t[-1]) ** 2


def queda(r, d=0.35, f0=1550, f1=325):
    t = _t(d)
    f = f0 * (f1 / f0) ** (t / t[-1])
    env = np.minimum(1, t / .015) * np.minimum(1, (t[-1] - t) / .01 + 1e-4)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env


def subida(r, d=0.16, f0=600, f1=985):
    t = _t(d)
    f = f0 * (f1 / f0) ** (t / t[-1])
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = sum(a * np.sin(k * ph) for k, a in enumerate([1, .5, .35, .2, .1], 1))
    return tone * np.maximum(0.0, np.sin(np.pi * t / t[-1])) ** .5


def tick(r, d=0.028):
    t = _t(d)
    body = (.75 * np.sin(2 * np.pi * 1180 * t) + .55 * np.sin(2 * np.pi * 2460 * t)) * np.exp(-t / .011)
    click = _hp(r.standard_normal(len(t)), 3500) * np.exp(-t / .004) * .35
    return body + click


def contador(r, d=1.0, n=14):
    """Ticks que aceleram e terminam no fim de d (o número 'assenta' quando é falado)."""
    out = np.zeros(int(d * SR) + 800)
    for i in range(n):
        u = (i / (n - 1)) ** .6
        pos = int(u * d * SR)
        s = tick(r) * (.6 + .4 * u)
        out[pos:pos + len(s)] += s[:len(out) - pos]
    return out


def crash(r, d=0.6):
    t = _t(d)
    f = 60 + 40 * np.exp(-t / .02)
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .07)
    hiss = _hp(r.standard_normal(len(t)), 2500) * np.exp(-t / .13)
    shards = np.zeros_like(t)
    for _ in range(14):
        s = r.uniform(.02, .4); i = int(s * SR); g = r.uniform(.2, .7) * np.exp(-s / .2)
        seg = _hp(r.standard_normal(int(.03 * SR)), 4000) * np.exp(-_t(.03)[:int(.03 * SR)] / .005) * g
        shards[i:i + len(seg)] += seg[:len(shards) - i]
    ring = sum(a * np.sin(2 * np.pi * fr * t) * np.exp(-t / tau)
               for fr, a, tau in ((1669, .25, .15), (2302, .2, .1), (4462, .12, .08), (7320, .3, .12), (7921, .25, .1)))
    return thump * 1.2 + hiss * .6 + shards + ring


def thump(r, d=0.2, f=90):
    t = _t(d)
    out = np.sin(2 * np.pi * f * t) * np.exp(-t / .05)
    return out + sum(.08 * np.sin(2 * np.pi * fr * t) * np.exp(-t / .06) for fr in (531, 852, 921, 965, 1058))


def clap(r, d=0.18):
    t = _t(d); env = np.zeros_like(t)
    for dd in (0, .009, .018):
        env += (t >= dd) * np.exp(-np.maximum(t - dd, 0) / (.006 if dd < .018 else .05))
    return _bp(r.standard_normal(len(t)), 1200, 6000) * env


def kick(r, d=0.35, f0=150, f1=48, tau=.18):
    t = _t(d); f = f1 + (f0 - f1) * np.exp(-t / .025)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau) + _hp(r.standard_normal(len(t)), 3000) * np.exp(-t / .003) * .15


def porta_carro(r, d=0.32):
    """Porta de carro fechando: impacto abafado de borracha + clique metálico da trava."""
    t = _t(d)
    f = 58 + 52 * np.exp(-t / .018)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .055) * 1.15
    seal = _bp(r.standard_normal(len(t)), 90, 480) * np.exp(-t / .032) * .55
    latch_t = np.maximum(0.0, t - .016)
    latch_mask = (t >= .016).astype(np.float64)
    latch = latch_mask * (
        .42 * np.sin(2 * np.pi * 1780 * latch_t) * np.exp(-latch_t / .012)
        + .28 * np.sin(2 * np.pi * 3120 * latch_t) * np.exp(-latch_t / .008)
        + .25 * _bp(r.standard_normal(len(t)), 1400, 4200) * np.exp(-latch_t / .006)
    )
    return body + seal + latch


def carro_partindo(r, d=1.1):
    """Carro saindo / acelerando suave: ronco médio-grave limpo (sem chiado agudo) + rolagem de pneu."""
    t = _t(d)
    u = np.clip(t / max(t[-1], 1e-4), 0.0, 1.0)
    env = np.maximum(0.0, np.sin(np.pi * u ** .75)) ** 1.4
    rpm = 72 + 78 * np.maximum(0.0, np.sin(np.pi * np.minimum(1.0, u * 1.15))) ** .85
    ph = 2 * np.pi * np.cumsum(rpm) / SR
    motor = (.75 * np.sin(ph) + .48 * np.sin(2 * ph + .4) + .26 * np.sin(3 * ph + 1.1) + .12 * np.sin(4 * ph))
    pneu = _bp(r.standard_normal(len(t)), 85, 420) * .32
    return (motor * .85 + pneu) * env


def carro_passando(r, d=0.95):
    """Carro em movimento / passando com leve efeito Doppler médio-grave."""
    t = _t(d)
    u = np.clip(t / max(t[-1], 1e-4), 0.0, 1.0)
    env = np.maximum(0.0, np.sin(np.pi * u)) ** 1.6
    f = 118 * (1.14 - .28 * (1 / (1 + np.exp(-10 * (u - .5)))))
    ph = 2 * np.pi * np.cumsum(f) / SR
    motor = .7 * np.sin(ph) + .45 * np.sin(2 * ph) + .2 * np.sin(3 * ph)
    rodagem = _bp(r.standard_normal(len(t)), 95, 460) * .35
    return (motor * .8 + rodagem) * env


def chaves(r, d=0.28):
    """Tilintar curto de chave de carro sendo entregue."""
    t = _t(d)
    out = np.zeros_like(t)
    for dt_s, f0, g in ((0.0, 3280, 1.0), (0.055, 4120, 0.8), (0.115, 3690, 0.65)):
        u = np.maximum(0.0, t - dt_s)
        m = (t >= dt_s).astype(np.float64)
        out += m * g * (
            np.sin(2 * np.pi * f0 * u) * np.exp(-u / .028)
            + .55 * np.sin(2 * np.pi * (f0 * 1.46) * u) * np.exp(-u / .018)
        )
    return out


def xicara(r, d=0.20):
    """Toque curto de xícara de espresso no pires."""
    t = _t(d)
    return (
        .9 * np.sin(2 * np.pi * 2140 * t) * np.exp(-t / .035)
        + .55 * np.sin(2 * np.pi * 3580 * t) * np.exp(-t / .022)
        + .25 * np.sin(2 * np.pi * 5120 * t) * np.exp(-t / .012)
    )


def raspao(r, d=0.34):
    """Raspão curto de roda/calota no meio-fio (zerkratzte Felge)."""
    t = _t(d)
    u = np.clip(t / max(t[-1], 1e-4), 0.0, 1.0)
    env = np.maximum(0.0, np.sin(np.pi * u ** .7)) ** 1.3
    atrito = _bp(r.standard_normal(len(t)), 650, 2400) * (.7 + .3 * np.sin(2 * np.pi * 38 * t))
    metal = (.5 * np.sin(2 * np.pi * 1420 * t) + .35 * np.sin(2 * np.pi * 2280 * t)) * np.exp(-t / .09)
    return atrito * env * .85 + metal * .6


GERADORES = dict(tink=tink, swipe=swipe, queda=queda, subida=subida, tick=tick, contador=contador,
                 crash=crash, thump=thump, clap=clap, kick=kick,
                 porta_carro=porta_carro, carro_partindo=carro_partindo, carro_passando=carro_passando,
                 chaves=chaves, xicara=xicara, raspao=raspao)


def gerar(nome, duracao, seed):
    r = np.random.default_rng(seed)
    g = GERADORES[nome]
    x = g(r, duracao) if nome in ('queda', 'subida', 'contador', 'swipe', 'porta_carro', 'carro_partindo', 'carro_passando', 'chaves', 'xicara', 'raspao') else g(r)
    return np.asarray(x, dtype=np.float64)

