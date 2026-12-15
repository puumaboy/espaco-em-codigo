"""Nivela o volume da narração frase a frase (narrador e personagens no mesmo nível).

uso: python nivelar.py <entrada.mp3> <legenda.srt> <saida.mp3> [--alvo -20] [--lufs -16]

1. mede o RMS da fala de cada bloco do SRT (ignora silêncio);
2. aplica ganho para levar cada bloco ao alvo (limitado a -10..+14 dB),
   com rampas suaves nas pausas, para não ter "degrau";
3. compressão leve (2,5:1) e loudnorm em 2 passes (padrão -16 LUFS, pico -1,5 dBTP).
Imprime o antes/depois: faixa e desvio do volume por bloco.
"""
import json, re, subprocess, sys, tempfile, os
import numpy as np

SR = 44100

def ler(path):
    a = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True).stdout
    return np.frombuffer(a, np.float32).copy()

def blocos(srt):
    out = []
    for b in re.split(r"\n\n+", open(srt, encoding="utf-8").read().strip()):
        l = b.split("\n")
        t = re.findall(r"(\d+):(\d+):(\d+),(\d+)", l[1])
        s = [int(h) * 3600 + int(m) * 60 + int(se) + int(ms) / 1000 for h, m, se, ms in t]
        out.append((s[0], s[1], " ".join(l[2:])))
    return out

def rms_fala(x):
    if len(x) == 0:
        return None
    pico = np.abs(x).max()
    if pico < 1e-4:
        return None
    # janelas de 30 ms; só as que têm voz (acima de -30 dB do pico do bloco)
    w = int(0.03 * SR)
    r = [np.sqrt((x[i:i + w] ** 2).mean()) for i in range(0, len(x) - w, w)]
    r = np.array([v for v in r if v > pico * 0.03])
    if len(r) == 0:
        return None
    return 20 * np.log10(np.sqrt((r ** 2).mean()) + 1e-12)

def main():
    ent, srt, sai = sys.argv[1:4]
    alvo = float(sys.argv[sys.argv.index("--alvo") + 1]) if "--alvo" in sys.argv else -20.0
    lufs = float(sys.argv[sys.argv.index("--lufs") + 1]) if "--lufs" in sys.argv else -16.0
    x = ler(ent)
    B = blocos(srt)
    niveis, ganhos = [], []
    for a, b, _ in B:
        v = rms_fala(x[int(a * SR):int(b * SR)])
        niveis.append(v)
        ganhos.append(0.0 if v is None else float(np.clip(alvo - v, -10, 14)))
    # envelope de ganho: constante dentro do bloco, rampa linear entre blocos
    pts_t, pts_g = [0.0], [ganhos[0]]
    for (a, b, _), g in zip(B, ganhos):
        pts_t += [a, b]; pts_g += [g, g]
    pts_t.append(len(x) / SR); pts_g.append(ganhos[-1])
    t = np.arange(len(x)) / SR
    # garante tempos crescentes (blocos colados): afasta 15 ms
    tt = np.array(pts_t);
    for i in range(1, len(tt)):
        if tt[i] <= tt[i - 1]:
            tt[i] = tt[i - 1] + 0.015
    env = np.interp(t, tt, np.array(pts_g))
    y = (x * (10 ** (env / 20))).astype(np.float32)
    tmp = tempfile.mkdtemp()
    raw = os.path.join(tmp, "nivelado.f32")
    y.tofile(raw)
    base = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw]
    comp = "acompressor=threshold=-24dB:ratio=2.5:attack=5:release=120:makeup=1"
    med = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw] + ["-af", f"{comp},loudnorm=I={lufs}:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    j = json.loads(med[med.rindex("{"):med.rindex("}") + 1])
    ln = (f"loudnorm=I={lufs}:TP=-1.5:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
          f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run(base + ["-af", f"{comp},{ln}", "-ar", str(SR), "-c:a", "libmp3lame", "-b:a", "192k", sai], check=True)
    # relatório
    z = ler(sai)
    depois = [rms_fala(z[int(a * SR):int(b * SR)]) for a, b, _ in B]
    v0 = [v for v in niveis if v is not None]; v1 = [v for v in depois if v is not None]
    print(f"blocos {len(B)} | antes: faixa {max(v0)-min(v0):.1f} dB, desvio {np.std(v0):.1f} | "
          f"depois: faixa {max(v1)-min(v1):.1f} dB, desvio {np.std(v1):.1f}")
    print("salvo:", sai)

if __name__ == "__main__":
    main()
