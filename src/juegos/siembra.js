// SIEMBRA · de la familia del mancala. Cada lado tiene una semilla dorada que vale por tres y se siembra siempre de última.
'use strict';
A.siembra = {
  // h: 14 hoyos (0-5 y granero 6 de quien empieza; 7-12 y granero 13 del otro lado). o: dónde está cada semilla dorada.
  juega(e, i) {
    const h = e.h.slice(), o = e.o.slice(), j = e.j, mio = j ? 13 : 6, su = j ? 6 : 13; let n = h[i], p = i; const dor = o.map((x, k) => x === i ? k : -1).filter(k => k >= 0), pasos = []; h[i] = 0;
    while (n > 0) { p = (p + 1) % 14; if (p === su) continue; h[p]++; n--; pasos.push(p); if (n < dor.length) o[dor[n]] = p; }
    let cap = 0; if (p !== mio && h[p] === 1 && (p < 6 ? 0 : 1) === j && p !== 6 && p !== 13 && h[12 - p] > 0) { cap = h[12 - p] + 1; h[mio] += cap; o.forEach((x, k) => { if (x === p || x === 12 - p) o[k] = mio; }); h[p] = h[12 - p] = 0; }
    const s = { h, o, j: p === mio ? j : 1 - j, pasos, cap, otra: p === mio }; const l0 = h.slice(0, 6).every(x => !x), l1 = h.slice(7, 13).every(x => !x);
    if (l0 || l1) { for (let k = 0; k < 6; k++) { h[6] += h[k]; h[k] = 0; h[13] += h[7 + k]; h[7 + k] = 0; } o.forEach((x, k) => { if (x < 6) o[k] = 6; else if (x > 6 && x < 13) o[k] = 13; }); s.fin = true; } return s;
  },
  pts: (e, j) => e.h[j ? 13 : 6] + 2 * e.o.filter(x => x === (j ? 13 : 6)).length, movs: (e) => [0, 1, 2, 3, 4, 5].map(k => k + (e.j ? 7 : 0)).filter(i => e.h[i]),
  busca(e, j, pr, al = -1e9, be = 1e9) { if (e.fin || !pr) return [this.pts(e, j) - this.pts(e, 1 - j)]; const mx = e.j === j; let mv = mx ? -1e9 : 1e9, mm = -1; for (const m of this.movs(e)) { const v = this.busca(this.juega(e, m), j, pr - 1, al, be)[0]; if (mx ? v > mv : v < mv) { mv = v; mm = m; } if (mx) al = Math.max(al, v); else be = Math.min(be, v); if (al >= be) break; } return [mv, mm]; },
};
A.juego({
  id: 'siembra', sala: 0, tipo: 'caja', max: 2, rivales: true, lan: 'turnos',
  iniciar(c) {
    let e = { h: [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0], o: [c.azar.ent(6), 0], j: 0 }, vis = null, quieto = false; e.o[1] = 12 - e.o[0]; const abajo = c.yo || 0, av = el('p', { class: 'turno' }), tab = el('div', { class: 'siembra' }); c.caja.append(av, tab);
    const semillas = (n, d, i) => { const r = A.azar(i * 71 + 3); return Array.from({ length: Math.min(n, 22) }, (_, k) => el('i', { class: k < d ? 'oro' : '', style: `left:${50 + Math.cos(k * 2.4 + r()) * Math.sqrt(k + 0.3) * 9.5}%;top:${50 + Math.sin(k * 2.4 + r()) * Math.sqrt(k + 0.3) * 9.5}%` })); };
    const hoyo = (i) => { const h = vis?.h || e.h, o = vis?.o || e.o, d = o.filter(x => x === i).length, gr = i === 6 || i === 13, du = i < 7 ? 0 : 1, act = !gr && !quieto && c.esMio(e.j) && du === e.j && h[i]; return el(gr ? 'div' : 'button', { class: `hoyo ${gr ? 'granero' : ''} ${act ? 'act' : ''} ${vis?.p === i ? 'cae' : ''}`, style: `--j:${A.colorJ(du)}`, disabled: !gr && !act, 'aria-label': `${gr ? T('si.granero') : T('si.hoyo', { n: (i % 7) + 1 })} · ${c.nombre(du)}: ${h[i]}${d ? ' + ' + T('si.oro') : ''}`, onclick: act ? () => c.juega(i) : null }, semillas(h[i], d, i), el('b', {}, gr ? String(A.siembra.pts({ h, o }, du)) : String(h[i]))); };
    const pinta = () => { av.textContent = T('turno_de', { x: c.nombre(e.j) }); av.style.setProperty('--j', A.colorJ(e.j)); const a = abajo ? 7 : 0, b = abajo ? 0 : 7, f = document.activeElement?.getAttribute?.('aria-label'); tab.replaceChildren(hoyo(b + 6), el('div', { class: 'filas' }, el('div', {}, [5, 4, 3, 2, 1, 0].map(k => hoyo(b + k))), el('div', {}, [0, 1, 2, 3, 4, 5].map(k => hoyo(a + k)))), hoyo(a + 6)); if (f) [...tab.querySelectorAll('button')].find(q => !q.disabled)?.focus({ preventScroll: true }); };
    const sigue = () => { pinta(); if (c.quien[e.j] === 'bot') c.luego(() => { const l = A.siembra.movs(e), m = c.azar() < 0.4 - c.dif * 0.045 ? c.azar.de(l) : A.siembra.busca(e, e.j, 1 + Math.min(7, Math.ceil(c.dif * 0.75)))[1]; c.juega(m < 0 ? l[0] : m); }, 700); };
    sigue(); c.pie(T('si.pie'));
    return { turno: () => e.j, ocupado: () => quieto, mueve(i) { if (quieto || !A.siembra.movs(e).includes(i)) return; const s = A.siembra.juega(e, i); quieto = true; const h = e.h.slice(), o = e.o.slice(); let k = 0; const dor = o.map((x, q) => x === i ? q : -1).filter(q => q >= 0); h[i] = 0;
      const cae = () => { if (k < s.pasos.length) { const p = s.pasos[k]; h[p]++; const faltan = s.pasos.length - 1 - k; if (faltan < dor.length) o[dor[faltan]] = p; dor.forEach((d, q) => { if (q < faltan) o[d] = -1; }); vis = { h, o, p }; k++; c.son('ficha'); pinta(); c.luego(cae, A.S.aj.quieto ? 90 : 170); return; } vis = null; quieto = false; e = s; if (s.cap) { c.son('campana'); c.pie(T('si.captura', { n: s.cap })); } else if (s.otra && !s.fin) c.pie(T('si.otra')); if (s.fin) { quieto = true; pinta(); const a = A.siembra.pts(e, 0), b = A.siembra.pts(e, 1), tx = `${a} · ${b}`; return a === b ? c.fin({ gana: false, titulo: T('empate'), texto: tx }) : c.fin({ ganador: a > b ? 0 : 1, texto: tx }); } sigue(); }; cae(); } };
  },
});
