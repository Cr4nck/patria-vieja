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
- Personaje en tercera persona con la cámara que se mueve (mouse o dedo), caminar, correr y saltar.
- Javiera Carrera, Manuel Rodríguez y un aguatero con diálogos.
- 8 lugares para descubrir, cada uno con un dato histórico.
- Controles de PC (WASD, Shift, Espacio, E) y de celular (joystick y botones).

## Próximos pasos del paso a Godot

1. Creación de personaje (nombre, género, clase de época) y bandos.
2. Combate sin sangre, habilidades 1-4 y equipo de 3.
3. Misiones, faroles de guardado y jefe final de la Plaza.
4. Wallmapu al sur del Biobío.
5. Multijugador.

Personajes 3D: [KayKit Adventurers](https://kaylousberg.itch.io/kaykit-adventurers) (CC0).
