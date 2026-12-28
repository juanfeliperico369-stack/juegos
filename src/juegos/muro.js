// MURO · cada ladrillo roto suelta un cascote; con ocho cascotes en la bandeja sale otra pelota. Los muros se arman solos y siempre son distintos.
'use strict';
A.juego({
  id: 'muro', sala: 5, tipo: 'lienzo', w: 360, h: 560, max: 1, lan: 'marcas', meta: (d) => 250 + d * 130,
  iniciar(c) {
    const az = c.azar, CO = 9, AN = 36, AL = 17, TOP = 54, MAXV = c.ayuda ? 5 : 3; let vid = MAXV, pal = { x: 180, l: c.dif < 4 ? 40 : 34, v: 0 }, meta = null, bolas = [], lad = [], casc = [], n = 0, carga = 0, pega = true, sac = 0, racha = 0;
    const arma = () => { n++; lad = []; const fi = Math.min(9, 4 + ((c.dif + n) >> 2) + 1), tipo = az.ent(4), h = az.ent(99);
      for (let y = 0; y < fi; y++) for (let x = 0; x <= 4; x++) { const q = [((x * x + y * h) % 5) < 3, (x + y + h) % 4 !== 0, Math.abs(x - 4) + y < 8 && (x * y + h) % 3 !== 1, ((x + h) % 3 > 0) || y % 3 === 0][tipo]; if (!q) continue; const du = az() < 0.05 + c.dif * 0.025 ? 2 : 1, ex = az() < 0.07; for (const k of x === 4 ? [4] : [x, 8 - x]) lad.push({ x: 18 + k * AN, y: TOP + y * AL, vida: ex ? 1 : du, ex, col: (y + tipo) % 3 }); }
      if (lad.length < 12) return arma(); c.pie(T('mu.muro', { n })); };
    const nueva = () => ({ x: pal.x, y: 505, vx: 0, vy: 0, r: 6 }), vel = () => 235 + c.dif * 15 + n * 10; arma(); bolas = [nueva()]; c.vidas(vid, MAXV);
    const lanza = () => { if (!pega) return; pega = false; const a = -Math.PI / 2 + (az() - 0.5) * 0.7; bolas[0].vx = Math.cos(a) * vel(); bolas[0].vy = Math.sin(a) * vel(); c.son('rebote'); };
    const rompe = (q) => { if (--q.vida > 0) { c.son('pared'); return; } racha++; c.son('rompe'); c.suma(10 + Math.min(20, racha)); casc.push({ x: q.x + AN / 2, y: q.y + 8, vy: 60, r: az() * 6 }); if (q.ex) { sac = 0.25; c.son('golpe'); for (const o of lad) if (o !== q && o.vida > 0 && Math.abs(o.x - q.x) <= AN && Math.abs(o.y - q.y) <= AL) { o.vida = 1; rompe(o); } } };
    return {
      toca(x, y, f) { if (f === 'baja' || f === 'mueve') meta = x; if (f === 'sube') lanza(); }, tecla(j, a, ab) { if (ab && (a === 'a' || a === 'arr')) lanza(); },
      paso(dt) {
        const k = c.abajo[0]; let v = (k.der ? 440 : 0) - (k.izq ? 440 : 0); if (v) meta = null; else if (meta != null) v = lim((meta - pal.x) * 20, -1300, 1300); pal.x = lim(pal.x + v * dt, pal.l + 6, 354 - pal.l); sac = Math.max(0, sac - dt);
        for (const b of bolas) {
          if (pega) { b.x = pal.x; continue; } b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 14) { b.x = 14; b.vx = Math.abs(b.vx); c.son('pared'); } if (b.x > 346) { b.x = 346; b.vx = -Math.abs(b.vx); c.son('pared'); } if (b.y < 14) { b.y = 14; b.vy = Math.abs(b.vy); }
          if (b.vy > 0 && b.y > 506 && b.y < 524 && Math.abs(b.x - pal.x) < pal.l + 7) { const q = (b.x - pal.x) / (pal.l + 7), a = -Math.PI / 2 + q * 1.08, s = vel() * (1 + Math.min(0.3, racha * 0.004)); b.vx = Math.cos(a) * s; b.vy = Math.sin(a) * s; b.y = 505; racha = 0; c.son('rebote'); c.vibra(6); }
          for (const q of lad) { if (q.vida <= 0 || b.x < q.x - 6 || b.x > q.x + AN + 6 || b.y < q.y - 6 || b.y > q.y + AL + 6) continue; const dx = Math.min(b.x - q.x + 6, q.x + AN + 6 - b.x), dy = Math.min(b.y - q.y + 6, q.y + AL + 6 - b.y); if (dx < dy) b.vx = Math.abs(b.vx) * (b.x < q.x + AN / 2 ? -1 : 1); else b.vy = Math.abs(b.vy) * (b.y < q.y + AL / 2 ? -1 : 1); rompe(q); break; }
        }
        lad = lad.filter(q => q.vida > 0); bolas = bolas.filter(b => b.y < 580);
        for (const q of casc) { q.vy += 190 * dt; q.y += q.vy * dt; q.r += dt * 4; if (q.y > 500 && q.y < 526 && Math.abs(q.x - pal.x) < pal.l + 8) { q.y = 999; c.son('ficha'); c.suma(3); if (++carga >= 8) { carga = 0; bolas.push({ x: pal.x, y: 500, vx: (az() - 0.5) * 160, vy: -vel(), r: 6 }); c.son('campana'); } } } casc = casc.filter(q => q.y < 570);
        if (!lad.length) { arma(); bolas = [nueva()]; pega = true; casc = []; c.son('gana'); c.suma(50); } else if (!bolas.length) { vid--; racha = 0; c.vidas(vid, MAXV); c.son('mal'); c.vibra(60); if (vid <= 0) c.fin({ gana: false }); else { bolas = [nueva()]; pega = true; } }
      },
      pinta(g) {
        const p = c.pal; g.save(); if (sac && !A.S.aj.quieto) g.translate(Math.sin(c.t * 90) * 4 * sac * 4, 0); Tinta.fondo(g, 360, 560, p); Tinta.linea(g, [[7, 560], [7, 7], [353, 7], [353, 560]], 6, p.t);
        for (const q of lad) { Tinta.caja(g, q.x + 1.5, q.y + 1.5, AN - 3, AL - 3, q.ex ? p.t : [p.a, p.b, '#35c9dc'][q.col], q.ex ? p.a : p.t, 2.5, 0); if (q.vida > 1) Tinta.linea(g, [[q.x + 7, q.y + AL / 2], [q.x + AN - 7, q.y + AL / 2]], 3, p.t); if (q.ex) Tinta.letra(g, '✸', q.x + AN / 2, q.y + AL / 2 + 1, 13, p.b); }
        for (const q of casc) { g.save(); g.translate(q.x, q.y); g.rotate(q.r); Tinta.caja(g, -4, -4, 8, 8, p.b, p.t, 2, 0); g.restore(); }
        Tinta.caja(g, pal.x - pal.l, 511, pal.l * 2, 12, p.t, p.t, 2, 0); for (let i = 0; i < 8; i++) Tinta.caja(g, pal.x - pal.l + 3 + i * (pal.l * 2 - 6) / 8, 514, (pal.l * 2 - 6) / 8 - 2, 6, i < carga ? p.b : p.c, p.t, 0, 0);
        for (const b of bolas) { Tinta.bola(g, b.x, b.y, 6.5, p.c === '#3a2a7c' ? '#fff' : p.c, p.t, 2.5); } if (pega) Tinta.letra(g, '▲', bolas[0].x, 478 + Math.sin(c.t * 5) * 4, 18, p.b); g.restore();
      },
    };
  },
});
