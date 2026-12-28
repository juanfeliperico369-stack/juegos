#!/usr/bin/env node
// Arma el juego entero en un solo HTML sin internet. Uso: node tools/construir.mjs [--canal web|tienda|premium|pc]
import { readFileSync as lee, writeFileSync as pon, mkdirSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { leeTextos, leeHistoria } from './textos.mjs';
const R = fileURLToPath(new URL('..', import.meta.url)), L = (p) => lee(R + p, 'utf8'), arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
export const ORDEN = ['nucleo', 'config', 'tinta', 'sonido', 'marco', 'motor-ajedrez', 'mando', 'lan', 'cosas', 'casos', ...readdirSync(R + 'src/juegos').filter(f => f.endsWith('.js')).sort().map(f => 'juegos/' + f.slice(0, -3)), 'historia', 'app'];
export function construye(canal = 'web') {
  const v = JSON.parse(L('package.json')).version, letra = (f, n, p) => `@font-face{font-family:${n};font-weight:${p};font-display:block;src:url(data:font/woff2;base64,${lee(R + 'src/letras/' + f).toString('base64')}) format("woff2")}`;
  const letras = letra('titulo-900.woff2', 'Titulo', 900) + letra('texto-400.woff2', 'Texto', 400) + letra('texto-700.woff2', 'Texto', 700);
  const datos = `A.txt=${JSON.stringify(leeTextos(R))};A.hist=${JSON.stringify(leeHistoria(R))};`;
  // Cada archivo va en su propio bloque para que sus constantes no choquen; los que definen lo compartido van sueltos.
  const sueltos = new Set(['nucleo', 'config', 'tinta', 'sonido', 'marco', 'motor-ajedrez']), js = ORDEN.map(f => { const s = L(`src/${f}.js`).replace("'use strict';\n", '').replaceAll('__VERSION__', v).replaceAll('__CANAL__', canal); return `/* ${f} */\n` + (sueltos.has(f) ? s : `{\n${s}\n}`); });
  const guion = [L('src/terceros/qrcode.min.js'), L('src/terceros/jsQR.min.js'), `'use strict';`, ...js.slice(0, 1), datos, ...js.slice(1), ...(canal === 'prueba' ? ['window.A=A;window.T=T'] : [])].join('\n;\n').replace(/<\/script/gi, '<\\/script');
  const pwa = canal === 'web' ? '<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icono-192.png"><link rel="apple-touch-icon" href="icono-192.png"><meta property="og:title" content="Archivo de Juegos"><meta property="og:description" content="Viaja por la historia de los videojuegos jugándola."><meta property="og:image" content="https://juanfeliperico369-stack.github.io/juegos/portada.png">' : '';
  return L('src/index.html').replace('/*ESTILOS*/', () => L('src/estilos.css').replace('/*LETRAS*/', letras)).replace('<!--PWA-->', pwa).replace('/*GUION*/', () => `(()=>{${guion}\n})();`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const canal = arg('canal', 'web'), h = construye(canal); mkdirSync(R + 'dist', { recursive: true }); pon(R + `dist/archivo-de-juegos-${canal}.html`, h);
  if (canal === 'web') {
    pon(R + 'index.html', h); const m = createHash('sha256').update(h).digest('hex').slice(0, 10);
    pon(R + 'manifest.webmanifest', JSON.stringify({ name: 'Archivo de Juegos', short_name: 'Archivo', description: 'La historia de los videojuegos, jugada.', start_url: './', scope: './', display: 'standalone', orientation: 'any', background_color: '#e6eaed', theme_color: '#151b26', lang: 'es', categories: ['games', 'education'], icons: [192, 512].map(n => ({ src: `icono-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose: 'any maskable' })) }, null, 1));
    pon(R + 'sw.js', `// Guarda el juego para que abra sin internet. Generado por tools/construir.mjs\nconst C='archivo-${m}',L=['./','manifest.webmanifest','icono-192.png'];\nself.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(L)).then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('archivo-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));\nself.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const raiz=new URL('./',location).pathname;if(u.pathname!==raiz&&u.pathname!==raiz+'index.html'&&!L.some(x=>u.pathname===raiz+x))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const q=r.clone();caches.open(C).then(c=>c.put(e.request,q))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});\n`);
    for (const n of ['icono-192.png', 'icono-512.png', 'portada.png']) if (existsSync(R + 'assets/' + n)) copyFileSync(R + 'assets/' + n, R + n);
  }
  console.log(`${canal}: ${(Buffer.byteLength(h) / 1024).toFixed(0)} KB`);
}
