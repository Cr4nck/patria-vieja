#!/bin/bash
# Arma en sale-todo/ el juego de web/ con botones para ir a cada lugar donde hay efectos de batalla.
cd "$(dirname "$0")" && bash ../../web/build.sh && mkdir -p sale-todo/m
cp ../../web/m/{Knight,Barbarian,Mage,Rogue,Rogue_Hooded,Vecino}.json sale-todo/m/
cp -r ../../web/efectos sale-todo/
python3 - <<'P'
import re
s=open('../../web/index.html').read();p=open('todo.js').read()
i=s.index('<title>');j=s.index('</title>')
s=s[:i]+'<title>Patria Vieja: efectos en todo el juego'+s[j:]
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Prueba del juego de aventura 3D Patria Vieja con humo de cañón, chispas, polvo y caballos al galope en todas sus zonas. Tiene botones para ir a cada lugar y muestra los cuadros por segundo. Para celular y computador.">',s,count=1)
k=s.index('go();\n');open('sale-todo/index.html','w').write(s[:k]+p+s[k:])
P
