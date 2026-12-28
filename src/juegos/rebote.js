// REBOTE · la pelota de 1958 y 1972, con hasta cuatro bordes, efecto y más pelotas. En red manda quien abrió la sala.
'use strict';
A.juego({
  id: 'rebote', sala: 4, tipo: 'lienzo', w: 480, h: 480, max: 4, rivales: true, lan: 'vivo', usa: ['izq', 'der'], mandos: [['izq', '◀'], ['der', '▶']],
  iniciar(c) {
    const M = 26, R = 7, VID = c.ayuda && c.jug === 1 ? 7 : 5, n = c.total, TOPE = 330 + c.dif * 22;
    // lados: 0 abajo, 1 arriba, 2 izquierda, 3 derecha
    const J = Array.from({ length: n }, (_, j) => ({ p: 240, v: 0, l: c.esMio(j) && c.dif < 4 ? 46 : 38, vid: VID, meta: null, err: 0 }));
    let bolas = [], toques = 0, chispas = [], espera = 0.7;
    const vert = (l) => l > 1, vivos = () => J.filter(j => j.vid > 0).length;
    const saca = () => { const a = c.azar() * TAU, k = 210 + c.dif * 9; let vx = Math.cos(a), vy = Math.sin(a); if (n === 2 && Math.abs(vy) < 0.6) vy = 0.75 * Math.sign(vy || 1); const m = Math.hypot(vx, vy); bolas.push({ x: 240, y: 240, vx: vx / m * k, vy: vy / m * k, ef: 0, r: [] }); };
    const choca = (b, l) => { // ¿llegó al borde l?
      const d = [480 - M - b.y, b.y - M, b.x - M, 480 - M - b.x][l], va = [b.vy > 0, b.vy < 0, b.vx < 0, b.vx > 0][l]; if (d > R || !va) return;
      const j = J[l], largo = vert(l) ? b.y : b.x, voltea = () => { if (vert(l)) b.vx = -b.vx; else b.vy = -b.vy; };
      if (!j || j.vid <= 0) { voltea(); c.son('pared'); return; }
      if (d > -9 && Math.abs(largo - j.p) < j.l + R) {
        const q = (largo - j.p) / (j.l + R), k = Math.min(TOPE, Math.hypot(b.vx, b.vy) * 1.045), an = q * 1.05, nor = Math.cos(an) * k, tan = Math.sin(an) * k;
        if (l === 0) [b.vx, b.vy] = [tan, -nor]; else if (l === 1) [b.vx, b.vy] = [tan, nor]; else if (l === 2) [b.vx, b.vy] = [nor, tan]; else [b.vx, b.vy] = [-nor, tan];
        b.ef = lim(j.v / 420, -1, 1) * 260; b.ult = l; c.son('rebote'); if (c.esMio(l)) c.vibra(8); chispas.push({ x: b.x, y: b.y, t: 0.25 });
        if (++toques % 10 === 0 && bolas.length < 3) saca();
      } else if (d < -26) { j.vid--; b.fuera = true; c.son('golpe'); c.vibra(40); if (!j.vid && vivos() < 2) c.fin({ ganador: J.findIndex(x => x.vid > 0) }); }
    };
    const maquina = (j, l, dt) => { // mira la pelota que más pronto le llega y apunta con un error que baja con la dificultad
      let mej = null, tm = 9; for (const b of bolas) { const v = [b.vy, -b.vy, -b.vx, b.vx][l], d = [454 - b.y, b.y - M, b.x - M, 454 - b.x][l]; if (v > 0 && d / v < tm) { tm = d / v; mej = b; } }
      if ((j.err -= dt) <= 0) { j.err = 0.35; j.des = (c.azar() - 0.5) * (118 - c.dif * 8); }
      let ob = 240; if (mej && tm < 0.35 + c.dif * 0.09) { let q = vert(l) ? mej.y + mej.vy * tm : mej.x + mej.vx * tm; const a = M + R, z = 480 - a; while (q < a || q > z) q = q < a ? 2 * a - q : 2 * z - q; ob = q + j.des; }
      const vm = 150 + c.dif * 26, d = ob - j.p; return Math.abs(d) < 5 ? 0 : lim(d * 9, -vm, vm);
    };
    return {
      paso(dt) {
        if (espera > 0) { if ((espera -= dt) <= 0 && !bolas.length) saca(); }
        J.forEach((j, l) => {
          if (j.vid <= 0) return; let v = 0; const k = c.abajo[l] || {};
          if (c.quien[l] === 'bot') v = maquina(j, l, dt); else { if (k.izq || (vert(l) && k.arr)) v -= 430; if (k.der || (vert(l) && k.aba)) v += 430; if (v) j.meta = null; else if (j.meta != null) v = lim((j.meta - j.p) * 16, -900, 900); }
          j.v += (v - j.v) * Math.min(1, dt * 26); j.p = lim(j.p + j.v * dt, M + j.l * 0.6, 480 - M - j.l * 0.6);
        });
        for (const b of bolas) { const m = Math.hypot(b.vx, b.vy); b.vx += -b.vy / m * b.ef * dt; b.vy += b.vx / m * b.ef * dt; const q = m / Math.hypot(b.vx, b.vy); b.vx *= q; b.vy *= q; b.ef *= 1 - dt * 1.3; b.x += b.vx * dt; b.y += b.vy * dt; for (let l = 0; l < 4; l++) choca(b, l); if (Math.abs(b.vy) < 26 && n === 2) b.vy = 26 * Math.sign(b.vy || 1); b.r.push([b.x, b.y]); if (b.r.length > 26) b.r.shift(); }
        if (bolas.some(b => b.fuera)) { bolas = bolas.filter(b => !b.fuera); if (!bolas.length) { espera = 0.8; toques = 0; } }
        chispas.forEach(s => s.t -= dt); chispas = chispas.filter(s => s.t > 0);
      },
      toca(x, y, f, id, quien) { if (f === 'sube') return; if (quien != null) { J[quien].meta = vert(quien) ? y : x; return; } const h = c.jug; let l = 0; if (h > 1) { const d = [480 - y, y, x, 480 - x].slice(0, h); l = d.indexOf(Math.min(...d)); } this.de ||= {}; if (f === 'baja') this.de[id] = l; l = this.de[id] ?? l; J[l].meta = vert(l) ? y : x; },
      tecla() { },
      estado: () => ({ j: J.map(j => [Math.round(j.p), j.vid, j.l]), b: bolas.map(b => [Math.round(b.x), Math.round(b.y)]) }),
      fija(e) { e.j.forEach(([p, v, l], i) => Object.assign(J[i], { p, vid: v, l })); bolas = e.b.map(([x, y], i) => ({ x, y, r: [...(bolas[i]?.r || []), [x, y]].slice(-9) })); },
      pinta(g) {
        const p = c.pal; Tinta.fondo(g, 480, 480, p); g.setLineDash([7, 11]); Tinta.linea(g, n > 2 ? [[240, 160], [320, 240], [240, 320], [160, 240]] : [[M, 240], [454, 240]], 3, p.c, n > 2); g.setLineDash([]);
        for (let l = 0; l < 4; l++) if (!J[l] || J[l].vid <= 0) { const q = [[[14, 466], [466, 466]], [[14, 14], [466, 14]], [[14, 14], [14, 466]], [[466, 14], [466, 466]]][l]; Tinta.linea(g, q, 9, p.t); }
        J.forEach((j, l) => { if (j.vid <= 0) return; const co = A.colorJ(l), q = [[j.p - j.l, 456, j.l * 2, 11], [j.p - j.l, 13, j.l * 2, 11], [13, j.p - j.l, 11, j.l * 2], [456, j.p - j.l, 11, j.l * 2]][l]; Tinta.caja(g, ...q, co, p.t, 3, 0); for (let i = 0; i < j.vid; i++) { const s = 15, o = 240 - (j.vid - 1) * s / 2 + i * s; Tinta.forma(g, l, ...[[o, 436], [o, 44], [44, o], [436, o]][l], 4, co, null); } });
        for (const b of bolas) { if (b.r.length > 2) { g.globalAlpha = 0.45; Tinta.linea(g, b.r, 3, p.b); g.globalAlpha = 1; } Tinta.bola(g, b.x, b.y, R, p.t, p.t, 0); }
        for (const s of chispas) for (let i = 0; i < 6; i++) { const a = i * TAU / 6, r = (0.25 - s.t) * 90; Tinta.linea(g, [[s.x + Math.cos(a) * r, s.y + Math.sin(a) * r], [s.x + Math.cos(a) * (r + 7), s.y + Math.sin(a) * (r + 7)]], 2.5, p.b); }
      },
    };
  },
});
