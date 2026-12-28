#!/usr/bin/env node
// Simulación de ganancias: 20 000 escenarios por plan, 24 meses. No es un pronóstico: sirve para comparar planes y ver riesgos.
import { writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('..', import.meta.url)); let s = 20261228; const az = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tri = ([a, m, b]) => { const u = az(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); }, ltri = (r) => Math.exp(tri(r.map(Math.log))), norm = () => Math.sqrt(-2 * Math.log(1 - az())) * Math.cos(TAU * az()), TAU = Math.PI * 2, N = 20000, M = 24;
const S = {
  play: [[25, 200, 2500], 'Instalaciones por mes en Google Play', 'Supuesto propio: sin publicidad paga'],
  cae: [[0.92, 0.97, 1], 'Parte de esas instalaciones que se mantiene de un mes al otro', 'Supuesto propio'],
  niveles: [[1, 6, 35], 'Niveles que pasa cada persona (un anuncio por nivel)', 'Supuesto propio'],
  ecpm: [[0.8, 1.3, 4], 'USD por cada mil anuncios', 'Cerca de 1,07 en Android en América Latina (Playio, 2026); más alto fuera de la región'],
  llenado: [[0.4, 0.7, 0.9], 'Parte de los anuncios que sí aparece (el juego funciona sin internet)', 'Supuesto propio'],
  compra: [[0.002, 0.008, 0.02], 'Personas que desbloquean todo (4,99 USD)', 'Supuesto propio'],
  dona: [[1, 8, 70], 'Donaciones de la página, USD por mes', 'Supuesto propio'],
  otras: [[0.03, 0.12, 0.3], 'Epic, Microsoft, GOG e itch.io, como parte de lo que venda Steam', 'Supuesto propio'],
  ios: [[0.15, 0.4, 1], 'iOS, como parte de lo que deje Google Play', 'Supuesto propio: menos gente, pero cada anuncio vale más'],
  revision: [[0, 200, 900], 'Revisión de traducciones por personas nativas, una vez', 'Supuesto propio'],
};
const MED = 600, SIG = 1.6, planes = { 'A · Web y donaciones': {}, 'B · A + Google Play': { play: 1 }, 'C · B + Steam y PC': { play: 1, pc: 1 }, 'D · C + iPhone': { play: 1, pc: 1, ios: 1 } };
const pc = (l, p) => { const q = Float64Array.from(l).sort(); return q[Math.min(q.length - 1, Math.floor(p * q.length))]; }, tres = (l) => [0.1, 0.5, 0.9].map(p => pc(l, p)), f = (x) => (x < 0 ? '−' : '') + Math.round(Math.abs(x) >= 100 ? Math.round(Math.abs(x) / 10) * 10 : Math.abs(x)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const res = {}; for (const [n, P] of Object.entries(planes)) { const ing = [], net = [], gas = []; for (let k = 0; k < N; k++) {
  let t = ltri(S.dona[0]) * M, g = 15 * 2, app = 0; if (P.play) { let i = ltri(S.play[0]); const c = tri(S.cae[0]), a = ltri(S.niveles[0]) * tri(S.ecpm[0]) / 1000 * tri(S.llenado[0]), v = tri(S.compra[0]) * 4.99 * 0.85; for (let m = 0; m < M; m++) { app += i * (a + v); i *= c; } t += app; g += 25 + tri(S.revision[0]); }
  if (P.ios) { t += app * tri(S.ios[0]); g += 99 * 2; } if (P.pc) { const b = MED * Math.exp(SIG * norm()) * 0.9; t += b * 0.7 + b * tri(S.otras[0]) * 0.88; g += 100; } ing.push(t); gas.push(g); net.push(t - g); } res[n] = { ingresos: tres(ing), gastos: pc(gas, 0.5), queda: tres(net), recupera: net.filter(x => x > 0).length / N, mas5k: ing.filter(x => x > 5000).length / N }; }
const X0 = 200, W = 640, max = Math.max(...Object.values(res).map(r => r.ingresos[2])) * 1.08, x = (v) => X0 + W * v / max; let b = '', y = 92; const paso = max > 12000 ? 4000 : max > 6000 ? 2000 : 1000; for (let v = 0; v < max; v += paso) b += `<path d="M${x(v)} 66V${76 + 4 * 56}" stroke="#d5dadd"/><text x="${x(v)}" y="${96 + 4 * 56}" text-anchor="middle" fill="#4a5463">${f(v)}</text>`;
for (const [n, r] of Object.entries(res)) { b += `<text x="20" y="${y + 5}">${n}</text><rect x="${x(r.ingresos[0])}" y="${y - 7}" width="${x(r.ingresos[2]) - x(r.ingresos[0])}" height="14" rx="3" fill="#a9c0ea"/><circle cx="${x(r.ingresos[1])}" cy="${y}" r="7" fill="#2457c5"/><text x="${x(r.ingresos[1])}" y="${y - 13}" text-anchor="middle" font-weight="700">${f(r.ingresos[1])}</text>`; y += 56; }
writeFileSync(R + 'docs/estrategia/ingresos.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 330" font-family="system-ui,sans-serif" font-size="14" fill="#151b26"><rect width="880" height="330" fill="#fff"/><text x="20" y="28" font-size="18" font-weight="700">Ingresos en 24 meses, en USD</text><text x="20" y="48" fill="#4a5463">Punto: caso del medio. Barra: 8 de cada 10 escenarios caen ahí.</text>${b}</svg>`);
const p = (r) => r.map(f).join(' · '), pct = (v) => Math.round(v * 100) + ' %';
writeFileSync(R + 'docs/estrategia/SIMULACION.md', `# Simulación de ganancias

> La genera \`npm run simulacion\`: ${f(N)} escenarios por plan, ${M} meses. **No es un pronóstico.** Los tres números son caso malo (1 de cada 10 es peor), caso del medio y caso bueno (1 de cada 10 es mejor). En USD, después de comisiones de tienda y antes de impuestos.

| Plan | Ingresos | Gastos | Queda | Recupera lo gastado | Pasa de 5.000 |
|---|---|---|---|---|---|
${Object.entries(res).map(([n, r]) => `| ${n} | ${p(r.ingresos)} | ${f(r.gastos)} | ${p(r.queda)} | ${pct(r.recupera)} | ${pct(r.mas5k)} |`).join('\n')}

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
${Object.values(S).map(([r, q, d]) => `| ${q} | ${r.map(v => String(v).replace('.', ',')).join(' · ')} | ${d} |`).join('\n')}
| Venta bruta en Steam en su vida | mediana ${MED}, muy dispersa | La mediana de 2026 se estima entre 249 y 1.728 USD según quién la mida (Gamalytic, GameDiscoverCo) |

Fuentes: [Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026), [App Ad Revenue](https://www.appadrevenue.com/guides/mobile-ad-ecpm-benchmarks), [GameDiscoverCo](https://newsletter.gamediscover.co/p/revealed-the-top-new-pcconsole-games), [Gamalytic](https://gamalytic.com/).

**Para mejorarla:** a los dos meses de publicar, cambia los supuestos propios en \`tools/simulacion.mjs\` por tus datos reales y vuelve a correrla.
`); console.log(Object.entries(res).map(([n, r]) => `${n}: ${p(r.ingresos)} | gasto ${f(r.gastos)} | ${pct(r.recupera)}`).join('\n'));
