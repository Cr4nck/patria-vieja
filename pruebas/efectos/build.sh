#!/bin/bash
# Arma en sale/ la huida de Yerbas Buenas para mirar los efectos de batalla (humo, impactos, polvo y chispas).
cd "$(dirname "$0")" && bash ../combate/build.sh yerbas && mkdir -p sale/m
cp ../../web/m/{Knight,Barbarian,Mage,Rogue,Rogue_Hooded,Vecino}.json sale/m/
cp -r ../../web/efectos sale/
python3 - <<'P'
import re
s=open('../combate/sale/yerbas/index.html').read();p=open('prueba.js').read()
s=re.sub(r'<title>.*?</title>','<title>Patria Vieja: efectos de batalla</title>',s,count=1)
s=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Prueba en 3D del juego Patria Vieja. Se corre por un campamento al amanecer mientras disparan los cañones, y se ven humo, impactos, polvo de caballos al galope y chispas de sables. Muestra los cuadros por segundo. Para celular y computador.">',s,count=1)
k=s.rindex('</script>');open('sale/index.html','w').write(s[:k]+p+s[k:])
P
