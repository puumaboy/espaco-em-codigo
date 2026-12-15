# Identidade visual própria (fazer UMA vez por canal)

O motor desenha qualquer estilo; o que torna o canal único é a combinação abaixo. **Escolha tudo novo** — nunca a paleta, o elenco ou o letreiro do canal de referência, nem os valores de teste do kit (o padrão neutro cinza/azul do kit serve só para teste).

## 1. Escolhas (proponha 2 opções de cada e deixe o usuário escolher)
- **Paleta de 5 cores** → `fundo` (cartões), `tinta` (contorno e texto), `destaque` (selos, faixas), `numero` (valor em destaque), `apoio`. Contraste alto entre `fundo` e `tinta`. Combine com o nicho (finanças: verdes/azuis sóbrios; infantil: saturadas; mistério: escuras com 1 cor quente).
- **Fonte** grossa e legível no celular (ex.: "Arial Black", "Segoe UI Black", "Impact", "Trebuchet MS" negrito). Só fontes instaladas no Windows ou carregadas pelo projeto.
- **Bonecos**: estilo padrão (low-poly) ou **toon** com contorno de tinta (`overrides.visualStyle: "dia_zero"` — nome interno do estilo toon do motor). Defina proporção da cabeça (`headScale`), cor de pele, roupas, cabelos e acessórios de cada personagem.
- **Elenco fixo** (2–5): nome, idade, função na história, figurino com 1 cor-assinatura, jeito de falar, 1 bordão próprio. Nomes curtos e claros para a voz (teste o nome na voz antes; nomes de 2 letras/ambíguos costumam sair errados).
- **Cenários-base** do nicho (onde a maioria das cenas acontece) e o **objeto-assinatura** (algo que aparece em todo vídeo e vira marca).
- **Elemento de contagem/HUD** se o formato pedir (ex.: "DIA 3 · 400 kg", "ANO 1850", "PASSO 2/5", "R$ 1.200").

## 2. Onde fica
`<KIT>\canal\identidade.json`:
```json
{
  "identidade2d": { "fundo": "#FFF8E7", "tinta": "#1B1B3A", "destaque": "#E4572E", "numero": "#F3A712", "apoio": "#29335C", "fonte": "\"Arial Black\", Arial, sans-serif", "kicker": "NOME DO CANAL APRESENTA" },
  "estiloVisual": "dia_zero",
  "elenco": {
    "NARRADOR": { "emCena": false },
    "BETO": { "preset": "homem", "overrides": { "visualStyle": "dia_zero", "headScale": 1.5, "skin": "#E8B48A",
              "top": { "color": "#E4572E" }, "bottom": { "color": "#29335C" }, "hair": { "style": "short", "color": "#2B1B12" } } }
  },
  "cenariosBase": ["dz_cozinha", "dz_rua"],
  "objetoAssinatura": "…",
  "hud": { "rotulo": "DIA", "unidade": "kg" }
}
```
Em todo storyboard: copiar `identidade2d` e `estiloVisual` para a raiz (`"identidade2d": {...}`, `"estiloVisual": "dia_zero"` liga contorno, profundidade de campo, grão e vinheta).

## 3. O que o motor já tem
- Personagens (`catalog\RESUMO.md`): presets `homem`, `mulher`, `crianca`, `menina`, `velhinho`, `velhinha`, `motorista`, `engenheiro(a)`, `construtor`, `servente` + `overrides` (pele, altura, físico, roupa, cabelo, chapéu, óculos, barba, item na mão).
- Rosto animado: expressões `neutral, happy, laugh, sad, angry, surprised, worried, thinking, dormindo…`; boca sincronizada com a fala quando o storyboard tem `"palavrasBoca": "alinhamento/palavras.json"`.
- Clipes: `idle, walk, run, talk, point, wave, cheer, surprised, think, shrug, nod, shake_head, crouch, sit, carry, push, dig, hammer, present, sip, afagar, dz_pose (pose livre por quadros)`…
- Cenários: casas, prédios, ruas, árvores, veículos, props, construção, formas genéricas (`forma`, `tubo`, `engrenagem`…), gráficos e mapa-múndi (`graficos_mundo`), objetos que surgem/animam (`cena_viva`), e a base toon `dz_quarto, dz_cozinha, dz_rua, dz_escola, dz_cidade_noite, dz_ondas, dz_calendario, dz_prancheta, dz_relampago`.
- Camada 2D da identidade (`editorial`): `hud_dz` {rotulo, valor, dia}, `nome_dz` {texto, sub}, `titulo_dz` {kicker, linhas}, `numero_dz`, `canto_dz`, além de `headline, metric, name, percent, quote, icon, tag, arrow, transicao`. Formato completo em `docs\storyboard.md`.
- Visualizar tudo: `npm run preview` → http://localhost:5173 (catálogo de personagens, animações e cenários).

## 4. Nicho novo pede objetos novos
Crie `assets\scenery\<nicho>.js` (copie a estrutura de `generico.js`/`cena_viva.js`: `register('id', { category, label, description, params, build })`), acrescente o `import` no fim de `assets\scenery\index.js`, rode `npm run catalog` e `node tools\check.mjs`. Objetos simples, low-poly, com as cores da paleta. Isso pode ir para o Codex em paralelo ([Codex](codex.md)).

## 5. Teste de 10 s (mostrar ao usuário)
`node tools\novo-projeto.mjs "teste-identidade"` → storyboard com 1 cenário-base, o protagonista com `talk` + 2 expressões, 1 `nome_dz`, 1 `titulo_dz` e 1 `numero_dz` → `npm run render -- projects\teste-identidade --quadros` e depois `--previa`. Mostre os quadros; ajuste até aprovar. Registre a versão aprovada em `canal\identidade.json`.
