"""Atuação em BATIDAS — a tomada viva (v4, 11/11/2026).
Na referência (QI e Força) cada tomada dura ~3 s e o boneco MUDA dentro dela: pose, expressão ou objeto 1-2 vezes
(senta -> coça a cabeça -> levanta). Na v1 do kit cada tomada tinha 1 clipe + 1 expressão e quem "andava" era só a câmera.

No gerar.py:
    sys.path.insert(0, "<Kit>/tools"); from atuacao import batidas, reacao
    P("beto", BETO, pos, giro, acoes=batidas(40.0, 44.2, ("idle", "worried"), ("point", "surprised"), ("cheer", "laugh")))
    # com âncoras de palavra (tempo absoluto em que cada batida começa):
    batidas(40.0, 44.2, ("idle", "worried"), ("crouch", "thinking", 41.3), ("present", "happy", 42.9))
    # quem só ouve também atua:
    reacao(40.0, 44.2, em=42.9, antes="neutral", depois="surprised")

Cada passo: (clipe, expressão[, início][, params_dict]). Sem início, os passos dividem a tomada em partes iguais.
A fala (boca) continua automática: o gerar.py acrescenta o `talk` de quem fala por cima destas ações."""

MIN_BATIDA = 0.5   # s — batida menor que isso não se lê

def batidas(de, ate, *passos):
    if not passos: raise ValueError('batidas(): informe ao menos um passo')
    n = len(passos); ini = []
    for i, p in enumerate(passos):
        t = next((x for x in p[2:] if isinstance(x, (int, float))), None)
        ini.append(float(t) if t is not None else None)
    ini[0] = de if ini[0] is None else ini[0]
    # passos sem âncora: distribui por igual entre as âncoras vizinhas
    i = 1
    while i < n:
        if ini[i] is None:
            j = i
            while j < n and ini[j] is None: j += 1
            fim = ini[j] if j < n else ate
            passo = (fim - ini[i - 1]) / (j - i + 1)
            for k in range(i, j): ini[k] = ini[i - 1] + passo * (k - i + 1)
            i = j
        else: i += 1
    out = []
    for i, p in enumerate(passos):
        a, b = max(de, ini[i]), (ini[i + 1] if i + 1 < n else ate)
        if b - a < MIN_BATIDA and out:            # curta demais: funde na anterior
            out[-1]['ate'] = round(b, 2); continue
        acao = {'clip': p[0], 'de': round(a, 2), 'ate': round(b, 2)}
        if len(p) > 1 and isinstance(p[1], str): acao['expressao'] = p[1]
        extra = next((x for x in p[2:] if isinstance(x, dict)), None)
        if extra: acao['params'] = extra
        out.append(acao)
    return out

def reacao(de, ate, em, antes='neutral', depois='surprised', clip_antes='idle', clip_depois='idle'):
    """quem escuta: fica em `antes` até o instante `em` (a palavra-chave) e vira para `depois`"""
    em = min(max(em, de + MIN_BATIDA), ate - MIN_BATIDA) if ate - de >= 2 * MIN_BATIDA else de
    if em <= de: return [{'clip': clip_depois, 'de': round(de, 2), 'ate': round(ate, 2), 'expressao': depois}]
    return [{'clip': clip_antes, 'de': round(de, 2), 'ate': round(em, 2), 'expressao': antes},
            {'clip': clip_depois, 'de': round(em, 2), 'ate': round(ate, 2), 'expressao': depois}]
