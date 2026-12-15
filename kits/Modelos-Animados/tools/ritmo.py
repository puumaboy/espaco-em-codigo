"""Ritmo da FALA — a régua v4 medida em QI e Força da referência (11/11/2026).
A referência fala ~1,9 palavra/s no total, ocupa só 53-60 % do tempo com voz e abre ~7 pausas de ação (>= 1,3 s) por minuto,
duas delas com 2-6 s (virada de dia, depois da piada). A v1 do kit: 2,4 palavras/s, 72 % de voz, 1 pausa por minuto.

  python ritmo.py roteiro <roteiro_tts.txt>            ANTES de gerar o áudio (não gasta crédito): palavras, pausas, duração prevista
  python ritmo.py audio <voz.mp3> [mix.wav] [--palavras N]   com a voz pronta; com o mix, mede o volume nas pausas

A voz é a narração limpa (Audio\\NN-slug.mp3 / narracao.mp3): as pausas são achadas no próprio áudio."""
import sys, re, json

ARTIC = 3.4      # palavras/s enquanto alguém está falando (medido: nós 3,35; referência 3,55)
ENTRE = 0.118   # s de micro-pausa natural por palavra (vírgulas, pontos, troca de voz) — calibrado no v1 do kit (434 palavras, 180 s)

def veredito(linhas):
    ruim = 0
    for nome, v, lo, hi, ref in linhas:
        ok = lo <= v <= hi; ruim += not ok
        print(f"  {'ok  ' if ok else 'FORA'} {nome}: {v}  (alvo {lo}-{hi}; {ref})")
    return ruim

def roteiro(caminho):
    pal = 0; pausas = []; falas = 0; maior = 0; seguidas = 0; pior = (0, '')
    for l in open(caminho, encoding='utf-8'):
        l = l.strip()
        if not l: continue
        m = re.match(r'^\(pausa\s+([\d.,]+)\s*s\)', l)
        if m: pausas.append(float(m.group(1).replace(',', '.'))); seguidas = 0; continue
        m = re.match(r'^[A-ZÀ-Ú ]+:\s*(.*)$', l)
        if not m: continue
        n = len(re.sub(r'\[.*?\]', '', m.group(1)).split()); pal += n; falas += 1; maior = max(maior, n)
        seguidas += n
        if seguidas > pior[0]: pior = (seguidas, l[:60])
    acao = [p for p in pausas if p >= 1.3]
    dur = pal / ARTIC + pal * ENTRE + sum(pausas)
    print(f'{pal} palavras, {falas} falas, {len(pausas)} pausas marcadas ({sum(pausas):.0f} s) -> duração prevista {int(dur // 60)}:{int(dur % 60):02d}')
    r = veredito([
        ('palavras por segundo (total)', round(pal / dur, 2), 1.8, 2.1, 'ref 1,90-1,92; v1 do kit 2,41'),
        ('pausas de ação >= 1,3 s por minuto', round(len(acao) / dur * 60, 1), 4, 9, 'ref 4,3-7,3'),
        ('pausas longas >= 2,5 s por minuto', round(len([p for p in pausas if p >= 2.5]) / dur * 60, 1), 1, 3, 'ref 1,3-1,7: virada de dia e pós-piada'),
        ('tempo em pausa de ação %', round(sum(acao) / dur * 100, 1), 14, 28, 'ref 15-24'),
        ('maior trecho falado sem pausa marcada (palavras)', pior[0], 0, 65, 'ref: no máximo 12-30 s de fala corrida'),
    ])
    if pior[0] > 65: print('   trecho mais corrido termina em:', pior[1])
    print('\nONDE pôr pausa: depois de cada piada/ação física (1,5-2 s), antes de "Dia N" (3-6 s: noite + tum + calendário),'
          '\ndepois do título (3-4 s), antes da revelação (2 s). Escreva no roteiro o que ACONTECE na pausa: [AÇÃO 2s: o pote voa e gruda no teto].')
    return r

