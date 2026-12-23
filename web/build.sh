#!/bin/bash
# Une las partes (parts/*.js) en un solo index.html. Ejecutar desde la carpeta web/.
cd "$(dirname "$0")"
{
cat parts/head.html
cat <<'X'
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
<script type="module">
X
cat parts/a_world.js parts/a2_luz.js
echo "await new Promise(r=>setTimeout(r,60));"
<<<<<<< HEAD
cat parts/b_build.js parts/c_chars.js parts/c2_armas.js parts/c3_ropa.js parts/c4_ia.js parts/c5_aspecto.js parts/c6_rostro.js parts/c7_liso.js parts/c8_mirador.js parts/c9_elegibles.js parts/c10_historicos.js parts/c11_iniciales.js parts/c12_ligero.js parts/b2_sur.js parts/b3_valpo.js parts/d_data.js parts/d2_gear.js parts/d3_extra.js parts/b4_entorno.js parts/b5_aire.js parts/b6_fluidez.js parts/e_game.js parts/e2_movimiento.js parts/e3_habilidades.js parts/f_ui.js parts/f2_creador.js parts/g_multi.js parts/h_jefes.js parts/i_teclado.js
=======
cat parts/b_build.js parts/c_chars.js parts/c2_armas.js parts/c3_ropa.js parts/c4_ia.js parts/c5_aspecto.js parts/c6_rostro.js parts/c7_liso.js parts/c8_mirador.js parts/c9_elegibles.js parts/c10_historicos.js parts/c11_iniciales.js parts/b2_sur.js parts/b3_valpo.js parts/d_data.js parts/d2_gear.js parts/d3_extra.js parts/d4_parlamento.js parts/b4_entorno.js parts/e_game.js parts/e2_movimiento.js parts/e3_habilidades.js parts/f_ui.js parts/f2_creador.js parts/g_multi.js parts/h_jefes.js parts/i_teclado.js
>>>>>>> origin/main
echo "</script>"
echo "</body></html>"
} > index.html
