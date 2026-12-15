"""Biblioteca de câmeras JÁ APROVADAS por cenário (melhoria 1). Tiradas das tomadas revisadas quadro a quadro nos vídeos de teste do kit.
Uso no gerar.py:
    sys.path.insert(0, "<Kit>/tools"); from planos_seguros import plano, PLANOS
    T(a, b, "cozinha", [...], [...], plano("cozinha", "geral_porta"))
    plano("rua", "calcada_aberto", desloca=(2, 0, 0))   # mesma câmera, andada 2 m em x (o cenário é o mesmo ao longo da rua)
Cada plano: (de_pos, de_olha, para_pos, para_olha) — travelling curto (câmera sempre andando).
Regras que valem para todos: personagem principal com giro 0 olha para +Z (para a câmera desses planos);
cartões numero_dz à direita → personagem no terço esquerdo (use os planos *_esq ou cam_enq(..., olhaDesloca) com 0,35–0,45 em close).
"""
PLANOS = {
    "cozinha": {   # dz_cozinha — mesa em (1.3, 0, 0.2), tampo 0.795; protagonista em (0.55, 0, 0.95) giro 35; mãe em (-1.2, 0, -0.6)
        "geral_porta":   ([-2.6, 1.7, 3.2], [0.6, 1.1, 0.4], [-2.2, 1.65, 2.8], [0.8, 1.1, 0.4]),
        "mesa_frente":   ([2.9, 1.35, 2.7], [1.35, 0.85, 0.55], [2.7, 1.25, 2.45], [1.4, 0.8, 0.55]),
        "chao_torrada":  ([2.4, 0.4, 1.9], [1.75, 0.02, 0.85], [2.3, 0.32, 1.75], [1.75, 0.02, 0.85]),
        "mesa_detalhe":  ([2.5, 1.2, 1.9], [1.7, 0.82, 0.25], [2.35, 1.1, 1.7], [1.7, 0.82, 0.25]),
        "regua_infog":   ([1.5, 1.6, 3.2], [0.3, 1.0, -1.0], [1.0, 1.5, 2.6], [0.0, 0.9, -1.2]),
    },
    "rua": {       # dz_rua — calçada z 0..2.4 (pés em y 0.18), muro da vizinha z -0.35 (x 7..11.4, topo 1.2), portão x≈5.2
        "calcada_aberto": ([0.6, 1.4, 6.6], [0.6, 2.2, 1.6], [0.6, 1.5, 6.0], [0.6, 2.5, 1.6]),
        "calcada_alto":   ([3.4, 1.8, 7.4], [3.4, 0.9, 1.4], [3.1, 1.7, 6.8], [3.4, 0.85, 1.4]),
        "muro_gato":      ([8.3, 1.65, 2.0], [8.3, 1.45, -0.35], [8.0, 1.6, 1.7], [8.3, 1.45, -0.35]),
        "gato_chao":      ([6.4, 0.7, 1.7], [3.7, 0.35, 1.6], [6.2, 0.7, 2.3], [3.6, 0.4, 2.0]),
        "fila_frente":    ([5.8, 2.3, 8.0], [4.2, 1.0, 1.5], [5.2, 2.2, 7.6], [3.8, 1.0, 1.5]),
        "moeda_chao":     ([1.25, 0.8, 2.45], [1.2, 0.19, 1.7], [1.25, 0.7, 2.3], [1.2, 0.19, 1.7]),
    },
    "escola": {    # dz_escola — pátio; protagonista em (0.7, 0, 1.6) giro 0; amiga em (-1.0, 0, 0.6) giro 30
        "patio_alto":    ([0, 11, 14], [0, 0.5, -1], [-1.5, 10, 12.5], [0, 1, 0]),
        "dupla_aberto":  ([-3.6, 1.6, 4.0], [-1.0, 1.0, 0.6], [-3.0, 1.5, 3.4], [-0.9, 1.0, 0.6]),
        "ceu":           ([0.7, 1.5, 1.4], [0.7, 6, -6], [0.8, 1.5, 1.4], [1.5, 6.5, -6]),
        "maquina_lado":  ([4.6, 1.45, -0.6], [3.25, 1.15, -2.3], [4.4, 1.4, -0.85], [3.25, 1.1, -2.3]),   # máquina em (3.2, 0, -2.6)
    },
    "quarto": {    # dz_quarto — cama (-1.6, 0, -1.2); deitado pos (-1.6, 0.8, -0.6) rotacao [-90,0,0]; janela (1.4, 1.9, -2.5)
        "cama_aberto":   ([0.4, 2.4, 2.2], [-1.6, 0.8, -1.6], [-0.9, 1.6, -0.9], [-1.7, 0.95, -2.0]),
        "cabeca_plim":   ([-0.2, 1.75, -0.6], [-1.6, 0.95, -2.0], [-0.35, 1.65, -0.85], [-1.6, 0.95, -2.0]),
        "janela":        ([0.9, 1.5, -1.0], [1.4, 1.35, -2.38], [1.2, 1.45, -1.3], [1.4, 1.35, -2.38]),
        "calendario":    ([-0.4, 1.7, 0.4], [-0.4, 1.7, -2.42], [-0.4, 1.7, 0.0], [-0.4, 1.7, -2.42]),
        "chao_pes":      ([0.4, 0.35, 1.6], [-0.75, 0.05, 0.45], [0.3, 0.3, 1.4], [-0.7, 0.05, 0.6]),
    },
    "cidade_noite": {
        "alto":          ([-6, 16, 30], [4, 5, 0], [-3, 15, 27], [6, 5, 0]),
        "titulo":        ([0, 14, 34], [0, 6, -10], [0, 13, 31], [0, 6.5, -10]),
    },
}
def plano(cenario, nome, desloca=(0, 0, 0), **kw):
    a, b, c, d = PLANOS[cenario][nome]
    s = lambda v: [v[i] + desloca[i] for i in range(3)]
    cam = {"tipo": "travelling", "de": {"pos": s(a), "olha": s(b)}, "para": {"pos": s(c), "olha": s(d)}}
    cam.update(kw); return cam
