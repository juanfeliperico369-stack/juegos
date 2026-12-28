# Simulación de ganancias

> La genera `npm run simulacion`: 20.000 escenarios por plan, 24 meses. **No es un pronóstico.** Los tres números son caso malo (1 de cada 10 es peor), caso del medio y caso bueno (1 de cada 10 es mejor). En USD, después de comisiones de tienda y antes de impuestos.

| Plan | Ingresos | Gastos | Queda | Recupera lo gastado | Pasa de 5.000 |
|---|---|---|---|---|---|
| A · Web y donaciones | 61 · 200 · 650 | 30 | 31 · 170 · 620 | 99 % | 0 % |
| B · A + Google Play | 180 · 470 · 1.200 | 400 | −330 · 80 · 810 | 59 % | 0 % |
| C · B + Steam y PC | 410 · 1.140 · 4.200 | 490 | −150 · 640 · 3.700 | 83 % | 8 % |
| D · C + iPhone | 470 · 1.300 · 4.360 | 690 | −280 · 590 · 3.660 | 77 % | 8 % |

![Ingresos por plan](ingresos.svg)

## Lo que dice

- **El caso del medio es pequeño.** Con estos supuestos, el juego no reemplaza un sueldo sin publicidad o sin un golpe de suerte. Conviene cuidar los gastos fijos.
- **Un anuncio por nivel casi no paga.** Mil personas que pasan seis niveles, a 1,3 USD por mil anuncios y con 70 % de aparición, dejan cerca de 5 USD. Las mismas mil, si 8 compran, dejan cerca de 34 USD.
- **Steam es la apuesta más dispersa:** casi siempre vende poco y a veces mucho.
- **iPhone suma poco al principio** y cuesta 99 USD cada año: conviene dejarlo para cuando Google Play muestre interés real.
- **No están incluidos** el registro de la marca (cerca de 1,35 millones de pesos por clase en 2026), publicidad, equipos de prueba ni tu tiempo.

## De dónde sale cada número

| Supuesto | Mínimo · más probable · máximo | Fuente |
|---|---|---|
| Instalaciones por mes en Google Play | 25 · 200 · 2500 | Supuesto propio: sin publicidad paga |
| Parte de esas instalaciones que se mantiene de un mes al otro | 0,92 · 0,97 · 1 | Supuesto propio |
| Niveles que pasa cada persona (un anuncio por nivel) | 1 · 6 · 35 | Supuesto propio |
| USD por cada mil anuncios | 0,8 · 1,3 · 4 | Cerca de 1,07 en Android en América Latina (Playio, 2026); más alto fuera de la región |
| Parte de los anuncios que sí aparece (el juego funciona sin internet) | 0,4 · 0,7 · 0,9 | Supuesto propio |
| Personas que desbloquean todo (4,99 USD) | 0,002 · 0,008 · 0,02 | Supuesto propio |
| Donaciones de la página, USD por mes | 1 · 8 · 70 | Supuesto propio |
| Epic, Microsoft, GOG e itch.io, como parte de lo que venda Steam | 0,03 · 0,12 · 0,3 | Supuesto propio |
| iOS, como parte de lo que deje Google Play | 0,15 · 0,4 · 1 | Supuesto propio: menos gente, pero cada anuncio vale más |
| Revisión de traducciones por personas nativas, una vez | 0 · 200 · 900 | Supuesto propio |
| Venta bruta en Steam en su vida | mediana 600, muy dispersa | La mediana de 2026 se estima entre 249 y 1.728 USD según quién la mida (Gamalytic, GameDiscoverCo) |

Fuentes: [Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026), [App Ad Revenue](https://www.appadrevenue.com/guides/mobile-ad-ecpm-benchmarks), [GameDiscoverCo](https://newsletter.gamediscover.co/p/revealed-the-top-new-pcconsole-games), [Gamalytic](https://gamalytic.com/).

**Para mejorarla:** a los dos meses de publicar, cambia los supuestos propios en `tools/simulacion.mjs` por tus datos reales y vuelve a correrla.
