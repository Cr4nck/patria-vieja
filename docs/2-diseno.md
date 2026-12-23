# 2. Diseño: colores, letras y piezas

Es un juego para niños: **vivo, alegre y fácil de leer**. Cuando haya que elegir entre «serio» y «con color», gana el color. (Josi pidió más color cuando Godot se veía muy serio.)

## Estilo general

- 3D caricaturesco, colorido, con luz de día y cielo claro. Casas coloniales en tonos pastel.
- **Estilo liso:** los personajes se arman por código con formas limpias y dos tonos (luz y sombra, `MeshToonMaterial`), sin texturas de foto. Usan los huesos y animaciones de KayKit Adventurers (CC0). Cómo se arma uno: [PERSONAJES.md](PERSONAJES.md).
- Los personajes históricos y los iniciales siguen **los dibujos aprobados por Josi**. Si no hay dibujo, se pregunta antes de inventar el aspecto.
- Nada de sangre. Los golpes se muestran con destellos, números y animación, no con heridas.
- **Edificios:** forma, proporciones y detalles de los verdaderos (teja con alero, muros gruesos, rejas, balcones, arcos), con colores lisos, sin texturas de foto. Los históricos se revisan con fuentes: en 1810 la Catedral no tenía sus dos torres (1897-1906) y la torre de la Real Audiencia no tenía reloj (1868). Las torres de La Merced (1859 y 1885) y el aspecto actual de San Agustín y de la torre de San Francisco (1857) tampoco existían.
- Ambientación de época: adobe, tejas, faroles, ponchos, rukas, carretas. Nada moderno a la vista.

## Colores

### Bandos

| Bando | Color de interfaz | Color de ropa (3D) |
|---|---|---|
| Patriotas | `#3a6ee8` azul | `0x2650b0` |
| Realistas | `#d8343f` rojo | `0xb3262f` |
| Pueblo mapuche | `#8a5ad8` morado | `0x23233f` |

Estos valores viven en `FAC` y `FCOL` de `web/parts/d_data.js`. Si cambian, se cambian ahí y se vuelven a exportar a Godot.

### Interfaz

| Uso | Color |
|---|---|
| Fondo de pantallas (carga, portada) | `#0d1322`, `#0b1020` |
| Dorado de títulos, bordes y barras de progreso | `#f6d98a` (principal), `#fff3c8`, `#ffd25a` |
| Botón normal (Godot) | `#3b6fe0` con borde `#9cc4ff` |
| Botón apretado / bien | `#46c06a` verde |
| Botón apagado | `#5a6488` |
| Agua y cielo en detalles | `#9fe3ff`, `#8ad0ff` |
| Vida baja / peligro | `#ff8080`, `#ff8a7a` |

Regla: el texto siempre debe leerse bien sobre su fondo. Texto blanco con sombra u orilla oscura sobre el 3D.

## Letras

- **Títulos e historia:** Georgia (serif), con sombra. Da el aire de época («Patria Vieja», nombres de misión, fichas).
- **Todo lo demás:** letra del sistema (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`).
- En la web la clase `.serif` aplica Georgia.
- **Sin emojis** en Godot (su fuente no los tiene). En la web se usan pocos y solo como ícono, nunca como única explicación.
- Tamaños grandes: en celular los botones y textos deben poder leerse y tocarse con el dedo (botones de al menos 44 px).

## Piezas de la interfaz

Las dos versiones usan las mismas piezas, en el mismo lugar:

- **Arriba (PC):** botones Solo tú / en línea, Frases, Menú, Reales, Fichas, Mapa y «?».
- **Arriba a la izquierda:** minimapa redondo con el nombre de la calle y la lupa.
- **Misión activa** con distancia, y rayo de luz dorada hacia el objetivo.
- **Derecha:** retratos del equipo (hasta 4).
- **Abajo:** vida y experiencia; casillas de habilidades 1-4 y de mitos Z y X (con candado si no se han ganado).
- **Celular (web):** a la vista solo lo que se usa al jugar. Lo demás (reales, fichas, mapa grande, ayuda, ajustes) va en el Menú.
  - Arriba a la izquierda, minimapa (al tocarlo se abre el mapa) y la misión al lado. Arriba a la derecha, los compañeros de equipo, la mochila y el Menú; en línea, también cuántos jugadores hay y Frases.
  - Joystick abajo a la izquierda. A la derecha, Atacar y a su alrededor, en dos arcos, Saltar, Correr, Bloquear y las habilidades. Los poderes de mito aparecen al ganarlos.
  - «Hablar» o «Abrir» sale al centro solo cuando se puede.
  - Nada se puede tapar entre sí con 262 px de alto (navegador dentro de otra app).
- **Celular (Godot):** la misma distribución que la web (`ARCOS` y `_dibujar_arriba_celular` en `hud.gd`).
- **Inventario:** una sola mochila; en la web se arrastra el arma o la armadura a su casilla, en Godot se toca y se aprieta «Equipar».
- **Ajustes:** engranaje con música, sonidos, vibración, calidad, dificultad y teclas.
- **Tarjetas:** fondo oscuro semitransparente, esquinas redondeadas (10 a 14 px) y una franja de color arriba (`--c`) con el color del bando.
- **Marcas sobre personajes:** «!» dorado = tiene misión; estrella = encargo «Se busca».

- **Inicio:** el personaje al centro y pocas cosas: su nombre con la barra de nivel (abre la ficha), **Jugar** (dorado, con la misión que sigue), **Con amigos** (verde) y cuatro accesos con dibujo: Álbum, Personajes, Ajustes y Ayuda. Botones con volumen (luz arriba y borde grueso abajo), un color por cosa.
- **Hoja** (`#hojaP`): panel al lado del personaje con encabezado de color y un alero de tejas. La usan la ficha, los personajes guardados y jugar con amigos.
- **Ficha del jugador:** nivel, medallas con forma de escarapela, números de la aventura, mitos, lo que lleva puesto y su equipo. Se calcula de la partida guardada; no se comparte ni sale del aparato.
- **Dibujos de los botones:** hechos en el código (`DIB` en `f3_inicio.js`), no emojis.
- **Inicio, creación e inventario:** el personaje en grande sobre un paisaje propio del sur (araucarias, volcán, salto de agua) y el panel al lado.
- **Pie de la portada:** enlaces a Privacidad y Reglas del juego.

## Textos

- Español de Chile, simple, para un niño de 12 años. Frases cortas.
- Tratar de «tú».
- Términos mapudungun bien escritos (lof, ruka, rewe, lonko, werken, lawen, kultrun, trutruka, palín, mari mari) y explicados la primera vez.
- Los datos históricos deben ser correctos. Si algo es inventado para el juego, se dice en «Lo que pasó de verdad».

## Sonido

- Música sintetizada en el mismo juego (sin archivos de audio): guitarra en Santiago, kultrun y trutruka en el Wallmapu.
- Ambiente: río, viento, pájaros. Efectos cortos y suaves.
- Todo se puede apagar en Ajustes.
