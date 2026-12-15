"""Checagem INSTANTÂNEA do storyboard (sem render): a tomada está viva ou é só câmera empurrando?
Régua v4 medida em QI e Força da referência (11/11/2026): tomadas de ~3 s com 1,2-1,8 mudanças DENTRO da tomada
(pose, expressão, objeto, cartão), câmera travada com ação em 32-45 % do tempo e empurrando em só 16-19 %.
A v1 do kit tinha 81 tomadas em 3 min (referência: 46-51), 40 % sem nenhuma mudança interna e câmera empurrando em 45 % do tempo.

uso: python tomadas_vivas.py projects/<p> [--de s] [--ate s] [--lista]
Conta como batida dentro da tomada: troca de clipe ou de expressão, movimento de personagem, objeto com evento de tempo
(em/cai/abre/troca/...), efeito de câmera, elemento 2D que entra. Sai com código 1 se a régua não fechar."""
import sys, os, json, math

TEMPO = {'em', 'splat', 'crac', 'prende', 'solta', 'de2', 'deita', 'troca', 'dispara', 'cai', 'chega', 'realce', 'corrige', 'nota',
         'liga_vent', 'porta_aberta', 'abre', 'confete', 'liga', 'bingo', 'brilho', 'pega', 't', 'de'}
PARADOS = {'idle', 'sit', 'talk', 'dz_pose', None}
FOLGA = 0.35    # mudança nos primeiros 0,35 s é a própria entrada da tomada, não é batida

def tempos(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in TEMPO and isinstance(v, (int, float)): yield v
            elif isinstance(v, list) and k in ('em', 'mia', 'jogadas', 'marca'):
                for x in v:
                    if isinstance(x, (int, float)): yield x
                    else: yield from tempos(x)
            else: yield from tempos(v)
    elif isinstance(o, list):
        for x in o: yield from tempos(x)

def batidas(c, editorial):
    a, b = c['inicio'], c['fim']; ts = []
    dentro = lambda t: a + FOLGA < t < b - 0.15
    for p in c.get('personagens', []):
        ac = sorted((x for x in p.get('acoes', []) if not x.get('fala')), key=lambda x: x['de'])
        # gesto (clipe que não é ficar parado) já é uma mudança visível, mesmo começando junto com a tomada
        ts += [max(x['de'], a + FOLGA + .01) for x in ac if x.get('clip') not in PARADOS and x['de'] < b - 0.3 and x.get('ate', b) > a + FOLGA]
        for x, y in zip(ac[:-1], ac[1:]):
            if (x.get('clip'), x.get('expressao')) != (y.get('clip'), y.get('expressao')) and dentro(y['de']): ts.append(y['de'])
        for m in p.get('movimentos', []):
            if dentro(m.get('de', a)) or (m.get('de', a) <= a + FOLGA and m.get('ate', b) - m.get('de', a) >= 0.8): ts.append(max(m.get('de', a), a + FOLGA + .01))
    for o in c.get('objetos', []):
        ts += [t for t in tempos(o.get('params', {})) if dentro(t)]
        for m in o.get('movimentos', []) if isinstance(o.get('movimentos'), list) else []:
            if dentro(m.get('de', a)): ts.append(m['de'])
    ts += [e['de'] for e in c.get('efeitos', []) if dentro(e.get('de', a))]
    ts += [e['de'] for e in editorial if e.get('tipo') != 'hud_dz' and dentro(e.get('de', -1))]
    ts.sort(); out = []
    for t in ts:
        if not out or t - out[-1] > 0.4: out.append(t)
    return out

def empurra(c):
    """câmera chegando perto a >= 2 %/s (mesmo limiar do medir_video.py)"""
    cam = c.get('camera') or {}; dur = max(0.1, c['fim'] - c['inicio'])
    if cam.get('tipo') == 'travelling':
        d0 = math.dist(cam['de']['pos'], cam['de']['olha']); d1 = math.dist(cam['para']['pos'], cam['para']['olha'])
        return d0 > 0 and (d0 - d1) / d0 / dur >= 0.02
    return cam.get('tipo') == 'enquadrar' and (1 - cam.get('aproxima', 1)) / dur >= 0.02

def main():
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    proj = sys.argv[1]
    arg = lambda n, d: float(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
    sb = json.load(open(os.path.join(proj, 'storyboard.json'), encoding='utf-8'))
    de, ate = arg('--de', 0), arg('--ate', 1e9)
    cenas = [c for c in sb['cenas'] if de <= c['inicio'] < ate]
    if not cenas: sys.exit('nenhuma tomada na faixa')
    ed = sb.get('editorial', [])
    dur = cenas[-1]['fim'] - cenas[0]['inicio']
    ds = sorted(c['fim'] - c['inicio'] for c in cenas)
    bs = [batidas(c, ed) for c in cenas]
    mortas = [(c, len(b)) for c, b in zip(cenas, bs) if not b and c['fim'] - c['inicio'] >= 2.0]
    t_emp = sum(c['fim'] - c['inicio'] for c in cenas if empurra(c))
    linhas = [
        ('tomadas por minuto', round(len(cenas) / dur * 60, 1), 14, 22, 'ref 15-17; v1 do kit 27'),
        ('tomada mediana (s)', round(ds[len(ds) // 2], 2), 2.5, 3.4, 'ref 3,1-3,3; v1 do kit 2,0'),
        ('batidas por tomada', round(sum(map(len, bs)) / len(cenas), 2), 1.2, 9, 'ref 1,2-1,8; v1 do kit 0,86'),
        ('tomadas >= 2 s sem batida %', round(len(mortas) / len(cenas) * 100, 1), 0, 15, 'tomada longa sem nada mudando = tomada morta'),
        ('mudanças por minuto (cortes + batidas)', round((len(cenas) + sum(map(len, bs))) / dur * 60, 1), 36, 55, 'ref 38-43'),
        ('câmera empurrando % do tempo', round(t_emp / dur * 100, 1), 0, 35, 'ref 16-19 no vídeo; quando o boneco atua, a câmera trava (aproxima 1) ou só deriva 2-3 graus'),
        ('tomadas > 6 s %', round(sum(d > 6 for d in ds) / len(ds) * 100, 1), 5, 22, 'ref 12-20: plano longo COM ação contínua'),
    ]
    print(f'{len(cenas)} tomadas em {dur:.0f} s')
    ruim = 0
    for nome, v, lo, hi, ref in linhas:
        ok = lo <= v <= hi; ruim += not ok
        print(f"  {'ok  ' if ok else 'FORA'} {nome}: {v}  (alvo {lo}-{hi}; {ref})")
    if mortas:
        print(f'\n{len(mortas)} tomadas mortas (>= 2 s, 1 clipe + 1 expressão, nada entra/sai): dar batidas (tools/atuacao.py) ou fundir na vizinha')
        if '--lista' in sys.argv or len(mortas) <= 25:
            for c, _ in mortas:
                quem = ', '.join(f"{p['id']}:{(p.get('acoes') or [{}])[0].get('clip', '-')}" for p in c.get('personagens', []))
                print(f"   {c['inicio']:7.2f}-{c['fim']:7.2f} ({c['fim'] - c['inicio']:.1f} s)  {quem}  {c.get('motivo', '')[:50]}")
    sys.exit(1 if ruim else 0)

if __name__ == '__main__':
    main()
