# 5. Seguridad: quién entra y qué puede tocar

Los jugadores son **niños**. La regla de oro: **no pedir, no guardar y no mostrar nada que identifique a una persona real**.

## Quién entra

| Quién | Cómo entra | Qué puede hacer |
|---|---|---|
| **Cualquier jugador** | Abre el link. Sin cuenta, sin contraseña, sin correo. | Jugar solo, o entrar a una sala en línea. |
| **Jugador en sala pública** (`santiago`) | Elige «Con amigos» y «Ir a la sala pública». | Ver a otros jugadores de esa sala y mandar frases rápidas. |
| **Jugador en sala privada** | Usa un código (o un link `?sala=codigo`). | Lo mismo, pero solo con quienes tengan el mismo código. |
| **Josi (dueño)** | GitHub (`Cr4nck`) y su cuenta de Cloudflare. | Cambiar el código, publicar, administrar el servidor. |
| **IA (Claude u otra)** | Solo por el repositorio, en una rama, con pull request. | Proponer cambios. **No publica en `main` sin permiso de Josi.** |

## Qué puede tocar cada uno

### Un jugador

- **Solo su propia partida**, que vive en su aparato (`localStorage` o `user://`). Nadie más la ve.
- En línea, solo puede mandar **su posición, aspecto, nombre de personaje, nivel y una frase de la lista**.
- **No puede escribir texto libre** a otros. Las frases son fijas (`¡Hola!`, `¡Sígueme!`, `¡Ayuda!`, `¡Gracias!`, `¡Bien hecho!`, `¡Vamos!`, `¡Mari mari!`, `¡Espérame!`).
- No puede pelear con otros jugadores ni quitarles cosas.

### El servidor de salas (`servidor/src/index.js`)

- Acepta solo nombres de sala con `a-z`, `0-9` y `-`, de hasta 32 letras.
- Máximo **40 jugadores** por sala. Mensajes de hasta **2 KB**. Estado como mucho cada 80 ms.
- Solo reenvía mensajes `estado` y `frase` (frase: número entre 0 y 19). Todo lo demás se ignora.
- **No guarda nada** en disco ni en registros propios.
- El id de cada jugador es al azar y cambia en cada conexión.

### Lo que recibe cada jugador

Todo lo que llega de otro jugador **se revisa antes de usarse** (`validP` en `g_multi.js`, y lo mismo en `multijugador.gd`):
- Bando, clase y animación deben estar en la lista conocida.
- Números dentro de rangos (posición, nivel, vida de mitos).
- Nombre recortado a 18 letras y mostrado como **texto** (`textContent`), nunca como HTML.

## Páginas para niños y apoderados

- `web/privacidad.html` y `web/reglas.html` (enlazadas en la portada y en el menú, también en Godot) dicen en palabras simples qué datos hay, que no hay chat ni pagos, y que no se use el nombre real. Tienen el correo de contacto del proyecto.
- **Si cambia qué datos se guardan o se mandan por la red, hay que actualizar `privacidad.html` en el mismo cambio** (y subir su número de versión y fecha).

## Secretos

| Qué | Dónde | ¿Es secreto? |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secretos de GitHub Actions. Vence el **2027-12-20**. | **Sí.** Nunca en el código, en un commit ni en un mensaje. |
| `account_id` de Cloudflare | `servidor/wrangler.toml` | No (no da acceso por sí solo). |
| Dirección del servidor | Se escribe al publicar en lugar de `__PV_SERVIDOR__`. | No. |

Si el token se filtra: borrarlo en Cloudflare, crear uno nuevo con los mismos permisos (*Workers Scripts: Edit* y *Account Settings: Read*) y guardarlo en GitHub.

## Reglas para no romper la seguridad

1. **Nunca** agregar cuentas, inicio de sesión, correo, teléfono, edad, ubicación real ni fotos.
2. **Nunca** agregar chat de texto libre ni nada que deje a un niño escribirle a un desconocido.
3. **Nunca** agregar publicidad, pagos ni rastreadores (analítica de terceros).
4. Todo dato que venga de la red se **valida** (tipo, rango, lista conocida) y se muestra como texto.
5. Si se agrega un mensaje nuevo al servidor, debe tener límite de tamaño y de frecuencia.
6. Nada de librerías nuevas desde sitios desconocidos. Hoy solo se usa Three.js desde cdn.jsdelivr.net.

## Riesgos conocidos

- **El nombre del personaje se ve en la sala.** Un niño podría escribir su nombre real. Las reglas y la privacidad ya lo advierten, pero la pantalla de creación todavía no: conviene un aviso ahí («usa un apodo, no tu nombre real») o un filtro de palabras.
- **Los códigos de sala se pueden adivinar** si son cortos o comunes. Es aceptable porque no hay chat libre; recomendar códigos largos o raros.
- **Las frases rápidas no tienen límite de frecuencia** en el servidor (sí el estado). Si alguien abusa, agregar el mismo límite.
- **Plan gratis de Cloudflare:** si se pasa del límite diario, el multijugador se apaga hasta el día siguiente; el juego solo sigue funcionando.
