// FAROLES · un laberinto nuevo cada vez, sin callejones sin salida. Caminar lo enciende y las sombras van más lento por donde hay luz.
'use strict';
A.laberinto = (az) => { // mitad izquierda por camino al azar, espejo a la derecha y después se abren los callejones
  const W = 15, H = 19, m = Array.from({ length: H }, () => Array(W).fill(1)), abre = (x, y) => { m[y][x] = 0; m[y][W - 1 - x] = 0; }, vis = new Set(['7,9']), pila = [[7, 9]]; abre(7, 9);
  while (pila.length) { const [x, y] = pila[pila.length - 1], v = az.baraja([[2, 0], [-2, 0], [0, 2], [0, -2]]).find(([a, b]) => x + a > 0 && x + a <= 7 && y + b > 0 && y + b < H && !vis.has(`${x + a},${y + b}`)); if (!v) { pila.pop(); continue; } abre(x + v[0] / 2, y + v[1] / 2); abre(x + v[0], y + v[1]); vis.add(`${x + v[0]},${y + v[1]}`); pila.push([x + v[0], y + v[1]]); }
  for (let y = 1; y < H; y += 2) for (let x = 1; x <= 7; x += 2) { const s = [[1, 0], [-1, 0], [0, 1], [0, -1]]; if (s.filter(([a, b]) => !m[y + b][x + a]).length > 1) continue; const o = az.baraja(s.filter(([a, b]) => m[y + b][x + a] && x + a > 0 && x + a < W - 1 && y + b > 0 && y + b < H - 1)); if (o[0]) abre(x + o[0][0], y + o[0][1]); }
  return m;
};
A.juego({
  id: 'faroles', sala: 6, tipo: 'lienzo', w: 360, h: 480, max: 1, lan: 'marcas', meta: (d) => 350 + d * 150, mandos: [['izq', '◀'], ['arr', '▲'], ['aba', '▼'], ['der', '▶']],
  iniciar(c) {
    const az = c.azar, Z = 24, OY = 12, W = 15, H = 19, MAXV = c.ayuda ? 5 : 3, DD = [[1, 0], [0, 1], [-1, 0], [0, -1]]; let vid = MAXV, niv = 0, m, luz, grandes, faltan, yo, som, dest = 0, combo = 0, espera = 1, sig = null, hist = [];
    const lib = (x, y) => m[y]?.[x] === 0, fila = () => { yo = { x: 7, y: 15, px: 7, py: 15, d: -1, k: 0 }; som.forEach((s, i) => Object.assign(s, { x: [7, 1, 13, 7][i], y: [1, 1, 1, 9][i], d: 0, k: 0, casa: i * 1.6 })); som.forEach(s => { s.px = s.x; s.py = s.y; }); sig = null; espera = 1.1; };
    const arma = () => { niv++; m = A.laberinto(az); luz = m.map(f => f.map(() => 0)); faltan = m.flat().filter(v => !v).length; grandes = [[1, 1], [13, 1], [1, 17], [13, 17]].map(([x, y]) => ({ x, y, on: 1 })); som = Array.from({ length: Math.min(4, 1 + Math.ceil((c.dif + niv - 1) / 3)) }, (_, i) => ({ i })); dest = 0; fila(); if (!lib(7, 15)) { yo.x = yo.px = 7; } enciende(7, 15); };
    const enciende = (x, y) => { if (!luz[y][x]) { luz[y][x] = 1; faltan--; c.suma(2); if (faltan % 3 === 0) c.son('toque'); } const q = grandes.find(o => o.on && o.x === x && o.y === y); if (q) { q.on = 0; dest = 6 - c.dif * 0.25; combo = 0; c.son('campana'); c.suma(10); } if (faltan <= 0) { c.son('gana'); c.suma(100); c.pie(T('fa.listo', { n: niv })); arma(); } }; som = []; arma(); c.vidas(vid, MAXV);
    const avanza = (o, v, elige) => { o.k += v; while (o.k >= 1) { o.k -= 1; o.px = o.x; o.py = o.y; elige(o); if (o.d < 0) { o.k = 0; return; } o.x += DD[o.d][0]; o.y += DD[o.d][1]; } };
    const eligeS = (s) => { const ops = [0, 1, 2, 3].filter(d => lib(s.x + DD[d][0], s.y + DD[d][1])), sinV = ops.filter(d => d !== (s.d + 2) % 4), l = sinV.length ? sinV : ops; let [tx, ty] = [yo.x, yo.y]; const lej = Math.abs(s.x - yo.x) + Math.abs(s.y - yo.y);
      if (s.i === 1 && yo.d >= 0) { tx += DD[yo.d][0] * 4; ty += DD[yo.d][1] * 4; } else if (s.i === 2) { const q = grandes.find(o => o.on); if (q && lej > 6) [tx, ty] = [q.x, q.y]; } else if (s.i === 3 && lej < 6) [tx, ty] = [14 - yo.x, 18 - yo.y];
      if (dest > 0) [tx, ty] = [yo.x < 7 ? 13 : 1, yo.y < 9 ? 17 : 1]; s.d = az() < 0.28 - c.dif * 0.02 ? az.de(l) : l.slice().sort((a, b) => Math.hypot(s.x + DD[a][0] - tx, s.y + DD[a][1] - ty) - Math.hypot(s.x + DD[b][0] - tx, s.y + DD[b][1] - ty))[0]; };
    const pos = (o) => [mezcla(o.px, o.x, o.d < 0 ? 1 : o.k) * Z + 12, mezcla(o.py, o.y, o.d < 0 ? 1 : o.k) * Z + 12 + OY], pide = (a) => { const d = { der: 0, aba: 1, izq: 2, arr: 3 }[a]; if (d == null) return; sig = d; if (yo.d >= 0 && d === (yo.d + 2) % 4) { [yo.x, yo.y, yo.px, yo.py] = [yo.px, yo.py, yo.x, yo.y]; yo.k = 1 - yo.k; yo.d = d; } };
    const des = A.desliza(pide);
    return {
      tecla(j, a, ab) { if (ab) pide(a); }, toca: des,
      paso(dt) {
        if ((espera -= dt) > 0) return; dest = Math.max(0, dest - dt); const ant = yo.x + yo.y * 99; const eligeYo = (o) => { enciende(o.x, o.y); if (sig != null && lib(o.x + DD[sig][0], o.y + DD[sig][1])) o.d = sig; if (o.d >= 0 && !lib(o.x + DD[o.d][0], o.y + DD[o.d][1])) o.d = -1; };
        if (yo.d < 0) { if (sig != null && lib(yo.x + DD[sig][0], yo.y + DD[sig][1])) { yo.k = 1; avanza(yo, 0, eligeYo); } } else avanza(yo, dt * 5.6, eligeYo); void ant;
        for (const s of som) { if ((s.casa -= dt) > 0) continue; avanza(s, dt * (3.5 + c.dif * 0.2 + niv * 0.12) * (dest > 0 ? 0.55 : luz[s.y][s.x] ? 0.76 : 1), eligeS); const [a, b] = pos(s), [x, y] = pos(yo); if (Math.hypot(a - x, b - y) < 15) { if (dest > 0) { combo++; c.suma(40 * combo); c.son('bien'); Object.assign(s, { x: 7, y: 9, px: 7, py: 9, k: 0, casa: 3 }); } else { vid--; c.vidas(vid, MAXV); c.son('golpe'); c.vibra(70); if (vid <= 0) c.fin({ gana: false }); else fila(); return; } } }
        hist.push(pos(yo)); if (hist.length > 30) hist.shift();
      },
      pinta(g) {
        const p = c.pal; g.fillStyle = '#17140f'; g.fillRect(0, 0, 360, 480); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (m[y][x]) continue; g.fillStyle = luz[y][x] ? '#f1b545' : '#3a342b'; g.fillRect(x * Z - 0.5, y * Z + OY - 0.5, Z + 1, Z + 1); if (!luz[y][x]) { g.fillStyle = '#6d6150'; g.fillRect(x * Z + 10, y * Z + OY + 10, 4, 4); } }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y][x]) { const q = [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]], X = x * Z, Y = y * Z + OY, L = [[X, Y, X + Z, Y], [X + Z, Y, X + Z, Y + Z], [X, Y + Z, X + Z, Y + Z], [X, Y, X, Y + Z]]; q.forEach(([a, b], i) => { if (lib(a, b)) Tinta.linea(g, [[L[i][0], L[i][1]], [L[i][2], L[i][3]]], 4, p.c); }); }
        for (const q of grandes) if (q.on) { const r = 7 + Math.sin(c.t * 5) * 1.5; Tinta.bola(g, q.x * Z + 12, q.y * Z + 12 + OY, r, '#fff3c4', p.a, 3); }
        for (const s of som) { if (s.casa > 0 && s.casa % 0.4 < 0.2) continue; const [x, y] = pos(s), hu = dest > 0, co = hu ? '#8fb7d9' : ['#1c1430', '#3b1230', '#0f2f35', '#2a2a12'][s.i], z = Array.from({ length: 7 }, (_, i) => [x - 11 + i * 22 / 6, y + (i % 2 ? 6 : 12) + Math.sin(c.t * 9 + i) * 1.5]); g.beginPath(); g.moveTo(x - 11, y); g.arc(x, y - 1, 11, Math.PI, 0); z.reverse().forEach(q => g.lineTo(...q)); g.closePath(); g.fillStyle = co; g.fill(); g.lineWidth = 2.5; g.strokeStyle = hu && dest < 1.6 && c.t % 0.3 < 0.15 ? p.a : '#f3ead8'; g.stroke(); Tinta.bola(g, x - 4, y - 2, 2.6, '#f3ead8', p.t, 0); Tinta.bola(g, x + 4, y - 2, 2.6, '#f3ead8', p.t, 0); if (!hu) for (let i = 0; i <= s.i; i++) { g.fillStyle = p.a; g.fillRect(x - 5 + i * 3.6, y + 4, 2, 2); } }
        const [x, y] = pos(yo), d = yo.d < 0 ? 0 : yo.d; g.globalAlpha = 0.25; Tinta.bola(g, x, y, 20 + Math.sin(c.t * 8) * 2, '#ffe38a', p.t, 0); g.globalAlpha = 1; Tinta.bola(g, x, y - 3, 8.5, '#f3ead8', p.t, 3); Tinta.mancha(g, [[x - 7, y + 4], [x + 7, y + 4], [x + 9, y + 12], [x - 9, y + 12]], p.a, p.t, 2.5, 0); Tinta.bola(g, x + DD[d][0] * 3 - 2, y - 3 + DD[d][1] * 3, 1.4, p.t, p.t, 0); Tinta.bola(g, x + DD[d][0] * 3 + 3, y - 3 + DD[d][1] * 3, 1.4, p.t, p.t, 0);
        if (espera > 0) Tinta.letra(g, T('listos'), 180, 246, 34, '#fff3c4');
      },
    };
  },
});
