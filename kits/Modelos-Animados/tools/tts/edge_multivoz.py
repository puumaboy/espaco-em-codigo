"""Voz GRÁTIS e multilíngue (edge-tts, vozes neurais da Microsoft; precisa de internet, não precisa de chave).

uso:
  python -I edge_multivoz.py vozes [pt-BR]                       lista as vozes de um idioma
  python -I edge_multivoz.py gerar <roteiro_tts.txt> <saida.mp3> [--velocidade +0%]

roteiro_tts.txt: uma fala por linha "LOCUTOR: texto"; pausas em linha própria "(pausa 1.5s)".
O mapa LOCUTOR -> voz fica em canal/vozes.json:
  {"provedor": "edge", "locutores": {"NARRADOR": "pt-BR-AntonioNeural", "ANA": "pt-BR-FranciscaNeural"}}
Para outro idioma, use as vozes daquele idioma (ex.: en-US-GuyNeural, es-MX-JorgeNeural, de-DE-ConradNeural).
Gera <saida.mp3> + <saida>.srt (blocos de até 8 palavras, tempos reais de cada fala).
Depois: nivelar (tools/tts/nivelar.py) e alinhar por palavra (tools/audio_lib/alinhar_srt.py).
"""
import asyncio, json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np

SR = 44100
RAIZ = Path(__file__).resolve().parents[2]
PAUSA_TROCA = 0.35   # respiro automático quando muda o locutor
PAUSA_LINHA = 0.12   # respiro entre falas do mesmo locutor


def _mapa():
    arq = RAIZ / "canal" / "vozes.json"
    if not arq.exists():
        raise SystemExit(f"Crie {arq} (modelo: canal/vozes.exemplo.json).")
    d = json.loads(arq.read_text(encoding="utf-8"))
    return {k.upper(): v for k, v in d["locutores"].items()}


def _ler(src):
    itens = []
    for l in Path(src).read_text(encoding="utf-8").splitlines():
        l = l.strip()
        if not l:
            continue
        m = re.match(r"^\(pausa\s*([\d.]+)\s*s\)$", l, re.I)
        if m:
            itens.append(("PAUSA", float(m.group(1))))
            continue
        m = re.match(r"^([^:\[\]]{1,40}):\s*(.+)$", l)
        if not m:
            raise SystemExit(f"linha sem locutor: {l}")
        fala = re.sub(r"\[.*?\]", "", m.group(2)).strip()   # tira marcas de interpretação
        if fala:
            itens.append((m.group(1).strip().upper(), fala))
    return itens


def _decod(path):
    a = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True).stdout
    y = np.frombuffer(a, np.float32).copy()
    # apara silêncio das pontas (a pausa é controlada por nós)
    thr = 10 ** (-45 / 20)
    idx = np.where(np.abs(y) > thr)[0]
    return y[max(0, idx[0] - int(.02 * SR)): idx[-1] + int(.06 * SR)] if idx.size else y


async def _tts(texto, voz, saida, vel):
    import edge_tts
    await edge_tts.Communicate(texto, voz, rate=vel).save(str(saida))


def _ts(s):
    ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); se, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{se:02d},{ms:03d}"


def gerar(src, saida, vel="+0%"):
    mapa, itens = _mapa(), _ler(src)
    faltam = sorted({l for l, _ in itens if l != "PAUSA" and l not in mapa})
    if faltam:
        raise SystemExit(f"locutores sem voz em canal/vozes.json: {faltam}")
    partes, srt, t, ultimo = [], [], 0.0, None
    with tempfile.TemporaryDirectory() as tmp:
        for i, (loc, fala) in enumerate(itens):
            if loc == "PAUSA":
                partes.append(np.zeros(int(fala * SR), np.float32)); t += fala; continue
            if ultimo is not None:
                gap = PAUSA_TROCA if loc != ultimo else PAUSA_LINHA
                partes.append(np.zeros(int(gap * SR), np.float32)); t += gap
            mp3 = Path(tmp) / f"{i:04d}.mp3"
            for tentativa in range(3):
                try:
                    asyncio.run(_tts(fala, mapa[loc], mp3, vel)); break
                except Exception as e:  # rede instável: tenta de novo
                    if tentativa == 2:
                        raise SystemExit(f"falhou na linha {i + 1}: {e}")
            y = _decod(mp3); dur = len(y) / SR
            pal = fala.split(); n = max(1, -(-len(pal) // 8))
            tam = -(-len(pal) // n); grupos = [pal[k:k + tam] for k in range(0, len(pal), tam)]
            tot = sum(len(" ".join(g)) for g in grupos); a = t
            for g in grupos:
                d = dur * len(" ".join(g)) / tot
                srt.append((a, a + d, " ".join(g))); a += d
            partes.append(y); t += dur; ultimo = loc
            print(f"{i + 1}/{len(itens)} {loc} {dur:.1f}s", flush=True)
        audio = np.concatenate(partes) if partes else np.zeros(1, np.float32)
        wav = Path(tmp) / "tudo.f32"
        audio.astype(np.float32).tofile(wav)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", str(wav),
                        "-c:a", "libmp3lame", "-b:a", "192k", str(saida)], check=True)
    Path(saida).with_suffix(".srt").write_text(
        "\n".join(f"{k + 1}\n{_ts(a)} --> {_ts(b)}\n{tx}\n" for k, (a, b, tx) in enumerate(srt)), encoding="utf-8")
    print(f"ok: {saida} ({t:.1f} s) + {Path(saida).with_suffix('.srt').name}")


async def _vozes(idioma):
    import edge_tts
    for v in sorted(await edge_tts.list_voices(), key=lambda v: v["ShortName"]):
        if not idioma or v["Locale"].lower().startswith(idioma.lower()):
            print(f'{v["ShortName"]:<32} {v["Gender"]:<7} {v["Locale"]}')


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] not in ("vozes", "gerar"):
        raise SystemExit(__doc__)
    if a[0] == "vozes":
        asyncio.run(_vozes(a[1] if len(a) > 1 else ""))
    else:
        vel = a[a.index("--velocidade") + 1] if "--velocidade" in a else "+0%"
        gerar(a[1], a[2], vel)
