# ======================= CENAS — escritas TOMADA A TOMADA (regra inegociável do usuário, 09-11) =======================
# Cada oração/palavra concreta do SRT vira UMA tomada de 1–3 s que mostra, naquele instante, o que a fala diz.
# Câmera trocando com o mesmo conteúdo NÃO conta como tomada nova. Não repetir painel/texto em tomadas seguidas.
# Âncoras: T(n)/F(n) início/fim do bloco n; ws(n,'frase') início da frase; w(n,'frase') = início − 0,05 (textos e efeitos);
#          cut(n,'frase') = início − 0,1 (onde o corte cai).
# Peças: V = cena_viva (sequencia, moeda, contador, xis, camadas, bolsa, colheita, graos, pratos, silos, gado_gente);
#        O = objet_energie (panneau, etiquette, pieces, calendrier, telephone...);  (objeto_comida e objekt_cz NÃO vêm neste kit: crie os objetos do seu nicho em assets/scenery/<nicho>.js)
#        D = documento_marcado; G = grafico_mundo; E('vide'|'mercado'|'escritorio'|'arquivo'|'sala'|'banco'|'digital') = cenário;
#        PAN = placa com textos que mudam (TX) e marcas (M); GUIA = apresentador; A = personagem.
def Q(id, tipo, pos, esc=None, ap=None, anim=None, giro=None, sob=None, apoio=None, **p): return _o('objeto_comida', id, tipo, pos, esc, ap, anim, giro, sob, apoio, p)
GUIA = lambda x, de, ate, extra=None: A('guia', APRES, [x, 0, -0.2], ([('talk', de, ate, {'fala': True})] if ate - de < 2.0 else [('talk', de, de + (ate - de) * 0.45, {'fala': True}), ('present', de + (ate - de) * 0.45, ate, {'fala': True})]) + (extra or []), vira=CAM)
def RULE(id, x, textos, marcas=None): return PAN(id, [x, 0, -0.4], textos, w_=3.4, h=1.3, y=1.0, marcas=marcas)
def M(texto, t, tipo='marca'): return {'texto': texto, 't': round(t, 3), 'tipo': tipo}
import math

def TOM(ini, blocos, amb, kind, objs, mov='push', pers=None, sfx=None, trans=None, motivo='', end=None, target=None, forca=1.0, ate=None):
    e, tg = list(end or CAMS[kind][0]), list(target or CAMS[kind][1])
    v = [e[k] - tg[k] for k in range(3)]
    if mov == 'push': de = [tg[k] + v[k] * (1 + 0.38 * forca) for k in range(3)]
    elif mov == 'pull': de = [tg[k] + v[k] * (1 - 0.3 * forca) for k in range(3)]
    elif mov in ('orbita', 'orbita-'):
        ang = math.radians(28 * forca * (1 if mov == 'orbita' else -1)); de = [tg[0] + v[0] * math.cos(ang) + v[2] * math.sin(ang), e[1], tg[2] - v[0] * math.sin(ang) + v[2] * math.cos(ang)]
    elif mov in ('lateral', 'lateral-'): de = [e[0] + (1.8 if mov == 'lateral' else -1.8) * forca, e[1], e[2]]
    elif mov == 'grua': de = [e[0], max(0.5, e[1] - 1.6 * forca), e[2] * 0.92]
    elif mov == 'desce': de = [e[0], e[1] + 1.8 * forca, e[2]]
    else: de = e
    S(ini, blocos, amb, cam(kind, end=[round(x, 3) for x in e], target=[round(x, 3) for x in tg], de=[round(x, 3) for x in de]), objs, pers=pers, sfx=sfx, trans=trans, motivo=motivo)
    if ate is not None: SC[-1]['ate'] = round(ate, 3)
def CONTA(a, b, t0, dur, suf='', pre='', n=14):
    out = [{'t': -1e9, 'texto': f'{pre}{a}{suf}'}]
    for k in range(1, n + 1): out.append({'t': round(t0 + dur * k / n, 3), 'texto': f'{pre}{round(a + (b - a) * (1 - (1 - k / n) ** 2))}{suf}'})
    return out
