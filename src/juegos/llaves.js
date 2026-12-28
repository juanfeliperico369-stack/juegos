// TRES LLAVES · castillo armado al azar que siempre tiene salida. Solo cabe una cosa en las manos, como en 1980.
'use strict';
A.castillo = (n, az) => {
  for (let v = 0; ; v++) {
    const T_ = n * n, k = (x, y) => x + y * n, ari = {}, vis = new Set([0]), pila = [0], vec = (i) => [[i % n + 1, (i / n | 0)], [i % n - 1, (i / n | 0)], [i % n, (i / n | 0) + 1], [i % n, (i / n | 0) - 1]].filter(([x, y]) => x >= 0 && y >= 0 && x < n && y < n).map(([x, y]) => k(x, y));
    for (let i = 0; i < T_; i++) ari[i] = [];
    while (pila.length) { const i = pila[pila.length - 1], l = vec(i).filter(j => !vis.has(j)); if (!l.length) { pila.pop(); continue; } const j = az.de(l); vis.add(j); ari[i].push(j); ari[j].push(i); pila.push(j); }
    const camino = (a) => { const de = { [a]: -1 }, c = [a]; let u = a; while (c.length) { u = c.shift(); for (const j of ari[u]) if (!(j in de)) { de[j] = u; c.push(j); } } const r = []; for (let q = u; q >= 0; q = de[q]) r.unshift(q); return r; };
    const lar = camino(camino(0).pop()); if (lar.length < 5 && v < 200) continue;
    const L = lar.length - 1, cor = [Math.max(0, Math.round(L * 0.25) - 1), Math.round(L * 0.55) - 1, L - 1].map((q, i) => Math.max(q, i)), cand = {}; cor.forEach((q, i) => { const a = lar[q], b = lar[q + 1]; cand[Math.min(a, b) + '-' + Math.max(a, b)] = i; });
    const cierra = (a, b) => cand[Math.min(a, b) + '-' + Math.max(a, b)], reg = {}; const col = [lar[0]]; reg[lar[0]] = 0; while (col.length) { const u = col.shift(); for (const j of ari[u]) if (!(j in reg)) { const z = cierra(u, j); reg[j] = z == null ? reg[u] : Math.max(reg[u], z + 1); col.push(j); } }
    const lug = [0, 1, 2].map(i => { const l = Object.keys(reg).map(Number).filter(s => reg[s] === i); const sin = l.filter(s => s !== lar[0]); return az.de(sin.length ? sin : l); });
    return { n, ari, cand: cierra, ini: lar[0], fin: lar[L], llaves: lug, reg, oscuro: new Set(az.baraja(Object.keys(reg).map(Number).filter(s => s !== lar[0])).slice(0, Math.floor(T_ / 5))) };
  }
};
A.juego({
  id: 'llaves', sala: 6, tipo: 'lienzo', w: 480, h: 480, max: 1, usa: ['izq', 'der', 'arr', 'aba', 'a'], mandos: [['izq', '◀'], ['arr', '▲'], ['aba', '▼'], ['der', '▶'], ['a', '✋']],
  iniciar(c) {
    const az = c.azar, n = c.dif < 4 ? 3 : c.dif < 8 ? 4 : 5, K = A.castillo(n, az), Z = 40, MAXV = c.ayuda ? 6 : 3, CL = ['#e0b020', '#2f7de0', '#d8412f'], FO = [0, 1, 2]; let sala = K.ini, vid = MAXV, yo = { x: 240, y: 300, d: 0 }, lleva = null, palo = null, inmune = 1.5, cond = 0, abiertas = new Set(), vistas = new Set([sala]), fin = false;
    const cosas = [...K.llaves.map((s, i) => ({ t: 'llave', i, s, x: 120, y: 120 })), { t: 'espada', s: K.ini, x: 350, y: 130 }, { t: 'cuaderno', s: K.fin, x: 240, y: 240 }];
    const punto = { t: 'punto', s: az.de([...K.oscuro].length ? [...K.oscuro] : [K.fin]), x: 404, y: 404 }; cosas.push(punto);
    const muros = {}; for (let s = 0; s < n * n; s++) { const l = []; if (s !== K.ini && s !== K.fin) for (let i = 0; i < 2 + az.ent(2); i++) { const x = 2 + az.ent(3), y = 2 + az.ent(3); for (const [a, b] of [[x, y], [11 - x, y], [x, 11 - y], [11 - x, 11 - y]]) if (!cosas.some(q => q.s === s && Math.abs(q.x - a * Z - 20) < 45 && Math.abs(q.y - b * Z - 20) < 45)) l.push([a, b]); } muros[s] = l; }
    const lej = Object.keys(K.reg).map(Number).filter(s => s !== K.ini && !K.ari[K.ini].includes(s)), drag = az.baraja(lej.length > 2 ? lej : Object.keys(K.reg).map(Number).filter(s => s !== K.ini)).slice(0, Math.min(5, 1 + Math.floor(c.dif / 2))).map((s, i) => ({ s, x: 360, y: 360, viva: true, i, sigue: 0 }));
    const lado = (s, d) => { const x = s % n + [1, 0, -1, 0][d], y = (s / n | 0) + [0, 1, 0, -1][d]; if (x < 0 || y < 0 || x >= n || y >= n) return -1; const j = x + y * n; return K.ari[s].includes(j) ? j : -1; };
    const cerrada = (a, b) => { const z = K.cand(a, b); return z != null && !abiertas.has(z) ? z : null; };
    const solido = (x, y, dr) => { const cx = Math.floor(x / Z), cy = Math.floor(y / Z); if (muros[sala].some(([a, b]) => a === cx && b === cy)) return true; if (cx > 0 && cx < 11 && cy > 0 && cy < 11) return false; const d = cx >= 11 ? 0 : cx <= 0 ? 2 : cy >= 11 ? 1 : 3, me = d % 2 ? cx === 5 || cx === 6 : cy === 5 || cy === 6; if (!me) return true; const j = lado(sala, d); if (j < 0 || dr) return true; const z = cerrada(sala, j); if (z == null) return false; if (lleva?.t === 'llave' && lleva.i === z) { abiertas.add(z); c.son('campana'); c.pie(T('ll.abre')); lleva.s = -9; lleva = null; return false; } if (cond <= 0) { c.pie(T('ll.cerrada')); c.son('pared'); cond = 1; } return true; };
    const anda = (o, dx, dy, r, dr) => { for (const [a, b] of [[dx, 0], [0, dy]]) if ((a || b) && ![[-r, -r], [r, -r], [-r, r], [r, r]].some(([p, q]) => solido(o.x + a + p, o.y + b + q, dr))) { o.x += a; o.y += b; } };
    const suelta = () => { if (!lleva) return; Object.assign(lleva, { s: sala, x: lim(yo.x - Math.cos(yo.d) * 34, 60, 420), y: lim(yo.y - Math.sin(yo.d) * 34, 60, 420), esp: 0.8 }); lleva = null; c.son('ficha'); };
    const usa = () => { if (lleva?.t === 'punto' && sala === K.ini && yo.y < 90) { cosas.splice(cosas.indexOf(punto), 1); lleva = null; A.secreto?.('punto'); c.son('gana'); return; } if (lleva) suelta(); };
    c.vidas(vid, MAXV); c.pie(T('ll.busca')); const joy = {};
    return {
      tecla(j, a, ab) { if (ab && a === 'a') usa(); },
      toca(x, y, f, id) { if (f === 'baja') { if (palo) return usa(); palo = { id, x, y, dx: 0, dy: 0, t: c.t }; } else if (palo?.id === id) { if (f === 'mueve') { palo.dx = x - palo.x; palo.dy = y - palo.y; const m = Math.hypot(palo.dx, palo.dy); if (m > 50) { palo.x += palo.dx * (1 - 50 / m); palo.y += palo.dy * (1 - 50 / m); } } else { if (c.t - palo.t < 0.2 && Math.hypot(palo.dx, palo.dy) < 8) usa(); palo = null; } } },
      paso(dt) {
        if (fin) return; cond -= dt; inmune -= dt; const k = c.abajo[0]; let vx = (k.der ? 1 : 0) - (k.izq ? 1 : 0), vy = (k.aba ? 1 : 0) - (k.arr ? 1 : 0); if (palo && Math.hypot(palo.dx, palo.dy) > 10) { vx = palo.dx; vy = palo.dy; } const m = Math.hypot(vx, vy); yo.mueve = m > 0;
        if (m) { yo.d = Math.atan2(vy, vx); anda(yo, vx / m * 158 * dt, vy / m * 158 * dt, 11); }
        let d = -1; if (yo.x > 466) d = 0; else if (yo.y > 466) d = 1; else if (yo.x < 14) d = 2; else if (yo.y < 14) d = 3;
        if (d >= 0) { const j = lado(sala, d), sig = drag.filter(q => q.viva && q.s === sala && Math.hypot(q.x - yo.x, q.y - yo.y) < 170); if (j >= 0) { sala = j; vistas.add(j); if (d === 0) yo.x = 20; if (d === 2) yo.x = 460; if (d === 1) yo.y = 20; if (d === 3) yo.y = 460; yo.ent = [yo.x, yo.y]; c.son('hoja'); sig.forEach(q => { q.s = j; q.x = yo.x; q.y = yo.y; q.sigue = 0.9; }); } }
        for (const q of cosas) { if (q === lleva || q.s !== sala) continue; if (q.esp > 0) { q.esp -= dt; continue; } if (Math.hypot(q.x - yo.x, q.y - yo.y) < 24) { if (q.t === 'cuaderno') { fin = true; c.fin({ gana: true, texto: T('ll.fin') }); return; } if (!lleva) { lleva = q; q.s = -1; c.son('bien'); c.pie(q.t === 'llave' ? T('ll.llave') : q.t === 'espada' ? T('ll.espada') : T('ll.punto')); } } }
        for (const q of drag) { if (!q.viva || q.s !== sala) continue; if ((q.sigue -= dt) > 0) continue; const a = Math.atan2(yo.y - q.y, yo.x - q.x), v = 62 + c.dif * 7, ax = q.x, ay = q.y; anda(q, Math.cos(a) * v * dt, Math.sin(a) * v * dt, 13, true); if (Math.abs(q.x - ax) + Math.abs(q.y - ay) < v * dt * 0.2) anda(q, Math.sin(a) * v * dt, -Math.cos(a) * v * dt, 13, true); const di = Math.hypot(q.x - yo.x, q.y - yo.y);
          if (lleva?.t === 'espada' && di < 46 && Math.abs(Math.atan2(Math.sin(a + Math.PI - yo.d), Math.cos(a + Math.PI - yo.d))) < 1) { q.viva = false; c.son('rompe'); c.vibra(30); c.pie(T('ll.vence')); } else if (di < 24 && inmune <= 0) { vid--; c.vidas(vid, MAXV); inmune = 2; c.son('golpe'); c.vibra(80); if (vid <= 0) { c.fin({ gana: false }); return; } if (yo.ent) [yo.x, yo.y] = yo.ent; q.x = 480 - q.x; q.y = 480 - q.y; if (solidoEn(q)) { q.x = 240; q.y = 200; } } }
      },
      pinta(g) {
        const p = c.pal, col = [p.c, '#d9c69a', '#b9cdb2', '#d6b3a4', '#b3c2cf'][sala % 5], osc = K.oscuro.has(sala); Tinta.fondo(g, 480, 480, { ...p, p: col }, 'll'); const mu = ['#6b4a2e', '#3f5a43', '#7a3b2c', '#3e4c5e', '#5c4a63'][(sala * 3) % 5];
        const bl = (x, y) => { g.fillStyle = mu; g.fillRect(x * Z, y * Z, Z, Z); g.lineWidth = 2.5; g.strokeStyle = p.t; g.strokeRect(x * Z + 1, y * Z + 1, Z - 2, Z - 2); Tinta.linea(g, [[x * Z + 8, y * Z + 12], [x * Z + 26, y * Z + 12]], 2, p.t); };
        for (let i = 0; i < 12; i++) for (const [x, y, d] of [[11, i, 0], [i, 11, 1], [0, i, 2], [i, 0, 3]]) { const j = lado(sala, d); if ((i === 5 || i === 6) && j >= 0) { const z = cerrada(sala, j); if (z != null) { g.fillStyle = CL[z]; g.fillRect(x * Z, y * Z, Z, Z); g.lineWidth = 4; g.strokeStyle = p.t; g.strokeRect(x * Z + 2, y * Z + 2, Z - 4, Z - 4); Tinta.forma(g, FO[z], x * Z + 20, y * Z + 20, 8, p.c, p.t); } } else bl(x, y); } muros[sala].forEach(([x, y]) => bl(x, y));
        const dib = (q, x, y) => { if (q.t === 'llave') { Tinta.forma(g, q.i, x - 7, y, 8, CL[q.i], p.t); Tinta.linea(g, [[x + 2, y], [x + 18, y], [x + 18, y + 7]], 4, p.t); Tinta.linea(g, [[x + 11, y], [x + 11, y + 6]], 4, p.t); } else if (q.t === 'espada') { Tinta.linea(g, [[x - 13, y + 13], [x + 13, y - 13]], 7, p.t); Tinta.linea(g, [[x - 9, y + 9], [x + 12, y - 12]], 3, '#fff'); Tinta.linea(g, [[x - 13, y + 1], [x - 1, y + 13]], 5, p.b); } else if (q.t === 'cuaderno') { g.save(); g.translate(x, y + 12 + Math.sin(c.t * 3) * 3); Tinta.objeto(g, 'libro', 0, 0, 0.9, { ...p, c: '#fff' }); g.restore(); } else { g.fillStyle = osc ? '#7d766a' : p.t; g.fillRect(x - 1.5, y - 1.5, 3, 3); } };
        for (const q of cosas) if (q.s === sala) dib(q, q.x, q.y);
        for (const q of drag) if (q.viva && q.s === sala) { const h = Math.sin(c.t * 7 + q.i) * 3, m = q.x < yo.x ? 1 : -1; g.save(); g.translate(q.x, q.y); g.scale(m, 1); Tinta.mancha(g, [[-22, 6], [-9, -7], [3, -9], [6, -20 + h], [20, -15 + h], [19, -6 + h], [11, -4], [11, 10], [-4, 13]], ['#4a9c5b', '#d2a01e', '#c4502c'][q.i % 3], p.t, 3.5, 0); Tinta.bola(g, 11, -14 + h, 2, p.t, p.t, 0); Tinta.linea(g, [[-6, 12], [-6, 19]], 4, p.t); Tinta.linea(g, [[7, 11], [7, 19]], 4, p.t); g.restore(); }
        if (!(inmune > 0 && c.t % 0.2 < 0.08)) Tinta.gente(g, yo.x, yo.y + 15, 0.36, { quien: 'visita', pose: yo.mueve ? 'camina' : 'quieto', t: c.t, mira: Math.cos(yo.d) < -0.1 ? -1 : 1 }, p); if (lleva) dib(lleva, yo.x + Math.cos(yo.d) * 24, yo.y + Math.sin(yo.d) * 24);
        if (osc) { const gr = g.createRadialGradient(yo.x, yo.y, 40, yo.x, yo.y, 118); gr.addColorStop(0, 'rgba(16,13,10,0)'); gr.addColorStop(1, 'rgba(16,13,10,.97)'); g.fillStyle = gr; g.fillRect(0, 0, 480, 480); if (punto.s === sala) { g.fillStyle = '#4a443b'; g.fillRect(punto.x - 1, punto.y - 1, 2, 2); } }
        const u = 9; g.globalAlpha = 0.9; Tinta.caja(g, 470 - n * u, 10, n * u, n * u, p.c, p.t, 2, 0); for (const s of vistas) { g.fillStyle = s === sala ? p.a : p.t; g.fillRect(470 - n * u + (s % n) * u + 1.5, 10 + (s / n | 0) * u + 1.5, u - 3, u - 3); } g.globalAlpha = 1; void joy;
      },
    };
    function solidoEn(q) { const a = Math.floor(q.x / Z), b = Math.floor(q.y / Z); return a < 1 || b < 1 || a > 10 || b > 10 || muros[sala].some(([x, y]) => x === a && y === b); }
  },
});
