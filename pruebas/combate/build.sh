#!/bin/bash
# Arma una prueba: bash build.sh duelo | yerbas | amigos  ->  sale/<prueba>/index.html
# Usa las piezas de web/parts sin tocarlas: el juego publicado no cambia.
cd "$(dirname "$0")"
P=${PARTES:-../../web/parts}; W=$P/../build.sh; N=$1; mkdir -p sale/$N
# Las piezas salen de web/build.sh, en el mismo orden que el juego. Si no se encuentran, se detiene: así no se publica una página rota.
grep -q '^cat .*parts/a_world.js' $W && grep -q '^cat .*parts/b_build.js' $W || { echo "No encuentro las piezas del juego en $W"; exit 1; }
case $N in
 duelo) T='Patria Vieja: duelo de prueba'; D='Pelea de prueba en 3D del juego Patria Vieja. Se elige una de tres clases y se superan tres rondas de entrenamiento en la Plaza de Armas, apuntando los ataques y esquivando avisos rojos en el suelo, hasta vencer al maestro de armas. Estilo caricaturesco y colorido, para celular y computador.';;
 yerbas) T='Patria Vieja: la sorpresa de Yerbas Buenas'; D='Aventura corta en 3D del juego Patria Vieja, basada en la sorpresa de Yerbas Buenas de abril de 1813. Se entra de noche a un campamento sin ser visto, se pelea apuntando, se toman dos cañones, se vence a un jefe y se huye al amanecer. Termina con la historia real y una pregunta. Para celular y computador.';;
 amigos) T='Patria Vieja: Yerbas Buenas con amigos'; D='Aventura cooperativa en 3D del juego Patria Vieja para uno a cuatro jugadores, basada en la sorpresa de Yerbas Buenas de abril de 1813. Cada jugador abre la página en su aparato, escribe el mismo código de sala y elige un papel: proteger, atacar o curar. Juntos cruzan un campamento de noche, toman dos cañones, vencen a un jefe y huyen al amanecer. Para celular y computador.';;
 *) echo "falta: duelo, yerbas o amigos"; exit 1;;
esac
{
cat $P/head.html
cat <<'X'
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<script type="module">
X
for f in $(grep '^cat parts/a_world.js' $W | grep -o 'parts/[a-z0-9_]*\.js'); do cat $P/../$f; done
echo "await new Promise(r=>setTimeout(r,60));"
for f in $(grep '^cat .*parts/b_build.js' $W | grep -o 'parts/[a-z0-9_]*\.js'); do cat $P/../$f; done
cat combate.js; [ $N = amigos ] && cat yerbas.js; cat $N.js
echo "</script>"
echo "</body></html>"
} | sed -e "s|<title>.*</title>|<title>$T</title>|" -e "s|<meta name=\"claude:search\" content=\"[^\"]*\">|<meta name=\"claude:search\" content=\"$D\">|" -e '/<div id="portada"/d' > sale/$N/index.html
