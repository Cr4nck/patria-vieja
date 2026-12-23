#!/bin/bash
# Copia el mundo de la web a godot/mundo/. Se corre cuando cambia algo que se ve en web/parts/ (edificios, árboles, calles).
# Necesita node con three y playwright (PV_NODE=carpeta node_modules), Godot 4.8 (GODOT=ruta), Pillow y xvfb.
set -e
cd "$(dirname "$0")/../.."; export PV_SALE=${PV_SALE:-/tmp/hornear}; GODOT=${GODOT:-godot}
[ -n "$SIN_WEB" ] || node herramientas/hornear/mundo.js
mkdir -p godot/mundo/tex
python3 - <<'P'
import os,glob
from PIL import Image
d=os.environ['PV_SALE'];usa=set()
import json
for m in json.load(open(d+'/mundo.json'))['mallas']:
    for k in('tex','mas'):
        if m['mat'].get(k,-1)>=0:usa.add('t_%d.png'%m['mat'][k])
for n in('stgo','sur','valpo','talca'):
    m=Image.open(d+'/mapa_%s.png'%n).convert('RGB');c=Image.new('RGB',(max(m.size),)*2,m.getpixel((2,2)));c.paste(m,(0,0));c.save('godot/mundo/tex/mapa_%s.webp'%n,quality=88)
for f in glob.glob(d+'/t_*.png'):
    n=os.path.basename(f)
    if n in usa or n in('t_detalle.png','t_hoja.png'):Image.open(f).convert('RGB').save('godot/mundo/tex/'+n[:-4]+'.webp',quality=88,method=4)
P
for f in godot/mundo/tex/*.webp; do n=$(basename $f); [ -f $f.import ] || cat > $f.import <<I
[remap]
importer="texture"
type="CompressedTexture2D"
[deps]
source_file="res://mundo/tex/$n"
[params]
compress/mode=1
compress/lossy_quality=0.85
mipmaps/generate=true
detect_3d/compress_to=0
I
done
$GODOT --headless --path godot --import >/dev/null 2>&1 || true
xvfb-run -a $GODOT --path godot --rendering-driver opengl3 --script "$PWD/herramientas/hornear/mundo.gd" 2>&1 | grep -v "^$\|OpenGL\|Godot Engine"
