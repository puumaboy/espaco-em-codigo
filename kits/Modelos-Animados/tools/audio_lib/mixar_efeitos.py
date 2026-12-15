"""Soma efeitos perceptíveis à voz original, com ducking leve e níveis medidos por deixa."""
import argparse
import json
import math
import subprocess
from pathlib import Path
import numpy as np

RATE = 48000


def db(value):
    return float(20 * math.log10(max(float(value), 1e-12)))


def rms(values):
    return float(np.sqrt(np.mean(np.square(values, dtype=np.float64)))) if values.size else 0.0


def decode(path, channels=2, duration=None):
    command = ['ffmpeg', '-v', 'error', '-i', str(path)]
    if duration is not None:
        command += ['-t', str(duration)]
    command += ['-vn', '-ac', str(channels), '-ar', str(RATE), '-f', 'f32le', '-']
    result = subprocess.run(command, check=True, capture_output=True)
    return np.frombuffer(result.stdout, dtype='<f4').reshape(-1, channels).copy()


def save_wav(path, values):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE),
                    '-ac', str(values.shape[1]), '-i', '-', '-c:a', 'pcm_s24le', str(path)],
                   input=np.asarray(values, dtype='<f4').tobytes(), check=True)


def medir_loudness(path):
    saida = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', 'loudnorm=print_format=json', '-f', 'null', '-'],
                           capture_output=True, text=True, encoding='utf-8', errors='replace').stderr
    j = json.loads(saida[saida.rindex('{'):saida.rindex('}') + 1])
    return float(j['input_i']), float(j['input_tp'])


