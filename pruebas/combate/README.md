# Combate con habilidad: duelo y Yerbas Buenas
- `combate.js`: combate compartido. `duelo.js`: la plaza. `yerbas.js`: la aventura de 1813.
- `bash build.sh duelo|yerbas|amigos` deja `sale/<nombre>/index.html`; al publicar va junto a `web/m/*.json`.
- Necesita las posturas de `web/parts/c2_armas.js` (PR 5). Para armarla con otras piezas: `PARTES=<ruta>/web/parts bash build.sh yerbas`.
- `amigos.js`: Yerbas Buenas para 1 a 4 jugadores (se arma sobre `yerbas.js`). El que entró primero calcula a los rivales y los demás los copian; si se va, sigue otro. Cada jugador decide en su aparato si un golpe le dio.
- Conexión de `amigos`: en GitHub Pages usa el servidor de salas (`web-yb-<código>`), sin cambios en el servidor; en un artifact de Claude usa `room`. El estado no debe pasar de 2048 bytes.
