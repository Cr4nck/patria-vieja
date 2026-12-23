#!/bin/bash
# Copia los personajes, la ropa y el fondo de la creación de la web a Godot. Se corre cuando cambia un personaje en web/parts/.
# Necesita lo mismo que hornear.sh. Con SIN_WEB=1 usa lo que ya se sacó de la web.
set -e
cd "$(dirname "$0")/../.."; export PV_SALE=${PV_SALE:-/tmp/hornear}; GODOT=${GODOT:-godot}
[ -n "$SIN_WEB" ] || node herramientas/hornear/personajes.js
mkdir -p godot/personajes/c godot/personajes/m
python3 - <<'P'
import glob,os
from PIL import Image
for f in glob.glob(os.environ['PV_SALE']+'/cara_*.png'):
    Image.open(f).convert('RGB').save('godot/personajes/c/'+os.path.basename(f)[5:-4]+'.webp',quality=90,method=4)
P
$GODOT --headless --path godot --script "$PWD/herramientas/hornear/personajes.gd" 2>&1 | grep -v "^$\|Godot Engine"
node herramientas/exportar_datos.js
$GODOT --headless --path godot --import >/dev/null 2>&1 || true
