// BOLA DE PLATA · una mesa que cambia de década cada vez que se encienden las cuatro dianas.
'use strict';
A.juego({
  id: 'bola', sala: 2, tipo: 'lienzo', w: 360, h: 560, max: 1, lan: 'marcas', pad: { 4: 'izq', 6: 'izq', 5: 'der', 7: 'der', 3: 'arr' }, meta: (d) => 1500 + d * 900, mandos: [['izq', '◣'], ['arr', '⇈'], ['der', '◢']],
  iniciar(c) {
    const R = 7.5, MAXB = c.ayuda ? 5 : 3, DEC = ['1947', '1956', '1968', '1977', '1986', '1992']; let quedan = MAXB, dec = 0, bolas = [], carga = null, inc = 0, falta = 0, sac = 0, tx = null, prot = 0;
    const seg = (x1, y1, x2, y2, o = {}) => ({ x1, y1, x2, y2, ...o }), arco = Array.from({ length: 25 }, (_, i) => { const a = Math.PI + i * Math.PI / 24; return [180 + Math.cos(a) * 168, 185 + Math.sin(a) * 168]; });
    const fijas = [...arco.slice(1).map((q, i) => seg(...arco[i], ...q)), seg(12, 185, 12, 420), seg(348, 185, 348, 545), seg(322, 150, 322, 545), seg(12, 420, 102, 478), seg(322, 420, 232, 478), seg(322, 545, 348, 545), seg(48, 345, 48, 398), seg(48, 398, 84, 424), seg(286, 345, 286, 398), seg(286, 398, 250, 424), seg(48, 345, 84, 424, { patea: 1 }), seg(286, 345, 250, 424, { patea: 1 })];
    const rampa = seg(322, 150, 340, 112), dianas = [0, 1, 2, 3].map(i => i < 2 ? { ...seg(16, 235 + i * 42, 16, 263 + i * 42), v: 0 } : { ...seg(318, 235 + (i - 2) * 42, 318, 263 + (i - 2) * 42), v: 0 });
    const hongos = () => [[108, 188, 20], [226, 188, 20], [167, 122, 18], ...(dec > 1 ? [[167, 262, 15]] : [])]; const luz = {};
    const pal = [{ x: 107, y: 481, d: 1, a: 0.44, w: 0 }, { x: 227, y: 481, d: -1, a: 0.44, w: 0 }], LP = 51;
    const nueva = () => ({ x: 335, y: 530, vx: 0, vy: 0, dentro: false, q: 0 }); bolas = [nueva()]; c.vidas(quedan, MAXB); c.pie(T('bo.lanza'));
    const enCarril = () => bolas.some(b => !b.dentro && b.y > 500);
    const lanza = (f) => { for (const b of bolas) if (!b.dentro && b.y > 500) { b.vy = -(690 + f * 190); c.son('tiro'); c.pie(DEC[Math.min(5, dec)]); prot = 9; } };
    const topa = (b, nx, ny, pen, e, vx = 0, vy = 0) => { b.x += nx * pen; b.y += ny * pen; const v = (b.vx - vx) * nx + (b.vy - vy) * ny; if (v < 0) { b.vx -= (1 + e) * v * nx; b.vy -= (1 + e) * v * ny; return -v; } return 0; };
    const cerca = (b, s) => { const dx = s.x2 - s.x1, dy = s.y2 - s.y1, t = lim(((b.x - s.x1) * dx + (b.y - s.y1) * dy) / (dx * dx + dy * dy), 0, 1), x = s.x1 + dx * t, y = s.y1 + dy * t, d = Math.hypot(b.x - x, b.y - y) || 1e-6; return [d, (b.x - x) / d, (b.y - y) / d, x, y]; };
    const empuja = () => { if (falta > 0) return; inc += 1; if (inc > 2.6) { falta = 3; c.son('mal'); c.pie(T('bo.falta')); return; } sac = 0.18; c.son('golpe'); for (const b of bolas) if (b.dentro) { b.vy -= 110; b.vx += (c.azar() - 0.5) * 150; } };
    const fisica = (b, dt) => {
      b.vy += 560 * dt; b.vx *= 1 - 0.09 * dt; const v = Math.hypot(b.vx, b.vy); if (v > 930) { b.vx *= 930 / v; b.vy *= 930 / v; } b.x += b.vx * dt; b.y += b.vy * dt; if (!b.dentro && b.x < 316) b.dentro = true;
      for (const s of b.dentro ? [...fijas, rampa] : fijas) { const [d, nx, ny] = cerca(b, s); if (d >= R) continue; const f = topa(b, nx, ny, R - d, s.patea ? 0.5 : 0.42); if (s.patea && f > 40) { b.vx += nx * 290; b.vy += ny * 290; c.son('rebote'); c.suma(15 * (dec + 1)); luz[s.x1] = 0.15; } }
      dianas.forEach((s) => { const [d, nx, ny] = cerca(b, s); if (d < R + 2 && b.dentro) { topa(b, nx, ny, R + 2 - d, 0.5); if (!s.v) { s.v = 1; c.son('campana'); c.suma(60 * (dec + 1)); if (dianas.every(q => q.v)) { dec++; dianas.forEach(q => q.v = 0); c.son('gana'); c.suma(300 * dec); c.pie(T('bo.decada', { x: DEC[Math.min(5, dec)] })); if (dec % 2 === 1 && bolas.length < 3) bolas.push({ x: 180, y: 60, vx: 90, vy: 0, dentro: true, q: 0 }); } } } });
      for (const [x, y, r] of hongos()) { const d = Math.hypot(b.x - x, b.y - y); if (d < r + R) { const nx = (b.x - x) / (d || 1), ny = (b.y - y) / (d || 1); topa(b, nx, ny, r + R - d, 0.6); b.vx += nx * 230; b.vy += ny * 230; luz[x + y] = 0.15; c.son('rompe'); c.suma(10 * (dec + 1)); } }
      for (const p of pal) { const an = p.a, s = { x1: p.x, y1: p.y, x2: p.x + Math.cos(an) * LP * p.d, y2: p.y + Math.sin(an) * LP }, [d, nx, ny, x, y] = cerca(b, s); if (d < R + 6) { const rx = x - p.x, ry = y - p.y, w = p.w * p.d; topa(b, nx, ny, R + 6 - d, p.w ? 0.25 : 0.3, -w * ry, w * rx); } }
      if (Math.hypot(b.vx, b.vy) < 14 && b.dentro) { if ((b.q += dt) > 1.6) { b.q = 0; b.vy = -300; b.vx = (c.azar() - 0.5) * 220; } } else b.q = 0;
    };
    const lados = {};
    return {
      tecla(j, a, ab) { if (a === 'arr' && ab) empuja(); if (a === 'a' || a === 'aba') { if (ab && enCarril()) carga = 0; else if (!ab && carga != null) { lanza(carga); carga = null; } } else if (ab && enCarril() && a !== 'arr' && !bolas.some(b => b.dentro)) lanza(0.6 + c.azar() * 0.4); },
      toca(x, y, f, id) { if (f === 'baja') { if (enCarril() && !bolas.some(b => b.dentro)) { carga = 0; tx = id; } else lados[id] = x < 180 ? 0 : 1; } else if (f === 'sube') { if (tx === id && carga != null) { lanza(Math.max(0.5, carga)); carga = null; tx = null; } delete lados[id]; } },
      paso(dt) {
        inc = Math.max(0, inc - dt * 0.7); falta = Math.max(0, falta - dt); sac = Math.max(0, sac - dt); prot -= dt; if (carga != null) carga = Math.min(1, carga + dt * 1.4); for (const k in luz) if ((luz[k] -= dt) <= 0) delete luz[k];
        const v = Object.values(lados); pal.forEach((p, i) => { const on = !falta && (c.abajo[0][i ? 'der' : 'izq'] || v.includes(i)), ob = on ? -0.52 : 0.44; if (on && !p.on) c.son('pared'); p.on = on; const an = p.a; p.a = ob < p.a ? Math.max(ob, p.a - 17 * dt) : Math.min(ob, p.a + 11 * dt); p.w = (p.a - an) / dt; });
        for (let i = 0; i < 4; i++) for (const b of bolas) fisica(b, dt / 4);
        const cae = bolas.filter(b => b.y > 575); if (cae.length) { bolas = bolas.filter(b => b.y <= 575); if (!bolas.length) { if (prot > 0) c.pie(T('bo.devuelta')); else { quedan--; c.vidas(quedan, MAXB); c.son('mal'); } if (quedan <= 0) c.fin({ gana: false }); else { bolas = [nueva()]; prot = 0; } } }
      },
      pinta(g) {
        const p = c.pal, a = dec % 2 ? p.b : p.a, b2 = dec % 2 ? p.a : p.b; g.save(); if (sac && !A.S.aj.quieto) g.translate(Math.sin(c.t * 80) * 3, 0); Tinta.fondo(g, 360, 560, p);
        g.globalAlpha = 0.16; Tinta.letra(g, DEC[Math.min(5, dec)], 167, 338, 74, p.t); g.globalAlpha = 1; for (let i = 0; i < 7; i++) { const an = -Math.PI + (i + 0.5) * Math.PI / 7; g.globalAlpha = 0.5; Tinta.mancha(g, [[167, 200], [167 + Math.cos(an - 0.1) * 118, 200 + Math.sin(an - 0.1) * 118], [167 + Math.cos(an + 0.1) * 118, 200 + Math.sin(an + 0.1) * 118]], p.c, p.t, 0, 0); } g.globalAlpha = 1;
        Tinta.mancha(g, [[48, 345], [48, 398], [84, 424]], luz[48] ? p.c : a, p.t, 4, 0); Tinta.mancha(g, [[286, 345], [286, 398], [250, 424]], luz[286] ? p.c : a, p.t, 4, 0);
        for (const s of fijas) if (!s.patea) Tinta.linea(g, [[s.x1, s.y1], [s.x2, s.y2]], 5, p.t); Tinta.linea(g, [[rampa.x1, rampa.y1], [rampa.x2, rampa.y2]], 3, b2);
        for (const s of dianas) Tinta.linea(g, [[s.x1, s.y1], [s.x2, s.y2]], 9, s.v ? '#ffd23f' : p.t), s.v ? 0 : Tinta.linea(g, [[s.x1, s.y1 + 3], [s.x2, s.y2 - 3]], 4, p.c);
        for (const [x, y, r] of hongos()) { const on = luz[x + y]; Tinta.bola(g, x, y, r + (on ? 3 : 0), on ? '#ffd23f' : b2, p.t, 4.5); Tinta.bola(g, x, y, r * 0.5, p.c, p.t, 3); }
        for (const q of pal) { const e = [[q.x, q.y], [q.x + Math.cos(q.a) * LP * q.d, q.y + Math.sin(q.a) * LP]]; Tinta.linea(g, e, 15, p.t); Tinta.linea(g, e, 8, falta ? p.p : a); Tinta.bola(g, q.x, q.y, 3.4, p.t, p.t, 0); }
        const k = carga || 0; Tinta.linea(g, [[335, 540 + k * 12], [335, 560]], 9, b2); for (const b of bolas) { Tinta.bola(g, b.x, b.y + k * (b.y > 500 && !b.dentro ? 12 : 0), R, '#e9edf2', p.t, 2.6); Tinta.bola(g, b.x - 2.4, b.y - 2.6 + k * (b.y > 500 && !b.dentro ? 12 : 0), 1.9, '#fff', '#fff', 0); }
        Tinta.letra(g, 'x' + (dec + 1), 167, 520, 20, p.t); g.restore();
      },
    };
  },
});
