// CAÍDA · una torre de estratos que gira. Sostener rompe pisos; la franja negra no se rompe. Ocho seguidos encienden la bola.
'use strict';
A.juego({
  id: 'caida', sala: 8, tipo: 'lienzo', w: 360, h: 560, max: 1, lan: 'marcas', meta: (d) => 300 + d * 170, mandos: null,
  iniciar(c) {
    const az = c.azar, MAXV = c.ayuda ? 6 : 3, SEP = 27, COL = ['#5542ee', '#f0623d', '#16a88c', '#e9b31c', '#c93b8c']; let vid = MAXV, torre = 0, pisos = [], i0 = 0, ang = 0, y = 0, vy = 0, sost = false, racha = 0, fuego = 0, tr = [], aturde = 0, rompe = 0;
    const arma = () => { torre++; const n = 34 + c.dif * 4 + torre * 6; let g = 0, des = 0; pisos = Array.from({ length: n }, (_, i) => { if (i % 6 === 0) { g = az.ent(12); des = az.de([-0.08, 0.08, 0.12, -0.12]); } const malos = i < 3 ? 0 : Math.min(9, 1 + Math.floor((c.dif + torre) / 3 + az() * 3)); const s = new Uint8Array(12); for (let k = 0; k < malos; k++) s[(g + k) % 12] = 1; return { s, a: i * des, col: Math.floor(i / 7) % COL.length }; }); pisos.push({ s: new Uint8Array(12), a: 0, fin: true }); i0 = 0; y = -120; vy = 0; c.pie(T('ca.torre', { n: torre })); }; arma(); c.vidas(vid, MAXV);
    const bajo = (pi) => { const a = ((Math.PI / 2 - ang - pi.a) % TAU + TAU) % TAU; return Math.floor(a / (TAU / 12)); };
    const giro = () => (0.9 + c.dif * 0.13) * (Math.floor(torre + i0 / 14) % 2 ? 1 : -1);
    return {
      toca(x, yy, f) { if (f === 'baja') sost = true; if (f === 'sube') sost = false; }, tecla(j, a, ab) { if (a === 'a' || a === 'aba') sost = ab; },
      paso(dt) {
        ang += giro() * dt; aturde -= dt; for (const q of tr) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 700 * dt; } tr = tr.filter(q => q.t > 0); fuego = racha >= 8 ? 1 : Math.max(0, fuego - dt * 1.4); const pi = pisos[0];
        if (sost && aturde <= 0) { vy = 620; y += vy * dt; if (y >= 0) { rompe -= dt; if (rompe <= 0) { const s = bajo(pi); if (pi.fin) { c.son('gana'); c.suma(80); racha = 0; arma(); return; } if (pi.s[s] && !fuego) { vid--; c.vidas(vid, MAXV); racha = 0; aturde = 0.55; vy = -330; c.son('golpe'); c.vibra(70); if (vid <= 0) c.fin({ gana: false }); return; } pisos.shift(); i0++; racha++; rompe = 0.055; y = -4; c.son('rompe'); c.suma(4 + Math.min(12, racha >> 1)); for (let k = 0; k < 4; k++) tr.push({ x: 180 + (az() - 0.5) * 120, y: 212, vx: (az() - 0.5) * 380, vy: -170 * az(), t: 0.6, col: COL[pi.col] }); } else y = 0; } }
        else { vy += 1250 * dt; y += vy * dt; if (y >= 0) { y = 0; vy = -330; if (racha) racha = Math.max(0, racha - 3); c.son('pared'); } }
      },
      pinta(g) {
        const p = c.pal; Tinta.fondo(g, 360, 560, p); const X = 180, Y = 214, RX = 122, RY = 36, BX = 34, n = Math.min(pisos.length, 15); Tinta.caja(g, X - 15, 0, 30, 560, p.c, p.t, 4, 0);
        for (let i = n - 1; i >= 0; i--) { const q = pisos[i], yy = Y + i * SEP, a0 = ang + q.a; if (q.fin) { g.save(); g.translate(X, yy); g.scale(1, RY / RX); Tinta.bola(g, 0, 0, RX + 10, p.b, p.t, 7); g.restore(); continue; }
          g.beginPath(); g.ellipse(X, yy + 13, RX, RY, 0, 0, Math.PI); g.lineTo(X - RX, yy); g.ellipse(X, yy, RX, RY, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = p.t; g.fill();
          for (let k = 0; k < 12; k++) { const a = a0 + k * TAU / 12, b = a + TAU / 12; g.beginPath(); g.ellipse(X, yy, RX, RY, 0, a, b); g.ellipse(X, yy, BX, BX * RY / RX, 0, b, a, true); g.closePath(); g.fillStyle = q.s[k] ? '#17171f' : COL[q.col]; g.globalAlpha = q.s[k] || k % 2 ? 1 : 0.86; g.fill(); g.globalAlpha = 1; if (q.s[k]) { g.save(); g.clip(); Tinta.linea(g, [[X + Math.cos(a) * BX, yy + Math.sin(a) * BX * 0.3], [X + Math.cos(b) * RX, yy + Math.sin(b) * RY]], 2.5, '#fff'); g.restore(); } }
          g.beginPath(); g.ellipse(X, yy, RX, RY, 0, 0, TAU); g.lineWidth = 3; g.strokeStyle = p.t; g.stroke(); g.beginPath(); g.ellipse(X, yy, BX, BX * RY / RX, 0, 0, TAU); g.stroke(); }
        Tinta.caja(g, X - 15, 0, 30, Y, p.c, p.t, 4, 0); const by = Y + 24 + y; if (fuego) for (let i = 0; i < 5; i++) Tinta.mancha(g, [[X - 10 + i * 5, by - 8], [X - 9 + i * 5 + Math.sin(c.t * 30 + i) * 4, by - 30 - (i % 2) * 10], [X - 3 + i * 5, by - 8]], '#ffcf3d', p.b, 2, 0); g.save(); g.translate(X, by - 12); const ap = sost && y > -8 ? 1.12 : 1; g.scale(ap, 1 / ap); Tinta.bola(g, 0, 0, 13, fuego ? '#ffcf3d' : '#fff', p.t, 4); g.restore();
        for (const q of tr) Tinta.mancha(g, [[q.x, q.y], [q.x + 17, q.y + 5], [q.x + 6, q.y + 14]], q.col, p.t, 2.5, 0); Tinta.caja(g, 20, 20, 320, 12, p.c, p.t, 3, 0); Tinta.caja(g, 20, 20, 320 * i0 / (i0 + pisos.length), 12, p.b, p.t, 0, 0); if (!sost && c.t < 5 && torre === 1) { Tinta.caja(g, 12, 48, 336, 38, p.c, p.t, 3, 0); Tinta.letra(g, T('ca.sosten'), 180, 67, 22, p.t, 'center', 900, 318); }
      },
    };
  },
});
