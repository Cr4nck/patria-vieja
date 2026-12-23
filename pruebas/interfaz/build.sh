#!/bin/bash
# Arma en sale/ la muestra del inicio nuevo y la ficha del jugador: index.html (esta rama) con partidas de ejemplo. No guarda partidas.
cd "$(dirname "$0")" && bash ../../web/build.sh && mkdir -p sale/m
cp ../../web/m/{Knight,Barbarian,Mage,Rogue,Rogue_Hooded,Vecino}.json sale/m/
cp ../../web/{portada.jpg,privacidad.html,reglas.html} sale/
python3 - <<'P'
import re
s=open('../../web/index.html').read();s=re.sub(r'<title>.*?</title>','<title>Patria Vieja: inicio y ficha</title>',s,count=1)
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Muestra jugable del menú de inicio nuevo y la ficha del jugador de Patria Vieja, un juego de aventura 3D ambientado en Chile en 1810. Trae personajes de ejemplo, medallas, álbum y botones grandes de colores.">',s,count=1)
k=s.rindex('</script>');open('sale/index.html','w').write(s[:k]+open('prueba.js').read()+s[k:])
P
