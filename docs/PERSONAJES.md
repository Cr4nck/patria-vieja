# Cómo se arma un personaje en estilo liso

Los personajes se hacen por código: formas limpias, dos tonos (luz y sombra) y ninguna textura de foto.
Usan los huesos del modelo `Vecino`, así que sirven todas las animaciones y armas del juego.

| Archivo (`web/parts/`) | Qué tiene |
| --- | --- |
| `c7_liso.js` | El constructor: cabeza, cara, peinados, prendas, armas y manos. No hace falta tocarlo para agregar personajes. |
| `c9_elegibles.js` | Los personajes para elegir: convierte bando, clase, armadura y aspecto en un dato para el constructor. También las fotos chicas de los botones. |
| `c11_iniciales.js` | Peinados y ropa de partida de los cuatro jóvenes para elegir, según los dibujos de Josi. |
| `c8_mirador.js` | El paisaje de la creación, el inicio y el inventario. |
| `c4_ia.js` (`GORROS_DET`) | Los gorros: bicornio, chacó, birretina, bonete, pañuelo, trarilonko. |

## Un ejemplo

```js
LOOK.capitan = {
  model: 'Vecino', h: 1.9, noCape: true, weapon: 'sword',
  liso: {
    cuerpo: { edad: 'adulto', ancho: 1.1, mujer: 0 },
    cara: { piel: 0xe9b48c, ojos: 0x4a2a16, r: 3, j: 0, q: 4, n: 3, m: 0, d: 0, barba: 'patillas' },
    pelo: { estilo: 'corto', color: 0x3a2e30 },
    gorro: { gorro: 'bicornio', c: 0x26365e, c2: 0xe6b548, esc: ESC.patriotas },
    ropa: [
      ['piel', { brazo: 0, pierna: 0 }],
      ['camisa', { c: 0xf3ead6, c2: 0xfffaf0, manga: 'larga', escote: 0 }],
      ['pantalon', { c: 0xf0ead8, c2: 0x6e4430, largo: 'metido' }],
      ['calzado', { c: 0x34282a, c2: 0x5a3626, tipo: 'bota' }],
      ['casaca', { c: 0x2f6fb5, vivos: 0xd8433c, charreteras: 0xe6b548 }],
      ['cinturon', { c: 0x34282a }],
    ],
  },
};
const c = new Char(LOOK.capitan);
```

## Los datos

- **`cuerpo`**: `edad` (`nino`, `joven`, `adulto`, `viejo`: cambia el tamaño de la cabeza, la mandíbula y las arrugas), `ancho` (de .9 a 1.2) y `mujer`.
- **`cara`**: colores `piel` y `ojos`, y los rasgos por número, en el orden de las listas de `c6_rostro.js`: `r` forma, `j` ojos, `q` cejas, `n` nariz, `m` boca, `d` detalle. `barba`: `barba`, `chiva`, `bigote` o `patillas`.
- **`pelo`**: `estilo` (`parado`, `corto`, `lado`, `rulos`, `tirante`, `cola`, `melena`, `trenza`, `trenzas`, `mono`, `calvo`), `color` y `largo: 1` para la melena larga.
- **`gorro`**: el nombre en `GORROS_DET` y sus colores. `bicornio`, `chaco` y `birretina` necesitan `esc`, los tres colores de la escarapela (`ESC` en `d_data.js`). Baja el volumen del pelo solo.
- **`aros`**: un color, o nada.
- **`ropa`**: lista de `[prenda, opciones]`, **de adentro hacia afuera**. Empieza siempre por `piel`.
- **`cal`** (junto a `model`): detalle de la malla. 1 para el primer plano, cerca de .6 para los que se ven de lejos o son muchos.

| Prenda | Opciones |
| --- | --- |
| `piel` | `brazo` 0 tapado, 1 antebrazo, 2 brazo entero; `pierna` 0 o 1 |
| `camisa` | `c`, `c2` (cuello y puños), `manga` `arremangada`, `larga` o `nada`, `escote` |
| `chaleco`, `corpino` | `c`, `borde` |
| `coleto` | `c`, `c2` |
| `casaca` | `c`, `vivos`, `boton`, `charreteras` (color o 0), `peto` |
| `coraza` | `c`, `borde` |
| `correaje`, `cinturon` | `c`, `hebilla`; `cinturon` lleva `e: .05` sobre una coraza |
| `faja` | `c`, `c2`, `caida` |
| `panuelo`, `ikulla`, `delantal` | `c`, y `c2` o `borde` |
| `poncho` | `c`, `c2`, `c3`, `dibujo` `listas`, `cruces` o `liso`, `largo` |
| `pantalon` | `c`, `c2`, `largo` `corto`, `largo` o `metido` (dentro de la bota) |
| `falda` | `c`, `c2`, `franja`, `y1` (altura del ruedo), `vuelo` |
| `calzado` | `c`, `c2`, `tipo` `botin`, `bota` u `ojota` |
| `kupam` | `c`, `borde`, `f1`, `f2` (faja); trae falda |
| `plata`, `collar`, `canasto` | joyas y canasto de hierbas |

