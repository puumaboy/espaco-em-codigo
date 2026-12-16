#!/bin/bash
# renderiza frames faltantes por ~570s em J jobs
cd /home/claude/lote/v14; J=${1:-6}; mkdir -p frames
N=24683
python3 - <<PY
import os
m=[i for i in range($N) if not os.path.exists(f'frames/f{i:04d}.jpg')]
J=$J
for k in range(J):
    open(f'/tmp/l{k}.txt','w').write(','.join(map(str,m[k::J])))
print(len(m),'faltam')
PY
for k in $(seq 0 $((J-1))); do L=$(cat /tmp/l$k.txt); [ -n "$L" ] && timeout 570 python3 r.py . frames "$L" > log$k.txt 2>&1 & done
wait
ls frames | wc -l
