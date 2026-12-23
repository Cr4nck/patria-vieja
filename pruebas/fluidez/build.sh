#!/bin/bash
# Arma la prueba de fluidez en sale/: index.html (esta rama) y antes.html (lo que está publicado en main), para comparar.
cd "$(dirname "$0")" && bash ../../web/build.sh && mkdir -p sale/m
cp ../../web/m/{Knight,Barbarian,Mage,Rogue,Rogue_Hooded,Vecino}.json sale/m/
cp ../../web/{portada.jpg,privacidad.html,reglas.html} sale/
git show origin/main:web/index.html > /tmp/pv-antes.html
python3 - <<'P'
import re
p=open('prueba.js').read()
for o,d in (('../../web/index.html','index.html'),('/tmp/pv-antes.html','antes.html')):
    s=open(o).read();s=re.sub(r'<title>.*?</title>','<title>Patria Vieja: antes y ahora</title>',s,count=1)
    s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Prueba de fluidez y gráficos del juego de aventura 3D Patria Vieja, ambientado en el Santiago de 1810. Se recorre la ciudad y el bosque del sur, se ven los cuadros por segundo y se compara la versión anterior con la nueva.">',s,count=1)
    k=s.index('go();\n');open('sale/'+d,'w').write(s[:k]+p+s[k:])
P
