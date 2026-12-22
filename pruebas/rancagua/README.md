# Rancagua 1814: evento de estrategia

**Es un evento, no parte del juego principal** (decisión de Josi, 22-12-2026): no se enlaza desde el juego ni se suma a su historia.

Juego aparte, al estilo de los clásicos de estrategia histórica: defender la plaza de Rancagua el 1 y 2 de octubre de 1814 y romper el cerco. No cambia el juego publicado.

## Verlo en tu computador

Desde la carpeta principal del repositorio: `python3 -m http.server 8000` y abrir `http://localhost:8000/pruebas/rancagua/`. No hay nada que compilar.

## Cómo está hecho (JavaScript con Three.js, sin más librerías)

| Archivo | Qué hace |
|---|---|
| `js/datos.js` | Tropas, precios, dificultad, fases, oleadas y textos de historia. **Es el mejor lugar para empezar.** |
| `js/mapa.js` | Por dónde se puede caminar y cómo se busca el camino (un campo de distancias por destino). |
| `js/batalla.js` | Las reglas: órdenes, combate, recursos, barricadas y fases. No dibuja nada. |
| `js/modelos.js` | Convierte los personajes del juego (`web/m/`) en tropas livianas: guarda sus animaciones en una textura y dibuja a todos los iguales juntos. |
| `js/villa.js`, `js/escena.js` | Casas, trincheras, cámara, luces, humo. |
| `js/pantalla.js`, `js/controles.js` | Botones y tarjetas; mouse, teclado y dedos. |
| `js/manual.js`, `img/` | El manual «Cómo se juega» y los retratos de las tropas. |
| `js/sonido.js` | Sonidos fabricados en el momento. |
| `js/principal.js` | Une todo y lleva el reloj. |

## Revisar la dificultad

`node simular.mjs 5 normal` juega cinco partidas sin pantalla, con tres jugadores automáticos, y dice hasta dónde llegan.

## Historia

Está en las fuentes consultadas (Memoria Chilena, El Rancagüino, Municipalidad de Rancagua, Wikipedia, La Guía 2000 y BioBio, leídas en resúmenes de búsqueda): las cuatro trincheras de adobe a una cuadra de la plaza y sus capitanes, el corte de las acequias, los incendios, la escasez de balas, el mensaje a José Miguel Carrera, la nube de polvo del segundo día y la salida por la calle de la Merced. Falta contrastarlo con un libro, por ejemplo *1814. El sitio de Rancagua*, de Cristián Guerrero Lira.

Es invento del juego: cantidades de soldados, recursos, uniformes simplificados, trazado de las casas y el reparto exacto de los ataques.

Personajes: KayKit Adventurers (CC0). O'Higgins: modelo creado con [Meshy](https://www.meshy.ai) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), adaptado.
