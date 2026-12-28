// QUINCE · el rompecabezas de 1880 con su vieja trampa: algunas mesas no tienen solución, y descubrirlo también es ganar.
'use strict';
A.quincePar = (l, n) => { let inv = 0; const s = l.filter(Boolean); for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) if (s[i] > s[j]) inv++; const fila = n - Math.floor(l.indexOf(0) / n); return n % 2 ? inv % 2 === 0 : (inv + fila) % 2 === 1; };
A.juego({
  id: 'quince', sala: 1, tipo: 'caja', max: 1,
  iniciar(c) {
    const n = c.dif < 3 ? 3 : c.dif < 8 ? 4 : 5, az = c.azar, meta = [...Array(n * n - 1).keys()].map(i => i + 1).concat(0), trampa = c.opc.trampa ?? (c.dif > 2 && az() < 0.28); let l = meta.slice(), mov = 0, cast = 0;
    let h = n * n - 1, ant = -1; const vec = (i) => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n < n * n ? i + n : -1].filter(x => x >= 0); for (let i = 0; i < 20 + c.dif * 22; i++) { const v = az.de(vec(h).filter(x => x !== ant)); l[h] = l[v]; l[v] = 0; ant = h; h = v; } if (l.join() === meta.join()) { const v = vec(h)[0]; l[h] = l[v]; l[v] = 0; h = v; } if (trampa) { const i = l.findIndex((q, k) => q && l[k + 1]); [l[i], l[i + 1]] = [l[i + 1], l[i]]; }
    const S = 360, fondo = Tinta.lienzo(S, S, (g) => Tinta.vineta(g, S, S, { sala: az.ent(10), objetos: az.baraja(Object.keys(Tinta.OBJ)).slice(0, 3), gente: [['visita', 'alza']], semilla: c.semilla % 999 })).toDataURL();
    const tab = el('div', { class: 'rejilla quince', style: `--cols:${n};--filas:${n}` }); c.caja.append(tab, el('div', { class: 'barra' }, el('button', { class: 'b', onclick: () => imposible() }, T('qu.imposible')))); A.rejilla(tab, n);
    const pinta = () => { const f = document.activeElement?.dataset?.i; tab.replaceChildren(...l.map((q, i) => el('button', { class: 'cel' + (q ? '' : ' hueco'), 'data-i': i, disabled: !q, 'aria-label': q ? String(q) : T('qu.hueco'), style: q ? `background-image:url(${fondo});background-size:${n * 100}% ${n * 100}%;background-position:${((q - 1) % n) / (n - 1) * 100}% ${Math.floor((q - 1) / n) / (n - 1) * 100}%` : null, onclick: () => toca(i) }, q ? el('b', {}, String(q)) : ''))); if (f != null) tab.children[f]?.focus(); c.pie(T('qu.mov', { n: mov })); };
    const toca = (i) => { const fi = (i / n) | 0, co = i % n, hf = (h / n) | 0, hc = h % n; if (fi !== hf && co !== hc) return c.son('pared'); const d = fi === hf ? Math.sign(co - hc) : Math.sign(fi - hf) * n; while (h !== i) { l[h] = l[h + d]; h += d; mov++; } l[h] = 0; c.son('ficha'); c.vibra(6); pinta(); if (l.join() === meta.join()) c.fin({ gana: true, texto: T('qu.fin', { n: mov }) }); };
    const imposible = () => { if (trampa) return c.fin({ gana: true, texto: T('qu.cierto') }); cast++; mov += 20; c.son('mal'); pinta(); c.pie(T('qu.falso')); if (cast >= 3) c.fin({ gana: false }); };
    pinta(); return { tecla(j, a, ab) { if (!ab || !A.DIR[a] || tab.contains(document.activeElement)) return; const [x, y] = A.DIR[a], i = h - x - y * n; if (i >= 0 && i < n * n && (y || ((i / n) | 0) === ((h / n) | 0))) toca(i); } };
  },
});
