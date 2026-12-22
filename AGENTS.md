# AGENTS.md: cómo debe trabajar la IA en Patria Vieja

Este archivo es para cualquier IA que programe en este repositorio (Claude, Codex, Copilot u otra). Léelo completo antes de cambiar algo.

## Antes de empezar

Lee los documentos guía en `docs/`:

1. [Producto](docs/1-producto.md): qué es el juego, para quién y qué queda fuera.
2. [Diseño](docs/2-diseno.md): colores, letras, piezas y textos.
3. [Arquitectura](docs/3-arquitectura.md): carpetas y dónde va cada cosa.
4. [Datos](docs/4-datos.md): qué se guarda y cómo se relaciona.
5. [Seguridad](docs/5-seguridad.md): quién entra y qué puede tocar.
6. [Estilo de código](docs/6-estilo-de-codigo.md).
7. [Pruebas](docs/7-pruebas.md): lo que nunca puede fallar.

Y para personajes: [PERSONAJES.md](docs/PERSONAJES.md).

Si algo de lo que te piden choca con estos documentos, **pregunta antes** de hacerlo.

## Con quién trabajas

- **Josi** es el dueño del proyecto. Habla **español** y no es programador: explícale en palabras simples, sin jerga, qué cambió para el jugador.
- El juego es para **Agustín** (12 años) y otros niños. Lo más importante es **aprender historia de Chile** jugando.
- Josi prueba casi siempre en **celular**. Lo que no anda en celular, no anda.

## Reglas de trabajo

1. **La web va primero.** Toda función nueva se hace en `web/` y después se copia a `godot/` lo más igual posible.
2. **Edita `web/parts/`, no `web/index.html`.** Después corre `bash web/build.sh` y sube los dos.
3. **Si cambias `web/parts/d_data.js`**, corre `node herramientas/exportar_datos.js` y sube `godot/datos/web.json`.
4. **No rompas partidas guardadas.** No cambies `id` existentes ni quites campos de `S` / `Partida`. Campos nuevos con valor por defecto.
5. **Historia correcta.** No inventes hechos, fechas ni personajes históricos. Si no sabes algo, búscalo o pregunta. Para pueblos originarios, usa roles (lonko, werken, weychafe, lawentuchefe) si no hay nombre real.
6. **Seguridad de niños.** Nada de cuentas, chat libre, datos personales, pagos, publicidad ni rastreadores. Todo lo que llega por la red se valida.
7. **Sin sangre ni muertes.** Los rivales se rinden.
8. **Costo cero.** No agregues servicios de pago ni cosas que puedan pasarse del plan gratis.
9. **Sin librerías nuevas** sin permiso de Josi.
10. **No copies juegos existentes** (personajes, mapas, música, arte). Inspirarse en un género está bien.
11. **Cambios chicos.** Haz lo pedido; si ves otra mejora, propónla en una línea, no la hagas de paso.
12. **Rendimiento.** Prueba en vista de celular. Evita luces puntuales, sombras extra y muchos objetos sueltos.

## Git

- Trabaja en una **rama** y abre un **pull request**. No subas directo a `main`: `main` se publica sola en GitHub Pages.
- Mensajes de commit en español, diciendo qué cambia para el jugador. Usa `Web:` o `Godot:` al inicio si toca una sola versión.
- **Nunca** subas secretos (`CLOUDFLARE_API_TOKEN`, `.env`, `servidor.cfg`).

## Antes de decir «listo»

Corre las revisiones rápidas de [docs/7-pruebas.md](docs/7-pruebas.md) y revisa la lista «Lo que nunca puede fallar» en lo que tocaste. Saca una captura en vista de celular si cambiaste algo que se ve. Di con honestidad qué probaste y qué no.

## Mantén estos documentos al día

Si cambias algo que estos documentos describen (una carpeta, un dato guardado, un mensaje del servidor, un color de bando), **actualiza el documento en el mismo pull request**.
