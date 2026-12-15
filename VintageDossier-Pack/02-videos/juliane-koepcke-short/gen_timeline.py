#!/usr/bin/env python3
"""Writes timeline.json (single source of timing; seconds) from word times in vo/words_whisper.json (see times in script)."""
import json
D = 64.02 + 1.0
ty = lambda t, text, cps, ding=False: {"kind": "type", "t": t, "text": text, "cps": cps, **({"ding": True} if ding else {})}
ev = {
 "A_roll": {"kind": "roll", "t": 1.06, "t2": 1.8, "from": 0, "to": 3},
 "A_lab": ty(2.54, "PRESA AO ASSENTO", 22, True),
 "A_circle": {"kind": "draw", "t": 3.5, "dur": 0.6},
 "A_stamp": {"kind": "hit", "t": 4.56},
 "B_day": ty(5.76, "24 DEZ", 12, True),
 "B_year": {"kind": "roll", "t": 6.6, "t2": 7.44, "from": 1961, "to": 1971},
 "B_peru": ty(9.84, "PERU", 10),
 "B_route": ty(10.45, "LIMA > PUCALLPA", 20),
 "B_lansa": ty(11.95, "LANSA 508", 16),
 "B_circle": {"kind": "draw", "t": 12.9, "dur": 0.5},
 "C_name": ty(14.62, "JULIANE KOEPCKE", 20),
 "C_age": ty(15.66, "17 ANOS", 14),
 "C_91": {"kind": "roll", "t": 17.22, "t2": 18.2, "from": 60, "to": 91},
 "C_dead": ty(18.44, "PESSOAS MORREM", 22),
 "C_surv": ty(19.68, "SOBREVIVENTES: 0", 20),
 "C_strike": {"kind": "draw", "t": 20.45, "dur": 0.35},
 "D_lab": ty(23.40, "SELVA AMAZÔNICA", 18),
 "D_fil": ty(25.92, "FILHA DE BIÓLOGOS", 20),
 "D_ale": ty(26.54, "ALEMÃES", 14),
 "D_est": ty(28.24, "ESTAÇÃO DE PESQUISA", 22),
 "D_pan": ty(28.94, "PANGUANA, PERU", 20),
 "E_rule": ty(30.48, "REGRA Nº 1", 14),
 "E_water": ty(31.74, "SIGA A ÁGUA", 14, True),
 "E_route": {"kind": "draw", "t": 34.1, "dur": 2.3},
 "E_densa": ty(37.78, "DENSA", 10),
 "E_umida": ty(38.64, "ÚMIDA", 10),
 "E_perigos": ty(40.14, "PERIGOS", 14),
 "E_ferida": ty(42.16, "FERIDA", 10),
 "E_sem": ty(43.38, "SEM NINGUÉM", 18),
 "E_dias": {"kind": "roll", "t": 45.5, "t2": 46.5, "from": 1, "to": 11},
 "E_pin": {"kind": "hit", "t": 48.06},
 "E_stamp": {"kind": "hit", "t": 49.68},
 "F_q1": ty(52.48, "PARAQUEDAS?", 14),
 "F_q2": ty(53.5, "TEMPESTADE?", 14),
 "F_stamp": {"kind": "hit", "t": 54.9},
 "G_lab": ty(58.0, "ESTUDA MORCEGOS", 16),
 "G_circle": {"kind": "draw", "t": 61.12, "dur": 0.5},
 "G_q": ty(62.0, "COMO ALGUÉM SOBREVIVE A ISSO?", 16),
}
glides = [4.95, 13.4, 20.9, 29.9, 49.95, 56.0]
lands = [0.0, 11.3, 13.95, 21.55, 24.25, 30.7, 50.5, 57.3, 59.3]
sfx = [{"t": 0, "name": "projector", "gain": -27, "loop": True}, {"t": 0, "name": "flash", "gain": -22, "offset": 0.45}]
sfx += [{"t": round(t - 0.05, 2), "name": "whip", "gain": -17} for t in glides]
sfx += [{"t": round(max(0, t - 0.06), 2), "name": "paper", "gain": -15} for t in lands]
sfx += [{"t": t, "name": "stamp", "gain": -12} for t in (4.56, 49.68, 54.9)]
sfx += [{"t": 12.9, "name": "boom", "gain": -9}, {"t": 12.9, "name": "flash", "gain": -20}]
sfx += [{"t": t, "name": "pen", "gain": -15} for t in (3.5, 12.9, 20.45, 34.1, 61.12)]
sfx += [{"t": 48.06, "name": "pin", "gain": -15}]
sfx.sort(key=lambda x: x["t"])
json.dump({"fps": 30, "duration": D, "ev": ev, "sfx": sfx}, open("00-setup/engine/src/videos/juliane/timeline.json", "w"), indent=1)
print("timeline ok", D, len(ev), "events", len(sfx), "sfx")