def trechos_de_voz(voz):
    """acha fala x silêncio direto na VOZ limpa (o alinhamento do kit cola as palavras e esconde os vãos)"""
    import subprocess, numpy as np
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', voz, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], stdout=subprocess.PIPE, check=True)
    x = np.frombuffer(r.stdout, np.float32); W = 800; k = len(x) // W
    db = 20 * np.log10(np.sqrt((x[:k * W].reshape(k, W) ** 2).mean(1) + 1e-12))
    tem = db > np.percentile(db, 95) - 32
    ws = []; ini = None
    for i, v in enumerate(list(tem) + [False]):
        if v and ini is None: ini = i
        if not v and ini is not None: ws.append((ini * .05, i * .05)); ini = None
    junt = []
    for a, b in ws:                                   # vão < 0,25 s é consoante/respiração, não pausa
        if junt and a - junt[-1][1] < 0.25: junt[-1] = (junt[-1][0], b)
        else: junt.append((a, b))
    return junt, k * .05

def audio(voz, mix=None, n_pal=None):
    ws, dur = trechos_de_voz(voz)
    gaps = [(a[1], b[0]) for a, b in zip(ws[:-1], ws[1:]) if b[0] - a[1] >= 1.2]
    falado = sum(b - a for a, b in ws)
    # trecho mais longo sem pausa
    corrido = max(f - i for i, f in zip([ws[0][0]] + [g[1] for g in gaps], [g[0] for g in gaps] + [dur]))
    print(f'voz de {int(dur // 60)}:{int(dur % 60):02d}' + (f', {n_pal} palavras' if n_pal else ''))
    linhas = ([('palavras por segundo (total)', round(n_pal / dur, 2), 1.8, 2.1, 'ref 1,90-1,92; v1 do kit 2,41')] if n_pal else []) + [
        ('tempo com voz %', round(falado / dur * 100, 1), 52, 68, 'ref 59; v1 do kit 76'),
        ('pausas >= 1,2 s por minuto', round(len(gaps) / dur * 60, 1), 4, 9, 'ref 4,3-7,3; v1 do kit 0,7'),
        ('pausas >= 2,5 s por minuto', round(len([g for g in gaps if g[1] - g[0] >= 2.5]) / dur * 60, 1), 1, 3, 'ref 1,3-1,7'),
        ('maior fala corrida sem pausa (s)', round(corrido, 1), 0, 30, 'ref 12-30; v1 do kit 153'),
    ]
    if mix:
        import numpy as np, soundfile as sf
        x, sr = sf.read(mix)
        if x.ndim > 1: x = x.mean(1)
        W = int(sr * 0.05); k = len(x) // W
        db = 20 * np.log10(np.sqrt((x[:k * W].reshape(k, W) ** 2).mean(1) + 1e-12))
        fala = np.zeros(k, bool); pau = np.zeros(k, bool)
        for a, b in ws: fala[int(a / .05):int(b / .05) + 1] = True
        for a, b in gaps: pau[int((a + .15) / .05):int((b - .15) / .05)] = True
        fala, pau = fala[:k], pau[:k]
        if pau.any():
            ref = float(np.median(db[fala]))
            linhas += [('mix na pausa vs fala, mediana (dB)', round(float(np.median(db[pau]) - ref), 1), -8, -3, 'ref -6,3/-5,8; v1 do kit -12,1'),
                       ('mix na pausa vs fala, p90 (dB)', round(float(np.percentile(db[pau], 90) - ref), 1), -3, 3, 'ref -1,1/+0,1; v1 do kit -10,1')]
    r = veredito(linhas)
    if gaps: print('  pausas (inicio, dur):', [(round(a, 1), round(b - a, 1)) for a, b in gaps][:60])
    return r

if __name__ == '__main__':
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    if len(sys.argv) < 3: sys.exit(__doc__)
    if sys.argv[1] == 'roteiro': r = roteiro(sys.argv[2])
    else:
        n = int(sys.argv[sys.argv.index('--palavras') + 1]) if '--palavras' in sys.argv else None
        resto = [a for a in sys.argv[3:] if not a.startswith('--') and not a.isdigit()]
        r = audio(sys.argv[2], resto[0] if resto else None, n)
    sys.exit(1 if r else 0)
