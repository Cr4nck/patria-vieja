# 4. Datos: qué se guarda y cómo se relaciona

Patria Vieja **no tiene base de datos**. Hay tres tipos de datos:

1. **Datos del juego** (fijos, vienen en el código): personajes, misiones, fichas, mapas.
2. **La partida del jugador** (se guarda en su propio aparato).
3. **Lo que viaja por la sala en línea** (no se guarda en ningún lado).

## 1. Datos del juego

Viven en `web/parts/d_data.js` (y algunos en `d2_gear.js`, `d3_extra.js`, `b3_valpo.js`). Godot los recibe en `godot/datos/web.json` con `node herramientas/exportar_datos.js`.

| Dato | Qué es | Se relaciona con |
|---|---|---|
| `FAC` | Los 3 bandos: nombre, lugar de partida, color, quién da la misión, aliados, campeón, jefe, textos de la historia. | `NPCS` (quién da la misión), `KIT` (aliados). |
| `CLASSES` | Las 3 clases (`guerrero`, `cazador`, `hierbatero`) con su nombre de época por bando y género. | `FAC` (el nombre cambia según el bando). |
| `LOOK` | Cómo se ve cada personaje (modelo, colores). | `KIT`, `NPCS`. |
| `KIT` | Personajes que pueden unirse al equipo y sus habilidades. | `S.party[].id`. |
| `NPCS` | Personajes del mundo: dónde están, qué dicen, a qué bando hablan. | `FAC`, misiones. |
| `FICHAS` | Las 27 fichas de historia (texto real) y su trivia. | `S.fichas`. |
| `SIDE` | Misiones secundarias por bando. | `S.side`, `S.sc`. |
| `CAMPS` | Campamentos de rivales (posición, nivel, cuántos). | Combate. |
| `CHESTS`, `FAROLES` | Cofres y faroles del mapa. | `S.chests`, `S.faroles`. |
| `WEAPONS`, `ARMORS` | Armas y armaduras. | `S.inv`, `S.eq`. |
| `WBOSS` | Mitos como jefes de mundo. | Poderes Z y X. |

Ojo: `S.fichas` guarda la **posición** de cada ficha en la lista. Las fichas nuevas van **siempre al final** y nunca se cambia el orden.

Un personaje de `NPCS` puede llevar `si: () => …`: solo aparece cuando esa función dice que sí.

Regla: **los datos se identifican por un `id` de texto** (por ejemplo `patriotas`, `rodriguez`, `plaza`). Ese `id` es lo que se guarda en la partida. **No cambies un `id` que ya existe**: las partidas guardadas lo dejarían de encontrar.

## 2. La partida del jugador

### Web (`localStorage` del navegador)

| Clave | Qué guarda |
|---|---|
| `pv3d-save-1`, `-2`, `-3` | Las 3 ranuras de partida (el objeto `S`). |
| `pv3d-last` | Última ranura usada. |
| `pv3d-opt` | Música, sonidos, vibración, sensibilidad de la cámara (`sens`) y de la palanca (`sensMov`). |
| `pv3d-q` | Calidad de imagen. |
| `pv3d-keys` | Teclas configuradas. |
| `pv_modo` | Jugar solo o en línea, y código de sala. |
| `pv3d-vuelo`, `pv3d-vuelo-bahia`, `pv3d-vuelo-mirador` | Mejor tiempo en el vuelo de aros de Santiago, Valparaíso y el Wallmapu. |

La partida `S` (ver `fresh()` en `e_game.js`):

```js
{
  fac: 'patriotas',        // bando → FAC
  name: '', gen: 'm',      // nombre y género ('m' o 'f')
  cls: 'guerrero',         // clase → CLASSES
  stage: 0,                // etapa de la historia principal (0 a 8)
  deliv: [],               // entregas hechas en la misión
  fichas: [],              // fichas encontradas → FICHAS
  side: 0, sc: [],         // misión secundaria y lo recogido
  chests: [],              // cofres abiertos → CHESTS
  faroles: ['plaza'],      // faroles encendidos → FAROLES
  eq: {}, inv: [],         // equipo puesto y mochila → WEAPONS, ARMORS
  bounties: [],            // encargos «Se busca» cumplidos
  reales: 0,               // dinero del juego
  // vuelo: 1, vuelos: [...]  // vuelos de aros ya premiados (Santiago; otras zonas). Aparecen al ganarlos
  party: [],               // equipo: [{id, lvl, xp, hp, energy, cd}] → KIT ('yo' = tú)
  active: 0, pos: null,    // quién se controla y dónde guardó
  ta: { m: 0, v: [] },      // misión de Talca: etapa (0 a 6) y vecinos ya consultados
  vp: { imp: 0, cajas: [] } // misión de la imprenta en Valparaíso
}
```

