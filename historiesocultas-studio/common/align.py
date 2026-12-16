#!/usr/bin/env python3
"""align.py <narracao.mp3> <roteiro.md> <saida.json>
Whisper local (tempo por palavra) + alinhamento com as palavras do roteiro. Não gera voz."""
import sys, re, json, subprocess, difflib, unicodedata
import numpy as np

def norm(w):
    w = unicodedata.normalize("NFD", w.lower()); w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", w)

def parse(md):
    head, body = {}, md
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", md, re.S)
    if m:
        for ln in m.group(1).splitlines():
            if ":" in ln: k, v = ln.split(":", 1); head[k.strip()] = v.strip()
        body = m.group(2)
    scenes = []
    for blk in re.split(r"^## ", body, flags=re.M)[1:]:
        title, _, text = blk.partition("\n")
        parts = [p.strip() for p in title.split("|")]
        tipo = re.sub(r"^cena:\s*", "", parts[0]).strip()
        opts = dict(p.split("=", 1) for p in parts[1:] if "=" in p)
        text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
        text = " ".join(l for l in text.splitlines() if not l.lstrip().startswith(("#", ">", "fonte:", "Fonte:"))).strip()
        scenes.append({"tipo": tipo, "opts": {k.strip(): v.strip() for k, v in opts.items()}, "text": text})
    return head, scenes

def whisper_words(audio):
    from faster_whisper import WhisperModel
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32)
    seg, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(x, language="pt", word_timestamps=True, vad_filter=False)
    return [{"w": w.word.strip(), "s": w.start, "e": w.end} for s in seg for w in s.words], len(x) / 16000

def main():
    audio, md_path, out = sys.argv[1:4]
    head, scenes = parse(open(md_path, encoding="utf-8").read())
    ww, dur = whisper_words(audio)
    words = []
    for si, sc in enumerate(scenes):
        for w in sc["text"].split(): words.append({"w": w, "scene": si})
    a = [norm(w["w"]) for w in words]; b = [norm(w["w"]) for w in ww]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            words[blk.a + k]["t"], words[blk.a + k]["e"] = ww[blk.b + k]["s"], ww[blk.b + k]["e"]
    # palavras sem par (números por extenso etc.): interpolar entre vizinhas
    n = len(words); i = 0
    while i < n:
        if "t" in words[i]: i += 1; continue
        j = i
        while j < n and "t" not in words[j]: j += 1
        t0 = words[i - 1]["e"] if i > 0 else 0.0; t1 = words[j]["t"] if j < n else dur
        for k in range(i, j):
            words[k]["t"] = t0 + (t1 - t0) * (k - i) / (j - i); words[k]["e"] = t0 + (t1 - t0) * (k - i + 1) / (j - i)
        i = j
    matched = sum(b.size for b in sm.get_matching_blocks())
    for s, w in zip(words, words[1:]): s["e"] = max(s["e"], min(w["t"], s["e"] + 0.3)) if s["e"] > w["t"] else s["e"]
    for si, sc in enumerate(scenes):
        ws = [w for w in words if w["scene"] == si]
        sc["t0"] = 0.0 if si == 0 else ws[0]["t"] if ws else 0
    for si, sc in enumerate(scenes): sc["t1"] = scenes[si + 1]["t0"] if si + 1 < len(scenes) else dur
    json.dump({"head": head, "duration": dur, "words": words, "scenes": scenes, "match": matched / max(1, n)}, open(out, "w"), ensure_ascii=False, indent=1)
    print(f"alinhado: {n} palavras, {100*matched/max(1,n):.0f}% batem com a voz, {dur:.1f}s, {len(scenes)} cenas")
main()
