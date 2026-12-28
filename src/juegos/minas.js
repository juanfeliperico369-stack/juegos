// MINAS · nunca hay que adivinar: cada campo se comprueba con lógica antes de mostrarlo, y la pista explica el porqué.
'use strict';
A.minas = {
  vec: (W, H, i) => { const r = [], x = i % W, y = (i / W) | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && x + a >= 0 && x + a < W && y + b >= 0 && y + b < H) r.push(i + a + b * W); return r; },
  /** Deducciones seguras con lo que se ve. vista[i] = -1 si está tapada, número si está abierta. Devuelve { libres, minas, por }. */
  deduce(W, H, vista, V, total) {
    const g = []; vista.forEach((n, i) => { if (n < 1) return; const t = V[i].filter(j => vista[j] === -1); if (t.length) g.push({ c: t, n, i }); });
    const libres = new Set(), minas = new Set(); let por = null; const mar = (l, a, q) => { for (const x of l) if (!a.has(x)) { a.add(x); if (a === libres && !por) por = q; } };
    for (let v = 0, cam = true; cam && v < 12; v++) { const antes = libres.size + minas.size;
      const s = g.map(q => ({ c: q.c.filter(x => !minas.has(x) && !libres.has(x)), n: q.n - q.c.filter(x => minas.has(x)).length, i: q.i })).filter(q => q.c.length);
      for (const q of s) { if (q.n === 0) mar(q.c, libres, [q.i]); else if (q.n === q.c.length) mar(q.c, minas); }
      for (const a of s) for (const b of s) if (a !== b && a.c.length < b.c.length && Math.abs((a.i % W) - (b.i % W)) < 3 && Math.abs(a.i - b.i) < W * 2 + 3 && a.c.every(x => b.c.includes(x))) { const r = b.c.filter(x => !a.c.includes(x)), n = b.n - a.n; if (n === 0) mar(r, libres, [a.i, b.i]); else if (n === r.length) mar(r, minas); }
      cam = libres.size + minas.size > antes; }
    const tap = vista.map((n, i) => n === -1 ? i : -1).filter(i => i >= 0); if (minas.size === total) mar(tap.filter(i => !minas.has(i)), libres, []); return { libres, minas, por };
  },
  genera(W, H, M, ini, az) {
    const V = Array.from({ length: W * H }, (_, i) => this.vec(W, H, i)), pro = new Set([ini, ...V[ini]]), orden = [...Array(W * H).keys()].filter(i => !pro.has(i)); let ult = null;
    for (let v = 0; v < 400; v++) { const min = new Set(az.baraja(orden).slice(0, M)), num = V.map((l, i) => min.has(i) ? 9 : l.filter(j => min.has(j)).length), vista = Array(W * H).fill(-1); ult = { V, min, num }; const abre = (i) => { const p = [i]; while (p.length) { const q = p.pop(); if (vista[q] !== -1) continue; vista[q] = num[q]; if (!num[q]) p.push(...V[q]); } }; abre(ini);
      for (;;) { const { libres } = this.deduce(W, H, vista, V, M); if (!libres.size) break; libres.forEach(abre); } if (vista.filter(n => n === -1).length === M) return { ...ult, seguro: true }; if (v > 150 && M > 6 && v % 50 === 0) M--; }
    return ult;
  },
};
A.juego({
  id: 'minas', sala: 7, tipo: 'caja', max: 1,
  iniciar(c) {
    const W = c.dif < 4 ? 8 : 9, H = [8, 9, 9, 10, 11, 11, 12, 12, 13, 13][c.dif - 1], dens = 0.11 + c.dif * 0.009, MAXV = c.ayuda ? 3 : 1; let M = Math.round(W * H * dens), campo = null, vista = Array(W * H).fill(-1), ban = new Set(), vid = MAXV, bandera = false, t0 = 0, luz = null;
    const tab = el('div', { class: 'rejilla minas', style: `--cols:${W};--filas:${H}`, role: 'grid' }), bB = el('button', { class: 'b', 'aria-pressed': 'false', onclick: () => { bandera = !bandera; bB.setAttribute('aria-pressed', bandera); c.son('toque'); } }, '⚑ ' + T('mi.bandera')), bP = el('button', { class: 'b', onclick: () => pista() }, T('pista'));
    const cel = Array.from({ length: W * H }, (_, i) => { let lar = null, hizo = false; const b = el('button', { class: 'cel', onclick: () => { if (hizo) { hizo = false; return; } bandera && vista[i] === -1 ? marca(i) : abre(i); }, oncontextmenu: (e) => { e.preventDefault(); if (!hizo) marca(i); }, onpointerdown: (e) => { hizo = false; if (e.pointerType !== 'mouse') lar = setTimeout(() => { hizo = true; marca(i); c.vibra(20); }, 380); }, onpointerup: () => clearTimeout(lar), onpointerleave: () => clearTimeout(lar), onkeydown: (e) => { if (e.key === 'f' || e.key === 'F') marca(i); } }); return b; }); tab.append(...cel); A.rejilla(tab, W);
    c.caja.append(tab, el('div', { class: 'barra' }, bB, bP));
    const pinta = () => { cel.forEach((b, i) => { const n = vista[i]; b.className = 'cel' + (n >= 0 ? ' ab n' + n : '') + (ban.has(i) ? ' ban' : '') + (luz?.has(i) ? ' luz' : ''); b.textContent = n === 9 ? '✸' : n > 0 ? n : ban.has(i) ? '⚑' : ''; b.setAttribute('aria-label', `${(i % W) + 1}, ${((i / W) | 0) + 1}: ${n === -1 ? (ban.has(i) ? T('mi.bandera') : T('mi.tapada')) : n === 9 ? T('mi.mina') : n}`); }); c.marca(`⚑ ${M - ban.size}` + (MAXV > 1 ? `   ${'●'.repeat(vid)}` : '')); };
    const marca = (i) => { if (vista[i] !== -1) return; ban.has(i) ? ban.delete(i) : ban.add(i); c.son('ficha'); pinta(); };
    const abre = (i) => { luz = null; if (ban.has(i)) return; if (!campo) { campo = A.minas.genera(W, H, M, i, c.azar); M = campo.min.size; t0 = performance.now(); }
      if (vista[i] > 0) { const v = campo.V[i]; if (v.filter(j => ban.has(j) || vista[j] === 9).length === vista[i]) { const l = v.filter(j => vista[j] === -1 && !ban.has(j)); l.forEach(abre); } return; } if (vista[i] !== -1) return;
      if (campo.min.has(i)) { vista[i] = 9; vid--; c.son('golpe'); c.vibra(90); if (vid <= 0) { campo.min.forEach(j => vista[j] = 9); pinta(); return c.fin({ gana: false, texto: T('mi.fin_mal') }); } return pinta(); }
      const p = [i]; while (p.length) { const q = p.pop(); if (vista[q] !== -1 || ban.has(q)) continue; vista[q] = campo.num[q]; if (!campo.num[q]) p.push(...campo.V[q]); } c.son('toque'); pinta();
      if (vista.every((n, j) => n !== -1 || campo.min.has(j))) c.fin({ gana: true, texto: T('mi.fin', { n: Math.round((performance.now() - t0) / 1000) }) }); };
    const pista = () => { if (!campo) { c.pie(T('mi.empieza')); return; } const d = A.minas.deduce(W, H, vista.map(n => n === 9 ? -1 : n), campo.V, M), l = [...d.libres].filter(i => vista[i] === -1); const mal = [...ban].find(i => !campo.min.has(i)); if (mal != null) { luz = new Set([mal]); c.pie(T('mi.mal')); } else if (l.length) { luz = new Set([...(d.por || []), l[0]]); c.pie(d.por?.length > 1 ? T('mi.dos') : d.por?.length ? T('mi.uno') : T('mi.cuenta')); } pinta(); };
    pinta(); c.pie(T('mi.empieza')); return { };
  },
});
