# Design de som

Som bom é metade da retenção. Tudo é mixado por `tools\som_dz.py` a partir de um arquivo de deixas (`projects\<p>\deixas.json`). A voz é o relógio mestre e nunca é alterada.

## Metas padrão (substitua pelas medidas na referência, se houver)
- **Cama sonora em ≥ 95 % do tempo**: trilha e/ou ambiente.
- **≥ 35 eventos/min** em vídeo narrativo (efeitos, foley, reações); menos em nichos calmos (educação séria: 15–25/min).
- Farfalhar de roupa em todo gesto grande; passos quando anda; contato com som no quadro do contato.
- **Trilha original** (sintetizada pelo kit) trocando de clima por fase (15–75 s por trecho): `tema`, `pulso`, `comico`, `violao`, `synthwave`, `piano`, `dark`, `triste`, `noite`, `tema_suave`; `stinger_titulo`, `stinger_dia`; `silencio`.
- Nas pausas de ação a trilha **sobe** (`trilha_pausa_db`, padrão +6 dB) e o efeito da ação toca inteiro; mixagem na pausa entre −8 e −3 dB da fala.
- **Dropout** (silêncio ~0,8–1,5 s) antes de grandes revelações e ~1/min depois de punchlines (`dropout_frases`).
- Stinger tonal na piada: `trombone_fracasso`, `xilofone_plink`, `marimba_espanto`, `baixo_ironico`, `piano_nota`, `rimshot` (no máximo ~1/min cada).
- Efeito que cai durante a fala fica ≥ −12 dB da voz (`piso_efeitos_db`), nunca encobrindo a voz.
- Master: −14 LUFS integrado, pico ≤ −1 dBTP. Voz sempre clara.

## Formato do `deixas.json`
```json
{
  "palavras": "alinhamento/palavras.json",
  "musica":   [{"tipo": "tema", "de": 0, "ate": 42.5, "nivel": -20}, {"tipo": "comico", "de": 42.5, "ate": 90}],
  "ambiente": [{"tipo": "rua", "de": 0, "ate": 30, "nivel": -30}, {"arquivo": "rua_bairro", "de": 30, "ate": 60}],
  "efeitos":  [{"arquivo": "porta_abrindo", "t": 12.3, "nivel": -6, "pan": -0.3},
               {"tipo": "pop", "t": 14.0}, {"tipo": "lib:whoosh", "t": 15.2, "dur": 0.4},
               {"tipo": "trombone_fracasso", "t": 20.1}],
  "dropout_frases": ["e nada aconteceu"],
  "trilha_pausa_db": 6,
  "piso_efeitos_db": -12
}
```
- `arquivo`: pasta/arquivo dentro de `sfx\` (efeitos reais CC0 baixados por `tools\baixar_sfx_cc0.py`; o nome da pasta é a categoria, ex. `aplausos`, `passos`, `porta_abrindo`, `roupa_movimento`, `impacto_grave`, `plateia_risada`…). Veja `sfx\catalogo.json` depois de baixar.
- `tipo`: efeitos sintetizados (`plim, pop, tec, tum, rasgo, trovao, buzina, latido, geladeira, zumbido_sobe, rebobinar…`), `lib:` (`whoosh, passo, baque, oof, whoa, aplauso, grilos, passaros, brisa, criancas`) e `hs:` (biblioteca sintética extra em `tools\audio_lib\sfx_huashu.py`).
- Prefira arquivo real a sintético para animais, bebê, buzina, multidão (sintético soa falso).
- Efeito que falta: rode `tools\baixar_sfx_cc0.py` com novas buscas (edite o dicionário no topo) — só **CC0** e com crédito em `sfx\CREDITOS.md`.

## Comandos
```
PY -I tools\som_dz.py projects\<p>\deixas.json projects\<p>\narracao.mp3 projects\<p>\mix_final.wav [--ate 90]
PY -I tools\ritmo.py audio projects\<p>\narracao.mp3 projects\<p>\mix_final.wav        (volume na pausa vs fala)
PY -I tools\medir_efeitos_vs_voz.py projects\<p>\deixas.json projects\<p>\narracao.mp3 projects\<p>\mix_final.wav
```
O `som_dz.py` imprime "metas" e avisos: zere os avisos antes de juntar com o vídeo.
Juntar imagem + mix: `ffmpeg -i video_sem_audio.mp4 -i mix_final.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k final.mp4`.

**Música da internet: nunca** (direitos autorais). Efeitos: só CC0/licença livre.
