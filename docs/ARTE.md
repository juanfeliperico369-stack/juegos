# Arte

## La idea
**Un archivo impreso barato.** Cada sala parece hecha en una imprenta de su época, con dos o tres tintas y trama de puntos que no siempre cae en su sitio. No hay degradados, brillos ni bordes redondos de más.

## Reglas
1. **Dos tintas y papel.** La tinta oscura dibuja; la de acento señala lo que se toca; la segunda, lo que amenaza o premia.
2. **La trama rodea y nunca tapa.** Se apaga hacia el centro, donde se juega.
3. **Personas de palito con un solo rasgo:** Balatu, la barba y el gorro alto; Dalia, la moña y la llave en la mano; Lumbre, un tablero de lámparas con patas; Merma, muy alta, con un abrigo de cajones; Teo, bajito y de gorra. Se reconocen en silueta.
4. **El globo de texto es parte del dibujo,** no una caja de sistema.
5. **La forma antes que el color.** Todo lo que se distingue por color también se distingue por forma.

## Las diez salas
| Sala | Papel | Tinta | Acentos |
|---|---|---|---|
| Arcilla | `#d8ad86` | `#2a1712` | `#0f6d73` `#a8321f` |
| Reinos | `#c5d2bb` | `#18211c` | `#7c2549` `#c98d12` |
| Feria | `#f0b9bd` | `#2c1431` | `#c4263c` `#17669c` |
| Válvulas | `#25343f` | `#f0e8da` | `#ff9a2b` `#64bdb9` |
| Fósforo | `#0e211a` | `#c3f3cf` | `#53e08c` `#eef3a8` |
| Fichas | `#211650` | `#f5efff` | `#ff5480` `#ffcf3d` |
| Cartucho | `#c4bfb2` | `#211d18` | `#d2531a` `#2f7040` |
| Escritorio | `#bccbd6` | `#0f1822` | `#0a5cb5` `#d9a800` |
| Bolsillo | `#d5dfff` | `#13153a` | `#5542ee` `#f0623d` |
| Espejo | `#eceef1` | `#12151b` | `#dd3a22` `#2356c4` |

**Letras:** Londrina Solid para títulos (la hizo un brasileño mirando letreros de la calle) y Atkinson Hyperlegible para leer (la hizo un instituto para personas con baja visión).

**Ícono:** un bombillo con una cruceta adentro. La luz que hay que prender y con qué se prende.

## Cómo está hecho
Todo lo dibuja el código, en `src/tinta.js`. Por eso el juego pesa menos de un mega, se ve nítido en cualquier pantalla y no hay ningún archivo de imagen ajeno.

**Sonido:** también lo hace el código. Cada sala tiene su escala y su timbre; la melodía cambia con el azar pero no desafina.

## Si alguien dibuja encima
Encargos en este orden: retratos grandes de los cinco personajes, una lámina por sala para la entrada, y la ilustración principal de la tienda. Entregar en SVG con las tintas de la tabla y sin texto dentro del dibujo.
