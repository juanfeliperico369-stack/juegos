// CULEBRA · morderse la cola no mata: la corta, y el pedazo queda un rato como muro. Sola, por puntos; con más gente, gana la última en pie.
'use strict';
A.juego({
  id: 'culebra', sala: 5, tipo: 'lienzo', w: 480, h: 480, max: 4, rivales: true, lan: 'vivo', puntua: true, meta: (d) => 80 + d * 40, usa: ['izq', 'der'], mandos: [['izq', '◀'], ['arr', '▲'], ['aba', '▼'], ['der', '▶']], mandosVarios: [['izq', '↺'], ['der', '↻']],
  iniciar(c) {
    const Z = 24, L = 20, n = c.total, solo = n === 1, META = 3, D = [[1, 0], [0, 1], [-1, 0], [0, -1]], az = c.azar; let S = [], com = [], muros = [], acum = 0, pausa = 0.6, golpes = [];
    const pun = Array(n).fill(0), INI = [[4, 19, 0], [19, 4, 2], [4, 4, 1], [19, 19, 3]]; let vid = c.ayuda ? 5 : 3;
    const nace = (j) => { const [x, y, d] = INI[j]; return { j, d, cola: [], sig: [], viva: true, crece: 0, c: Array.from({ length: 5 }, (_, i) => [x - D[d][0] * i, y - D[d][1] * i]) }; };
    const ocupa = (x, y) => S.some(s => s.viva && s.c.some(q => q[0] === x && q[1] === y)) || muros.some(q => q[0] === x && q[1] === y);
    const pon = () => { for (let i = 0; i < 300; i++) { const x = 1 + az.ent(Z - 2), y = 1 + az.ent(Z - 2); if (!ocupa(x, y) && !com.some(q => q[0] === x && q[1] === y)) { com.push([x, y, az() < 0.16 ? 1 : 0, 0]); return; } } };
    const ronda = () => { S = Array.from({ length: n }, (_, j) => nace(j)); muros = []; com = []; for (let i = 0; i < (solo ? 2 : 4); i++) pon(); pausa = 0.7; }; ronda(); if (solo) c.vidas(vid, vid);
    const gira = (s, d) => { const u = s.sig.length ? s.sig[s.sig.length - 1] : s.d; if (s.sig.length < 2 && d !== u && (d + 2) % 4 !== u) s.sig.push(d); };
    const orden = (j, acc) => { const s = S[j]; if (!s) return; if (c.jug > 1 && !c.esRed && matchMedia('(pointer: coarse)').matches && (acc === 'izq' || acc === 'der')) { const u = s.sig.length ? s.sig[s.sig.length - 1] : s.d; gira(s, (u + (acc === 'izq' ? 3 : 1)) % 4); } else gira(s, { der: 0, aba: 1, izq: 2, arr: 3 }[acc]); };
    const libre = (x, y) => x >= 0 && y >= 0 && x < Z && y < Z && !ocupa(x, y);
    const maquina = (s) => { const [hx, hy] = s.c[0], me = com.slice().sort((a, b) => Math.abs(a[0] - hx) + Math.abs(a[1] - hy) - Math.abs(b[0] - hx) - Math.abs(b[1] - hy))[0]; let mj = s.d, mv = -1e9;
      for (const d of [s.d, (s.d + 1) % 4, (s.d + 3) % 4]) { const x = hx + D[d][0], y = hy + D[d][1]; if (!libre(x, y)) continue; const vis = new Set([x + y * Z]), col = [[x, y]]; while (col.length && vis.size < 24 + c.dif * 8) { const [a, b] = col.shift(); for (const [q, w] of D) { const k = a + q + (b + w) * Z; if (!vis.has(k) && libre(a + q, b + w)) { vis.add(k); col.push([a + q, b + w]); } } } const v = vis.size * 3 - (me ? Math.abs(me[0] - x) + Math.abs(me[1] - y) : 0) + az() * (12 - c.dif); if (v > mv) { mv = v; mj = d; } }
      s.d = mj; };
    const muere = (s) => { s.viva = false; golpes.push({ x: s.c[0][0] * L + 10, y: s.c[0][1] * L + 10, t: 0.5 }); c.son('golpe'); c.vibra(60); };
    const avanza = () => {
      for (const s of S) if (s.viva) { if (c.quien[s.j] === 'bot') maquina(s); else if (s.sig.length) s.d = s.sig.shift(); s.n = [s.c[0][0] + D[s.d][0], s.c[0][1] + D[s.d][1]]; }
      for (const s of S) if (s.viva) { const [x, y] = s.n; if (x < 0 || y < 0 || x >= Z || y >= Z || muros.some(q => q[0] === x && q[1] === y) || S.some(o => o !== s && o.viva && (o.c.some(q => q[0] === x && q[1] === y) || (o.n[0] === x && o.n[1] === y)))) s.mal = true; }
      for (const s of S) if (s.viva) {
        if (s.mal) { s.mal = false; muere(s); continue; } const [x, y] = s.n, k = s.c.findIndex((q, i) => i > 2 && i < s.c.length - 1 && q[0] === x && q[1] === y);
        if (k > 0) { for (const q of s.c.splice(k)) muros.push([q[0], q[1], 6]); muros = muros.filter(q => q[0] !== x || q[1] !== y); c.son('rompe'); if (solo) { racha = 0; c.pie(T('cu.corte')); } }
        s.c.unshift(s.n); const i = com.findIndex(q => q[0] === x && q[1] === y);
        if (i >= 0) { const o = com.splice(i, 1)[0]; s.crece += o[2] ? 4 : 2; pon(); c.son(o[2] ? 'campana' : 'bien'); if (c.esMio(s.j)) c.vibra(12); if (solo) { racha++; c.suma((o[2] ? 25 : 10) + Math.floor(s.c.length / 8) * 2); } }
        if (s.crece) s.crece--; else s.c.pop();
      }
      const v = S.filter(s => s.viva);
      if (solo) { if (!v.length) { vid--; c.vidas(vid, c.ayuda ? 5 : 3); if (!vid) c.fin({ gana: false }); else ronda(); } } else if (v.length < 2) { if (v[0] && ++pun[v[0].j] >= META) c.fin({ ganador: v[0].j }); else ronda(); }
    };
    let racha = 0; const des = A.desliza((d) => orden(0, d));
    return {
      tecla(j, acc, ab) { if (ab && A.DIR[acc] && c.quien[j] !== 'bot') orden(j, acc); }, toca(x, y, f, id, q) { if (q != null) { this.r ||= A.desliza((d) => orden(q, d)); this.r(x, y, f, id); } else des(x, y, f, id); },
      paso(dt) { golpes.forEach(q => q.t -= dt); golpes = golpes.filter(q => q.t > 0); if ((pausa -= dt) > 0) return; muros.forEach(q => q[2] -= dt); muros = muros.filter(q => q[2] > 0); const v = 5.5 + c.dif * 0.6 + (solo ? Math.min(3, c.pts() / 260) : 0); acum += dt * v; while (acum >= 1) { acum--; avanza(); } },
      estado: () => ({ s: S.map(s => [+s.viva, s.d, s.c.flat()]), c: com, m: muros.map(q => [q[0], q[1], +q[2].toFixed(1)]), p: pun }),
      fija(e) { e.s.forEach(([v, d, l], j) => { const q = []; for (let i = 0; i < l.length; i += 2) q.push([l[i], l[i + 1]]); Object.assign(S[j], { viva: !!v, d, c: q }); }); com = e.c; muros = e.m; e.p.forEach((x, i) => pun[i] = x); },
      pinta(g) {
        const p = c.pal; Tinta.fondo(g, 480, 480, p); g.fillStyle = p.c; g.globalAlpha = 0.55; for (let y = 0; y < Z; y++) for (let x = y % 2; x < Z; x += 2) g.fillRect(x * L, y * L, L, L); g.globalAlpha = 1;
        for (const [x, y, t] of muros) { g.globalAlpha = Math.min(1, t / 1.5); Tinta.caja(g, x * L + 2, y * L + 2, L - 4, L - 4, p.p, p.t, 2.5, 0); Tinta.linea(g, [[x * L + 5, y * L + 15], [x * L + 15, y * L + 5]], 2, p.t); } g.globalAlpha = 1;
        for (const [x, y, esp] of com) { const q = Math.sin(c.t * 6 + x) * 1.2; if (esp) Tinta.forma(g, 2, x * L + 10, y * L + 11, 9 + q, p.b, p.t); else Tinta.bola(g, x * L + 10, y * L + 10, 6 + q * 0.6, p.b, p.t, 2.5); }
        for (const s of S) { if (!s.viva) g.globalAlpha = 0.25; const q = s.c.map(([x, y]) => [x * L + 10, y * L + 10]), co = solo ? p.a : A.colorJ(s.j); if (q.length > 1) { Tinta.linea(g, q, 17, p.t); Tinta.linea(g, q, 11, co); g.setLineDash([2, 13]); Tinta.linea(g, q, 4, p.t); g.setLineDash([]); } const [x, y] = q[0], [a, b] = D[s.d]; Tinta.forma(g, s.j, x, y, 10, co, p.t); Tinta.bola(g, x + a * 3 - b * 4, y + b * 3 + a * 4, 2, p.t, p.t, 0); Tinta.bola(g, x + a * 3 + b * 4, y + b * 3 - a * 4, 2, p.t, p.t, 0); g.globalAlpha = 1; }
        for (const q of golpes) for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = (0.5 - q.t) * 80; Tinta.linea(g, [[q.x + Math.cos(a) * r, q.y + Math.sin(a) * r], [q.x + Math.cos(a) * (r + 10), q.y + Math.sin(a) * (r + 10)]], 3, p.b); }
        if (!solo) pun.forEach((v, j) => { for (let i = 0; i < META; i++) Tinta.forma(g, j, 240 - (n * 58) / 2 + j * 58 + 14 + i * 15, 12, 5, i < v ? A.colorJ(j) : p.p, p.t); });
      },
    };
  },
});
