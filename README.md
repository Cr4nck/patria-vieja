# Patria Vieja

Juego de aventura para niños ambientado en el Chile de 1810: recorre Santiago, conoce a sus personajes y descubre los lugares de nuestra historia.

## Jugar

- **Versión web actual (Three.js):** https://cr4nck.github.io/patria-vieja/
- **Versión Godot (en construcción):** https://cr4nck.github.io/patria-vieja/godot/

Cada cambio que se sube a `main` se publica solo (ver *Acciones* en GitHub).

## Carpetas

| Carpeta | Qué hay |
|---|---|
| `web/` | El juego 3D actual, completo: bandos, clases, misiones, jefes, Wallmapu. `parts/*.js` son las piezas; `build.sh` las une en `index.html`. `m/*.json` son los personajes. |
| `godot/` | El mismo juego rehecho en **Godot 4.8**. Ábrelo con Godot (botón *Importar* → elige `godot/project.godot`). |
| `servidor/` | Servidor de salas para jugar en línea (Cloudflare, gratis). |
| `herramientas/` | `exportar_datos.js`: copia los datos de la web a Godot. |
| `docs/` | Documentos guía: producto, diseño, arquitectura, datos, seguridad, estilo de código y pruebas. |
| `AGENTS.md` | Cómo debe trabajar la IA en este proyecto. |
| `.github/workflows/publicar.yml` | Exporta Godot a web y publica todo en GitHub Pages. |

## Versión Godot: qué tiene hoy

- **Santiago armado igual que en la web** (`godot/scripts/santiago.gd`, copia de `b_build.js`): suelo pintado con calles de tierra, damero de cuadras de 46 m con casas coloniales de puertas y ventanas, Plaza de Armas con pila, puestos del mercado y faroles, Catedral en obras, Real Audiencia y Cabildo, Consulado, La Moneda, iglesias, Puente de Cal y Canto, cerro Santa Lucía, naranjos, álamos de La Cañada, pasto con viento y la cordillera. Casi todo se junta en pocas mallas para que ande fluido en celular.
- **Interfaz igual a la web** (`godot/scripts/hud.gd`): minimapa redondo con el nombre de la calle, misión con distancia, botones de arriba (Solo tú, Frases, Menú, Reales, Fichas, Mapa, ?), equipo a la derecha, vida y experiencia abajo, casillas de habilidades 1-4 y botones redondos Atacar, Bloquear, Saltar, Correr y Hablar. En celular el 3D se dibuja a menor resolución para que no se pegue.
- Santiago 1810 y el **Wallmapu** al sur del Biobío, con el mismo trazado de la versión web (lof con rukas, rewe, witral, cancha de palín, corral, laguna, cerro mirador, vado y fuerte de la frontera). Se viaja entre ambos en carreta.
- Portada con **Continuar** y **Nueva partida**; eliges dónde partir (Plaza de Armas = patriotas, Real Audiencia = realistas, lof del sur = pueblo mapuche), nombre, hombre o mujer y clase de época.
- **La historia completa de los tres bandos**, con los mismos textos de la web: introducción, misión principal en 8 etapas (entregas, defensa del Consulado o de La Cañada, el campeón Carrera, Figueroa o el toki, el jefe de la Plaza o el capitán de la frontera en el vado), personajes que se unen al equipo, misión secundaria, fichas de historia y las pantallas de «Lo que pasó de verdad». Marcas «!» y rayo de luz dorada hacia la misión.
- Personajes armados como en la web: cada uno con su arma (sable, ballesta, bastón, palo, alabarda), escudo, cintillo y sin los accesorios sobrantes del modelo.
- **Combate sin sangre**: rivales en los campamentos de las afueras que se rinden; habilidad, especial y equipo de hasta 4 (teclas 1-4 o retratos).
- **Menú de pausa** (botón Menú o Esc): guardar, mapa, álbum de historia, cómo se juega, dificultad (Fácil, Normal, Difícil) y calidad de imagen. **3 ranuras de guardado** en la portada.
- **Minimapa** y **mapa grande** (tecla M o botón Mapa): misión, «!», fichas y faroles; tocar un farol encendido te lleva hasta él.
- **Niveles y experiencia** como en la web: rendir rivales, fichas y misiones dan experiencia; al subir de nivel hay más vida y fuerza.
- **Cofres** con reales, **tienda de armas y armaduras** (armero de la Plaza y rütrafe del lof; cada arma cambia ataque, velocidad, alcance, aturdir o curación, y la armadura protege y se ve en el personaje) y **encargos «Se busca»** con 7 bandidos marcados con estrella en el mapa.
- **Bloqueo** distinto por clase (escudo, parada perfecta o barrera de hierbas) con aliento, **árbol de habilidades** de 3 ramas por clase (un punto por nivel, tecla T o Menú) y **maestros de entrenamiento** con combate de práctica.
- **Mitos y leyendas de Chile** como jefes de mundo (La Calchona, El Cuero, Kai Kai Filu y El Cherufe): embestidas y lluvias de piedras marcadas en el suelo, secuaces a 2/3 y furia a 1/3; al vencerlos se cuenta el mito y se gana su poder (teclas Z y X).
- **Música y sonidos** sintetizados como en la web: guitarra en Santiago, kultrun y trutruka en el Wallmapu, el río, el viento, los pájaros y los efectos (se apagan en el Menú).
- Faroles que se encienden y guardan la partida. **Jugar solo o en línea** (sala pública o con código).
- Controles de PC (WASD, Shift, Espacio, E hablar, J o clic atacar, K o clic derecho bloquear, Q habilidad, R especial, T árbol) y de celular (joystick y botones).

Los textos y datos vienen de la web: `node herramientas/exportar_datos.js` vuelve a generar `godot/datos/web.json` desde `web/parts/d_data.js`.

## Próximos pasos del paso a Godot

1. ~~Personajes, bandos, combate e historia de Santiago~~ (listo).
2. ~~Menú, 3 ranuras, minimapa y mapa, niveles y dificultad~~ (listo).
3. ~~Wallmapu y bando mapuche, cofres, armas y armaduras, encargos «Se busca»~~ (listo). ~~Árbol de habilidades, bloqueo y maestros~~ (listo). ~~Mitos y leyendas de Chile y música~~ (listo).

Personajes 3D: [KayKit Adventurers](https://kaylousberg.itch.io/kaykit-adventurers) (CC0).

Los personajes del juego principal se modelan por código (ver `docs/PERSONAJES.md`) y usan el esqueleto y las animaciones de KayKit.

O'Higgins en la página de la batalla de Rancagua: modelo creado con [Meshy](https://www.meshy.ai), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), aligerado, pintado y animado para el juego.
