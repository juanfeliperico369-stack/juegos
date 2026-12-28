# Plan de negocio y lanzamiento

## La propuesta
Un museo que se juega: 21 clásicos con un giro, una novela gráfica con final y datos que sorprenden. Para quien quiere algo corto, bonito y sin trampas; para familias y para colegios.

**Qué lo hace distinto:** todo funciona sin internet, no recoge datos, nada da ventaja pagando y la partida es de la persona.

## Quién paga y por qué
| Versión | Precio | Qué trae | Anuncios |
|---|---|---|---|
| Web y APK de la página | Gratis | Todo abierto. Donación voluntaria | No |
| Google Play y App Store | Gratis | Todo se consigue jugando | Uno al pasar de nivel, máximo cien en toda la historia |
| Desbloquear todo (en esa app) | 4,99 USD, una vez | Todo abierto y sin anuncios | No |
| Steam, Epic, Microsoft, GOG, itch.io | 4,99 USD | Completa | No |

**La pregunta incómoda:** ¿por qué pagar en Steam lo que es gratis en la web? Porque ahí pagan por tenerlo en su biblioteca, con logros, control y nube. Funciona en juegos con cariño de su comunidad, pero no es seguro. Decisión tuya, anotada en `docs/PREGUNTAS-PENDIENTES.md`.

Los números están en [`SIMULACION.md`](SIMULACION.md). Resumen crudo: el caso del medio deja cerca de mil dólares en dos años con PC y Android. Se hace por la obra y por el portafolio; si crece, mejor.

## Las tiendas
| Tienda | Entrar cuesta | Se queda con | Ojo |
|---|---|---|---|
| GitHub Pages | 0 | 0 | Ya funciona |
| itch.io | 0 | Lo que tú decidas | La mejor para empezar |
| Google Play | 25 USD, una vez | [Desde 10 % del primer millón más el cobro, según el país](https://android-developers.googleblog.com/2026/06/play-expanded-billing.html); confirma Colombia | [Cuenta personal nueva: 12 personas probando 14 días](https://www.testerscommunity.com/blog/google-play-closed-testing-requirements-2026) |
| Steam | [100 USD por juego; vuelven al pasar de 1.000 en ventas](https://fungies.io/steam-revenue-share-explained/) | 30 % | Página lista semanas antes para juntar deseados |
| Epic | [Cerca de 100 USD](https://www.itechguides.com/steam-vs-epic-games-store-for-developers-how-to-choose/) | [0 % del primer millón al año](https://gameranx.com/updates/id/537075/article/epic-games-store-makes-a-huge-change-to-revenue-share-for-developers/) | Pide clasificación por edad |
| Microsoft Store | Confirmar | Entre 12 y 15 %; las fuentes no coinciden | Buena para familias y colegios |
| GOG | 0 | Cerca del 30 % | Ellos escogen qué entra |
| App Store | 99 USD al año | 15 % para pequeños | Necesita un Mac para compilar |
| Amazon | — | — | Cerró su tienda para Android en 2025: no gastar tiempo |

## Lanzamiento escalonado
| Etapa | Cuándo | Qué se hace | Se pasa a la siguiente si… |
|---|---|---|---|
| 1 · Casa | Semanas 1 y 2 | Tú y cinco personas en teléfonos distintos | Nadie se atasca en la primera sala |
| 2 · Web | Semana 3 | Página oficial y APK. Donación activa | 100 personas jugaron y volvió 1 de cada 5 |
| 3 · itch.io | Semana 5 | Misma versión, «paga lo que quieras» | Hay 10 comentarios de desconocidos |
| 4 · Google Play | Semanas 6 a 9 | Prueba cerrada de 14 días y salida | Menos de 1 % de fallos |
| 5 · Steam | Página en la semana 6, salida en el mes 5 o 6 | Demo con las dos primeras salas en un Next Fest | 1.000 deseados, o sales sin prisa |
| 6 · Epic, Microsoft, GOG | Mes 7 | La misma versión de PC | — |
| 7 · iPhone | Mes 9 | Solo si Android mostró interés | — |

**Poco conocido:** en Steam la página importa antes que el juego. Cada semana publicada sin haber salido suma deseados, y el correo del día de salida les llega a todos ellos.

## Lo que falta para cobrar
Los anuncios y las compras **no están conectados**: necesitan tus cuentas de AdMob y Google Play. El juego ya tiene el lugar (`src/config.js` y `window.Tienda`), y mientras tanto no muestra botones que no sirven.

## Qué medir sin espiar
El juego no manda nada. Alcanza con lo que dan las tiendas: instalaciones, desinstalaciones a los 7 días, reseñas y fallos. En la web, con las visitas de GitHub y los comentarios.
