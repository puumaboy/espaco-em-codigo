"""DarkPlanner multivoz: monta texto limpo, gera, acompanha e baixa.
uso (rodar com: python -I dp.py ...):
  python dp.py montar <roteiro_tts.txt> <saida_multivoz.txt>
  python dp.py gerar <texto.txt> <titulo> <pasta_saida>
"""
import json, re, sys, time, urllib.request, os
from pathlib import Path

# Provedor OPCIONAL (DarkPlanner, assinatura de quem usa o kit). Nada de chave neste arquivo:
# ela vem do arquivo .env na pasta raiz (copie .env.example -> .env e preencha com a SUA conta).
RAIZ = Path(__file__).resolve().parents[2]
ENV = RAIZ / ".env"
VOZES = RAIZ / "canal" / "vozes.json"   # {"provedor": "darkplanner", "locutores": {"NARRADOR": "<slug>", ...}}
PAUSA_TROCA = "0.35"  # pausa automática quando muda o personagem (diálogo não sai colado)

def _slugs():
    if not VOZES.exists():
        raise SystemExit(f"Crie {VOZES} com o mapa LOCUTOR -> slug da voz (modelo: canal/vozes.exemplo.json).")
    return {k.upper(): v for k, v in json.loads(VOZES.read_text(encoding="utf-8"))["locutores"].items()}

def env():
    d = dict(os.environ)
    if ENV.exists():
        for l in open(ENV, encoding="utf-8"):
            l = l.strip()
            if l and not l.startswith("#") and "=" in l:
                k, v = l.split("=", 1); d.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    for k in ("DARKPLANNER_API_KEY", "DARKPLANNER_BASE", "DARKPLANNER_MULTIVOZ_ID"):
        if not d.get(k):
            raise SystemExit(f"Falta {k} no arquivo .env (copie .env.example para .env e preencha com a SUA conta).")
    return d

def montar(src, dst):
    SLUG = _slugs()
    partes = []
    for l in open(src, encoding="utf-8"):
        l = l.strip()
        if not l:
            continue
        if l.startswith("(pausa"):
            s = re.search(r"([\d.]+)s", l).group(1)
            partes.append(f'<break time="{s}s"/>')
            continue
        m = re.match(r"^([A-ZÀ-Ú ]+): (.*)$", l)
        if not m or m.group(1) not in SLUG:
            raise SystemExit(f"linha sem locutor conhecido: {l}")
        fala = re.sub(r"\[.*?\]", "", m.group(2))          # tira marcas de interpretação
        fala = fala.replace("(", "").replace(")", "").strip()
        fala = re.sub(r"\s+", " ", fala)
        assert ":" not in fala or fala.count(":") <= 2, fala
        slug = SLUG[m.group(1)]
        ultimo = next((p for p in reversed(partes) if p.startswith("[")), None)
        if ultimo and not ultimo.startswith(f"[{slug}]") and not partes[-1].startswith("<break"):
            partes.append(f'<break time="{PAUSA_TROCA}s"/>')
        partes.append(f"[{slug}] {fala}")
    txt = "\n".join(partes)
    # checagens: nenhum nome de locutor nem colchete fora de slug
    for nome in SLUG:
        if re.search(rf"\b{nome}\s*:", txt):
            raise SystemExit("rótulo vazou: " + nome)
    resto = re.sub(r"\[(%s)\]" % "|".join(set(SLUG.values())), "", txt)
    assert "[" not in resto and "]" not in resto, "colchete sobrando"
    open(dst, "w", encoding="utf-8").write(txt + "\n")
    print("ok", len(txt), "caracteres,", len(partes), "trechos, vozes:", sorted({p.split(']')[0][1:] for p in partes if p.startswith('[')}))

def req(url, key, data=None):
    h = {"X-API-Key": key, "Content-Type": "application/json", "User-Agent": "modelos-animados/1.0"}
    r = urllib.request.Request(url, data=json.dumps(data).encode() if data else None, headers=h, method="POST" if data else "GET")
    with urllib.request.urlopen(r, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8"))

def gerar(src, titulo, outdir):
    e = env(); key, base = e["DARKPLANNER_API_KEY"], e["DARKPLANNER_BASE"]
    texto = open(src, encoding="utf-8").read().strip()
    r = req(base + "/generate", key, {"text": texto, "voice_id": e["DARKPLANNER_MULTIVOZ_ID"], "is_multivoice": True,
                                      "title": titulo, "speed": 1.0, "subtitle_words": 8})
    print("generate:", json.dumps(r, ensure_ascii=False)[:500]); sys.stdout.flush()
    job = r.get("job_id") or (r.get("data") or {}).get("job_id")
    if not job:
        raise SystemExit("sem job_id")
    os.makedirs(outdir, exist_ok=True)
    open(os.path.join(outdir, f"{titulo}.job.txt"), "w").write(job)
    t0 = time.time()
    while True:
        s = req(f"{base}/status/{job}", key)
        st = s.get("status")
        print(f"{int(time.time()-t0)}s status={st} {json.dumps(s, ensure_ascii=False)[:200]}"); sys.stdout.flush()
        if st in ("completed", "done", "success"):
            break
        if st in ("failed", "error", "canceled", "cancelled"):
            raise SystemExit("falhou: " + json.dumps(s, ensure_ascii=False))
        if time.time() - t0 > 3000:
            raise SystemExit("timeout")
        time.sleep(10)
    d = req(f"{base}/download/{job}", key)
    open(os.path.join(outdir, f"{titulo}.download.json"), "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=1))
    urls = []
    def acha(o, k=""):
        if isinstance(o, dict):
            for kk, v in o.items(): acha(v, kk)
        elif isinstance(o, list):
            for v in o: acha(v, k)
        elif isinstance(o, str) and o.startswith("http"):
            urls.append((k, o))
    acha(d)
    for k, u in urls:
        nome = u.split("?")[0].rsplit("/", 1)[-1] or k
        ext = os.path.splitext(nome)[1] or (".mp3" if "audio" in k or "mp3" in k else ".srt")
        alvo = os.path.join(outdir, f"{titulo}_{k}{ext}" if k else f"{titulo}{ext}")
        rq = urllib.request.Request(u, headers={"User-Agent": "modelos-animados/1.0"})
        with urllib.request.urlopen(rq, timeout=300) as resp, open(alvo, "wb") as f:
            f.write(resp.read())
        print("baixado", alvo, os.path.getsize(alvo))

if __name__ == "__main__":
    {"montar": montar, "gerar": gerar}[sys.argv[1]](*sys.argv[2:])
