# 6. Estilo de código: que todo parezca escrito por la misma persona

## Reglas para todo el proyecto

- **Español** en comentarios, mensajes de commit, textos del juego y nombres nuevos (variables, funciones, archivos). Ejemplos que ya existen: `salaCloudflare`, `limpiaSala`, `PV_MODO`, `partida.gd`, `exportar_datos.js`.
  - Excepción: el código viejo de la web usa nombres cortos en inglés (`S`, `save`, `fresh`, `party`, `stage`). **No se renombran** (romperían partidas guardadas); se dejan como están.
- **Cambios chicos y en su lugar.** Arreglar lo pedido, sin reordenar ni reformatear archivos enteros.
- **Comentarios que explican el porqué**, no el qué. Ejemplo bueno: `// se conecta recién al empezar a jugar, cuando los modelos ya están cargados`.
- **Encabezado por archivo o sección** que diga de qué se trata:
  ```js
  /* =========================================================
     EXPANSIÓN: VALPARAÍSO, EL PUERTO DEL REINO (1810)
     ========================================================= */
  ```
- **Sin librerías nuevas** salvo que Josi lo apruebe. El juego web usa solo Three.js y Effekseer (efectos de batalla); Godot no usa complementos.
- **Sin archivos de recursos pesados** si se pueden generar con código (música, sonidos y edificios se generan con código).
- Textos para el jugador: ver «Textos» en [2-diseno.md](2-diseno.md).

## Web (JavaScript, `web/parts/`)

- JavaScript moderno, sin TypeScript ni empaquetador. Todo corre en un solo `<script type="module">` armado por `build.sh`.
- Las piezas **comparten variables globales** (`scene`, `S`, `pl`, `FAC`…). Antes de crear un nombre nuevo, busca que no exista (`grep -n "nombre" web/parts/*.js`).
- Estilo compacto, como el resto del archivo: funciones flecha cortas, `const` y `let`, una idea por línea. Si la pieza que editas está escrita compacta, sigue compacta.
- `$('id')` para buscar elementos del HTML.
- **Todo acceso a `localStorage` va dentro de `try{…}catch(e){}`** (en algunos navegadores falla).
- Texto que venga de otro jugador: `textContent`, nunca `innerHTML`.
- Números de la red: `num(v, min, max)` para validar y acotar.
- Colores en 3D como `0xRRGGBB`; en CSS como `#rrggbb`.
- Personajes: seguir [PERSONAJES.md](PERSONAJES.md); piezas nuevas (prendas, peinados, gorros, armas) se agregan desde otro archivo, sin tocar el constructor `c7_liso.js`.
- Después de editar una pieza: `bash web/build.sh` y subir también `web/index.html`.

## Godot (GDScript, `godot/scripts/`)

- Godot **4.8**, renderizador **Compatibilidad** (no usar funciones que solo existen en Forward+).
- Indentación con **tabulaciones**.
- **Tipos explícitos** siempre que se pueda: `var vida := 100`, `func dano(n: int) -> void:`.
- Constantes en MAYÚSCULAS (`VEL_CORRER`), variables y funciones en `snake_case` en español (`npc_cerca`, `anim_actual`). Funciones privadas con `_` adelante (`_ocultar_lejanos`).
- Al principio de cada script, comentario `##` que diga qué hace y a qué parte de la web equivale.
- Un script por tema; si uno pasa de ~1.300 líneas, separar.
- Datos de la web: leer de `Datos` (que viene de `datos/web.json`), **no copiarlos a mano** en el script.
- Rendimiento en celular: juntar mallas por material, no usar `OmniLight3D`, ocultar lo lejano (ver notas en [3-arquitectura.md](3-arquitectura.md)).
- Subir también los `.uid` que Godot crea junto a cada script.

## Servidor (`servidor/src/index.js`)

- JavaScript para Cloudflare Workers, sin dependencias en producción (solo `wrangler` para publicar).
- Comentario al inicio con todos los mensajes que entiende el servidor. Si se agrega uno, se documenta ahí y en [4-datos.md](4-datos.md).
- Constantes de límites arriba del archivo (`MAX_JUGADORES`, `MAX_BYTES`).

## Commits y ramas

- Mensaje de commit en español, que diga qué cambia para el jugador. Si toca una sola versión, empieza con `Web:` o `Godot:`. Ejemplos del historial:
  - `Web: nueva zona Valparaíso, el puerto del reino`
  - `Godot: Valparaíso, el puerto del reino, con la misión de la imprenta`
  - `Trivia de historia al recoger cada ficha (web y Godot)`
- Trabajo nuevo en una rama y con pull request. `main` se publica sola.
