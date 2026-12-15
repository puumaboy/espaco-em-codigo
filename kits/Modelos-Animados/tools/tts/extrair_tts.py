"""Gera roteiro_tts.txt a partir do roteiro.txt (só falas `LOCUTOR: texto` e linhas `(pausa Xs)`) e mede o roteiro.
uso: python extrair_tts.py <roteiro.txt> <roteiro_tts.txt>"""
import re, sys
src, dst = sys.argv[1], sys.argv[2]
LOC = r"([A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9 ]{2,25})"   # locutor em MAIÚSCULAS
out, pal, dial, longas = [], 0, 0, []
inicio = 'GANCHO' not in open(src, encoding='utf-8').read()   # sem marcador GANCHO: lê desde o começo
for l in open(src, encoding='utf-8'):
    l = l.rstrip('\n').strip()
    if l.startswith('GANCHO'): inicio = True
    if not inicio: continue
    if re.fullmatch(r"\(pausa [\d.]+s\)", l): out.append(l); continue
    m = re.match(LOC + r": (.+)$", l)
    if not m or l.startswith('['): continue
    quem, fala = m.group(1), m.group(2)
    out.append(f"{quem}: {fala}")
    limpo = re.sub(r"\[.*?\]", "", fala); n = len(limpo.split()); pal += n
    if quem != 'NARRADOR': dial += n
    for fr in re.split(r"(?<=[.!?])\s+", limpo):
        if len(fr.split()) > 14: longas.append(fr)
open(dst, 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print(f"falas: {sum(1 for x in out if not x.startswith('('))} | palavras: {pal} | diálogo: {dial / pal * 100:.0f}% | duração ≈ {pal / 2.3 / 60:.1f} min (÷2,3)")
print('frases > 14 palavras:', len(longas)); [print('  -', f) for f in longas]
