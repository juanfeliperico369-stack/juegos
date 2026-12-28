// CUATRO · cuatro en línea con un giro: una vez por partida cada quien puede voltear el tablero y todo cae hacia el otro lado.
'use strict';
A.cuatro = {
  L: (() => { const r = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [0, 1, 2, 3].map(i => [x + a * i, y + b * i]); if (l.every(([p, q]) => p >= 0 && p < 7 && q >= 0 && q < 6)) r.push(l.map(([p, q]) => p * 6 + q)); } return r; })(), // celda = columna * 6 + altura
  cae: (t, x, j) => { for (let y = 0; y < 6; y++) if (!t[x * 6 + y]) { t[x * 6 + y] = j; return y; } return -1; },
  voltea: (t) => { const r = new Uint8Array(42); for (let x = 0; x < 7; x++) { const c = []; for (let y = 5; y >= 0; y--) if (t[x * 6 + y]) c.push(t[x * 6 + y]); c.forEach((v, y) => r[x * 6 + y] = v); } return r; },
  gana(t) { const g = [null, null, null]; for (const l of this.L) { const v = t[l[0]]; if (v && !g[v] && l.every(i => t[i] === v)) g[v] = l; } return g; },
  valor(t, j) { let s = 0; for (const l of this.L) { let a = 0, b = 0; for (const i of l) if (t[i] === j) a++; else if (t[i]) b++; if (a && !b) s += [0, 1, 5, 24, 9000][a]; else if (b && !a) s -= [0, 1, 5, 27, 9000][b]; } return s; },
  busca(t, j, giros, prof, al = -1e9, be = 1e9) {
    const g = this.gana(t), o = 3 - j; if (g[o]) return [-8000 - prof]; if (g[j]) return [8000 + prof]; if (!prof) return [this.valor(t, j)]; let mj = -1e9, mm = -1;
    for (const m of [3, 2, 4, 1, 5, 0, 6, 7]) { let n, gi = giros; if (m === 7) { if (!giros[j - 1]) continue; n = this.voltea(t); gi = giros.slice(); gi[j - 1]--; } else { if (t[m * 6 + 5]) continue; n = t.slice(); this.cae(n, m, j); } const v = -this.busca(n, o, gi, prof - 1, -be, -al)[0]; if (v > mj) { mj = v; mm = m; } if (v > al) al = v; if (al >= be) break; }
    return mm < 0 ? [0] : [mj, mm];
  },
};
A.juego({
  id: 'cuatro', sala: 3, tipo: 'caja', max: 2, rivales: true, lan: 'turnos',
  iniciar(c) {
    let t = new Uint8Array(42), tur = 0, gi = [1, 1], ult = -1, lin = [], quieto = false; const tab = el('div', { class: 'cuatro' }), av = el('p', { class: 'turno' }), bG = el('button', { class: 'b', onclick: () => { if (c.esMio(tur) && gi[tur] && !quieto) c.juega(7); } }); c.caja.append(av, tab, el('div', { class: 'barra' }, bG));
    const col = Array.from({ length: 7 }, (_, x) => el('button', { class: 'col', onclick: () => { if (c.esMio(tur) && !t[x * 6 + 5] && !quieto) c.juega(x); } })); tab.append(...col); A.rejilla(tab, 7);
    const pinta = () => { av.textContent = T('turno_de', { x: c.nombre(tur) }); av.style.setProperty('--j', A.colorJ(tur)); bG.textContent = `⟲ ${T('cu4.voltear')} ×${gi[tur]}`; bG.disabled = !gi[tur] || !c.esMio(tur); col.forEach((b, x) => { let n = 0; b.replaceChildren(...[5, 4, 3, 2, 1, 0].map(y => { const v = t[x * 6 + y]; if (v) n++; return el('i', { class: (v ? 'f f' + v : '') + (lin.includes(x * 6 + y) ? ' lin' : '') + (ult === x * 6 + y ? ' ult' : ''), style: v ? `--j:${A.colorJ(v - 1)}` : null }); })); b.setAttribute('aria-label', T('cu4.col', { x: x + 1, n })); }); };
    const sigue = () => { pinta(); if (c.quien[tur] === 'bot') c.luego(() => { const err = Math.max(0, 0.42 - c.dif * 0.05), l = [0, 1, 2, 3, 4, 5, 6].filter(x => !t[x * 6 + 5]); const m = c.azar() < err ? c.azar.de(l) : A.cuatro.busca(t, tur + 1, gi, Math.min(6, 2 + (c.dif >> 1)))[1]; c.juega(m == null || m < 0 ? c.azar.de(l) : m); }, 520); };
    sigue(); c.pie(T('cu4.pie'));
    return { turno: () => tur, mueve(m) { if (m === 7) { if (!gi[tur]) return; gi[tur]--; t = A.cuatro.voltea(t); ult = -1; c.son('dado'); tab.classList.remove('gira'); void tab.offsetWidth; tab.classList.add('gira'); } else { if (!(m >= 0 && m < 7)) return; const y = A.cuatro.cae(t, m, tur + 1); if (y < 0) return; ult = m * 6 + y; c.son('ficha'); }
      const g = A.cuatro.gana(t); if (g[1] || g[2]) { lin = [...(g[1] || []), ...(g[2] || [])]; quieto = true; pinta(); return g[1] && g[2] ? c.fin({ gana: false, titulo: T('empate') }) : c.fin({ ganador: g[1] ? 0 : 1 }); } if (t.every(Boolean)) { quieto = true; pinta(); return c.fin({ gana: false, titulo: T('empate') }); } tur = 1 - tur; sigue(); } };
  },
});
