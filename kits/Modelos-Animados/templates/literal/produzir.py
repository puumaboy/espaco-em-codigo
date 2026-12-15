# MODELO "TOMADA A TOMADA" (padrão aprovado pelo usuário em 09-11, consolidado na v5 do vídeo br-comida-09-11).
# Gera storyboard.json, efeitos-sonoros.json, auditoria-srt.json e plano-animacao.md a partir de:
#   fonte/config.json  -> título, localidade (e duração opcional)
#   fonte/cenas.py     -> helpers (TOM, SEQ, V, BQ, MAPA...) + as tomadas; e fonte/cenas_*.py (partes extras, em ordem alfabética)
# O que a v5 aprendeu já vem embutido:
#   - textos/efeitos no INÍCIO da palavra (w = início - 0,05 s);
#   - tomada > 3,3 s ganha cortes internos no início das frases (±11°, push 17 %) — mesmo conteúdo, câmera viva;
#   - fonte/abrir.json abre 18 % o enquadramento das tomadas em que a pré-checagem acusar texto cortado;
#   - nenhuma tomada abre com palco vazio (o 1º item de sequencia/camadas entra no corte);
#   - inserção com retomada (TOM(..., ate=t)).
# Depois: node tools/prechecagem.mjs projects/<nome>  -> zerar erros -> render UMA vez.
from pathlib import Path
import json, re, unicodedata, copy

P = Path(__file__).resolve().parent.parent
AL = json.loads((P / 'alinhamento' / 'alinhamento-palavras.json').read_text(encoding='utf-8'))
B = {b['id']: b for b in AL}
CFG = json.loads((P / 'fonte' / 'config.json').read_text(encoding='utf-8')) if (P / 'fonte' / 'config.json').exists() else {}
DUR = CFG.get('duracao') or round(max(b['fim'] for b in AL) + 0.6, 3)

def norm(s):
    return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', s.lower().replace('’', "'")).encode('ascii', 'ignore').decode()).strip()

MISS = []
def _find(n, phrase):
    ws_ = B[n]['palavras']; parts = norm(phrase).split(); toks = [norm(x['palavra']) for x in ws_]
    flat = []
    for i, tk in enumerate(toks):
        for sub in tk.split(): flat.append((sub, i))
    for i in range(len(flat) - len(parts) + 1):
        if [f[0] for f in flat[i:i + len(parts)]] == parts:
            return ws_[flat[i][1]], ws_[flat[i + len(parts) - 1][1]]
    MISS.append((n, phrase, B[n]['texto']))
    return ws_[0], ws_[-1]

def w(n, phrase): return round(_find(n, phrase)[1]['fim'], 3)       # fim da expressão
def ws(n, phrase): return round(_find(n, phrase)[0]['inicio'], 3)   # início da expressão
def T(n): return B[n]['inicio']
def F(n): return B[n]['fim']

C = dict(navy='#183a50', teal='#4c9f94', red='#cf7159', gold='#e6ba57', blue='#4a8caf', grey='#9aa6ab', green='#6fa86a', purple='#7d4f9e', paper='#fff5da')
INT = {'fundo': 'interior', 'chao': 'piso', 'decoracao': False, 'nuvens': False}
EXT = {'fundo': 'campo', 'chao': 'grama', 'decoracao': False, 'nuvens': True}
CID = {'fundo': 'cidade', 'chao': 'concreto', 'decoracao': False, 'nuvens': True}

def E(tipo): return {'id': 'cenario', 'asset': 'ambiente_narrativo_v3', 'pos': [0, 0, 0], 'params': {'tipo': CFG.get('fundo', 'vide') if tipo == 'vide' else tipo}}  # 'vide' = fundo próprio do vídeo
def _o(asset, id, tipo, pos, esc, ap, anim, giro, sob, apoio, p):
    o = {'id': id, 'asset': asset, 'pos': pos, 'params': {'tipo': tipo, **{k: v for k, v in p.items() if v is not None}}}
    if giro is not None: o['giro'] = giro
    if esc: o['escala'] = esc
    if ap is not None: o['aparece'] = round(ap, 3)
    if anim: o['anim'] = anim
    if sob: o['sobrepor'] = sob
    if apoio: o['apoio'] = True
    return o
def O(id, tipo, pos, esc=None, ap=None, anim=None, giro=None, sob=None, apoio=None, **p): return _o('objet_energie', id, tipo, pos, esc, ap, anim, giro, sob, apoio, p)
def K(id, tipo, pos, esc=None, ap=None, anim=None, giro=None, sob=None, apoio=None, **p): return _o('objekt_cz', id, tipo, pos, esc, ap, anim, giro, sob, apoio, p)
def G(id, pos, esc=None, **p):
    o = {'id': id, 'asset': 'grafico_mundo', 'pos': pos, 'params': {'localidade': CFG.get('localidade', 'pt-BR'), 'marcaExemplo': 'exemplo', 'rotuloTotal': 'Total', **p}}
    if esc: o['escala'] = esc
    return o
