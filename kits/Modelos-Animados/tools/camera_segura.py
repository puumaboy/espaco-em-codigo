"""Checagem instantânea de câmera na GERAÇÃO do storyboard (melhoria 1) — roda em milissegundos, antes de qualquer render.
Pega o erro mais comum das revisões: câmera dentro (ou colada) de personagem e personagem tapando a câmera.
uso em gerar.py:  from camera_segura import checar; checar(sb)   (imprime avisos; não bloqueia)
ou:  python tools/camera_segura.py projects/<proj>
"""
import json, math, sys

RAIO = 0.42        # corpo do boneco (m) no plano XZ
ALTURA = 1.75      # altura máx. do boneco
def _lerp(a, b, k): return [a[i] + (b[i] - a[i]) * k for i in range(3)]
def _pos_personagem(p, t):
    x, y, z = (p.get('pos') or [0, 0, 0]) + [0] * (3 - len(p.get('pos') or []))
    for m in p.get('movimentos', []):        # posição ao longo dos movimentos (linear)
        if t >= m['ate']: x, z = m['para'][0], m['para'][1]
        elif t > m['de']:
            k = (t - m['de']) / max(1e-6, m['ate'] - m['de']); x, z = x + (m['para'][0] - x) * k, z + (m['para'][1] - z) * k
    return x, y, z
def checar(sb, imprimir=True):
    avisos = []
    for n, c in enumerate(sorted(sb['cenas'], key=lambda c: c['inicio']), 1):
        cam = c.get('camera') or {}
        if cam.get('tipo') != 'travelling': continue
        for k in (0.0, 0.5, 1.0):
            t = c['inicio'] + (c['fim'] - c['inicio']) * k
            pc = _lerp(cam['de']['pos'], cam['para']['pos'], k); ol = _lerp(cam['de']['olha'], cam['para']['olha'], k)
            for p in c.get('personagens', []):
                if p.get('rotacao'): continue      # deitado: volume diferente, conferir na folha
                x, y, z = _pos_personagem(p, t)
                d = math.hypot(pc[0] - x, pc[2] - z)
                if d < RAIO and y - 0.1 < pc[1] < y + ALTURA:
                    avisos.append(f'tomada {n} @{t:.2f}s: câmera DENTRO de "{p["id"]}" (a {d:.2f} m)')
                # personagem entre a câmera e o ponto olhado, muito perto da câmera = tapa a tela
                vx, vz = ol[0] - pc[0], ol[2] - pc[2]; L = math.hypot(vx, vz) or 1
                proj = ((x - pc[0]) * vx + (z - pc[2]) * vz) / L
                perp = abs((x - pc[0]) * vz - (z - pc[2]) * vx) / L
                if 0.05 < proj < 1.0 and perp < 0.35 and proj < L - 0.3 and y < pc[1] < y + ALTURA:
                    avisos.append(f'tomada {n} @{t:.2f}s: "{p["id"]}" colado na frente da câmera (tapa a tela)')
    avisos = sorted(set(avisos), key=lambda s: int(s.split()[1]))
    if imprimir:
        print(f'camera_segura: {len(avisos)} aviso(s)' + (':' if avisos else ' — ok'))
        for a in avisos: print('  ' + a)
    return avisos
if __name__ == '__main__':
    from pathlib import Path
    P = Path(sys.argv[1]); checar(json.load(open(P / 'storyboard.json', encoding='utf-8')))
