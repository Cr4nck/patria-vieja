#!/bin/bash
# Arma la prueba de movimiento: el juego de web/ tal cual está en esta rama, con una portada
# que parte directo al pie del cerro Santa Lucía. Sale en sale/index.html, junto a los modelos.
cd "$(dirname "$0")" && bash ../../web/build.sh && mkdir -p sale/m
cp ../../web/m/{Knight,Barbarian,Mage,Rogue,Rogue_Hooded,Vecino}.json sale/m/
python3 - <<'P'
s=open('../../web/index.html').read();p=open('prueba.js').read()
i=s.index('<title>');j=s.index('</title>')
s=s[:i]+'<title>Patria Vieja: moverse libre'+s[j:]
import re
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Prueba de movimiento y habilidades del juego de aventura 3D Patria Vieja, ambientado en el Santiago de 1810. Se elige una clase, se trepa el cerro Santa Lucía, se planea con un poncho por aros de viento, se camina por los techos y se pelea con habilidades vistosas. Estilo caricaturesco y colorido, para celular y computador.">',s,count=1)
k=s.index('go();\n');s=s[:k]+p+s[k:]
open('sale/index.html','w').write(s)
P
