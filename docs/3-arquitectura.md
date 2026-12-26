# 3. Arquitectura: con qué está hecho y dónde va cada cosa

## Vista general

```
 Jugador (navegador, celular o PC)
   │
   ├── cr4nck.github.io/patria-vieja/        ← versión web (Three.js)
   ├── cr4nck.github.io/patria-vieja/godot/  ← versión Godot exportada a web
   │        (las dos publicadas en GitHub Pages)
   │
   └── WebSocket ──► Servidor de salas en Cloudflare
                     (Worker + Durable Object «Sala», plan gratis)
```

- **No hay base de datos ni cuentas.** La partida se guarda en el aparato del jugador.
- **El servidor solo reenvía** dónde está cada jugador y qué frase rápida dijo.
- **Todo cuesta cero:** GitHub Pages, GitHub Actions y Cloudflare Workers en plan gratis.

## Carpetas

| Carpeta | Qué hay |
|---|---|
| `web/` | Juego completo en **Three.js 0.170** (se carga desde cdn.jsdelivr.net). |
| `web/parts/` | Las piezas del juego. **Aquí se edita.** |
| `web/build.sh` | Une las piezas en `web/index.html`. |
| `web/index.html` | Archivo armado. **No se edita a mano**: se regenera con `build.sh`. |
| `web/m/*.json` | Modelos 3D (KayKit, `Vecino`, `OHiggins`; `.glb` en base64 dentro de JSON). |
| `web/efectos/` | Efectos de batalla: **Effekseer** 1.80.8 para web (licencia MIT, unos 340 KB comprimido) y los efectos propios (`.efk` y sus dibujos). Los efectos son **generados** por `herramientas/efectos/hacer.py`. |
| `web/privacidad.html`, `web/reglas.html` | Páginas de privacidad y reglas, para niños y apoderados. |
| `godot/` | El mismo juego en **Godot 4.8**, renderizador *Compatibilidad* (para que ande en web y celular). |
| `godot/scripts/` | Scripts GDScript, uno por tema. |
| `godot/datos/web.json` | Textos y datos copiados de la web. **Generado**, no se edita a mano. |
| `godot/assets/` | Portada. |
| `godot/mundo/`, `godot/personajes/` | Casas, cerros, personajes, ropa y animaciones **copiados de la web**. Generados, no se editan a mano. |
| `servidor/` | Servidor de salas (Cloudflare Worker, `src/index.js`, `wrangler.toml`). |
| `herramientas/exportar_datos.js` | Copia los datos de la web a `godot/datos/web.json`. |
| `herramientas/hornear/` | Copia a Godot lo que se ve en la web: `hornear.sh` (el mundo), `personajes.sh` (personajes y ropa) y `mirador` (el fondo de la creación). |
| `herramientas/efectos/hacer.py` | Hace los efectos de `web/efectos/` con el editor de Effekseer. |
| `herramientas/personajes/` | Scripts e imágenes de referencia para aligerar y pintar modelos detallados. |
| `pruebas/movimiento/` | Arma una copia del juego que parte en el cerro Santa Lucía para probar el movimiento (`build.sh`, sale en `sale/`, no se sube). |
| `pruebas/edificios/` | Arma una copia del juego para pasear por Santiago y comparar los edificios de antes y de ahora (`build.sh`, sale en `sale/`, no se sube). |
| `.github/workflows/publicar.yml` | Publica todo al subir a `main`. |
| `docs/` | Estos documentos guía. |

## Versión web: piezas (`web/parts/`)

`build.sh` las une **en este orden** (el orden importa: cada pieza usa lo que definió la anterior). Una pieza nueva se agrega a mano en la lista de `build.sh`:

