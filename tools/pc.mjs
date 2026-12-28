#!/usr/bin/env node
// Empaqueta para Windows, Mac y Linux con Electron. Uso: node tools/pc.mjs [win|mac|macintel|linux …] [--canal pc|premium]
//   pc = descarga gratis de la página · premium = tiendas pagas. Los ejecutables no van firmados: la firma la pone el autor.
import { execFileSync as run } from 'node:child_process'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { existsSync, mkdirSync, rmSync, cpSync, writeFileSync, readFileSync, renameSync, readdirSync, statSync } from 'node:fs';
import { construye } from './construir.mjs';
const R = fileURLToPath(new URL('..', import.meta.url)), EV = process.env.ELECTRON_VERSION || '38.2.0', a = process.argv.slice(2), canal = a.includes('premium') ? 'premium' : 'pc', VER = JSON.parse(readFileSync(R + 'package.json', 'utf8')).version, N = 'Archivo de Juegos', X = 'ArchivoDeJuegos', W = R + 'dist/pc-trabajo/', OUT = R + 'dist/pc/';
const P = { win: ['win32-x64', 'Windows'], mac: ['darwin-arm64', 'Mac-Apple'], macintel: ['darwin-x64', 'Mac-Intel'], linux: ['linux-x64', 'Linux'] }, pide = a.filter(k => P[k]); mkdirSync(W, { recursive: true }); mkdirSync(OUT, { recursive: true });
const MAIN = `// El juego es local: no se abre otra página adentro, los enlaces salen al navegador y la red queda cerrada (salvo la conexión directa entre dos equipos).
const { app, BrowserWindow, shell, session, Menu } = require('electron'), path = require('path');
app.whenReady().then(() => {
  Menu.setApplicationMenu(null); const S = session.defaultSession;
  S.setPermissionRequestHandler((w, p, cb) => cb(['media', 'fullscreen', 'clipboard-sanitized-write'].includes(p)));
  S.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (d, cb) => cb({ cancel: true }));
  const w = new BrowserWindow({ width: 1280, height: 800, minWidth: 420, minHeight: 480, backgroundColor: '#151b26', title: '${N}', icon: path.join(__dirname, 'icono.png'), webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
  w.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\\/\\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  w.webContents.on('will-navigate', e => e.preventDefault());
  w.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') w.setFullScreen(!w.isFullScreen()); });
  w.loadFile(path.join(__dirname, 'index.html'));
  if (process.argv.includes('--prueba')) w.webContents.once('did-finish-load', async () => { console.log('PRUEBA', await w.webContents.executeJavaScript('document.querySelectorAll(".maq").length')); app.quit(); });
});
app.on('window-all-closed', () => app.quit());
`;
const app = (d) => { mkdirSync(d, { recursive: true }); writeFileSync(d + '/index.html', construye(canal)); cpSync(R + 'assets/icono-512.png', d + '/icono.png'); cpSync(R + 'LICENSE', d + '/LICENSE.txt'); writeFileSync(d + '/main.js', MAIN); writeFileSync(d + '/package.json', JSON.stringify({ name: 'archivo-de-juegos', productName: N, version: VER, main: 'main.js' })); };
const idiomas = (d) => existsSync(d) && readdirSync(d).forEach(f => { if (!/^(es|es-419|en-US|pt-BR|fr|it|ru|ja|zh-CN|hi)\.pak$/.test(f)) rmSync(d + '/' + f); });
const icns = () => { const b = readFileSync(R + 'assets/icono-512.png'), h = (t, n) => { const q = Buffer.alloc(8); q.write(t, 0, 'latin1'); q.writeUInt32BE(n, 4); return q; }; return Buffer.concat([h('icns', b.length + 16), h('ic09', b.length + 8), b]); };
for (const k of pide.length ? pide : Object.keys(P)) {
  const [plat, label] = P[k], zip = W + `electron-v${EV}-${plat}.zip`, D = W + k, B = `${D}/${N}`, base = `https://github.com/electron/electron/releases/download/v${EV}/`, sums = W + `SHASUMS-${EV}.txt`;
  if (!existsSync(zip)) run('curl', ['-fsSL', '-m', '280', '-o', zip, `${base}electron-v${EV}-${plat}.zip`]); if (!existsSync(sums)) run('curl', ['-fsSL', '-m', '60', '-o', sums, base + 'SHASUMS256.txt']);
  if (!readFileSync(sums, 'utf8').includes(createHash('sha256').update(readFileSync(zip)).digest('hex'))) throw new Error('La huella oficial de Electron no coincide: ' + plat);
  rmSync(D, { recursive: true, force: true }); mkdirSync(B, { recursive: true }); run('unzip', ['-q', zip, '-d', B]);
  if (k.startsWith('mac')) {
    const M = `${B}/${N}.app`; renameSync(B + '/Electron.app', M); const C = M + '/Contents'; app(C + '/Resources/app'); rmSync(C + '/Resources/default_app.asar', { force: true }); writeFileSync(C + '/Resources/electron.icns', icns());
    let pl = readFileSync(C + '/Info.plist', 'utf8'); for (const [q, v] of [['CFBundleDisplayName', N], ['CFBundleName', N], ['CFBundleIdentifier', 'com.onezero.archivo'], ['CFBundleShortVersionString', VER], ['CFBundleVersion', VER]]) pl = pl.replace(new RegExp(`(<key>${q}</key>\\s*<string>)[^<]*`), '$1' + v); writeFileSync(C + '/Info.plist', pl);
    if (process.platform === 'darwin') run('codesign', ['--force', '--deep', '-s', '-', M]); else console.log('  Mac sin firma: ármalo en un Mac (el workflow lo hace) para que abra en chip Apple');
  } else {
    app(B + '/resources/app'); rmSync(B + '/resources/default_app.asar', { force: true }); idiomas(B + '/locales');
    if (k === 'win') renameSync(B + '/electron.exe', `${B}/${X}.exe`); else { renameSync(B + '/electron', `${B}/${X}`); writeFileSync(B + '/jugar.sh', `#!/bin/sh\n# Si el sistema no permite el aislamiento de Chromium a programas descargados, usa el modo compatible.\ncd "$(dirname "$0")"\n[ "$(cat /proc/sys/kernel/apparmor_restrict_unprivileged_userns 2>/dev/null)" = "1" ] && exec ./${X} --no-sandbox "$@"\nexec ./${X} "$@"\n`); run('chmod', ['755', B + '/jugar.sh']); }
  }
  writeFileSync(B + '/LEEME.txt', `ARCHIVO DE JUEGOS ${VER}\nOne Zero · Infinite Tree\n\nWindows: abre ${X}.exe. Si aparece SmartScreen: Más información > Ejecutar de todas formas.\nMac: clic derecho en la app > Abrir. Si no abre: Ajustes del Sistema > Privacidad y seguridad > Abrir de todos modos.\nLinux: ejecuta ./jugar.sh\n\nFunciona sin internet. F11 pone pantalla completa. Tu partida queda en este equipo: guárdala desde Ajustes.\n`);
  const o = `${OUT}${X}-${canal === 'premium' ? 'premium-' : ''}${VER}-${label}.zip`; rmSync(o, { force: true }); run('zip', ['-q', '-r', '-y', o, N], { cwd: D }); console.log(o.replace(R, ''), (statSync(o).size / 1048576).toFixed(0) + ' MB', createHash('sha256').update(readFileSync(o)).digest('hex'));
}