## Agregar piezas nuevas

Desde otro archivo, sin tocar el constructor:

```js
PRENDAS.banda = (K, { c }) =>
  K.pon(K.manto(.03, () => 0, () => 6.2832, 1.1, 1.18), c, PESO.torso);
```

`K.pon(malla, color, peso)` agrega una pieza. `K.torso`, `K.manto`, `K.manga` y `K.tubo` hacen láminas y tubos que calzan con el cuerpo aunque cambie `ancho`; `K.frente(x, y, e)` da la superficie del pecho.
Cada lámina lleva una separación de la piel: la prenda de encima debe llevar una mayor.
`PESO` dice a qué huesos sigue. Lo mismo vale para `PELOS_LISOS`, `GORROS_DET` y `ARMAS_L`.

## Movimiento de los brazos

Quieto, caminando, corriendo y en el aire, los brazos de todo personaje liso los mueve `moverBrazos` (`c7_liso.js`), encima de la animación: cuelgan junto al cuerpo y cada uno va adelante con la pierna contraria.
No hay que hacer nada para que funcione. Los ajustes están en `BRAZOS_EN`, uno por animación: `sep` cuánto se separan del cuerpo, `vai` vaivén, `codo` doblez. En los golpes de una mano, la izquierda queda recogida (`GUARDIA`).
Una animación que no esté en `BRAZOS_EN` se ve tal como viene.

## Cuidados

- En las listas de aspecto (`c5_aspecto.js` y `c6_rostro.js`) se agrega **solo al final**: las partidas guardan el número.
- Nada que no exista en Chile, y sin nombres ni fotos de personas reales de hoy.
- Las mallas se comparten entre personajes iguales. No modificar la geometría de un `Char` ya creado.

## Uniformes: de dónde salen

Las láminas y textos resumen el libro «4 siglos de Uniformes en Chile» (Alberto y Antonio Márquez, 1977), leído en [este blog](https://historiacuentosyotrashierbas.blogspot.com/2017/05/uniformes-de-chile-los-soldados-de-la.html) y en el [álbum «Chilenos con uniforme»](https://www.flickr.com/photos/stgonostalgico/albums/72157633482972154). Son referencia: no se copian imágenes al juego.

- **Dragones de la Frontera** (`Dragón`, centinelas, Ruiz, jefe de la frontera): casaca y calzón azules, cuello, vueltas y forro rojos, botas altas negras. Es la ordenanza de 1778, que seguía vigente en 1810.
- **Jugador realista** (casaca y coraza, `UNIF_R` en `c9_elegibles.js`): los mismos colores que los dragones, con chacó o bonete rojos en vez de bicornio, para que no se confunda con los rivales. Esos gorros no tienen fuente para 1810. La ropa de civil sigue en rojo, el color del bando.
- **Granaderos de Chile, 1810** (jefe patriota y gorra `birretina`): azul oscuro con rojo, calzón blanco, gorra alta azul con vuelta lacre y granada dorada.
- **Tomás de Figueroa**: según su retrato, casaca azul noche, chupa y vueltas rojas, charreteras de plata, pelo empolvado y sin barba.
- **Sin fuente**: fajines, plumas, bicornio de los dragones (la lámina de 1778 muestra tricornio), alabardas y escudos.

## Ropa civil: de dónde sale

- [«El vestuario durante La Colonia»](https://vistelacalle.com/el-bicentenario-en-vlc-el-vestuario-durante-la-colonia/) (VisteLaCalle), la página en que se basa la guía escolar [«Diseño de Vestuario Colonial»](https://es.scribd.com/document/546666692/Diseno-de-Vestuario-Colonial). No cita libros y abarca de 1598 a 1810, así que sirve como guía general.
- **Calza con el juego**: camisa, pantalón ancho y poncho en el campo; falda larga, blusa y mantón (`manton`) en las mujeres del pueblo; talle alto, pelo recogido y manto o chal en las señoras; botas en vez de medias.
- **No se usa**: pelucas, miriñaque, peinetón, galera y botas de potro, porque la página no dice de qué años son en Chile.
