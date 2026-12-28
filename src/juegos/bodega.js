// BODEGA · cada bodega se arma al revés, desde la solución: por eso siempre se puede resolver. Una cuerda por bodega permite jalar una vez.
'use strict';
A.bodega = (dif, az) => {
  const W = 7 + (dif > 5 ? 1 : 0), H = 7 + (dif > 3 ? 1 : 0), nc = dif < 3 ? 2 : dif < 7 ? 3 : 4; let mejor = null;
  for (let v = 0; v < 90; v++) {
    const m = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 1 : az() < 0.17 ? 1 : 0)), lib = []; m.forEach((f, y) => f.forEach((q, x) => { if (!q) lib.push([x, y]); }));
    const vis = new Set(), col = [lib[0]]; vis.add(lib[0].join()); while (col.length) { const [x, y] = col.pop(); for (const [a, b] of Object.values(A.DIR)) if (!m[y + b][x + a] && !vis.has([x + a, y + b].join())) { vis.add([x + a, y + b].join()); col.push([x + a, y + b]); } } if (vis.size < lib.length * 0.85) continue; lib.forEach(([x, y]) => { if (!vis.has([x, y].join())) m[y][x] = 1; });
    const li = az.baraja(lib.filter(([x, y]) => !m[y][x])), metas = li.slice(0, nc), cajas = metas.map(q => [...q]); let yo = [...li[nc]], jal = 0; const hay = (x, y) => m[y][x] || cajas.some(q => q[0] === x && q[1] === y);
    const alcanza = () => { const s = new Set([yo.join()]), c = [yo]; while (c.length) { const [x, y] = c.pop(); for (const [a, b] of Object.values(A.DIR)) if (!hay(x + a, y + b) && !s.has([x + a, y + b].join())) { s.add([x + a, y + b].join()); c.push([x + a, y + b]); } } return s; };
    let ult = -1; for (let i = 0; i < 24 + dif * 14; i++) { const al = alcanza(), ops = []; cajas.forEach((q, k) => { for (const [a, b] of Object.values(A.DIR)) if (al.has([q[0] + a, q[1] + b].join()) && !hay(q[0] + 2 * a, q[1] + 2 * b)) ops.push([k, a, b]); }); if (!ops.length) break; const mis = ops.filter(o => o[0] === ult), [k, a, b] = az.de(mis.length && az() < 0.55 ? mis : ops); cajas[k] = [cajas[k][0] + a, cajas[k][1] + b]; yo = [cajas[k][0] + a, cajas[k][1] + b]; if (k !== ult) jal++; ult = k; }
    const fuera = cajas.filter(q => !metas.some(p => p[0] === q[0] && p[1] === q[1])).length, val = fuera * 12 + cajas.reduce((s, q, i) => s + Math.abs(q[0] - metas[i][0]) + Math.abs(q[1] - metas[i][1]), 0) + Math.min(jal, 20); if (fuera === nc && (!mejor || val > mejor.val)) mejor = { m, W, H, metas, cajas: cajas.map(q => [...q]), yo: [...yo], val };
    if (mejor && v > 14 + dif * 7) break;
  }
  return mejor || A.bodega(dif, az);
};
A.juego({
  id: 'bodega', sala: 7, tipo: 'lienzo', w: 360, h: 420, max: 1, mandos: [['izq', '◀'], ['arr', '▲'], ['aba', '▼'], ['der', '▶'], ['b', '↶'], ['a', '⚲']], usa: ['izq', 'der', 'arr', 'aba', 'a', 'b'],
  iniciar(c) {
    const B = A.bodega(c.dif, c.azar), Z = Math.min(360 / B.W, 360 / B.H), OX = (360 - B.W * Z) / 2, OY = 50; let cajas = B.cajas.map(q => [...q]), yo = [...B.yo], cuerda = c.ayuda ? 3 : 1, his = [], pasos = 0, vis = [...yo], mira = 1, hecho = 0, jala = false, vc = cajas.map(q => [...q]);
    const caja = (x, y) => cajas.findIndex(q => q[0] === x && q[1] === y), foto = () => his.push([cajas.map(q => [...q]), [...yo], cuerda, pasos]), pon = () => c.pie(T('be.pie', { n: pasos, c: cuerda })); pon();
    const fin = () => { if (cajas.every(q => B.metas.some(p => p[0] === q[0] && p[1] === q[1]))) c.fin({ gana: true, texto: T('be.fin', { n: pasos }) }); };
    const mueve = (d) => { const [a, b] = A.DIR[d], x = yo[0] + a, y = yo[1] + b; if (a) mira = a; if (B.m[y][x]) return; const k = caja(x, y);
      if (jala) { const t = caja(yo[0] - a, yo[1] - b); if (k >= 0 || t < 0) { jala = false; c.pie(T('be.nojala')); return; } foto(); cajas[t] = [...yo]; yo = [x, y]; cuerda--; jala = false; pasos++; c.son('ficha'); pon(); fin(); return; }
      if (k >= 0) { if (B.m[y + b][x + a] || caja(x + a, y + b) >= 0) { c.son('pared'); return; } foto(); cajas[k] = [x + a, y + b]; c.son(B.metas.some(p => p[0] === x + a && p[1] === y + b) ? 'bien' : 'ficha'); c.vibra(8); hecho = 0.2; } else foto(); yo = [x, y]; pasos++; pon(); fin(); };
    const vuelve = () => { const h = his.pop(); if (h) { [cajas, yo, cuerda, pasos] = h; vc = cajas.map(q => [...q]); c.son('hoja'); pon(); } }, ata = () => { if (cuerda > 0) { jala = !jala; c.pie(jala ? T('be.jala') : ''); if (!jala) pon(); } };
    const de = A.desliza(mueve, (x, y) => { if (y < OY) return x < 180 ? vuelve() : ata(); const dx = x - (OX + (yo[0] + 0.5) * Z), dy = y - (OY + (yo[1] + 0.5) * Z); mueve(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'der' : 'izq') : dy > 0 ? 'aba' : 'arr'); });
    return {
      tecla(j, a, ab) { if (!ab) return; if (a === 'b') vuelve(); else if (a === 'a') ata(); else mueve(a); }, cruda(k) { if (k === 'KeyZ' || k === 'Backspace') { vuelve(); return true; } }, toca: de,
      paso(dt) { const v = Math.min(1, dt * 18); vis[0] += (yo[0] - vis[0]) * v; vis[1] += (yo[1] - vis[1]) * v; vc.forEach((q, i) => { q[0] += (cajas[i][0] - q[0]) * v; q[1] += (cajas[i][1] - q[1]) * v; }); hecho -= dt; },
      pinta(g) {
        const p = c.pal; Tinta.fondo(g, 360, 420, p); Tinta.caja(g, 8, 8, 110, 32, his.length ? p.c : p.p, p.t, 3); Tinta.letra(g, '↶ ' + T('be.atras'), 63, 25, 17, p.t, 'center', 900, 98); Tinta.caja(g, 222, 8, 130, 32, jala ? p.b : cuerda ? p.c : p.p, p.t, 3); Tinta.letra(g, `${T('be.cuerda')} x${cuerda}`, 287, 25, 17, p.t, 'center', 900, 112); g.save(); g.translate(OX, OY);
        B.m.forEach((f, y) => f.forEach((q, x) => { if (q) { Tinta.caja(g, x * Z + 1, y * Z + 1, Z - 2, Z - 2, '#7f94a6', p.t, 2.5, 0); Tinta.linea(g, [[x * Z + 6, y * Z + Z * 0.5], [x * Z + Z - 6, y * Z + Z * 0.5]], 2, p.t); } else { g.fillStyle = (x + y) % 2 ? p.c : '#dbe6ee'; g.fillRect(x * Z, y * Z, Z, Z); } }));
        for (const [x, y] of B.metas) { const X = (x + 0.5) * Z, Y = (y + 0.5) * Z, r = Z * 0.26; Tinta.linea(g, [[X - r, Y - r], [X + r, Y + r]], 5, p.a); Tinta.linea(g, [[X + r, Y - r], [X - r, Y + r]], 5, p.a); }
        vc.forEach(([x, y], i) => { const ok = B.metas.some(q => q[0] === cajas[i][0] && q[1] === cajas[i][1]), a = x * Z + 5, b = y * Z + 5, w = Z - 10; Tinta.caja(g, a, b, w, w, ok ? '#57b37c' : p.b, p.t, 3.5); Tinta.linea(g, [[a + 6, b + 6], [a + w - 6, b + w - 6]], 3, p.t); Tinta.linea(g, [[a + w - 6, b + 6], [a + 6, b + w - 6]], 3, p.t); });
        const mv = Math.hypot(yo[0] - vis[0], yo[1] - vis[1]) > 0.08; Tinta.gente(g, (vis[0] + 0.5) * Z, (vis[1] + 0.97) * Z, Z / 112, { quien: 'visita', pose: hecho > 0 ? 'empuja' : mv ? 'camina' : jala ? 'alza' : 'quieto', t: c.t, mira }, p); g.restore();
      },
    };
  },
});
