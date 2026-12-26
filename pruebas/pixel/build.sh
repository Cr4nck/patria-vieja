#!/bin/bash
# Arma en sale/ la muestra del juego en píxeles 3D: el juego de esta rama más pixel.js (cómo se ve) y prueba.js (menú de la muestra).
# No toca web/ ni las partidas guardadas del juego.
cd "$(dirname "$0")" && bash ../../web/build.sh && mkdir -p sale/m
cp ../../web/m/{Knight,Barbarian,Mage,Rogue,Rogue_Hooded,Vecino}.json sale/m/
cp ../../web/{portada.jpg,privacidad.html,reglas.html} sale/
cp -r ../../web/efectos sale/
python3 - <<'P'
import re
s=open('../../web/index.html').read();s=re.sub(r'<title>.*?</title>','<title>Patria Vieja en píxeles</title>',s,count=1)
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Muestra jugable de Patria Vieja, juego de aventura en Chile en 1810, dibujado en píxeles 3D: cámara desde arriba, día y noche, fogatas y ventanas encendidas.">',s,count=1)
s=s.replace('pv3d-','pvpix-')
assert s.count('\ngo();\n')==1;s=s.replace('\ngo();\n','\n')   # parte al final, cuando ya está todo cambiado
k=s.rindex('</script>');open('sale/index.html','w').write(s[:k]+open('pixel.js').read()+open('prueba.js').read()+s[k:])
P