def D(id, pos, esc=None, ap=None, **p):
    o = {'id': id, 'asset': 'documento_marcado', 'pos': pos, 'params': p}
    if esc: o['escala'] = esc
    if ap is not None: o['aparece'] = round(ap, 3)
    return o
def PAN(id, pos, textos, w_=3.4, h=1.4, y=1.2, pieds=None, em=None, cor=None, fg=None, marcas=None):
    t = textos if isinstance(textos, list) else [{'t': -1e9, 'texto': textos}]
    return O(id, 'panneau', pos, textos=t, w=w_, h=h, y=y, pieds=pieds, em=em, cor=cor, fg=fg, marcas=marcas)
def TX(*pairs):  # TX((t, 'a'), (t2, 'b')) -> lista de textos
    out = []
    for i, (t, s) in enumerate(pairs): out.append({'t': -1e9 if i == 0 and t is None else round(t, 3), 'texto': s})
    return out

def over(kind):
    base = {'visualStyle': 'editorial', 'bottom': {'color': '#263c4b', 'type': 'pants'}, 'hat': {'type': 'none'}, 'held': {'L': 'none', 'R': 'none'}}
    d = {
        'guia': dict(skin='#e8bf9f', top={'color': '#2f4a3e', 'sleeves': 'long'}, hair={'style': 'short', 'color': '#5a4632'}, face={'glasses': True}),
        'zam': dict(skin='#e2b898', top={'color': '#4a8caf', 'sleeves': 'long'}, hair={'style': 'short', 'color': '#3c2d22'}),
        'apresB': dict(skin='#d8a985', top={'color': '#7a3b5e', 'sleeves': 'long'}, hair={'style': 'ponytail', 'color': '#2b2b2b'}, bottom={'color': '#2b2b2b', 'type': 'pants'}),
        'apresC': dict(skin='#e2b898', top={'color': '#2f7d5a', 'sleeves': 'short'}, hair={'style': 'short', 'color': '#8a5a3a'}, face={'glasses': True}),
        'mere': dict(skin='#e9c2a2', top={'color': '#b4574c', 'sleeves': 'long'}, hair={'style': 'ponytail', 'color': '#6b4a32'}, bottom={'color': '#34495c', 'type': 'pants'}),
        'pere': dict(skin='#d8a985', top={'color': '#4e8d87', 'sleeves': 'long'}, hair={'style': 'short', 'color': '#2b2b2b'}),
        'enfant': dict(skin='#e9c2a2', top={'color': '#e0b552', 'sleeves': 'short'}, hair={'style': 'fringe', 'color': '#6b4a32'}),
        'pol': dict(skin='#e2b898', top={'color': '#22303d', 'sleeves': 'long'}, hair={'style': 'short', 'color': '#6e6e6e'}, bottom={'color': '#22303d', 'type': 'pants'}),
        'polka': dict(skin='#e9c2a2', top={'color': '#3a2f4a', 'sleeves': 'long'}, hair={'style': 'ponytail', 'color': '#3c2d22'}, bottom={'color': '#3a2f4a', 'type': 'pants'}),
        'host': dict(skin='#d8a985', top={'color': '#7a5236', 'sleeves': 'short'}, hair={'style': 'short', 'color': '#3c2d22'}),
        'posta': dict(skin='#e9c2a2', top={'color': '#e6ba57', 'sleeves': 'long'}, hair={'style': 'ponytail', 'color': '#3c2d22'}, bottom={'color': '#2d4f6b', 'type': 'pants'}),
        'ucit': dict(skin='#e9c2a2', top={'color': '#8a5aa8', 'sleeves': 'long'}, hair={'style': 'ponytail', 'color': '#4b3a2a'}),
        'sestra': dict(skin='#e2b898', top={'color': '#f2f2ee', 'sleeves': 'short'}, hair={'style': 'ponytail', 'color': '#3c2d22'}, bottom={'color': '#f2f2ee', 'type': 'pants'}),
        'ucetni': dict(skin='#d8a985', top={'color': '#c9a24a', 'sleeves': 'long'}, hair={'style': 'short', 'color': '#2b2b2b'}, held={'L': 'clipboard', 'R': 'none'}),
        'student': dict(skin='#d8a985', top={'color': '#6fa86a', 'sleeves': 'short'}, hair={'style': 'short', 'color': '#2b2b2b'}),
        'stavitel': dict(skin='#d8a985', top={'color': '#e8722a', 'sleeves': 'long'}, hair={'style': 'short', 'color': '#2b2b2b'}),
        'urednik': dict(skin='#e2b898', top={'color': '#9aa6ab', 'sleeves': 'long'}, hair={'style': 'short', 'color': '#4b4f55'}, face={'glasses': True}),
        'retraite': dict(skin='#e2b898', top={'color': '#7a8fa3', 'sleeves': 'long'}),
        'retraitee': dict(skin='#e9c2a2', top={'color': '#a36a7a', 'sleeves': 'long'}),
    }[kind]
    base.update(d)
    return base

