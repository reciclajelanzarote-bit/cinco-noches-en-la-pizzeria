#!/bin/bash
# Comprime lo que sale de Blender para la web. Uso: empaquetar.sh carpeta_de_blender python_con_pillow
set -e; S=$1; PY=$2; cd "$(dirname "$0")/.."; A=web/assets; mkdir -p $A; T=$(mktemp -d); G=node_modules/.bin/gltf-transform
if [ "$3" != "salas" ]; then
for c in ${QUIEN:-bruno tima otto tiko}; do ( $G weld $S/$c.glb $T/$c.1.glb; $G simplify $T/$c.1.glb $T/$c.2.glb --ratio 0.42 --error 0.0008; $G webp $T/$c.2.glb $T/$c.3.glb --quality 84; $G meshopt $T/$c.3.glb $A/$c.glb --level medium ) > $T/$c.log 2>&1 & done; wait
fi
for r in stage dining reef hallL cornerL hallR kitchen office; do [ -f $S/salas/$r.glb ] && $G meshopt $S/salas/$r.glb $A/$r.glb > /dev/null; done
$PY - "$S" "$A" <<'P'
import sys, glob, os
from PIL import Image
S, A = sys.argv[1:]
for p in glob.glob(S + '/salas/*.png'):
    n = os.path.basename(p)[:-4]; Image.open(p).convert('RGB').save(f'{A}/{n}.webp', quality=90, method=6)
P
F=node_modules/@fontsource; cp $F/bungee/files/bungee-latin-400-normal.woff2 $A/bungee.woff2; cp $F/barlow-condensed/files/barlow-condensed-latin-400-normal.woff2 $A/barlow-400.woff2; cp $F/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2 $A/barlow-600.woff2; cp $F/share-tech-mono/files/share-tech-mono-latin-400-normal.woff2 $A/mono.woff2
ls -la $A; du -sh $A
