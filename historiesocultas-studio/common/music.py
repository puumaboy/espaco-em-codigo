#!/usr/bin/env python3
"""music.py <narracao.mp3> <duracao_total_s> <intro_s> <saida.wav> [nivel=0.16]
Trilha sintetizada (sem direitos), grave e discreta, com sidechain sob a voz. A voz entra depois da vinheta."""
import sys, wave, subprocess, numpy as np
vo, D, intro, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
lvl = float(sys.argv[5]) if len(sys.argv) > 5 else 0.16
SR = 48000; N = int(D * SR); t = np.arange(N) / SR
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vo, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
v = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
voice = np.zeros(N, np.float32); a = int(intro * SR); seg = v[: max(0, N - a)]; voice[a:a + len(seg)] = seg
# acordes graves em Lá menor (Am, F, C, G), 8 s cada, sem aleatório
chords = [(55.0, 65.41, 82.41), (43.65, 65.41, 87.31), (65.41, 82.41, 98.0), (49.0, 73.42, 98.0)]
m = np.zeros(N, np.float32)
for i, f0 in enumerate([c for c in chords]):
    pass
blk = 8 * SR
for k in range(N // blk + 1):
    ch = chords[k % 4]; s0, s1 = k * blk, min(N, (k + 1) * blk)
    if s0 >= N: break
    tt = t[s0:s1]; env = np.minimum(1, np.minimum((tt - tt[0]) / 1.5, (tt[-1] - tt) / 1.5 + 0.0)).clip(0, 1)
    sig = sum(np.sin(2 * np.pi * f * tt + 0.7 * np.sin(2 * np.pi * 0.11 * tt + f)) / (j + 1) for j, f in enumerate(ch))
    sig += 0.25 * np.sin(2 * np.pi * ch[0] * 2 * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * tt))
    m[s0:s1] += (sig * env * 0.35).astype(np.float32)
pulse = (np.sin(2 * np.pi * 1.0 * t) > 0.985).astype(np.float32)  # batida lenta de 1 Hz, bem suave
k = np.exp(-np.arange(int(0.25 * SR)) / (0.05 * SR)) * np.sin(2 * np.pi * 48 * np.arange(int(0.25 * SR)) / SR)
m += 0.5 * np.convolve(pulse, k.astype(np.float32))[:N].astype(np.float32)
m *= np.clip(t / 1.0, 0, 1) * np.clip((D - t) / 1.0, 0, 1)
env = np.convolve(np.abs(voice), np.ones(int(0.05 * SR)) / int(0.05 * SR), "same")
env = np.convolve(env, np.ones(int(0.35 * SR)) / int(0.35 * SR), "same"); env = np.clip(env / (np.percentile(env, 95) + 1e-6), 0, 1)
duck = 1 - 0.75 * env
mx = m / (np.abs(m).max() + 1e-6) * lvl * np.abs(voice).max() * 1.0 * duck
mix = voice + mx; pk = np.abs(mix).max(); mix = mix / pk * 0.89 if pk > 0.89 else mix
w = wave.open(out, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
print("trilha ok", D, "s; nivel", lvl)
