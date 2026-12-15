"""Alinha o texto fornecido ao áudio, sem downloads ou alteração das fontes."""
import argparse
import json
import re
from pathlib import Path


def segundos(value):
    h, m, s = value.strip().replace(',', '.').split(':')
    return int(h) * 3600 + int(m) * 60 + float(s)


def ler_srt(path):
    cues = []
    for part in re.split(r'\n\s*\n', path.read_text(encoding='utf-8-sig').strip()):
        lines = part.strip().splitlines()
        if len(lines) < 3 or ' --> ' not in lines[1]:
            raise ValueError('Bloco SRT inválido: ' + part[:80])
        a, b = lines[1].split(' --> ')
        cue = dict(id=int(lines[0]), inicio=segundos(a), fim=segundos(b), texto='\n'.join(lines[2:]))
        if not (0 <= cue['inicio'] < cue['fim']) or cue['fim'] - cue['inicio'] > 29.8:
            raise ValueError(f"Bloco {cue['id']}: intervalo inválido ou maior que 29,8 s; não será truncado.")
        cues.append(cue)
    if not cues or len({c['id'] for c in cues}) != len(cues):
        raise ValueError('SRT vazio ou com IDs repetidos.')
    if any(a['inicio'] > b['inicio'] for a, b in zip(cues, cues[1:])):
        raise ValueError('Os blocos estão fora de ordem temporal.')
    return cues


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--audio', type=Path, required=True)
    parser.add_argument('--srt', type=Path, required=True)
    parser.add_argument('--idioma', required=True, help='pt, de, fr ou outro código do Whisper')
    parser.add_argument('--saida', type=Path, required=True)
    parser.add_argument('--modelo', default='small', help='nome (tiny, base, small, medium, large-v3) ou caminho de um .pt')
    args = parser.parse_args()
    if not args.audio.is_file() or not args.srt.is_file():
        raise ValueError('Áudio e SRT precisam existir.')
    if not args.modelo.is_file():
        raise ValueError('Modelo local ausente; nenhum download será iniciado: ' + str(args.modelo))
    output_names = ['alinhamento-palavras.json', 'palavras.json', 'legendas-blocos.json']
    if any((args.saida / n).resolve() in {args.audio.resolve(), args.srt.resolve()} for n in output_names):
        raise ValueError('A saída não pode substituir uma fonte.')
    cues = ler_srt(args.srt)
    import torch
    import whisper
    from whisper.timing import find_alignment
    torch.set_num_threads(4)
    model = whisper.load_model(str(args.modelo), device='cuda' if torch.cuda.is_available() else 'cpu', download_root=str(Path(__file__).resolve().parents[2] / '.whisper'))
    if not model.is_multilingual:
        raise ValueError('Usar um modelo multilíngue para preservar o idioma fornecido.')
    tokenizer = whisper.tokenizer.get_tokenizer(True, language=args.idioma, task='transcribe')
    audio = whisper.load_audio(str(args.audio))
    duration = len(audio) / 16000
    if max(c['fim'] for c in cues) > duration + .15:
        raise ValueError('SRT termina depois do áudio; conferir se são da mesma edição.')
    records, all_words = [], []
    for index, cue in enumerate(cues):
        a = max(0, cue['inicio'] - .06)
        b = min(duration, cue['fim'] + .06)
        crop = audio[round(a * 16000):round(b * 16000)]
        if not len(crop):
            raise ValueError(f"Bloco sem áudio: {cue['id']}")
        tokens = tokenizer.encode(' ' + cue['texto'].replace('\n', ' '))
        if len(tokens) > model.dims.n_text_ctx - 8:
            raise ValueError(f"Bloco {cue['id']} excede o contexto textual; não será truncado.")
        mel = whisper.log_mel_spectrogram(whisper.pad_or_trim(crop), model.dims.n_mels).to(model.device)
        aligned = find_alignment(model, tokenizer, tokens, mel, round(len(crop) / 160), medfilt_width=7)
        words = [dict(bloco=cue['id'], palavra=w.word.strip(), inicio=round(a + float(w.start), 3),
                      fim=round(a + float(w.end), 3), confianca=round(float(w.probability), 4))
                 for w in aligned if w.word.strip()]
        if not words:
            raise ValueError(f"Alinhamento vazio no bloco {cue['id']}")
        records.append(dict(**cue, palavras=words))
        all_words.extend(words)
        if (index + 1) % 10 == 0 or index + 1 == len(cues):
            print(f'Alinhados {index + 1}/{len(cues)} blocos.', flush=True)
    captions = [dict(n=c['id'], inicio=c['inicio'], fim=c['fim'], palavra=c['texto']) for c in cues]
    args.saida.mkdir(parents=True, exist_ok=True)
    for name, value in zip(output_names, [records, all_words, captions]):
        (args.saida / name).write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding='utf-8')
    print(f'Concluído: {len(cues)} blocos e {len(all_words)} palavras; fontes preservadas.')


if __name__ == '__main__':
    main()
