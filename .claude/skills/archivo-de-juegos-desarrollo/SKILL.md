---
name: archivo-de-juegos-desarrollo
description: Trabajar en Archivo de Juegos (repositorio juegos) - el mapa del código, cómo se agrega un juego, un idioma, un nivel o un dilema, las reglas de diseño, las trampas conocidas y cómo se comprueba. Úsala antes de tocar src/, textos/, pruebas/, tools/ o android/ de ese repositorio.
---
# Archivo de Juegos · cómo se trabaja

## El mapa
| Archivo | Qué hace |
|---|---|
| `src/nucleo.js` | Partida guardada (`A.S`), textos (`T('clave')`), azar con semilla, `el()`, diálogos |
| `src/config.js` | Lo que decide el autor al publicar: donación, tiendas, precio, compras |
| `src/tinta.js` | El dibujo: salas (paleta), personajes, objetos, trama, letra en lienzo |
| `src/sonido.js` | Música y efectos generados con WebAudio |
| `src/marco.js` | Ciclo de juego a paso fijo (1/120), mandos, pausa, resultado, jugadores |
| `src/mando.js` | Mandos y flechas: mueve la atención por los menús y tableros (`A.enfocaHacia`) y pasa los botones al juego. Un juego cambia sus botones con `pad: { botón: 'acción' }` |
| `src/motor-ajedrez.js` | Motor de ajedrez propio; corre en un Worker |
| `src/lan.js` | Dos equipos en el mismo Wi-Fi: WebRTC sin servidor, con código QR o texto |
| `src/cosas.js` | Lo que se consigue, los logros y los secretos |
| `src/casos.js` | Expedientes del turno de noche y reto diario |
| `src/historia.js` | Campaña, decisiones, finales y cápsula de tiza |
| `src/app.js` | Portada, estantes, ajustes, pantallas |
| `src/juegos/*.js` | Un archivo por juego; cada uno llama `A.juego({...})` |
| `textos/<idioma>.txt` | `clave|texto`. `textos/historia/{es,en}.txt`: la historia |

`tools/construir.mjs` lo une todo en un HTML. Los seis primeros archivos comparten constantes; los demás van cada uno en su bloque.

## Agregar un juego
1. Copia el más parecido de `src/juegos/`. Campos: `id`, `sala` (0 a 9), `tipo` (`lienzo` o `caja`), tamaño, `max` (jugadores), `lan` (`vivo` o `marcas`), `meta(dificultad)`.
2. Escribe `g.<id>.n .l .r .f .s .p` en `textos/es.txt` y `en.txt`; en los otros idiomas, todo menos `.s` y `.p`.
3. `.s` es lo que se sabe y `.p` lo poco conocido. **Comprueba el dato con dos fuentes** y anótalas en `docs/INVESTIGACION.md`.
4. Tiene que tener un giro propio. Si solo es el clásico repintado, no entra.
5. Si tiene niveles generados, agrega a `pruebas/logica.mjs` la prueba de que siempre se pueden resolver.

## Reglas que no cambian
- Un solo HTML, sin librerías y sin internet. Nada de rastreo.
- La misma velocidad en todo equipo: la física va a paso fijo; el dibujo, a lo que dé la pantalla.
- Ningún juego de bloques que caen, y ningún juego con el nombre, el arte o los niveles de otro (`docs/legal/PATENTES.md`).
- Nada que se pueda pagar da ventaja. Todo se consigue jugando.
- Los generadores nunca mienten: minas sin adivinar, bodegas con salida, piezas de bolsa barajada.
- Español de Colombia, sencillo, para todo público. No se nombra ninguna IA en el juego.

## Trampas ya pisadas
- La letra de títulos es un subconjunto: si un signo no sale, usa la de texto o vuelve a generar el subconjunto.
- `A.S` siempre pasa por `A.sanea`: agrega ahí todo campo nuevo o se pierde.
- La clase CSS `voz` es de los globos: no la reutilices.
- En horizontal bajo no cabe el nombre del jugador (`.quien` se oculta a propósito).
- El canal `prueba` expone `window.A` y `window.T`; los demás no.

## Comprobar
`npm run -s construir && npm run -s prueba` · con cambios de pantalla, `npm run navegador`.
