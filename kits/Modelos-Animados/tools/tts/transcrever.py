"""Transcreve um áudio com Whisper local (confere se a voz leu o roteiro certo).
uso: python transcrever.py <audio> [saida.json] [--idioma pt] [--modelo small]
Os modelos ficam em <raiz>/.whisper (baixados uma vez)."""
import sys, json
from pathlib import Path
import whisper, torch

def opt(n, d):
    return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
idioma, modelo = opt('--idioma', None), opt('--modelo', 'small')
args, pula = [], False
for a in sys.argv[1:]:
    if pula: pula = False; continue
    if a.startswith('--'): pula = True; continue
    args.append(a)
raiz = Path(__file__).resolve().parents[2] / '.whisper'
m = whisper.load_model(modelo, device='cuda' if torch.cuda.is_available() else 'cpu', download_root=str(raiz))
r = m.transcribe(args[0], language=idioma, word_timestamps=False, condition_on_previous_text=False)
out = args[1] if len(args) > 1 else None
segs = [(round(s['start'], 1), round(s['end'], 1), s['text'].strip()) for s in r['segments']]
if out:
    json.dump(segs, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
for s in segs[:400]: print(s)
