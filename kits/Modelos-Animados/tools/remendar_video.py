"""Troca só um trecho de um vídeo já renderizado (melhoria 3 — sem refazer o render inteiro).
uso: python tools/remendar_video.py projects/<proj> <video_final.mp4> <de_s> <ate_s> [<de_s> <ate_s> ...]
Para cada trecho: renderiza com render.mjs --de/--ate --sem-audio (GPU) e substitui os quadros; o áudio original é mantido.
Use tempos de início/fim de tomada (o corte fica invisível). Gera <video>.remendado.mp4 e troca o original no fim.
"""
import os, subprocess, sys, tempfile, shutil
from pathlib import Path
KIT = Path(__file__).resolve().parent.parent
proj, video = sys.argv[1], Path(sys.argv[2])
tr = [(float(a), float(b)) for a, b in zip(sys.argv[3::2], sys.argv[4::2])]
tmp = Path(tempfile.mkdtemp(prefix='remendo_', dir=str(KIT.parent / '_tmp')))
env = dict(os.environ, NODE_OPTIONS='--preserve-symlinks --preserve-symlinks-main')
pecas = []
for k, (de, ate) in enumerate(tr):
    out = tmp / f'trecho{k}.mp4'
    subprocess.run(['node', 'tools/render.mjs', proj, '--de', str(de), '--ate', str(ate), '--sem-audio', '--exigir-gpu', '--saida', str(out)], cwd=KIT, env=env, check=True)
    pecas.append((de, ate, out))
# monta: original até de1, trecho1, original de ate1 até de2, ...
ins = ['-i', str(video)] + sum([['-i', str(p)] for _, _, p in pecas], [])
fil, rot, t0 = [], [], 0.0
for k, (de, ate, _) in enumerate(pecas):
    fil.append(f'[0:v]trim={t0}:{de},setpts=PTS-STARTPTS[o{k}]'); rot.append(f'[o{k}]')
    fil.append(f'[{k + 1}:v]trim=0:{ate - de},setpts=PTS-STARTPTS[p{k}]'); rot.append(f'[p{k}]')
    t0 = ate
fil.append(f'[0:v]trim=start={t0},setpts=PTS-STARTPTS[fim]'); rot.append('[fim]')
fil.append(''.join(rot) + f'concat=n={len(rot)}:v=1:a=0[v]')
saida = video.with_suffix('.remendado.mp4')
subprocess.run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', ';'.join(fil), '-map', '[v]', '-map', '0:a', '-c:v', 'h264_nvenc', '-preset', 'p5',
                '-cq', '19', '-pix_fmt', 'yuv420p', '-c:a', 'copy', str(saida)], check=True)
d0 = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(video)], capture_output=True, text=True).stdout)
d1 = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(saida)], capture_output=True, text=True).stdout)
assert abs(d0 - d1) < 0.1, (d0, d1)
shutil.move(str(saida), str(video)); shutil.rmtree(tmp, ignore_errors=True)
print(f'remendado: {video.name} ({len(tr)} trecho(s), duração {d1:.2f}s)')