cut = lambda b, f: ws(b, f) - 0.1
def V(id, tipo, pos, sob=None, esc=None, **p): return _o('cena_viva', id, tipo, pos, esc, None, None, None, sob, None, p)
SEQ = lambda id, itens, pos=(0, 0.6, -0.5), **k: V(id, 'sequencia', list(pos), itens=[{'t': t_, 'tipo': tp, 'texto': tx} for t_, tp, tx in itens], **k)
BQ = lambda id, x, texto, em, y=3.0, w_=2.4, h=0.8: K(id, 'bublina', [x, 0, -0.6], texto=texto, em=em, y=y, w=w_, h=h)
MAPA = lambda **k: Q('mapa', 'mapa', [0, 0, 0], esc=0.85, **k)


# --- helpers extras (vídeo de impostos, 09-11) ---
CAMS['acao'] = ([0.25, 4.0, 12.2], [0, 2.1, 0.1])     # cenas grandes do acao_narrativa_v3 (use kind='acao')
CAMS['acaoP'] = ([0.2, 3.3, 9.8], [0, 2.0, 0.1])
def N(id, modo, ini, acao, tema='', dados=None, eventos=None, itens=None, variante='', fim=None):
    """acao_narrativa_v3: gavetas, guilhotina, piramide, socio, preco_oculto, leao, salario, dividendos, isencao, faixa, reforma, cesta, cashback,
    familia, cpf, cofre, recibos, investimento(cdb|lci|fgc|fundos), risco, autonomo, veiculo(moto|carro|jatinho|helicoptero|lancha), guincho,
    casa, satelite, terra, bairro, heranca, sanduiche, luz, chuveiro, remedio, combustivel, telefone, boleto, protesto, dentista, lei, maquina,
    politica, matematica, mes, comparacao, cotidiano(itens: pao, remedio, lampada, gasolina, botijao, onibus), comentarios, leao_comenta, buracos..."""
    return {'id': id, 'asset': 'acao_narrativa_v3', 'pos': [0, 0, 0], 'params': {'modo': modo, 'inicio': round(ini, 3), 'fim': round(fim if fim is not None else ini + 4, 3), 'acao': round(acao, 3),
            'eventos': {k: round(v, 3) for k, v in (eventos or {}).items()}, 'dados': dados or [], 'tema': tema, 'variante': variante, 'itens': itens or []}}
def DD(t, titulo, valor='', lado=0): return {'t': round(t, 3), 'titulo': titulo, 'valor': valor, 'lado': lado}   # papel do N: troca de título/valor no instante t
CNT = lambda id, de, ate, em, dur, pre='', suf='', y=2.2, w_=3.4, h=0.9, x=0, ap=None: V(id, 'contador', [x, 0, -0.5], de=de, ate=ate, prefixo=pre, sufixo=suf, em=em, dur=dur, y=y, w=w_, h=h, aparece=ap)
FLECHA = lambda id, x, sens, texto, em, cor=None: O(id, 'fleche', [x, 0, -0.4], sens=sens, texto=texto, em=em, cor=cor)          # sens 'haut' | 'bas'
FAT = lambda id, titulo, linhas, total, em, cercle=None: O(id, 'facture', [0, 0, 0], titre=titulo, lignes=linhas, total=total, pose=em, cercle=cercle)  # conta caindo na mesa (kind='haut')

# ----------------------------------- TOMADAS -----------------------------------
# Exemplos (troque pelas do seu vídeo, uma por oração, na ordem do SRT; partes longas podem ir em cenas_p1.py, cenas_p2.py...):
# TOM(0, [1], INT, 'medio', [E('vide'), V('us', 'moeda', [1.0, -1.0, -0.4], esc=1.7, de='R$', para='US$', troca=w(1, 'dólar'))],
#     mov='push', motivo='"o real vira dólar": a moeda troca na palavra.')
# TOM(cut(1, 'milho'), [1], INT, 'medio', [E('vide'), SEQ('seq', [(w(1, 'milho'), 'milho', 'Milho'), (w(1, 'trigo'), 'trigo', 'Trigo')], dispara=w(1, 'sobe'))],
#     mov='grua', motivo='"milho, trigo... sobe": cada item na sua palavra; o último dispara.')
