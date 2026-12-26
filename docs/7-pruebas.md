# 7. Pruebas: lo que nunca puede fallar

Hoy el proyecto **no tiene pruebas automáticas**. Se prueba a mano y con unas revisiones rápidas. Esta es la lista de lo que hay que revisar **antes de subir cualquier cambio a `main`** (porque `main` se publica sola).

## Lo que nunca puede fallar

1. **El juego abre** en celular y en PC, sin errores en la consola, y llega a la portada.
2. **Se puede crear un personaje** con los 3 bandos y las 3 clases, hombre y mujer.
3. **Las partidas guardadas siguen cargando** después del cambio (las 3 ranuras y «Continuar»). Un niño nunca debe perder su avance.
4. **La historia se puede terminar** en los 3 bandos: ninguna misión queda trabada sin forma de seguir.
5. **Se puede viajar** entre Santiago, el Wallmapu, Valparaíso y Talca, y volver.
6. **Los controles de celular funcionan**: joystick, botones redondos, casillas 1-4, inventario (arrastrar).
7. **Anda fluido en un celular común** (sin pegarse al caminar por la Plaza de Armas).
8. **No aparece sangre, muertes ni texto libre de otros jugadores.**
9. **Los datos históricos son correctos** (fichas, «Lo que pasó de verdad», fechas y nombres).
10. **Si el servidor de salas no responde, el juego solo sigue funcionando.**

## Revisiones rápidas (comandos)

Desde la raíz del repo:

```bash
# 1. index.html está al día con las piezas (no debe mostrar cambios)
bash web/build.sh && git diff --stat web/index.html

# 2. Godot tiene los mismos datos que la web (no debe mostrar cambios)
node herramientas/exportar_datos.js && git diff --stat godot/datos/web.json

# 3. El JavaScript de la web no tiene errores de escritura
awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' web/index.html > /tmp/pv.mjs && node --check /tmp/pv.mjs

# 4. El servidor no tiene errores de escritura
node --check servidor/src/index.js
```

Si 1 o 2 muestran cambios, es que alguien editó una pieza o un dato y no regeneró: hay que subir esos archivos también.

## Probar la web en el navegador

```bash
cd web && python3 -m http.server 8000
# abrir http://localhost:8000
```

- Probar también con la vista de celular del navegador (acostado, 854×480 aprox.).
- Para probar en línea, abrir dos pestañas con `?sala=prueba` (necesita la dirección del servidor; en local no está, así que el botón «Con amigos» no aparece).
- Con Playwright (ya instalado en el entorno de Claude) se puede abrir la página sin ventana, sacar captura y leer los errores de la consola.

## Pruebas que ya existen

- **Movimiento:** `bash pruebas/movimiento/build.sh` arma una copia del juego en `pruebas/movimiento/sale/` que parte al pie del cerro Santa Lucía con una lista de cosas para probar. No guarda partidas.

- **Parlamento de Arauco:** `bash pruebas/parlamento/build.sh` arma una copia en `pruebas/parlamento/sale/` que parte en el lof, con la historia principal terminada. Guarda aparte.

- **Fluidez:** `bash pruebas/fluidez/build.sh` arma en `pruebas/fluidez/sale/` el juego de esta rama (`index.html`) y el publicado (`antes.html`). Muestra los cuadros por segundo; el botón «Medir» recorre 5 lugares y compara los dos. No guarda partidas.

- **Pantalla en celular:** `bash pruebas/pantalla/build.sh` arma en `pruebas/pantalla/sale/` el juego de esta rama (`index.html`) y el publicado (`antes.html`), con una partida recién empezada y otra avanzada. No guarda partidas.

- **Inicio y ficha:** `bash pruebas/interfaz/build.sh` arma en `pruebas/interfaz/sale/` el juego de esta rama con dos personajes de ejemplo para mirar el inicio, la ficha, los personajes y «Con amigos». No guarda partidas.

- **Efectos de batalla:** `bash pruebas/efectos/build.sh` arma en `pruebas/efectos/sale/` la huida de Yerbas Buenas, con cuadros por segundo a la vista. No toca las partidas del juego.

- **Edificios:** `bash pruebas/edificios/build.sh` arma en `pruebas/edificios/sale/` el juego de esta rama (`index.html`) y el publicado (`antes.html`), con un botón para ir a 13 lugares de Santiago. No guarda partidas.

- **Píxeles 3D:** `bash pruebas/pixel/build.sh` arma en `pruebas/pixel/sale/` una muestra del juego completo dibujado en píxeles, con cámara más alta, día y noche, fogatas y matorral de flor. `pixel.js` tiene el estilo y `prueba.js` el menú de la muestra. No cambia `web/`; en la muestra, «Pasear ahora» no guarda y «Jugar la historia» guarda aparte (`pvpix-`).

## Probar Godot

- Abrir `godot/project.godot` con Godot 4.8 y apretar *Play*.
- Sin pantalla (servidor o IA): `xvfb-run godot --rendering-driver opengl3 --path godot`.
- Simular celular: variable de entorno `PV_TACTIL=1`.
- Antes de publicar, exportar el paquete (`godot --headless --path godot --export-pack Web /tmp/j.pck`) y abrirlo desde una carpeta vacía (`godot --main-pack /tmp/j.pck`): así se nota si falta un archivo.
- Si se pega en un equipo: abrir `https://cr4nck.github.io/patria-vieja/godot/?medir`, esperar un minuto y medio sin tocar nada y sacar una captura cuando diga «Listo». Muestra el chip gráfico y cuánto demora cada cuadro al apagar cosas por turnos. No guarda la partida ni manda datos.
- Cualquier script de prueba temporal (por ejemplo un autoload «Prueba») **no se sube**: respaldar `project.godot` antes y devolverlo después.

## Probar el servidor

```bash
cd servidor && npm install && npx wrangler dev
# conectarse a ws://localhost:8787/sala/web-prueba
```

Revisar: sala llena a los 40, mensajes de más de 2 KB ignorados, nombres de sala raros rechazados (400).

## Después de publicar

- Revisar que la acción **Publicar juego** terminó en verde (pestaña *Actions* en GitHub).
- Abrir https://cr4nck.github.io/patria-vieja/ y `/godot/` en un celular real.
- Probar «Con amigos» con dos aparatos en la misma sala.

## Pruebas automáticas que convendría agregar

1. Una acción de GitHub que corra las 4 revisiones rápidas en cada pull request.
2. Una prueba con Playwright que abra la web, cree un personaje de cada bando y revise que no hay errores en la consola.
3. Una prueba que cargue partidas viejas guardadas de ejemplo y confirme que `validSave()` las acepta.
4. Una prueba del servidor con dos WebSocket que se ven entre sí.
