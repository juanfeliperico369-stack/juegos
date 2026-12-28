// PIANOLA · el rollo de papel trae obras de dominio público; cada nota mal tocada rasga el papel y la música pierde brillo.
'use strict';
A.ROLLOS = [ // [nombre, pulsos por minuto, notas «nota octava duración»] · melodías de dominio público, escritas aquí de oído
  ['Ah! vous dirai-je, maman', 104, 'c4 c4 g4 g4 a4 a4 g4:2 f4 f4 e4 e4 d4 d4 c4:2 g4 g4 f4 f4 e4 e4 d4:2 g4 g4 f4 f4 e4 e4 d4:2 c4 c4 g4 g4 a4 a4 g4:2 f4 f4 e4 e4 d4 d4 c4:2'],
  ['Beethoven · An die Freude', 112, 'e4 e4 f4 g4 g4 f4 e4 d4 c4 c4 d4 e4 e4:1.5 d4:.5 d4:2 e4 e4 f4 g4 g4 f4 e4 d4 c4 c4 d4 e4 d4:1.5 c4:.5 c4:2 d4 d4 e4 c4 d4 e4:.5 f4:.5 e4 c4 d4 e4:.5 f4:.5 e4 d4 c4 d4 g3:2 e4 e4 f4 g4 g4 f4 e4 d4 c4 c4 d4 e4 d4:1.5 c4:.5 c4:2'],
  ['Petzold · Menuett', 116, 'd5 g4:.5 a4:.5 b4:.5 c5:.5 d5 g4 g4 e5 c5:.5 d5:.5 e5:.5 f#5:.5 g5 g4 g4 c5 d5:.5 c5:.5 b4:.5 a4:.5 b4 c5:.5 b4:.5 a4:.5 g4:.5 f#4 g4:.5 a4:.5 b4:.5 g4:.5 a4:3 d5 g4:.5 a4:.5 b4:.5 c5:.5 d5 g4 g4 e5 c5:.5 d5:.5 e5:.5 f#5:.5 g5 g4 g4 c5 d5:.5 c5:.5 b4:.5 a4:.5 b4 c5:.5 b4:.5 a4:.5 g4:.5 a4 b4:.5 a4:.5 g4:.5 f#4:.5 g4:3'],
  ['Pachelbel · Canon', 84, 'f#5 e5 d5 c#5 b4 a4 b4 c#5 d5 c#5 b4 a4 g4 f#4 g4 e4 d4:.5 f#4:.5 a4:.5 g4:.5 f#4:.5 d4:.5 f#4:.5 e4:.5 d4:.5 b3:.5 d4:.5 a4:.5 g4:.5 b4:.5 a4:.5 g4:.5 f#4:.5 d4:.5 e4:.5 c#5:.5 d5:.5 f#5:.5 a5:.5 a4:.5 b4:.5 g4:.5 a4:.5 f#4:.5 d4:.5 d5:.5 d5:.75 c#5:.25'],
  ['Greensleeves', 132, 'a4 c5:2 d5 e5:1.5 f5:.5 e5 d5:2 b4 g4:1.5 a4:.5 b4 c5:2 a4 a4:1.5 g#4:.5 a4 b4:2 g#4 e4:2 a4 c5:2 d5 e5:1.5 f5:.5 e5 d5:2 b4 g4:1.5 a4:.5 b4 c5:1.5 b4:.5 a4 g#4:1.5 f#4:.5 g#4 a4:3 g5:3 g5:1.5 f#5:.5 e5 d5:2 b4 g4:1.5 a4:.5 b4 c5:2 a4 a4:1.5 g#4:.5 a4 b4 g#4 e4 a4:3'],
  ['Beethoven · Für Elise', 138, 'e5:.5 d#5:.5 e5:.5 d#5:.5 e5:.5 b4:.5 d5:.5 c5:.5 a4 c4:.5 e4:.5 a4:.5 b4 e4:.5 g#4:.5 b4:.5 c5 e4:.5 e5:.5 d#5:.5 e5:.5 d#5:.5 e5:.5 b4:.5 d5:.5 c5:.5 a4 c4:.5 e4:.5 a4:.5 b4 e4:.5 c5:.5 b4:.5 a4:1.5 b4:.5 c5:.5 d5:.5 e5:1.5 g4:.5 f5:.5 e5:.5 d5:1.5 f4:.5 e5:.5 d5:.5 c5:1.5 e4:.5 d5:.5 c5:.5 b4 e4:.5 e5:.5 e4:.5 e5:.5'],
  ['Grieg · I Dovregubbens hall', 138, 'b3:.5 c#4:.5 d4:.5 e4:.5 f#4:.5 d4:.5 f#4 f4:.5 c#4:.5 f4 e4:.5 c4:.5 e4 b3:.5 c#4:.5 d4:.5 e4:.5 f#4:.5 d4:.5 f#4:.5 b4:.5 a4:.5 f#4:.5 d4:.5 f#4:.5 a4:2 f#4:.5 g#4:.5 a#4:.5 b4:.5 c#5:.5 a#4:.5 c#5 d5:.5 a#4:.5 d5 c#5:.5 a#4:.5 c#5 f#4:.5 g#4:.5 a#4:.5 b4:.5 c#5:.5 a#4:.5 c#5 d5:.5 a#4:.5 d5 c#5:2'],
  ['Joplin · The Entertainer', 150, 'd4:.5 d#4:.5 e4:.5 c5 e4:.5 c5 e4:.5 c5:2 c5:.5 d5:.5 d#5:.5 e5:.5 c5:.5 d5:.5 e5 b4:.5 d5 c5:2 d4:.5 d#4:.5 e4:.5 c5 e4:.5 c5 e4:.5 c5:2 a4:.5 g4:.5 f#4:.5 a4:.5 c5:.5 e5 d5:.5 c5:.5 a4:.5 d5:2 d4:.5 d#4:.5 e4:.5 c5 e4:.5 c5 e4:.5 c5:2 c5:.5 d5:.5 d#5:.5 e5:.5 c5:.5 d5:.5 e5 b4:.5 d5 c5:2'],
];
A.leeRollo = (s) => s.split(' ').map(n => { const [, l, k, o, d] = n.match(/^([a-g])(#?)(\d)(?::([\d.]+))?$/); return [{ c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[l] + (k ? 1 : 0) + 12 * (+o + 1), +(d || 1)]; });
A.juego({
  id: 'pianola', pad: { 2: 'izq', 0: 'aba', 3: 'arr', 1: 'der', 5: '' }, sala: 2, tipo: 'lienzo', w: 360, h: 560, max: 1, lan: 'marcas', meta: (d) => 220 + d * 110, mandos: null,
  iniciar(c) {
    const az = c.azar, MAXR = c.ayuda ? 6 : 3, LIN = 452, tr = [0.4, 0.55, 0.7, 0.8, 0.9, 1, 1.08, 1.16, 1.24, 1.32][c.dif - 1]; let ras = MAXR, k = c.opc.rollo ?? (c.dif < 4 ? az.ent(3) : az.ent(A.ROLLOS.length)), cam = 0, sig = 0, notas = [], alto = 0, vuelta = 0, marcha = false, racha = 0, golpes = [], luz = [0, 0, 0, 0], ppm = 100;
    const cargaR = () => { const [nom, p, s] = A.ROLLOS[k % A.ROLLOS.length]; ppm = p; const l = A.leeRollo(s); let y = 0, ant = -1, mAnt = 0, car = 1; notas = l.map(([m, d], i) => { car = i === 0 ? 1 : m === mAnt ? (car + 1 + (i % 2)) % 4 : lim(car + Math.sign(m - mAnt) * (Math.abs(m - mAnt) > 4 ? 2 : 1), -1, 4); if (car < 0) car = 1 + az.ent(3); if (car > 3) car = az.ent(3); if (car === ant) car = (car + 1) % 4; ant = car; mAnt = m; const q = { m, d, y, car, ok: 0 }; y += Math.max(0.5, d); return q; }); alto = y; sig = 0; cam = -4.2; c.pie(nom); };
    cargaR(); c.vidas(ras, MAXR);
    const ALT = 92, yDe = (n) => LIN - (n.y - cam) * ALT, vel = () => ppm / 60 * tr * (1 + vuelta * 0.12);
    const falla = (car) => { ras--; racha = 0; c.vidas(ras, MAXR); c.son('mal'); c.vibra(50); golpes.push({ car, t: 0.4, mal: true }); if (Son.filtro) Son.filtro.frequency.value = 1400 + 2500 * ras / MAXR; if (ras <= 0) c.fin({ gana: false }); };
    const da = (car) => { if (!marcha) { marcha = true; } const n = notas[sig]; luz[car] = 0.12; if (!n) return; const y = yDe(n); if (y < -10) return; if (n.car !== car) return falla(car); n.ok = 1; sig++; racha++; const pre = Math.abs(y - LIN) < 42; if (Son.x) Son.tecla(n.m, Son.x.currentTime, n.d * 0.5 / tr, 0.34); if (Son.x && Math.floor(n.y) % 2 === 0) Son.tecla(n.m - 24 + (n.m % 12 > 6 ? -3 : 0), Son.x.currentTime, 0.7, 0.14); c.suma((pre ? 10 : 6) + Math.min(10, racha >> 3)); golpes.push({ car, t: 0.35, y, pre }); if (sig >= notas.length) { vuelta++; k++; c.suma(60); c.son('campana'); cargaR(); } };
    const Q = { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3, Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 };
    return {
      cruda(code) { if (code in Q) { da(Q[code]); return true; } }, tecla(j, a, ab) { if (!ab) return; const i = ['izq', 'aba', 'arr', 'der'].indexOf(a); if (i >= 0) da(i); }, toca(x, y, f) { if (f === 'baja') da(lim((x / 90) | 0, 0, 3)); },
      cerrar() { if (Son.filtro) Son.filtro.frequency.value = 9000; Son.volumen(); },
      paso(dt) { if (Son.x && Son.reloj) Son.calla(); golpes.forEach(q => q.t -= dt); golpes = golpes.filter(q => q.t > 0); luz = luz.map(v => Math.max(0, v - dt)); if (!marcha) { const n = notas[0]; if (yDe(n) < LIN - 20) cam += dt * 5; return; } cam += dt * vel(); const n = notas[sig]; if (n && yDe(n) - Math.max(0.5, n.d) * ALT * 0.5 > 548) { n.ok = -1; sig++; falla(n.car); } },
      pinta(g) {
        const p = c.pal; Tinta.fondo(g, 360, 560, { ...p, p: p.c }); for (let i = 1; i < 4; i++) Tinta.linea(g, [[i * 90, 0], [i * 90, 560]], 2, p.p); luz.forEach((v, i) => { if (v) { g.globalAlpha = v * 5; g.fillStyle = p.p; g.fillRect(i * 90, 0, 90, 560); g.globalAlpha = 1; } });
        const off = (cam * ALT) % 23; for (let y = off - 23; y < 560; y += 23) { g.fillStyle = p.t; g.beginPath(); g.arc(5, y, 2.6, 0, TAU); g.arc(355, y, 2.6, 0, TAU); g.fill(); }
        Tinta.linea(g, [[0, LIN], [360, LIN]], 3, p.a); for (let i = 0; i < 4; i++) Tinta.bola(g, i * 90 + 45, LIN, 7, luz[i] ? p.a : p.c, p.t, 3);
        for (let i = Math.max(0, sig - 3); i < notas.length; i++) { const n = notas[i], y = yDe(n), h = Math.max(0.5, n.d) * ALT - 7; if (y - h > 570) continue; if (y < -20) break; if (n.ok === 1) { g.globalAlpha = 0.18; } Tinta.caja(g, n.car * 90 + 10, y - h + 22, 70, h, n.ok < 0 ? p.a : i === sig ? p.b : p.t, p.t, 4, 0); g.globalAlpha = 1; }
        for (const q of golpes) { const x = q.car * 90 + 45; if (q.mal) { const z = Array.from({ length: 9 }, (_, i) => [x - 40 + i * 10, 300 + (i % 2 ? 16 : -16)]); Tinta.linea(g, z, 6, p.a); } else if (q.pre) for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = 26 + (0.35 - q.t) * 90; Tinta.linea(g, [[x + Math.cos(a) * r, LIN + Math.sin(a) * r], [x + Math.cos(a) * (r + 9), LIN + Math.sin(a) * (r + 9)]], 3, p.b); } }
        for (let i = 0; i < MAXR - ras; i++) { const y = 90 + i * 74, z = [[360, y]]; for (let k2 = 0; k2 < 6; k2++) z.push([344 - k2 * 9, y + (k2 % 2 ? 11 : -9)]); Tinta.linea(g, z, 4, p.t); }
      },
    };
  },
});
