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
| `.github/workflows/publicar.yml` | Exporta Godot a web y publica todo en GitHub Pages. |

## Versión Godot: qué tiene hoy

- Santiago 1810 con el mismo trazado de la versión web: Plaza de Armas, Catedral en obras, Real Audiencia, Cabildo, Consulado, Casa de Moneda, río Mapocho con el Puente de Cal y Canto y el cerro Santa Lucía.
- Portada con **Continuar** y **Nueva partida**; eliges dónde partir (Plaza de Armas = patriotas, Real Audiencia = realistas; el lof mapuche llega con el Wallmapu), nombre, hombre o mujer y clase de época (Granadero/Dragón, Cazador, Hierbatero), con la ropa del color de tu bando.
- Faroles que se encienden y guardan la partida.
- **Combate sin sangre**: alborotadores o salteadores en 3 campamentos que se rinden; ataque según clase (combo de sable, disparo de hierbas o virote), habilidad (Q) y especial (R) de cada personaje, y **equipo de 3** que se cambia en plena pelea (1, 2, 3 o tocando el retrato). Si todo el equipo cae, despierta en el último farol.
- Personaje en tercera persona con la cámara que se mueve (mouse o dedo), caminar, correr y saltar.
- Personajes según tu bando: Javiera Carrera y Manuel Rodríguez (patriotas) o doña Josefa y el sargento Ruiz (realistas), con diálogos que te llaman por tu nombre.
- 8 lugares para descubrir, cada uno con un dato histórico.
- Controles de PC (WASD, Shift, Espacio, E hablar, J o clic atacar, Q habilidad, R especial, 1-2-3 equipo) y de celular (joystick y botones).

## Próximos pasos del paso a Godot

1. ~~Creación de personaje y bandos~~ (listo).
2. ~~Combate sin sangre y equipo de 3~~ (listo). Falta: niveles y experiencia.
3. Misiones, faroles de guardado y jefe final de la Plaza.
4. Wallmapu al sur del Biobío.
5. Multijugador.

Personajes 3D: [KayKit Adventurers](https://kaylousberg.itch.io/kaykit-adventurers) (CC0).
