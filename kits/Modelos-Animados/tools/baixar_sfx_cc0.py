"""Baixa efeitos sonoros CC0 (domínio público) do Freesound para a biblioteca do canal.
uso: python baixar_sfx_cc0.py [pasta_sfx]
Para cada categoria: busca com filtro de licença CC0, ordena por downloads e salva as N primeiras prévias HQ (mp3 128k).
Registra autor, título, id e link em CREDITOS.md (créditos opcionais em CC0, mas vão na descrição por transparência).
"""
import re, sys, time, json, html, urllib.request, urllib.parse
from pathlib import Path

PASTA = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'sfx'
N = 3
CATEGORIAS = {
    # v1 do kit — correções do usuário + ambiente mais rico
    'gato_passos': 'cat footsteps', 'futebol_quadra': 'gym basketball game', 'bolo_splat': 'pie in the face', 'festa_surpresa': 'party popper',
    'cadarco': 'snap', 'passaros_cidade': 'birds city morning', 'transito_longe': 'distant traffic', 'cachorro_longe': 'distant dog bark',
    'relogio_parede': 'wall clock ticking', 'criancas_brincando_longe': 'children playing distant', 'vento_folhas': 'wind leaves rustle',
    'cozinha_louca': 'dishes clatter kitchen', 'tv_vizinho': 'tv in another room', 'moto_passando': 'motorcycle passing',
    # v1 do kit (sorte)
    'gato_miado': 'cat meow', 'gato_ronronar': 'cat purr', 'splat': 'splat', 'pao_caindo': 'bread drop',
    'maquina_vending': 'vending machine', 'moeda_inserir': 'coin insert slot', 'moeda_jogar': 'coin flip', 'chuva_leve': 'light rain',
    'bola_chute': 'soccer ball kick', 'bola_quica': 'ball bounce', 'carregador_crac': 'plastic crack snap', 'dado_rolando': 'dice roll',
    'ambulancia_sirene': 'ambulance siren', 'quermesse_festa': 'outdoor party crowd', 'futebol_quadra': 'indoor futsal game',
    'papel_jornal': 'newspaper page turn', 'bolo_splat': 'cake splat', 'ventilador': 'electric fan', 'gol_torcida': 'small crowd cheer',
    'festa_surpresa': 'party horn surprise', 'tropeco': 'trip stumble fall', 'cadarco': 'shoelace snap',
    # v2 (10/11/2026, estudo do vídeo "IA em 2004"): foley de corpo, reações de plateia, graves e tecnologia
    'roupa_movimento': 'cloth rustle movement', 'roupa_rapida': 'clothes swish fast', 'mao_mesa': 'table slap',
    'aplausos': 'applause crowd', 'plateia_murmurio': 'crowd murmur indoor', 'plateia_oooh': 'crowd wow',
    'plateia_risada': 'audience laughter', 'suspiro_surpresa': 'gasp surprise', 'teclado_digitando': 'keyboard typing',
    'mouse_clique': 'mouse click', 'computador_ligando': 'old computer startup hum', 'cd_drive': 'cd rom drive',
    'impacto_grave': 'cinematic boom impact', 'sub_drop': 'sub drop bass', 'riser_tensao': 'tension riser',
    'whoosh_rapido': 'fast whoosh swish', 'swish_leve': 'soft swish', 'estatica_curta': 'static glitch short',
    'sala_tom': 'room tone indoor', 'passos_quadra': 'footsteps gym sneakers', 'microfone_feedback': 'microphone feedback',
    'porta_abrindo': 'door open creak', 'cadeira_arrastando': 'chair scrape floor', 'copo_mesa': 'glass clink',
    'cartoon_boing': 'cartoon boing', 'cartoon_pop': 'cartoon pop', 'cartoon_slip': 'cartoon slide whistle',
    'latido': 'dog bark', 'bebe_choro': 'baby crying', 'buzina_onibus': 'bus horn', 'onibus_passando': 'bus pass by',
    'onibus_motor': 'bus engine idle', 'freio_ar': 'air brake', 'caneta_tec': 'pen tap desk', 'papel_rasgo': 'paper tear',
    'recreio_criancas': 'school playground children', 'grilos_noite': 'crickets night', 'trovao': 'thunder', 'geladeira': 'refrigerator hum',
    'rebobinar_fita': 'tape rewind', 'whoosh': 'whoosh', 'passos': 'footsteps concrete', 'rua_bairro': 'suburban street ambience birds',
    'cozinha_manha': 'kitchen ambience morning', 'estadio_torcida': 'stadium crowd cheer', 'aeroporto': 'airport terminal ambience',
    'baleia_canto': 'whale song', 'chuva_tempestade': 'heavy rain storm', 'sirene_bombeiros': 'fire truck siren', 'radio_estatica': 'radio static',
    'sino_escola': 'school bell', 'vento': 'wind gust', 'porta_fechando': 'door close', 'pop_ui': 'pop click', 'risada_turma': 'kids laughing',
    'pombos_voando': 'pigeons flying', 'celular_notificacao': 'notification', 'telhado_vento_noite': 'night city ambience', 'agua_subaquatico': 'underwater ambience',
    'padaria_ambiente': 'cafe ambience', 'tv_chiado': 'tv static', 'coracao': 'heartbeat', 'multidao_cidade': 'city crowd walla',
}
UA = {'User-Agent': 'Mozilla/5.0 (sfx-cc0-canal)'}

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()

