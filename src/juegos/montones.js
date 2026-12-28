// MONTONES · el Nim de la feria de 1940 y de la máquina Nimrod. Las lámparas muestran cada montón en binario: ahí está el secreto.
'use strict';
A.juego({
  id: 'montones', sala: 3, tipo: 'caja', max: 2, rivales: true, lan: 'turnos',
  iniciar(c) {
    const az = c.azar, k = c.dif < 4 ? 3 : c.dif < 8 ? 4 : 5, rev = c.dif > 5 && az() < 0.5; let m = Array.from({ length: k }, () => 1 + az.ent(3 + Math.min(4, c.dif)) + (c.dif > 3 ? 1 : 0)); const xor = (l) => l.reduce((a, b) => a ^ b, 0); if (!xor(m)) m[0]++; let tur = 0, sel = [-1, 0], lamp = c.dif < 6;
    const tab = el('div', { class: 'montones' }), bOk = el('button', { class: 'b si', onclick: () => { if (sel[1]) c.juega(sel); } }), av = el('p', { class: 'turno' }), bL = el('button', { class: 'b', 'aria-pressed': String(lamp), onclick: () => { lamp = !lamp; bL.setAttribute('aria-pressed', lamp); pinta(); } }, T('mo.lamparas')); c.caja.append(av, tab, el('div', { class: 'barra' }, bOk, bL));
    const pinta = () => { const mio = c.esMio(tur); av.textContent = T('turno_de', { x: c.nombre(tur) }) + ' · ' + T(rev ? 'mo.reves' : 'mo.normal'); av.style.setProperty('--j', A.colorJ(tur)); bOk.disabled = !sel[1] || !mio; bOk.textContent = sel[1] ? T('mo.quitar', { n: sel[1] }) : T('mo.escoge');
      tab.replaceChildren(...m.map((n, i) => el('div', { class: 'monton', role: 'group', 'aria-label': T('mo.monton', { i: i + 1, n }) }, el('div', { class: 'fichas' }, Array.from({ length: n }, (_, q) => { const van = n - q; return el('button', { class: 'fic' + (sel[0] === i && van <= sel[1] ? ' va' : ''), disabled: !mio, 'aria-label': T('mo.quitar', { n: van }), onclick: () => { sel = sel[0] === i && sel[1] === van ? [-1, 0] : [i, van]; c.son('toque'); pinta(); } }); })), lamp ? el('div', { class: 'lamps', 'aria-hidden': 'true' }, [4, 2, 1].map(b => el('i', { class: (n >= b * 2 ? (n & b) : n & b) ? 'on' : '' }, String(b)))) : '')), lamp ? el('p', { class: 'xor' }, T('mo.suma'), ' ', [4, 2, 1].map(b => el('i', { class: xor(m) & b ? 'on' : '' }, xor(m) & b ? '1' : '0'))) : ''); };
    const maquina = () => { const vivos = m.filter(Boolean), gr = m.filter(q => q > 1).length; let j; if (az() < 0.28 + c.dif * 0.075) { if (rev && gr <= 1) { const i = m.indexOf(Math.max(...m)), otros = vivos.length - 1; j = m[i] === 1 ? [i, 1] : [i, otros % 2 ? m[i] : m[i] - 1]; } else { const x = xor(m), i = m.findIndex(q => (q ^ x) < q); if (x && i >= 0) j = [i, m[i] - (m[i] ^ x)]; } } if (!j) { const i = az.de(m.map((q, t) => q ? t : -1).filter(t => t >= 0)); j = [i, 1 + az.ent(Math.min(m[i], 3))]; } c.juega(j); };
    const sigue = () => { pinta(); if (c.quien[tur] === 'bot') c.luego(maquina, 900); };
    sigue(); c.pie(T(rev ? 'mo.pie_reves' : 'mo.pie'));
    return { turno: () => tur, mueve([i, n]) { if (!(m[i] >= n && n > 0)) return; m[i] -= n; sel = [-1, 0]; c.son('ficha'); if (m.every(q => !q)) { pinta(); return c.fin({ ganador: rev ? 1 - tur : tur }); } tur = 1 - tur; sigue(); } };
  },
});