PRESET = {'apresB': 'mulher', 'apresC': 'homem', 'guia': 'homem', 'zam': 'homem', 'mere': 'mulher', 'pere': 'homem', 'enfant': 'crianca', 'pol': 'homem', 'polka': 'mulher', 'host': 'homem', 'posta': 'mulher', 'ucit': 'mulher', 'sestra': 'mulher',
          'ucetni': 'homem', 'student': 'homem', 'stavitel': 'homem', 'urednik': 'homem', 'retraite': 'velhinho', 'retraitee': 'velhinha'}
def A(id, kind, pos, acoes, vira=None, mov=None, giro=0):
    p = {'id': id, 'preset': PRESET[kind], 'overrides': over(kind), 'pos': pos, 'giro': giro, 'acoes': [dict(clip=a[0], de=round(a[1], 3), ate=round(a[2], 3), **(a[3] if len(a) > 3 else {})) for a in acoes]}
    if any(a[0] == 'sip' for a in acoes): p['overrides']['held'] = {'L': 'none', 'R': 'mug'}
    if vira: p['viraPara'] = vira
    if mov: p['movimentos'] = mov
    return p
CAM = [{'em': 0, 'alvo': 'camera'}]
APRES = CFG.get('apresentador', 'guia')  # cada vídeo com o seu apresentador (identidade)

CAMS = {
    'large': ([0.25, 2.9, 9.5], [0, 1.9, 0]),
    'medio': ([0.2, 2.2, 7.6], [0, 1.5, 0]),
    'proche': ([0.1, 1.95, 5.8], [0, 1.75, 0]),
    'haut': ([0, 3.4, 3.6], [0, 0.95, -0.25]),
    'carte': ([0, 1.75, 8.2], [0, 1.68, 0]),
    'graph': ([0, 1.75, 5.0], [0, 1.68, 0]),
    'doc': ([0, 1.6, 4.6], [0, 1.5, 0]),
    'campo': ([0.2, 2.7, 8.4], [0, 1.15, 0]),
    'fluxo': ([0.2, 2.4, 9.2], [0, 0.75, 0]),
    'stul': ([0.1, 8.8, 5.0], [0.1, 0.9, 0.3]),
    'stulL': ([-2.4, 5.7, 4.0], [-2.4, 0.95, 0.3]),
    'stulR': ([2.6, 4.6, 3.2], [2.7, 1.0, 0.2]),
}
def cam(kind='large', acts=None, end=None, target=None, fov=39, de=None):
    e, tg = CAMS[kind]
    return {'kind': kind, 'end': end or e, 'target': target or tg, 'acts': acts or [], 'fov': fov, 'de': de}
def push(t, k=0.07, dur=0.9): return {'t': round(t, 3), 'tipo': 'push', 'k': k, 'dur': dur}
def pull(t, k=0.1, dur=1.0): return {'t': round(t, 3), 'tipo': 'pull', 'k': k, 'dur': dur}
def glide(t, dx=0.6, dur=0.7): return {'t': round(t, 3), 'tipo': 'glide', 'dx': dx, 'dur': dur}
def punch(t, k=0.06): return {'t': round(t, 3), 'tipo': 'punch', 'k': k}

SC = []
def S(ini, blocos, amb, c, objs, pers=None, sfx=None, trans=None, motivo='', chicote=None):
    SC.append(dict(ini=round(ini, 3), blocos=blocos, amb=amb, cam=c, objs=objs, pers=pers or [], sfx=sfx or [], trans=trans, motivo=motivo, chicote=chicote))

# sincronia (revisão do usuário em 09-11): destaques entram no INÍCIO da expressão falada, não no fim
def w(n, phrase): return round(_find(n, phrase)[0]['inicio'] - 0.05, 3)
exec(open(Path(__file__).resolve().parent / 'cenas.py', encoding='utf-8').read())
for _parte in sorted(Path(__file__).resolve().parent.glob('cenas_*.py')): exec(_parte.read_text(encoding='utf-8'))

# ============================== MONTAGEM ==============================

