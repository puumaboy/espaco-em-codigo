#!/usr/bin/env python3
"""meta.py <alinhado.json> <modelo> <saida.md> : texto de publicação (título, descrição, tags, TikTok, categoria, prompt de thumbnail)."""
import sys, json
A = json.load(open(sys.argv[1], encoding="utf-8")); model = sys.argv[2]; h = A["head"]
titulo = h.get("titulo", "SEM TÍTULO").upper(); promessa = h.get("promessa", h.get("titulo", ""))
tema = {"caso3d": "crime real", "arquivo-aberto": "documentário", "sobreviventes": "sobreviventes impossíveis"}[model]
fontes = [x.strip() for x in h.get("fontes", "").split(";") if x.strip()]
tags = ["histories ocultas", "histórias reais", tema, "história", "mistério", "curiosidades"] + [t.strip() for t in h.get("tags", "").split(",") if t.strip()]
resumo = h.get("resumo", "")
md = f"""# {titulo}

## Descrição do YouTube
{resumo}

Canal Histories Ocultas: histórias reais que quase ninguém conta.
{('Fontes: ' + '; '.join(fontes)) if fontes else 'Fontes: ver o roteiro.'}

## Tags
{', '.join(dict.fromkeys(tags))}

## Descrição do TikTok
{resumo} #historiasreais #{tema.replace(' ', '')} #historiasocultas #curiosidades

## Categoria
Educação · Não é para crianças

## Prompt de thumbnail (vertical 9:16, capa de série da Netflix)
Capa vertical 9:16 de série documental da Netflix: composição cinematográfica escura, um único elemento dramático ligado ao tema "{h.get('titulo','')}", iluminação contrastada, personagem apenas como silhueta ou manequim sem rosto, sem marcas nem rostos de pessoas reais. Texto grande na imagem, em amarelo #FFD83A com contorno preto grosso, com a promessa: "{promessa.upper()}". Logotipo pequeno "HISTORIES OCULTAS" no rodapé.
"""
open(sys.argv[3], "w", encoding="utf-8").write(md); print("meta:", sys.argv[3])