| Pieza | Qué hace |
|---|---|
| `head.html` | HTML, estilos (CSS) y todas las pantallas: carga, portada, creación, HUD, menús. |
| `a_world.js` | Escena, cámara, luces, cielo, calidad de imagen, zonas (`zoneOf`: Santiago, sur, Valparaíso, Talca). |
| `a2_luz.js` | Luz: niebla dorada hacia el sol, bordes suaves de las sombras y hojas que dejan pasar la luz. |
| `a2_rocas.js` | Peñones para trepar de Valparaíso y el Wallmapu (`ROCAS`): su altura y su malla. |
| `b_build.js` | Santiago 1810: suelo, calles, cuadras, plaza, edificios, río, cerro, cordillera. |
| `c_chars.js` | Carga modelos y animaciones, clase `Char`. |
| `c2_armas.js` | Arco, boleadoras y honda en la mano, posturas de tiro, estelas. |
| `c3_ropa.js` | Ropa de época colgada de los huesos (gorros, mantas, correajes). |
| `c4_ia.js` | Modelos detallados (O'Higgins y base mapuche) y gorros `GORROS_DET`. |
| `c5_aspecto.js` | Aspecto del jugador (piel, pelo, ojos, barba, ropa, estatura) y `limpiaAp`. |
| `c6_rostro.js` | Cara del jugador: forma, ojos, cejas, nariz, boca. |
| `c7_liso.js` | **Constructor de personajes en estilo liso** (ver [PERSONAJES.md](PERSONAJES.md)). |
| `c8_mirador.js` | Paisaje del inicio, la creación y el inventario. |
| `c9_elegibles.js` | Personajes para elegir: bando + clase + armadura + aspecto. |
| `c10_historicos.js` | Personajes históricos en estilo liso. |
| `c11_iniciales.js` | Peinados y ropa de partida de los jóvenes para elegir. |
| `c12_ligero.js` | Versión liviana de cada personaje: se usa de lejos y para dibujar su sombra. |
| `b2_sur.js` | Wallmapu al sur del Biobío (z > 1500). |
| `b3_valpo.js` | Valparaíso al poniente (x < -1500). |
| `b5_talca.js` | Talca y el río Maule (z < -1500): terreno, cerro para trepar, cosas chicas (`cosasTalca`, que llama `b4_entorno.js`) e iglesia, cabildo y convento (`edificiosTalca`, que llama `b7_edificios.js`). |
| `e4_talca.js` | Misión «La señal del Maule» y paso a la aventura de Yerbas Buenas (`amigos/`). |
| `d_data.js` | **Datos del juego**: `LOOK`, `KIT`, `FAC`, `NPCS`, `FICHAS`, `SIDE`, `CAMPS`, `CLASSES`… |
| `d2_gear.js` | Armas, armaduras, dificultad, encargos «Se busca». |
| `d3_extra.js` | Teclas configurables, bloqueo, árbol de habilidades, maestros, mitos (`WBOSS`). |
| `d4_parlamento.js` | Misión «El parlamento de Arauco» (1814, solo mapuche): personas, voces, decisión y objetivo. El lugar (`ARAUCO`) está en `b2_sur.js`. |
| `b4_entorno.js` | Barrios de Santiago con sus casas, suelo, cosas y luz; árboles, pasto y luz de las tres zonas. Va después de los datos. |
| `b7_edificios.js` | Edificios de Santiago con forma: casas de adobe con puertas y ventanas hundidas, techos de teja, y los edificios grandes de la Plaza de Armas, la Casa Colorada, las iglesias (Santo Domingo, La Merced, San Agustín y San Francisco), el Consulado y La Moneda. Su lista `ALTOS` dice qué techos se trepan; la usa `e2_movimiento.js`. Va justo después de `b4_entorno.js`, que elige modelo, colores y alto de cada casa. Si cambias el alto de un edificio, cambia también su caja en `e2_movimiento.js`. |
| `b5_aire.js` | Rayos de sol entre los árboles y polen que flota. |
| `b6_fluidez.js` | Junta las cosas quietas de cada zona para dibujar menos veces, y esconde las cosas chicas que están lejos. Va después de todo lo que arma el mundo. **Lo que se mueva dentro de una zona necesita `userData.vivo=1`**, o queda pegado en su lugar. |
| `e_game.js` | Estado de la partida (`S`), bucle del juego, combate, historia, sonido. |
| `e2_movimiento.js` | Movimiento libre: doble salto, trepar, techos (`cajaT`), planear, viento (`VIENTOS`) y vuelos de aros (`VUELOS`, uno por zona). |
| `e3_habilidades.js` | Efectos de habilidades y ataques en movimiento. |
| `e5_efectos.js` | Chispas de sable, humo de cañón, golpes en la tierra, cortina de humo y polvo con Effekseer; también las salvas del Castillo San José y de Talca y los caballos al galope del Wallmapu: `efecto(nombre,x,y,z)`. Se baja al empezar a jugar. Si no está, si la calidad es Baja o si el equipo va lento, devuelve `null` y se ven los efectos de siempre: **quien la llame debe funcionar igual sin ella**. |
| `f_ui.js` | HUD, menús, guardado y ranuras. |
| `f2_creador.js` | Creación de personaje e inventario con el personaje en grande. |
| `f3_inicio.js` | Menú de inicio, ficha del jugador con medallas, personajes guardados y «Con amigos». |
| `g_multi.js` | Multijugador (salas). |
| `h_jefes.js` | Ajustes de jefes y mitos (más desafiantes). |
| `i_teclado.js` | Menús sin mouse (flechas, Enter, números). |

Dónde va algo nuevo:
- **Un texto, personaje, ficha o misión** → `d_data.js`.
- **Un arma o armadura** → `d2_gear.js`.
- **Un personaje nuevo** → su `LOOK` con `liso:{…}`, siguiendo [PERSONAJES.md](PERSONAJES.md); los históricos en `c10_historicos.js`.
- **Un lugar nuevo** → una pieza nueva `b4_<lugar>.js`, agregada en `build.sh` después de `b3_valpo.js`, con su zona en `zoneOf`.
- **Una pantalla o botón** → HTML y CSS en `head.html`, lógica en `f_ui.js`.

## Versión Godot: scripts (`godot/scripts/`)

| Script | Equivale en la web a |
|---|---|
| `main.gd` | Arranque, mundo, viajes entre zonas. |
| `partida.gd` (autoload **Partida**) | `S` y el guardado de `f_ui.js`. |
| `datos.gd` | Lee `datos/web.json` (los datos de `d_data.js`). |
| `mundo.gd`, `lugares.gd` | Todo el mundo ya armado (`a_world.js`, `b*.js`): zonas, luz, sombra, alturas y choques; nombres de los lugares. |
| `persona.gd`, `tipos.gd`, `vestuario.gd`, `rostro.gd` | Personajes ya armados, animaciones por arma, ropa del jugador y caras (`c*.js`). |
| `efectos.gd`, `vuelo.gd`, `gente.gd` | Efectos de `e3_habilidades.js`, vuelos con aros y vecinos que pasean. |
| `vista.gd`, `editor_aspecto.gd`, `inventario.gd` | Personaje en grande, creación e inventario (`f2_creador.js`). |
| `parlamento.gd`, `talca.gd` | Misiones de `d4_parlamento.js` y `e4_talca.js`. |
| `jugador.gd`, `rival.gd`, `combate.gd` | Movimiento y combate de `e_game.js`. |
| `historia.gd`, `trivia.gd` | Historia, fichas y trivia. |
| `extras.gd`, `arbol.gd` | Cofres, tienda, encargos; árbol y maestros. |
| `hud.gd`, `ui.gd`, `menu.gd`, `mapa.gd`, `ajustes.gd`, `creacion.gd`, `tema.gd`, `iconos.gd` | HUD, menús, mapa, ajustes, creación de personaje, colores de botones. |
| `sonido.gd` | Música y sonidos sintetizados. |
| `multijugador.gd` | `g_multi.js`. |

**Para que ande fluido en celular:** los rivales lejanos duermen (`_dormido` en `rival.gd`), la sombra de casas y árboles se dibuja solo al avanzar unos metros (la de la gente, siempre) y los botones se dibujan 20 veces por segundo. Lo que se agregue y se repita por todo el mapa debe dormir igual cuando queda lejos.

Regla: **la web manda**. Godot copia el trazado, las fórmulas y los textos de la web. Los datos se comparten con `node herramientas/exportar_datos.js`.

Si en la web cambia algo **que se ve**, hay que volver a copiarlo: `herramientas/hornear/hornear.sh` para edificios, árboles y calles, y `herramientas/hornear/personajes.sh` para personajes y ropa. Abren el juego web sin ventana, sacan sus mallas y las guardan en `godot/mundo/` y `godot/personajes/`. Un archivo nuevo que no sea recurso de Godot (`.json`, `.dat`, `.choque`) tiene que estar en `include_filter` de `export_presets.cfg`, o la versión publicada no lo encuentra.

**Para que ande fluido en cualquier equipo:** la calidad parte en «Automática». `menu.gd` mide cuánto demora cada cuadro y recorre `PASOS`, de más bonito a más liviano, hasta que el juego ande fluido. Si aligerar no ayuda, vuelve atrás. El paso se recuerda en `ajustes.json`. En el navegador también se limita con cuántos puntos se dibuja todo el lienzo (`pvPuntos`, en `head_include` de `export_presets.cfg`), porque un celular o una pantalla 4K tienen muchos más de los que se alcanzan a notar.

`medidor.gd` mide la fluidez en el equipo de quien juega: se abre con `?medir` al final de la dirección (ver [Pruebas](7-pruebas.md)).

## Mapa del mundo (coordenadas)

- **Santiago:** alrededor de (0, 0). Cuadras de 46 m.
- **Wallmapu:** `z > 1500` (centro en `SZ = 2400`).
- **Valparaíso:** `x < -1500` (centro en `VX = -3000`).
- **Talca:** `z < -1500` (centro en `TZ = -3000`).
- Se viaja entre zonas en carreta.

## Publicación (`publicar.yml`)

Se corre al subir a `main` (o a mano con *workflow_dispatch*):

1. **servidor:** si existe el secreto `CLOUDFLARE_API_TOKEN`, publica `servidor/` con `wrangler deploy` y guarda la dirección `wss://…workers.dev`.
2. **construir:** descarga Godot 4.8, exporta `godot/` a `build/godot/`, copia `web/index.html`, `privacidad.html`, `reglas.html`, `web/m/`, `web/efectos/` y `web/portada.jpg` a `build/`, y reemplaza `__PV_SERVIDOR__` por la dirección del servidor.
3. **publicar:** sube `build/` a GitHub Pages.

Ojo: `web/index.html` se publica tal como está en el repo. **Si cambias una pieza y no corres `build.sh`, el cambio no se publica.**

## Multijugador

- Cada sala es un Durable Object. Máximo 40 jugadores por sala, mensajes de hasta 2 KB, ~12 por segundo.
- Las salas de la web se llaman `web-<código>` y las de Godot `godot-<código>`: **web y Godot no se mezclan**.
- Sin código, se entra a la sala pública `santiago`. Con `?sala=codigo` en el link se entra a una sala privada.
- Detalles del mensaje en [4-datos.md](4-datos.md) y reglas en [5-seguridad.md](5-seguridad.md).
