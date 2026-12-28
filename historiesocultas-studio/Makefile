# Uso:  make video MODEL=sobreviventes AUDIO=narracao.mp3 SCRIPT=roteiro.md   (prévia + folha de contato; para e espera aprovação)
#       make final                                                            (render completo do último vídeo preparado)
PY=.venv/bin/python
W?=1080
H?=1920
OUT?=out/$(notdir $(basename $(SCRIPT)))
INTRO?=3
LONGO?=
ifeq ($(MODEL),caso3d)
  W=1920
  H=1080
endif
ifeq ($(MODEL)$(CURTO),arquivo-aberto)
  W=1920
  H=1080
endif
.PHONY: video final setup
setup:
	python3 -m venv .venv && .venv/bin/pip install -q faster-whisper numpy pillow && npm install
video:
	@test -n "$(MODEL)" -a -n "$(AUDIO)" -a -n "$(SCRIPT)" || (echo "faltam MODEL, AUDIO, SCRIPT"; exit 1)
	mkdir -p $(OUT)
	$(PY) common/align.py $(AUDIO) $(SCRIPT) $(OUT)/alinhado.json
	node common/render.mjs --model $(MODEL) --data $(OUT)/alinhado.json --out $(OUT) --w $(W) --h $(H) --intro $(INTRO) $(LONGO) --preview
	$(PY) common/contact_sheet.py $(OUT)/previa $(OUT)/folha_de_contato.jpg
	@printf 'MODEL=$(MODEL)\nAUDIO=$(AUDIO)\nSCRIPT=$(SCRIPT)\nOUT=$(OUT)\nW=$(W)\nH=$(H)\nINTRO=$(INTRO)\nLONGO=$(LONGO)\n' > out/.ultimo
	@echo ">> Prévia pronta: $(OUT)/folha_de_contato.jpg. Aprove e rode: make final"
final:
	@test -f out/.ultimo || (echo "rode 'make video' antes"; exit 1)
	$(MAKE) --no-print-directory final-run $$(tr '\n' ' ' < out/.ultimo)
final-run:
	node common/render.mjs --model $(MODEL) --data $(OUT)/alinhado.json --out $(OUT) --w $(W) --h $(H) --intro $(INTRO) $(LONGO)
	ffmpeg -y -v error -f concat -safe 0 -i $(OUT)/list.txt -c copy $(OUT)/video_mudo.mp4
	$(PY) -c "import json;print(json.load(open('$(OUT)/alinhado.json'))['duration']+$(INTRO))" > $(OUT)/dur.txt
	$(PY) common/music.py $(AUDIO) `cat $(OUT)/dur.txt` $(INTRO) $(OUT)/mix.wav 0.16
	ffmpeg -y -v error -i $(OUT)/video_mudo.mp4 -i $(OUT)/mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=9 -c:a aac -b:a 160k -shortest $(OUT)/video_final.mp4
	$(PY) common/meta.py $(OUT)/alinhado.json $(MODEL) $(OUT)/publicacao.md
	@echo ">> $(OUT)/video_final.mp4 e $(OUT)/publicacao.md"