# ====== DINÂMICA DE CÂMERA (estudo 09-11: Big Data Factor = câmera que nunca para; Crayon Capital = corte por frase) ======
DINAMICA = True  # só atua em cenas feitas com S() sem 'de' (legado); o padrão é escrever TUDO com TOM()
PAL_TODAS = [x for b in AL for x in b['palavras']]
def inicios_de_frase(a, b):
    """Instantes em que começa uma frase/oração (pausa >= 0,25 s ou pontuação antes) dentro de [a, b)."""
    out = []
    for i in range(1, len(PAL_TODAS)):
        w0, w1 = PAL_TODAS[i - 1], PAL_TODAS[i]
        if not re.sub(r'[^\w]', '', w1['palavra']): continue
        pont = w0['palavra'].strip()[-1:] in '.,?!:;' or (i >= 2 and not re.sub(r'[^\w]', '', w0['palavra']))
        if (w1['inicio'] - w0['fim'] >= 0.25 or pont) and a <= w1['inicio'] < b: out.append(w1['inicio'])
    return out
DERIVAS = [{'push': 0.05}, {'orbita': 4.0}, {'lateral': 0.18}, {'pull': 0.04}, {'sobe': 0.08}]
DERIVAS_PLANAS = [{'push': 0.04}, {'lateral': 0.14}, {'pull': 0.035}]
def girar(e, tg, graus):
    import math
    a = math.radians(graus); vx, vz = e[0] - tg[0], e[2] - tg[2]
    return [round(tg[0] + vx * math.cos(a) + vz * math.sin(a), 3), e[1], round(tg[2] - vx * math.sin(a) + vz * math.cos(a), 3)]
def aproximar(e, tg, f): return [round(tg[k] + (e[k] - tg[k]) * f, 3) for k in range(3)]
def dinamizar(cam_json, ini, fim, kind, idx):
    plana = kind in ('carte', 'graph', 'doc', 'haut', 'stul', 'stulL', 'stulR')
    der = (DERIVAS_PLANAS if plana else DERIVAS)
    cam_json['deriva'] = der[idx % len(der)]
    e, tg = cam_json['para']['pos'], cam_json['para']['olha']
    cortes, ult = [], ini
    for t in inicios_de_frase(ini + 2.4, fim - 2.0):
        if t - ult >= 2.4: cortes.append(round(t - 0.12, 3)); ult = t
    planos = []
    for j, t in enumerate(cortes):
        v = (idx + j) % 3
        if plana:
            pos = aproximar(e, tg, 0.86 if v != 2 else 1.0); pos = girar(pos, tg, (-6, 6, 0)[v])
        else:
            pos = [aproximar(e, tg, 0.88), girar(aproximar(e, tg, 0.95), tg, 10 if (idx + j) % 2 else -10), girar(e, tg, -6 if j % 2 else 6)][v]
        d = der[(idx + j + 1) % len(der)]
        planos.append({'t': t, 'pos': pos, 'olha': tg, 'dur': 0.01, 'deriva': d})
    if planos: cam_json['planos'] = planos
    return cam_json


# ====== TOMADAS AUTOMÁTICAS (padrão aprovado pelo usuário em 09-11, v4) ======
# Toda cena longa vira tomadas de 1,4–3,6 s cortadas no início das frases/palavras; cada tomada tem enquadramento
# próprio (geral, close no objeto principal, lateral, close no segundo objeto) e câmera andando a tomada inteira.
SEGUROS = set()
_seg = P / 'fonte' / 'planos_seguros.json'
if _seg.exists(): SEGUROS = set(round(x, 2) for x in json.loads(_seg.read_text(encoding='utf-8')))
def pontos_de_corte(a, b, mn=1.4, mx=3.6):
    frases = [t for t in inicios_de_frase(a + mn, b - mn)]
    pal = [w['inicio'] for w in PAL_TODAS if a + mn <= w['inicio'] <= b - mn and re.sub(r'[^\w]', '', w['palavra'])]
    cortes, ult = [], a
    while True:
        cand = [t for t in frases if mn <= t - ult <= mx]
        if cand: t = cand[0]
        else:
            alvo = [t for t in pal if mn <= t - ult <= mx]
            if not alvo or b - ult <= mx: break
            t = min(alvo, key=lambda x: abs(x - ult - 2.4))
        if b - t < mn: break
        cortes.append(t); ult = t
    return cortes
def focos(objs, pers):
    fs = []
    for o in objs:
        if o.get('asset') == 'ambiente_narrativo_v3' or o.get('apoio'): continue
        pp = o.get('pos', [0, 0, 0]); fs.append(('obj', pp[0], pp[2]))
    for q in pers: fs.append(('pers', q['pos'][0], q['pos'][2]))
    return fs
MOVS = ['push', 'orbita', 'lateral', 'pull', 'orbita-', 'grua']
def mover(e, tg, mov, f=1.0):
    v = [e[k] - tg[k] for k in range(3)]
    if mov == 'push': return [tg[k] + v[k] * (1 + 0.3 * f) for k in range(3)]
    if mov == 'pull': return [tg[k] + v[k] * (1 - 0.22 * f) for k in range(3)]
    if mov in ('orbita', 'orbita-'): return girar(e, tg, 20 * f * (1 if mov == 'orbita' else -1))
    if mov == 'lateral': return [e[0] + 1.3 * f, e[1], e[2]]
    if mov == 'grua': return [e[0], max(0.6, e[1] - 1.0 * f), e[2]]
    return e
