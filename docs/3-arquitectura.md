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
| `web/m/*.json` | Personajes 3D (KayKit, `.glb` en base64 dentro de JSON). |
| `godot/` | El mismo juego en **Godot 4.8**, renderizador *Compatibilidad* (para que ande en web y celular). |
| `godot/scripts/` | Scripts GDScript, uno por tema. |
| `godot/datos/web.json` | Textos y datos copiados de la web. **Generado**, no se edita a mano. |
| `godot/assets/` | Personajes `.glb` y portada. |
| `servidor/` | Servidor de salas (Cloudflare Worker, `src/index.js`, `wrangler.toml`). |
| `herramientas/exportar_datos.js` | Copia los datos de la web a `godot/datos/web.json`. |
| `.github/workflows/publicar.yml` | Publica todo al subir a `main`. |
| `docs/` | Estos documentos guía. |

## Versión web: piezas (`web/parts/`)

`build.sh` las une **en este orden** (el orden importa: cada pieza usa lo que definió la anterior):

| Pieza | Qué hace |
|---|---|
| `head.html` | HTML, estilos (CSS) y todas las pantallas: carga, portada, creación, HUD, menús. |
| `a_world.js` | Escena, cámara, luces, cielo, calidad de imagen, zonas (`zoneOf`: Santiago, sur, Valparaíso). |
| `b_build.js` | Santiago 1810: suelo, calles, cuadras, plaza, edificios, río, cerro, cordillera. |
| `c_chars.js` | Carga y recolorea personajes, animaciones, clase `Char`. |
| `b2_sur.js` | Wallmapu al sur del Biobío (z > 1500). |
| `b3_valpo.js` | Valparaíso al poniente (x < -1500). |
| `d_data.js` | **Datos del juego**: `LOOK`, `KIT`, `FAC`, `NPCS`, `FICHAS`, `SIDE`, `CAMPS`, `CLASSES`… |
| `d2_gear.js` | Armas, armaduras, dificultad, encargos «Se busca». |
| `d3_extra.js` | Teclas configurables, bloqueo, árbol de habilidades, maestros, mitos (`WBOSS`). |
| `e_game.js` | Estado de la partida (`S`), bucle del juego, combate, historia, sonido. |
| `f_ui.js` | HUD, menús, guardado y ranuras. |
| `g_multi.js` | Multijugador (salas). |
| `h_jefes.js` | Ajustes de jefes y mitos (más desafiantes). |

Dónde va algo nuevo:
- **Un texto, personaje, ficha o misión** → `d_data.js`.
- **Un arma o armadura** → `d2_gear.js`.
- **Un lugar nuevo** → una pieza nueva `b4_<lugar>.js`, agregada en `build.sh` después de `b3_valpo.js`, con su zona en `zoneOf`.
- **Una pantalla o botón** → HTML y CSS en `head.html`, lógica en `f_ui.js`.

## Versión Godot: scripts (`godot/scripts/`)

| Script | Equivale en la web a |
|---|---|
| `main.gd` | Arranque, mundo, viajes entre zonas. |
| `partida.gd` (autoload **Partida**) | `S` y el guardado de `f_ui.js`. |
| `datos.gd` | Lee `datos/web.json` (los datos de `d_data.js`). |
| `santiago.gd`, `sur.gd`, `valpo.gd` | `b_build.js`, `b2_sur.js`, `b3_valpo.js`. |
| `aspecto.gd`, `recolor.gd` | `c_chars.js`. |
| `jugador.gd`, `rival.gd`, `combate.gd` | Movimiento y combate de `e_game.js`. |
| `historia.gd`, `trivia.gd` | Historia, fichas y trivia. |
| `extras.gd`, `arbol.gd` | Cofres, tienda, encargos; árbol y maestros. |
| `hud.gd`, `ui.gd`, `menu.gd`, `mapa.gd`, `ajustes.gd`, `creacion.gd`, `tema.gd`, `iconos.gd` | HUD, menús, mapa, ajustes, creación de personaje, colores de botones. |
| `sonido.gd` | Música y sonidos sintetizados. |
| `multijugador.gd` | `g_multi.js`. |

Regla: **la web manda**. Godot copia el trazado, las fórmulas y los textos de la web. Los datos se comparten con `node herramientas/exportar_datos.js`.

## Mapa del mundo (coordenadas)

- **Santiago:** alrededor de (0, 0). Cuadras de 46 m.
- **Wallmapu:** `z > 1500` (centro en `SZ = 2400`).
- **Valparaíso:** `x < -1500` (centro en `VX = -3000`).
- Se viaja entre zonas en carreta.

## Publicación (`publicar.yml`)

Se corre al subir a `main` (o a mano con *workflow_dispatch*):

1. **servidor:** si existe el secreto `CLOUDFLARE_API_TOKEN`, publica `servidor/` con `wrangler deploy` y guarda la dirección `wss://…workers.dev`.
2. **construir:** descarga Godot 4.8, exporta `godot/` a `build/godot/`, copia `web/index.html`, `web/m/` y `web/portada.jpg` a `build/`, y reemplaza `__PV_SERVIDOR__` por la dirección del servidor.
3. **publicar:** sube `build/` a GitHub Pages.

Ojo: `web/index.html` se publica tal como está en el repo. **Si cambias una pieza y no corres `build.sh`, el cambio no se publica.**

## Multijugador

- Cada sala es un Durable Object. Máximo 40 jugadores por sala, mensajes de hasta 2 KB, ~12 por segundo.
- Las salas de la web se llaman `web-<código>` y las de Godot `godot-<código>`: **web y Godot no se mezclan**.
- Sin código, se entra a la sala pública `santiago`. Con `?sala=codigo` en el link se entra a una sala privada.
- Detalles del mensaje en [4-datos.md](4-datos.md) y reglas en [5-seguridad.md](5-seguridad.md).