def masterizar(path, lufs, tp, ganho_fixo=None):
    """Leva a mixagem pronta ao volume de publicação (padrão -14 LUFS, o do YouTube) com UM ganho igual para voz e efeitos.
    O equilíbrio voz x efeitos não muda. Se o ganho empurrar picos acima do teto, um limitador segura só esses picos."""
    antes_i, antes_tp = medir_loudness(path)
    ganho = (lufs - antes_i) if ganho_fixo is None else ganho_fixo
    filtro = f'volume={ganho:.2f}dB'
    limitou = ganho_fixo is None and antes_tp + ganho > tp
    if limitou:
        filtro += f',alimiter=limit={10 ** ((tp - 0.4) / 20):.4f}:attack=5:release=60:level=false'
    tmp = Path(str(path) + '.master.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(path), '-af', filtro, '-ar', str(RATE), '-c:a', 'pcm_s24le', str(tmp)], check=True)
    tmp.replace(path)
    depois_i, depois_tp = medir_loudness(path)
    return dict(lufs_antes=antes_i, true_peak_antes=antes_tp, ganho_db=round(ganho, 2), limitador=limitou,
                excesso_segurado_db=round(max(0.0, antes_tp + ganho - tp), 2) if limitou else 0.0, lufs_depois=depois_i, true_peak_depois=depois_tp)


def synth(kind, duration, seed):
    n = max(2, round(duration * RATE))
    t = np.arange(n, dtype=np.float64) / RATE
    phase = t / duration
    rng = np.random.default_rng(seed)
    noise = rng.standard_normal(n)
    soft = np.convolve(noise, np.ones(11) / 11, mode='same')
    if kind == 'pop':
        pitch = 720 * t - 180 / duration * t ** 2
        signal = (np.sin(2 * np.pi * pitch) + .34 * np.sin(4 * np.pi * pitch)) * np.exp(-9 * phase)
    elif kind == 'toque':
        signal = (np.sin(2 * np.pi * 540 * t) + .55 * np.sin(2 * np.pi * 1160 * t) + .36 * soft) * np.exp(-11 * phase)
    elif kind == 'papel':
        signal = soft * (0.6 + .4 * np.sin(2 * np.pi * 23 * t)) * np.sin(np.pi * phase) ** 1.2
    elif kind == 'deslize':
        signal = soft * np.sin(np.pi * phase) ** 2
    elif kind == 'sino':
        signal = (np.sin(2 * np.pi * 740 * t) + .2 * np.sin(2 * np.pi * 1110 * t)) * np.exp(-8 * phase)
    elif kind == 'cartao':
        # Ataque seco de plástico e uma ressonância curta, sem sugerir pagamento aprovado.
        signal = (.55 * np.sin(2 * np.pi * 920 * t) + .35 * np.sin(2 * np.pi * 1760 * t)
                  + .24 * noise) * np.exp(-16 * phase)
    elif kind == 'marcador':
        # Fricção de ponta no papel. Subtrair a faixa mais grave realça o traço.
        band = soft - np.convolve(noise, np.ones(41) / 41, mode='same')
        signal = band * (.78 + .22 * np.sin(2 * np.pi * 31 * t)) * np.sin(np.pi * phase)
    elif kind == 'notificacao':
        # Um pulso eletrônico simples, reservado a uma notificação que aparece na cena.
        signal = (np.sin(2 * np.pi * 880 * t) + .28 * np.sin(2 * np.pi * 1320 * t)) * np.exp(-6 * phase)
    # --- tipos usados nos testes aprovados de 06-11 (INSS v2/v3, Alemanha dinâmico) ---
    elif kind == 'whoosh':
        env = np.sin(np.pi * phase ** .7) ** 2
        bright = np.convolve(noise, np.ones(3) / 3, mode='same')
        mixw = .5 + .5 * np.sin(np.pi * phase)
        signal = (soft * (1 - mixw) + bright * mixw) * env
    elif kind == 'impacto':
        pitch = 110 * t - 40 / duration * t ** 2
        body = np.sin(2 * np.pi * pitch) + .5 * np.sin(2 * np.pi * 2.02 * pitch) + .25 * np.sin(2 * np.pi * 3.1 * pitch)
        signal = body * np.exp(-6 * phase) + .25 * soft * np.exp(-30 * phase)
    elif kind == 'moeda':
        signal = (np.sin(2 * np.pi * 2350 * t) + .7 * np.sin(2 * np.pi * 3720 * t) + .4 * np.sin(2 * np.pi * 5230 * t)) * np.exp(-14 * phase)
    elif kind == 'passo':
        signal = (.8 * soft + .6 * np.sin(2 * np.pi * 160 * t)) * np.exp(-22 * phase)
    elif kind.startswith('lib:') or kind.startswith('hs:'):
        signal = biblioteca(kind, duration, seed, n)
    else:
        raise ValueError('Tipo de efeito desconhecido: ' + kind)
    fade = min(n // 2, round(.008 * RATE))
    signal[:fade] *= np.linspace(0, 1, fade)
    signal[-fade:] *= np.linspace(1, 0, fade)
    signal -= signal.mean()
    return signal.astype(np.float32)


def biblioteca(kind, duration, seed, n):
    """lib:<nome> → claude-animated-shorts (references/animated-shorts/templates/audio/sfx_gen.py, MIT):
         whoosh, moeda, moedas, passo, carimbo, baque, estalo, oof, whoa, aplauso.
       hs:<nome>  → huashu-art-motion (scripts/sfx_huashu.py, MIT):
         tink, swipe, queda, subida, tick, contador, crash, thump, clap, kick."""
    import sys
    aqui = Path(__file__).resolve().parent
    if kind.startswith('hs:'):
        sys.path.insert(0, str(aqui))
        import sfx_huashu
        x = sfx_huashu.gerar(kind[3:], duration, seed)
    else:
        lib = aqui.parent / 'references' / 'animated-shorts' / 'templates' / 'audio'
        sys.path.insert(0, str(lib))
        import dsp, sfx_gen as g
        r = dsp.rng(seed)
        nome = kind[4:]
        if nome == 'moedas':
            parts = [np.pad(g.clink(r, dur=.14), (int(i * r.uniform(.05, .09) * RATE), 0)) for i in range(4)]
            m = max(len(p) for p in parts)
            x = sum(np.pad(p, (0, m - len(p))) for p in parts)
        else:
            x = {'whoosh': lambda: g.whoosh(max(duration, .25), r, peak=.35),
                 'moeda': lambda: g.clink(r, f0=r.uniform(2600, 3600), dur=.16),
                 'passo': lambda: g.stroll_step(r), 'carimbo': lambda: g.hammer_hit(r, big=.7),
                 'baque': lambda: g.push_thump(r), 'estalo': lambda: g.wood_crack(r),
                 'oof': lambda: g.oof(r), 'whoa': lambda: g.whoa(r),
                 'aplauso': lambda: g.applause(max(duration, 1.0), r, people=24)}[nome]()
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 2:
        x = x.mean(axis=0)
    x = x[:n]
    return np.pad(x, (0, n - len(x)))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--narracao', type=Path, required=True)
    parser.add_argument('--eventos', type=Path, required=True)
    parser.add_argument('--saida', type=Path, required=True)
    parser.add_argument('--duracao', type=float)
    parser.add_argument('--nivel-padrao-db', type=float, default=-7,
                        help='RMS do efeito em relação à voz local, antes do ducking (padrão: -7).')
    parser.add_argument('--ducking-db', type=float, default=0,
                        help='Redução adicional dos efeitos durante a fala, em dB (padrão: 0).')
    parser.add_argument('--teto-efeitos-dbfs', type=float, default=-9,
                        help='Teto de pico da faixa de efeitos (padrão: -9 dBFS).')
    parser.add_argument('--lufs', type=float, default=-14,
                        help='Volume final de publicação em LUFS (padrão: -14, o do YouTube). Use 0 para não masterizar.')
    parser.add_argument('--true-peak', type=float, default=-1.0, help='Teto de true peak em dBTP (padrão: -1).')
    args = parser.parse_args()
    if not (math.isfinite(args.nivel_padrao_db) and -40 <= args.nivel_padrao_db <= -4):
        raise ValueError('O nível padrão deve estar entre -40 e -4 dB.')
    if not (math.isfinite(args.ducking_db) and 0 <= args.ducking_db <= 12):
        raise ValueError('O ducking deve estar entre 0 e 12 dB.')
    if not (math.isfinite(args.teto_efeitos_dbfs) and -40 <= args.teto_efeitos_dbfs <= -6):
        raise ValueError('O teto dos efeitos deve estar entre -40 e -6 dBFS.')
    effect_ceiling = 10 ** (args.teto_efeitos_dbfs / 20)
    events = json.loads(args.eventos.read_text(encoding='utf-8-sig'))
    if not isinstance(events, list):
        raise ValueError('As deixas devem ser uma lista JSON.')
    if args.saida.suffix.lower() != '.wav':
        raise ValueError('A saída da mixagem deve ser WAV; codificar AAC ao montar o vídeo.')
    bus_path = args.saida.with_name(args.saida.stem + '-efeitos.wav')
    report_path = args.saida.with_suffix('.mixagem.json')
    sources = {args.narracao.resolve(), args.eventos.resolve()}
    for e in events:
        if not e.get('evento_visual') or not e.get('motivo'):
            raise ValueError('Cada efeito precisa de evento_visual e motivo.')
        if e.get('tipo') == 'arquivo':
            file = Path(e['arquivo'])
            sources.add((file if file.is_absolute() else args.eventos.parent / file).resolve())
    if any(p.resolve() in sources for p in [args.saida, bus_path, report_path]):
        raise ValueError('A saída não pode substituir narração, deixas ou efeitos-fonte.')
    voice = decode(args.narracao)
    if not len(voice):
        raise ValueError('Narração vazia.')
    original_frames = len(voice)
    total = round(args.duracao * RATE) if args.duracao is not None else len(voice)
    if total < len(voice):
        raise ValueError('A duração solicitada cortaria a narração.')
    if total > len(voice):
        voice = np.pad(voice, ((0, total - len(voice)), (0, 0)))
    # 50 ms analysis preserves timing and ducks only the effects bus.
    hop = 2400
    block_rms = np.array([rms(voice[i:i + hop]) for i in range(0, total, hop)])
    active = block_rms[block_rms > max(.001, block_rms.max() * .08)]
    reference = float(np.median(active)) if len(active) else .01
    threshold = max(.001, reference * .15)
    duck_blocks = np.where(block_rms > threshold, 10 ** (-args.ducking_db / 20), 1.0)
    centers = np.arange(len(duck_blocks)) * hop + hop / 2
    bus = np.zeros(total, dtype=np.float32)
    reports = []
    for index, e in enumerate(events):
        start = float(e['tempo'])
        duration = float(e.get('duracao', .22))
        relative = float(e.get('nivel_relativo_db', args.nivel_padrao_db))
        if not all(math.isfinite(v) for v in [start, duration, relative]):
            raise ValueError('Tempos e níveis precisam ser finitos.')
        if not (0 <= start < total / RATE and .05 <= duration <= 2 and -40 <= relative <= -4):
            raise ValueError('Efeito fora do vídeo, duração fora de 0,05–2 s ou nível fora de -40 a -4 dB.')
        position = round(start * RATE)
        if e['tipo'] == 'arquivo':
            file = Path(e['arquivo'])
            file = file if file.is_absolute() else args.eventos.parent / file
            signal = decode(file, 1, duration).reshape(-1)
            fade = min(len(signal) // 2, round(.008 * RATE))
            if fade:
                signal[:fade] *= np.linspace(0, 1, fade)
                signal[-fade:] *= np.linspace(1, 0, fade)
        else:
            signal = synth(e['tipo'], duration, 1000 + index)
        signal = signal[:total - position]
        signal_rms = rms(signal)
        if signal_rms < 1e-9:
            raise ValueError('Efeito vazio ou silencioso: ' + str(index))
        first = max(0, int((start - .4) * RATE) // hop)
        last = min(len(block_rms), int((start + duration + .4) * RATE) // hop + 1)
        local_active = block_rms[first:last]
        local_active = local_active[local_active > threshold]
        local = float(np.median(local_active)) if len(local_active) else reference
        gain = min(local * 10 ** (relative / 20) / signal_rms,
                   effect_ceiling / float(np.max(np.abs(signal))))
        # Apply the same smooth envelope per event, so its effective level can be measured.
        envelope = np.interp(np.arange(position, position + len(signal)), centers, duck_blocks)
        rendered = signal * gain * envelope
        bus[position:position + len(signal)] += rendered
        reports.append(dict(evento_visual=e['evento_visual'], tipo=e['tipo'], tempo=start,
                            duracao_efetiva=len(signal) / RATE, nivel_relativo_db=relative,
                            voz_local_rms_dbfs=db(local), ganho_efeito_db=db(gain),
                            efeito_rms_dbfs=db(rms(rendered)),
                            pico_efeito_dbfs=db(np.max(np.abs(rendered)))))
    bus_peak = float(np.max(np.abs(bus)))
    bus_gain = min(1.0, effect_ceiling / max(bus_peak, 1e-12))
    bus *= bus_gain
    mix = voice + bus[:, None]
    peak = float(np.max(np.abs(mix)))
    final_gain = min(1.0, 10 ** (-2 / 20) / max(peak, 1e-12))
    mix *= final_gain
    bus *= final_gain
    warnings = []
    for e in reports:
        e['efeito_rms_dbfs'] += db(bus_gain) + db(final_gain)
        e['pico_efeito_dbfs'] += db(bus_gain) + db(final_gain)
        e['voz_local_rms_dbfs'] += db(final_gain)
        e['nivel_final_relativo_db'] = e['efeito_rms_dbfs'] - e['voz_local_rms_dbfs']
        if e['nivel_final_relativo_db'] < -12 or e['pico_efeito_dbfs'] < -27:
            warnings.append(f"{e['evento_visual']}: efeito {e['nivel_final_relativo_db']:.1f} dB relativo à voz, pico {e['pico_efeito_dbfs']:.1f} dBFS; revisar presença sonora.")
    args.saida.parent.mkdir(parents=True, exist_ok=True)
    save_wav(args.saida, mix)
    save_wav(bus_path, bus[:, None])
    master = None
    if args.lufs:
        if not (-24 <= args.lufs <= -9 and -6 <= args.true_peak <= -0.1):
            raise ValueError('--lufs deve ficar entre -24 e -9 e --true-peak entre -6 e -0,1.')
        master = masterizar(args.saida, args.lufs, args.true_peak)
        masterizar(bus_path, args.lufs, args.true_peak, ganho_fixo=master['ganho_db'])
    report = dict(masterizacao=master, duracao=total / RATE, duracao_narracao=original_frames / RATE,
                  eventos=len(events), nivel_padrao_db=args.nivel_padrao_db,
                  ducking_durante_fala_db=-args.ducking_db,
                  teto_efeitos_dbfs=args.teto_efeitos_dbfs, ganho_bus_db=db(bus_gain),
                  ganho_final_db=db(final_gain), pico_amostra_mix_dbfs=db(np.max(np.abs(mix))),
                  voz_preservada='Conteúdo, velocidade, ordem e pausas; ganho global registrado acima.',
                  revisao='Medições técnicas; audição e true peak pós-AAC são etapas separadas.',
                  avisos_presenca_sonora=warnings, deixas=reports)
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'Mixagem: {len(events)} efeitos, {total / RATE:.3f} s; pico {report["pico_amostra_mix_dbfs"]:.2f} dBFS.')
    if master:
        print(f"Volume final: {master['lufs_antes']:.1f} -> {master['lufs_depois']:.1f} LUFS (ganho {master['ganho_db']:+.1f} dB igual para voz e efeitos; "
              f"true peak {master['true_peak_depois']:.1f} dBTP" + (f"; limitador segurou até {master['excesso_segurado_db']:.1f} dB de pico" if master['limitador'] else '') + ').')
        if master['excesso_segurado_db'] > 6:
            print('AVISO: o limitador segurou mais de 6 dB de pico; ouvir a voz nos trechos mais fortes.')
    for warning in warnings:
        print('AVISO: ' + warning)


if __name__ == '__main__':
    main()
