#!/bin/bash
# Arma la prueba de los edificios en sale/: index.html (esta rama) y antes.html (lo publicado en main), para comparar.
cd "$(dirname "$0")" && bash ../../web/build.sh && mkdir -p sale/m
cp ../../web/m/{Knight,Barbarian,Mage,Rogue,Rogue_Hooded,Vecino}.json sale/m/
cp ../../web/{portada.jpg,privacidad.html,reglas.html} sale/
git show origin/main:web/index.html > /tmp/pv-antes.html
python3 - <<'P'
import re
p=open('prueba.js').read()
for o,d in (('../../web/index.html','index.html'),('/tmp/pv-antes.html','antes.html')):
    s=open(o).read();s=re.sub(r'<title>.*?</title>','<title>Patria Vieja: edificios nuevos</title>',s,count=1)
    s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Prueba de los edificios nuevos del juego de aventura 3D Patria Vieja: la Plaza de Armas, la Casa Colorada y las calles de Santiago hacia 1810, para comparar antes y ahora.">',s,count=1)
    k=s.index('go();\n');open('sale/'+d,'w').write(s[:k]+("const ED_ANTES=%s;\n"%('true' if d=='antes.html' else 'false'))+p+s[k:])
P
