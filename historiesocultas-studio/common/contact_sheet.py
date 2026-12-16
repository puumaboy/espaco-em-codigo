#!/usr/bin/env python3
"""contact_sheet.py <pasta_previa> <saida.jpg> : folha de contato, 1 quadro por cena."""
import sys, glob
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + "/*.jpg")); ims = [Image.open(f) for f in fs]; w0, h0 = ims[0].size
s = 300 / w0 if h0 > w0 else 480 / w0; w, h = int(w0 * s), int(h0 * s); cols = 7 if h0 > w0 else 4; rows = (len(ims) + cols - 1) // cols
S = Image.new("RGB", (w * cols, h * rows), "#111")
for i, im in enumerate(ims): S.paste(im.resize((w, h)), ((i % cols) * w, (i // cols) * h))
S.save(sys.argv[2], quality=88); print("folha:", sys.argv[2], S.size)
