// ÓRBITAS · duelo de naves alrededor de un sol, con un solo botón: un toque dispara, sostenerlo impulsa y soltarlo deja girar.
'use strict';
A.juego({
  id: 'orbitas', sala: 4, tipo: 'lienzo', w: 480, h: 480, max: 4, rivales: true, lan: 'vivo', usa: ['a'], mandos: [['a', '●']],
  iniciar(c) {
    const META = 5, G = 1.5e6, n = c.total, az = c.azar; let balas = [], polvo = [];
    const N = Array.from({ length: n }, (_, j) => ({ j, pun: 0, nace: 0, piensa: 0 }));
    const estrellas = Array.from({ length: 46 }, () => [az() * 480, az() * 480, az() * 1.4 + 0.5]);
    const nace = (s) => { const a = s.j * TAU / n + 0.7 + (s.veces || 0) * 1.1, r = 178, v = Math.sqrt(G / r) * 0.92; s.veces = (s.veces || 0) + 1; Object.assign(s, { x: 240 + Math.cos(a) * r, y: 240 + Math.sin(a) * r, vx: -Math.sin(a) * v, vy: Math.cos(a) * v, an: a + Math.PI, viva: true, inv: 1.6, emp: false, carga: 0 }); };
    N.forEach(nace);
    const cae = (o, dt) => { const dx = 240 - o.x, dy = 240 - o.y, r2 = Math.max(500, dx * dx + dy * dy), r = Math.sqrt(r2), k = G / r2 / r; o.vx += dx * k * dt; o.vy += dy * k * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.x = (o.x + 480) % 480; o.y = (o.y + 480) % 480; return r; };
    const muere = (s, por) => { s.viva = false; s.nace = 1.3; s.emp = false; c.son('golpe'); c.vibra(50); for (let i = 0; i < 16; i++) { const a = az() * TAU, v = 30 + az() * 120; polvo.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.7, j: s.j }); } if (por != null && por !== s.j) { if (++N[por].pun >= META) c.fin({ ganador: por }); } else s.pun = Math.max(0, s.pun - 1); };
    const boton = (s, ab) => { if (!s.viva) return; if (ab) { s.emp = true; if (balas.filter(b => b.j === s.j).length < 4) { balas.push({ j: s.j, x: s.x + Math.cos(s.an) * 13, y: s.y + Math.sin(s.an) * 13, vx: s.vx + Math.cos(s.an) * 230, vy: s.vy + Math.sin(s.an) * 230, t: 2 }); c.son('tiro'); } } else s.emp = false; };
    const maquina = (s, dt) => {
      if ((s.piensa -= dt) > 0) return; s.piensa = 0.2 - c.dif * 0.012; const r = Math.hypot(s.x - 240, s.y - 240), afuera = Math.cos(s.an - Math.atan2(s.y - 240, s.x - 240));
      if (r < 105) { if (afuera > 0.3 && !s.emp) boton(s, true); else if (afuera < 0 && s.emp) boton(s, false); return; } if (s.emp) return boton(s, false);
      const v = N.filter(o => o !== s && o.viva).sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]; if (!v) return;
      const d = Math.hypot(v.x - s.x, v.y - s.y), t = d / 230, an = Math.atan2(v.y + (v.vy - s.vy) * t - s.y, v.x + (v.vx - s.vx) * t - s.x), dif = Math.abs(Math.atan2(Math.sin(an - s.an), Math.cos(an - s.an)));
      if (d < 330 && dif < 0.34 - c.dif * 0.017 && az() < 0.35 + c.dif * 0.06) boton(s, true);
    };
    return {
      tecla(j, acc, ab) { if (N[j] && c.quien[j] !== 'bot') boton(N[j], ab); },
      toca(x, y, f, id, q) { if (f === 'mueve') return; if (q != null) return boton(N[q], f === 'baja'); const h = c.jug, j = h === 1 ? 0 : h === 2 ? (y > 240 ? 0 : 1) : (y > 240 ? 0 : 1) + (x > 240 ? 2 : 0); if (N[j] && c.quien[j] !== 'bot') boton(N[j], f === 'baja'); },
      paso(dt) {
        for (const s of N) {
          if (!s.viva) { if ((s.nace -= dt) <= 0) nace(s); continue; } if (c.quien[s.j] === 'bot') maquina(s, dt); s.inv -= dt;
          if (s.emp) { s.carga += dt; if (s.carga > 0.12) { s.vx += Math.cos(s.an) * 190 * dt; s.vy += Math.sin(s.an) * 190 * dt; if (az() < 0.35) polvo.push({ x: s.x - Math.cos(s.an) * 10, y: s.y - Math.sin(s.an) * 10, vx: -Math.cos(s.an) * 90, vy: -Math.sin(s.an) * 90, t: 0.25 }); } } else { s.carga = 0; s.an += 2.7 * dt; }
          const v = Math.hypot(s.vx, s.vy); if (v > 210) { s.vx *= 210 / v; s.vy *= 210 / v; } if (cae(s, dt) < 28) muere(s, null);
        }
        for (const b of balas) { b.t -= dt; if (cae(b, dt) < 24) b.t = 0; for (const s of N) if (s.viva && s.inv <= 0 && b.t > 0 && (s.j !== b.j || b.t < 1.75) && Math.hypot(s.x - b.x, s.y - b.y) < 12) { b.t = 0; muere(s, b.j); } }
        balas = balas.filter(b => b.t > 0); for (const q of polvo) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; } polvo = polvo.filter(q => q.t > 0);
      },
      estado: () => ({ n: N.map(s => [s.x | 0, s.y | 0, +s.an.toFixed(2), +s.viva, s.pun, +(s.inv > 0), +(s.carga > 0.12)]), b: balas.map(b => [b.x | 0, b.y | 0, b.j]) }),
      fija(e) { e.n.forEach(([x, y, an, v, pun, inv, em], i) => Object.assign(N[i], { x, y, an, viva: !!v, pun, inv, emp: !!em, carga: em })); balas = e.b.map(([x, y, j]) => ({ x, y, j, vx: 0, vy: 0 })); },
      pinta(g) {
        const p = c.pal; Tinta.fondo(g, 480, 480, p); g.fillStyle = p.t; for (const [x, y, r] of estrellas) g.fillRect(x, y, r, r);
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + c.t * 0.25, r = 25 + (i % 2) * 8; Tinta.linea(g, [[240 + Math.cos(a) * 21, 240 + Math.sin(a) * 21], [240 + Math.cos(a) * r, 240 + Math.sin(a) * r]], 4, p.b); } Tinta.bola(g, 240, 240, 18, p.b, p.t, 3);
        for (const q of polvo) { g.globalAlpha = Math.min(1, q.t * 2.5); g.fillStyle = q.j != null ? A.colorJ(q.j) : p.b; g.fillRect(q.x - 2, q.y - 2, 4, 4); } g.globalAlpha = 1;
        for (const b of balas) Tinta.bola(g, b.x, b.y, 3.4, A.colorJ(b.j), p.t, 1.2);
        for (const s of N) if (s.viva) { g.save(); if (s.inv > 0 && c.t * 8 % 2 < 1) g.globalAlpha = 0.45; g.translate(s.x, s.y); g.rotate(s.an); if (s.carga > 0.12) Tinta.mancha(g, [[-9, -4], [-18 - Math.random() * 6, 0], [-9, 4]], p.b, p.b, 0, 0); Tinta.mancha(g, [[14, 0], [-10, -9], [-5, 0], [-10, 9]], A.colorJ(s.j), p.t, 2.5, 0); g.restore(); Tinta.forma(g, s.j, s.x, s.y, 2.6, p.t); }
        const E = [[14, 466, 1, -1], [14, 14, 1, 1], [466, 466, -1, -1], [466, 14, -1, 1]]; N.forEach((s, j) => { for (let i = 0; i < META; i++) { const [x, y, dx] = E[j]; Tinta.forma(g, j, x + dx * i * 17, y, 5.5, i < s.pun ? A.colorJ(j) : p.p, p.t); } });
      },
    };
  },
});
