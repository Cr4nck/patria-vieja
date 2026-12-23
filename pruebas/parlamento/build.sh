#!/bin/bash
# Arma la prueba del parlamento de Arauco: el juego de web/ tal cual está en esta rama, con una portada
# que parte en el lof, con la historia principal terminada. Sale en sale/index.html, junto a los modelos.
cd "$(dirname "$0")" && bash ../../web/build.sh && mkdir -p sale/m
cp ../../web/m/{Knight,Barbarian,Mage,Rogue,Rogue_Hooded,Vecino}.json sale/m/
python3 - <<'P'
import re
s=open('../../web/index.html').read();p=open('prueba.js').read()
i=s.index('<title>');j=s.index('</title>')
s=s[:i]+'<title>Patria Vieja: el parlamento de Arauco'+s[j:]
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Prueba de una misión nueva del juego de aventura 3D Patria Vieja: el parlamento de Arauco, en el verano de 1814. Se escuchan cinco voces y se lleva la palabra del lof. Para celular y computador.">',s,count=1)
k=s.index('go();\n');s=s[:k]+p+s[k:]
open('sale/index.html','w').write(s)
P
