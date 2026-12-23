#!/bin/bash
# Arma la prueba de Talca: el juego de web/ tal cual está en esta rama, con una portada
# que parte directo en Talca. Sale en sale/index.html, junto a los modelos.
cd "$(dirname "$0")" && bash ../../web/build.sh && mkdir -p sale/m
cp ../../web/m/{Knight,Barbarian,Mage,Rogue,Rogue_Hooded,Vecino}.json sale/m/
python3 - <<'P'
import re
s=open('../../web/index.html').read();p=open('prueba.js').read()
i=s.index('<title>');j=s.index('</title>')
s=s[:i]+'<title>Patria Vieja: Talca y el río Maule'+s[j:]
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Prueba de una zona nueva del juego de aventura 3D Patria Vieja: Talca y el río Maule en el otoño de 1813. Hay un pueblo de adobe, viñas, un campamento, un cerro para trepar y una misión con arrieros. Estilo caricaturesco y colorido, para celular y computador.">',s,count=1)
k=s.index('go();\n');s=s[:k]+p+s[k:]
open('sale/index.html','w').write(s)
P