def main():
    PASTA.mkdir(parents=True, exist_ok=True)
    reg = json.loads((PASTA / 'catalogo.json').read_text(encoding='utf-8')) if (PASTA / 'catalogo.json').exists() else {}
    for cat, q in CATEGORIAS.items():
        if cat in reg and len(reg[cat]) >= N: continue
        url = 'https://freesound.org/search/?' + urllib.parse.urlencode({'q': q, 'f': 'license:"Creative Commons 0"', 's': 'Downloads desc'})
        try:
            pg = get(url).decode('utf-8', 'ignore')
        except Exception as e:
            print('falhou busca', cat, e); continue
        itens = []
        # cada resultado: bloco com data-mp3 + link /people/<autor>/sounds/<id>/ + título
        for m in re.finditer(r'data-mp3="(https://cdn\.freesound\.org/previews/\d+/(\d+)_\d+-lq\.mp3)"', pg):
            mp3, sid = m.group(1), m.group(2)
            if any(i['id'] == sid for i in itens): continue
            trecho = pg[max(0, m.start() - 4000): m.end() + 4000]
            au = re.search(r'/people/([^/"]+)/sounds/' + sid, trecho)
            ti = re.search(r'title="([^"]+)"[^>]*href="/people/[^/]+/sounds/' + sid, trecho) or re.search(r'href="/people/[^/]+/sounds/' + sid + r'/"[^>]*title="([^"]+)"', trecho)
            itens.append({'id': sid, 'mp3': mp3.replace('-lq.mp3', '-hq.mp3'), 'autor': au.group(1) if au else '?',
                          'titulo': html.unescape(ti.group(1)) if ti else '', 'link': f'https://freesound.org/s/{sid}/', 'licenca': 'CC0 1.0'})
            if len(itens) >= N: break
        salvos = []
        for k, it in enumerate(itens, 1):
            alvo = PASTA / cat / f'{cat}_{k}_{it["id"]}.mp3'
            alvo.parent.mkdir(exist_ok=True)
            try:
                if not alvo.exists(): alvo.write_bytes(get(it['mp3'])); time.sleep(0.8)
                it['arquivo'] = str(alvo.relative_to(PASTA)); salvos.append(it)
            except Exception as e:
                print('falhou baixar', cat, it['id'], e)
        reg[cat] = salvos
        print(f'{cat:22s} {len(salvos)} arquivo(s)')
        time.sleep(1.0)
    (PASTA / 'catalogo.json').write_text(json.dumps(reg, ensure_ascii=False, indent=1), encoding='utf-8')
    linhas = ['# Créditos dos efeitos sonoros (todos CC0 1.0 — domínio público, via Freesound)', '',
              'Fonte: busca no Freesound filtrada por licença Creative Commons 0, ordenada por downloads. Arquivos = prévias HQ (mp3).', '']
    for cat, its in reg.items():
        for it in its:
            linhas.append(f'- `{it["arquivo"]}` — "{it["titulo"]}" por {it["autor"]} — {it["link"]} — {it["licenca"]}')
    (PASTA / 'CREDITOS.md').write_text('\n'.join(linhas) + '\n', encoding='utf-8')
    print('total:', sum(len(v) for v in reg.values()), 'arquivos em', PASTA)

if __name__ == '__main__':
    main()