Campos que se agregan después, cuando hacen falta (por eso el código los lee con `|| valor`):

- `ap`: aspecto elegido en la creación (`p` piel, `h` peinado, `c` color de pelo, `o` ojos, `b` barba, `g`, `t` tela, `e`, `w`, y `x` personaje listo: 1 es GerD). Cada uno es un número; **0 es el aspecto inicial**, así las partidas viejas siguen sirviendo. Se limpia con `limpiaAp()` (`c5_aspecto.js`).
- `tree`: habilidades aprendidas del árbol.
- `pa`: misión del parlamento de Arauco. `m` etapa (0 a 5), `v` voces ya escuchadas, `voto` lo que dijo el lof (`rey`, `patria` o `aparte`). Se lee con `pa()` (`d4_parlamento.js`).
- `myths`, `mslot`: mitos vencidos y poderes puestos en Z y X.
- `wb`: estado de cada mito como jefe de mundo (vida, cuándo vuelve, victorias).

Una partida solo se carga si pasa `validSave()` (`f_ui.js`): bando y clase deben existir y cada miembro del equipo debe estar en `KIT`. Si agregas un campo nuevo a `S`, ponle un valor por defecto para que las partidas viejas sigan funcionando.

### Godot (`user://`)

- `user://partida_1.json` a `partida_3.json`: la partida (autoload `Partida`, `partida.gd`). Usa los mismos campos que `S` con nombres en español (`etapa`, `entregas`, `fichas`, `lado`, `recogidos`, `reales`, `equipo`, `vp_imp`, `vp_cajas`…). `ap` es el aspecto elegido, `pa` y `ta` las misiones de Arauco y Talca (como en `S`), y `vuelos` y `vuelos_t` los vuelos con aros terminados y su mejor tiempo.
- `user://ajustes.json`: ranura, dificultad, calidad (`imagen`: auto, baja, media o alta; `paso`: hasta dónde se aligeró sola), en línea, música, sonidos, vibración, sensibilidad (`sens`, `sens_mov`).

Las partidas de la web y de Godot **no se comparten** entre sí.

## 3. Lo que viaja por la sala en línea

El servidor (`servidor/src/index.js`) **no guarda nada en disco**. Solo recuerda, mientras la sala esté abierta, el último estado de cada jugador conectado.

Mensajes del jugador:

```json
{"t":"estado","d":{"f":"patriotas","c":"guerrero","g":"m","x":0,"y":0,"z":0,"r":0,
                    "n":"Nombre","lv":3,"a":"Idle","s":-1,"st":0,"wb":{}}}
{"t":"frase","i":2}
```

- `f`, `c`, `g`: bando, clase, género. `k`: aspecto (`S.ap`, se valida con `limpiaAp`). `x`, `y`, `z`, `r`: posición y giro. `n`: nombre (máx. 18 letras). `lv`: nivel. `a`: animación (incluye `Trepar` y `Planear`). `s`, `st`: frase rápida y cuándo. `wb`: vida de los mitos.
- Godot manda casi lo mismo, pero con `b` para el bando y `k` para el personaje del equipo que controla (nombre máx. 16 letras). Además manda `ap` (aspecto), `w` (arma) y `ar` (armadura); al recibirlos se validan con `Vestuario.limpiar` y contra las listas de `datos.gd`. Como web y Godot usan salas distintas, no se confunden.

Mensajes del servidor: `bienvenida` (tu id y los demás), `estado`, `frase`, `chao` (alguien salió).

El jugador recibe un `id` al azar de 8 letras en cada conexión. No hay nada que lo una a una persona real.