def tomadas_auto(cam_json, ini, fim, kind, idx, objs, pers):
    e, tg = cam_json['para']['pos'], cam_json['para']['olha']
    plana = kind in ('carte', 'graph', 'doc', 'haut', 'stul', 'stulL', 'stulR')
    cortes = [ini] + pontos_de_corte(ini, fim)
    fs = focos(objs, pers)
    planos = []
    for j, t in enumerate(cortes):
        t1 = cortes[j + 1] if j + 1 < len(cortes) else fim
        v = (idx + j) % 4
        mov = MOVS[(idx * 2 + j) % len(MOVS)]
        if plana:
            pe = aproximar(e, tg, [1.0, 0.86, 0.94, 0.8][v]); ptg = tg
            mov = ['push', 'lateral', 'pull', 'push'][v]
        elif v in (1, 3) and fs:
            tipo_f, fx, fz = fs[(j // 2) % len(fs)] if v == 1 else fs[-1 - ((j // 2) % len(fs))]
            ty = 1.0 if tipo_f == 'pers' else tg[1]
            ptg = [round(fx * 0.85, 3), ty, round(fz, 3)]
            fator = 0.78 if tipo_f == 'pers' else 0.66
            pe = [round(ptg[k] + (e[k] - tg[k]) * fator, 3) for k in range(3)]
        elif v == 2:
            pe = girar(e, tg, 14 if j % 2 else -14); ptg = tg
        else:
            pe = e; ptg = tg
        chave = round(t, 2)
        if chave in SEGUROS: pe, ptg, mov = e, tg, 'push'
        de = [round(x, 3) for x in mover(pe, ptg, mov, 0.9 if plana else 1.0)]
        planos.append({'t': round(t if j else ini, 3), 'pos': de, 'olha': ptg, 'para': {'pos': [round(x, 3) for x in pe], 'olha': ptg}, 'dur': round(max(0.5, t1 - t), 3)})
    cam_json['de'] = {'pos': planos[0]['pos'], 'olha': planos[0]['olha']}; cam_json['para'] = planos[0]['para']; cam_json['duracaoMovimento'] = planos[0]['dur']
    if len(planos) > 1: cam_json['planos'] = planos[1:]
    cam_json.pop('deriva', None)
    return cam_json

_abr = P / 'fonte' / 'abrir.json'
ABRIR = set(json.loads(_abr.read_text(encoding='utf-8'))) if _abr.exists() else set()
SC.sort(key=lambda s: s['ini'])
_ret = []
for k, x in enumerate(SC):
    if x.get('ate') is None: continue
    base = next((y for y in reversed(SC[:k]) if y.get('ate') is None), None)
    if base and not any(abs(z['ini'] - x['ate']) < 0.3 for z in SC):
        r = copy.deepcopy(base); r.update(ini=round(x['ate'], 3), sfx=[], trans=None, ate=None, motivo=base['motivo'] + ' (retomada)'); _ret.append(r)
SC.extend(_ret); SC.sort(key=lambda s: s['ini'])
cenas, audit, sons = [], [], []
for i, s in enumerate(SC):
    ini = 0 if i == 0 else s['ini']
    fim = SC[i + 1]['ini'] if i + 1 < len(SC) else DUR
    if i + 1 < len(SC):
        nb = SC[i + 1]; fb = B[nb['blocos'][0]]
        if abs(nb['ini'] - fb['inicio']) < 0.02:
            prev = [b for b in s['blocos'] if b < nb['blocos'][0]]
            prev_end = max(B[b]['fim'] for b in prev) if prev else nb['ini']
            gap = max(0, nb['ini'] - prev_end)
            fim = nb['ini'] - min(0.25, gap / 2)
            SC[i + 1]['ini'] = fim
    fim = round(fim, 3)
    assert fim > ini + 0.5, (i, ini, fim, s['blocos'])
    c = s['cam']; d = fim - ini
    e, tg = c['end'], c['target']
    v = i % 4
    st = [e[0] + (0.35 if v == 2 else -0.35 if v == 3 else 0.1), e[1] + (0.12 if v == 3 else 0.05), e[2] + (0.6 if v == 0 else 0.35 if v == 1 else 0.45)]
    if c['kind'] in ('carte', 'graph', 'doc', 'haut', 'stul', 'stulL', 'stulR'): st = [e[0] + (0.2 if v % 2 else -0.2), e[1] + 0.05, e[2] + 0.45]
    cam_json = {'tipo': 'travelling', 'fov': c['fov'], 'de': {'pos': [round(x, 3) for x in st], 'olha': tg}, 'para': {'pos': e, 'olha': tg}, 'duracaoMovimento': round(min(1.15, d * 0.5), 3)}
    acts = [a for a in c['acts'] if ini + 0.3 < a['t'] < fim - 0.2]
    if acts: cam_json['acoes'] = acts
    if c.get('de'):
        cam_json['de']['pos'] = c['de']; cam_json['duracaoMovimento'] = round(d, 3); cam_json['easing'] = 'linear' if c.get('linear') else 'suave'
        _leitura = c['kind'] in ('doc', 'graph', 'carte', 'haut', 'proche') or any(o.get('asset') in ('documento_marcado', 'grafico_mundo') or o.get('params', {}).get('tipo') in ('etiqueta', 'mapa', 'cambio') for o in s['objs'])
        if _leitura:  # plano de LEITURA: câmera lenta (texto nítido, sem tremor de bordas nem blocos na compressão)
            _p = cam_json['para']['pos']; _de = cam_json['de']['pos']; _dist = sum((_p[j] - cam_json['para']['olha'][j]) ** 2 for j in range(3)) ** 0.5
            _mov = sum((_de[j] - _p[j]) ** 2 for j in range(3)) ** 0.5; _max = 0.05 * _dist * max(1.0, d)
            if _mov > _max: cam_json['de']['pos'] = [round(_p[j] + (_de[j] - _p[j]) * _max / _mov, 3) for j in range(3)]
        elif d > 2.4:  # tomada longa: o mesmo movimento, só que com curso maior (sem corte — o corte só vem quando a cena muda)
            _k = min(1.7, d / 2.4); _p = cam_json['para']['pos']; cam_json['de']['pos'] = [round(_p[j] + (cam_json['de']['pos'][j] - _p[j]) * _k, 3) for j in range(3)]
        _ab = round(ini, 2) in ABRIR or round(ini, 1) in {round(x, 1) for x in ABRIR}
        if _ab:  # auditoria v5: enquadramento cortava texto/personagem -> abre 18 %
            _tg = cam_json['para']['olha']
            cam_json['de']['pos'] = aproximar(cam_json['de']['pos'], _tg, 1.18); cam_json['para']['pos'] = aproximar(cam_json['para']['pos'], _tg, 1.18)
        if CFG.get('cortes_internos', False) and d > 3.3 and not c.get('sem_cortes'):  # v5: tomada literal longa ganha cortes internos no início das frases (mesmo conteúdo, outro ângulo)
            cortes = pontos_de_corte(ini, fim, mn=1.5, mx=2.6)
            if cortes:
                e, tg = cam_json['para']['pos'], cam_json['para']['olha']
                plana = c['kind'] in ('carte', 'graph', 'doc', 'haut', 'stul', 'stulL', 'stulR')
                cam_json['duracaoMovimento'] = round(cortes[0] - ini, 3)
                pl = []
                for j, t in enumerate(cortes):
                    t1 = cortes[j + 1] if j + 1 < len(cortes) else fim
                    if plana: pe = aproximar(e, tg, [1.0 if _ab else 0.93, 1.05][j % 2])
                    else: pe = girar(e, tg, [6 if _ab else 11, -6 if _ab else -11][(i + j) % 2])
                    de_ = aproximar(pe, tg, 1.10 if _ab else 1.17)
                    pl.append({'t': round(t, 3), 'pos': de_, 'olha': tg, 'para': {'pos': pe, 'olha': tg}, 'dur': round(max(0.5, t1 - t), 3)})
                cam_json['planos'] = pl
    elif DINAMICA: tomadas_auto(cam_json, ini, fim, c['kind'], i, s['objs'], s['pers'])
    cena = {'inicio': ini, 'fim': fim, 'blocosSrt': s['blocos'], 'ambiente': s['amb'], 'objetos': copy.deepcopy(s['objs']), 'personagens': copy.deepcopy(s['pers']), 'camera': cam_json, 'motivo': s['motivo']}
    for p in cena['personagens']:
        senta = any(a['clip'] == 'sit' for a in p['acoes'])
        if len(p['pos']) == 3: p['pos'][2] = min(p['pos'][2], -0.05 if senta else -0.65)
        for m in p.get('movimentos', []): m['para'][1] = min(m['para'][1], -0.65)
        for a in p['acoes']:
            a['de'] = round(max(ini, a['de']), 3); a['ate'] = round(min(fim, max(a['de'] + 0.3, a['ate'])), 3)
        p['acoes'] = [a for a in p['acoes'] if a['ate'] > a['de']]
        if p.get('viraPara'):
            for vp in p['viraPara']: vp['em'] = round(max(ini, vp['em']), 3)
        if p.get('movimentos'):
            for m in p['movimentos']: m['de'] = round(max(ini, m['de']), 3); m['ate'] = round(min(fim, m['ate']), 3)
    if s['trans']: cena['transicao'] = s['trans']
    if s['chicote']: cena['chicote'] = s['chicote']
    cenas.append(cena)
    for (t, tipo, db, motivo) in s['sfx']:
        if ini <= t < fim - 0.05:
            db = {-8: -7, -9: -7, -10: -8, -11: -9}.get(db, db)
            sons.append({'tempo': round(t, 3), 'tipo': tipo, 'duracao': 0.22, 'nivel_relativo_db': db, 'evento_visual': f'c{i + 1}', 'motivo': motivo})
    if s['trans'] in ('flash', 'chicote') and i > 0:
        sons.append({'tempo': round(ini + 0.02, 3), 'tipo': 'lib:whoosh', 'duracao': 0.3, 'nivel_relativo_db': -9, 'evento_visual': f'c{i + 1}.corte', 'motivo': 'Troca de capítulo'})
    for b in s['blocos']:
        audit.append({'bloco': b, 'texto': B[b]['texto'], 'cena': i + 1, 'inicio_cena': ini, 'fim_cena': fim, 'acao': s['motivo']})

sons.sort(key=lambda e: e['tempo'])
limpos = []
for e in sons:
    if limpos and e['tempo'] - limpos[-1]['tempo'] < 0.25: continue
    limpos.append(e)

# v5: nenhuma tomada abre com o palco vazio — o primeiro elemento entra logo no corte
for _c in cenas:  # identidade visual do vídeo (config.json "estilo"): peças cena_viva e objeto_comida recebem o estilo
    for _o in _c['objetos']:
        if _o['asset'] in ('cena_viva', 'objeto_comida', 'objet_energie', 'objekt_cz'): _o.setdefault('params', {}).setdefault('estilo', CFG.get('estilo', 'A'))
        if _o['asset'] == 'objeto_comida': _o['params'].setdefault('idioma', CFG.get('localidade', 'pt-BR')[:2])  # nomes de países no idioma do vídeo
def _entra(o, ini):  # quando o objeto passa a mostrar algo (None = visível desde o início)
    p = o.get('params', {}); ts = []
    if o.get('aparece') is not None: ts.append(o['aparece'])
    if o['asset'] == 'cena_viva' and p.get('itens'): ts.append(p['itens'][0]['t'])
    if p.get('tipo') in ('camadas', 'vahy') and isinstance(p.get('em'), (int, float)): ts.append(p['em'])
    if p.get('tipo') == 'logistica': ts.append(min(p.get('brEm', ini), p.get('euaEm', ini)))
    return min(ts) if ts else None
# revisão geral 09-11: tomada que abriria VAZIA (só cenário) → o corte anda até 0,1 s antes do 1º elemento (a tomada anterior se estende)
_REVELA = {('objet_energie', 'fleche'), ('objet_energie', 'pile'), ('cena_viva', 'contador'), ('cena_viva', 'xis'), ('objekt_cz', 'bublina')}
def _entra2(o, ini):
    t = _entra(o, ini); p = o.get('params', {}); k = (o['asset'], p.get('tipo'))
    if k not in _REVELA: return t
    if p.get('tipo') == 'contador':
        x = p.get('aparece') if p.get('aparece') is not None else ((p.get('em') or 0) - 0.05 if (p.get('de') or 0) == 0 else None)
    elif p.get('tipo') == 'pile': x = min([b.get('t', ini) for b in p.get('blocs') or []] or [ini])
    else: x = p.get('em')
    if not isinstance(x, (int, float)): return t
    return x if t is None else min(t, x)
for _i in range(1, len(cenas)):
    _c, _a0 = cenas[_i], cenas[_i - 1]
    if _c.get('personagens'): continue
    _vis = [o for o in _c['objetos'] if not str(o['asset']).startswith('ambiente') and not o.get('apoio')]
    _ts = [_entra2(o, _c['inicio']) for o in _vis]
    if not _vis or any(t is None or t <= _c['inicio'] + 0.5 for t in _ts): continue
    _novo = round(min(_ts) - 0.1, 3)
    if abs(_a0['fim'] - _c['inicio']) > 0.02 or _novo > _c['fim'] - 1.0: continue
    _a0['fim'] = _novo; _c['inicio'] = _novo
    for _x in (_a0, _c):
        if 'duracaoMovimento' in (_x.get('camera') or {}): _x['camera']['duracaoMovimento'] = round(_x['fim'] - _x['inicio'], 3)
    print(f'palco vazio: corte da tomada {_i + 1} movido para {_novo:.2f} s')
# palco vazio MEDIDO pela pré-checagem (fonte/vazias.json: motivo → 1º instante com conteúdo)
_VZ = json.loads((P / 'fonte' / 'vazias.json').read_text(encoding='utf-8')) if (P / 'fonte' / 'vazias.json').exists() else {}
for _i in range(1, len(cenas)):
    _c, _a0 = cenas[_i], cenas[_i - 1]; _tc = _VZ.get(_c.get('motivo') or '')
    if not isinstance(_tc, (int, float)) or _tc <= _c['inicio'] + 0.3: continue
    _novo = round(_tc - 0.1, 3)
    if abs(_a0['fim'] - _c['inicio']) > 0.02 or _novo > _c['fim'] - 0.8: print(f'AVISO palco vazio na tomada {_i + 1}: não dá para mover o corte (traga um elemento para o início)'); continue
    _a0['fim'] = _novo; _c['inicio'] = _novo
    for _x in (_a0, _c):
        if 'duracaoMovimento' in (_x.get('camera') or {}): _x['camera']['duracaoMovimento'] = round(_x['fim'] - _x['inicio'], 3)
    print(f'palco vazio (medido): corte da tomada {_i + 1} movido para {_novo:.2f} s')
for _c in cenas:  # seta revelada tarde e corte que não pôde andar: o corpo da seta já entra no corte, o rótulo na palavra
    for _o in _c['objetos']:
        _p = _o.get('params', {})
        if _o['asset'] == 'objet_energie' and _p.get('tipo') == 'fleche' and isinstance(_p.get('em'), (int, float)) and _p['em'] > _c['inicio'] + 0.5 and not _c.get('personagens'):
            if all(o is _o or str(o['asset']).startswith('ambiente') or o.get('apoio') or (o.get('params', {}).get('tipo') == 'fleche') for o in _c['objetos']): _p['corpoEm'] = round(_c['inicio'] + 0.12, 3)
for _c in cenas:
    _a = _c['inicio'] + 0.15
    _vis = [o for o in _c['objetos'] if not str(o['asset']).startswith('ambiente') and not o.get('apoio')]
    if _c.get('personagens') or any(_entra(o, _c['inicio']) is None or _entra(o, _c['inicio']) <= _c['inicio'] + 0.5 for o in _vis): continue  # já tem algo em cena
    for _o in _c['objetos']:
        _p = _o.get('params', {})
        if _o['asset'] == 'cena_viva' and _p.get('itens') and _p['itens'][0]['t'] > _a: _p['itens'][0]['t'] = round(_a, 3)
        if _p.get('tipo') in ('camadas', 'vahy') and isinstance(_p.get('em'), (int, float)) and _a < _p['em'] < 1e8: _p['em'] = round(_a, 3)
        if _p.get('tipo') == 'logistica':
            for _k in ('brEm', 'euaEm'):
                if isinstance(_p.get(_k), (int, float)) and _a < _p[_k] < 1e8: _p[_k] = round(_a, 3)

sb = {
    'versao': 1, 'titulo': CFG.get('titulo', P.name),
    'formato': {'largura': 1920, 'altura': 1080, 'fps': 30}, 'duracao': DUR,
    'audio': 'audio-mixado.wav', 'palavras': 'legendas-blocos.json', 'palavrasBoca': 'palavras.json',
    'legendas': {'ativo': True, 'modo': 'srt', 'posicaoY': 0.84, 'tamanho': 0.92},
    'qualidade': 'alta', 'camera': {'creep': 0}, 'socos': [], 'ambiente': INT,

    'composicao': {'versao': 3, 'validarDuranteRender': False, 'regra': 'SRT encenado; figuras inteiras ou ausentes; nada sobreposto; superfícies acima da legenda.'},
    'cenas': cenas, 'editorial': [],
}
(P / 'storyboard.json').write_text(json.dumps(sb, ensure_ascii=False, indent=1), encoding='utf-8')
(P / 'efeitos-sonoros.json').write_text(json.dumps(limpos, ensure_ascii=False, indent=1), encoding='utf-8')
(P / 'auditoria-srt.json').write_text(json.dumps(audit, ensure_ascii=False, indent=1), encoding='utf-8')
cob = sorted({a['bloco'] for a in audit}); falta = sorted(set(B) - set(cob))
(P / 'plano-animacao.md').write_text(f'# Plano de animação — {CFG.get("titulo", P.name)}\n\n' + '\n'.join(f"- Cena {i + 1} ({c['inicio']:.2f}–{c['fim']:.2f}s, blocos {c['blocosSrt']}): {c['motivo']}" for i, c in enumerate(cenas)), encoding='utf-8')
for m in MISS: print('MISS', m)
print(json.dumps({'cenas': len(cenas), 'deixas': len(limpos), 'blocos_cobertos': len(cob), 'faltando': falta}, ensure_ascii=False))
