// ESPEJO · cinco rasgos medidos con veinte frases. Todo se queda en este equipo y ningún extremo es mejor que el otro.
'use strict';
A.juego({
  id: 'espejo', sala: 9, tipo: 'caja', max: 1,
  iniciar(c) {
    // rasgos: o apertura, r orden, e extraversión, a amabilidad, n sensibilidad · el signo dice hacia dónde suma
    const F = 'o+ r+ e+ a+ n+ o- r- e- a- n- o+ r+ e+ a+ n+ o- r- e- a- n-'.split(' ').map((z, i) => ({ k: z[0], s: z[1] === '+' ? 1 : -1, i: i + 1 })), l = c.azar.baraja(F), s = { o: 0, r: 0, e: 0, a: 0, n: 0 }, caja = el('div', { class: 'dilema espejo' }); c.caja.append(caja); let i = 0; const his = [];
    const pinta = () => { const q = l[i]; c.marca(`${i + 1} / ${l.length}`); caja.replaceChildren(el('p', { class: 'nota' }, T('es.pregunta')), el('h2', { tabindex: -1, 'aria-live': 'polite' }, T('es.f' + q.i)), el('div', { class: 'escala' }, [0, 1, 2, 3, 4].map(v => el('button', { class: 'b', onclick: () => { his.push(v); s[q.k] += (v - 2) * q.s; c.son('toque'); i++; i < l.length ? pinta() : fin(); } }, T('es.v' + v)))), i ? el('button', { class: 'b plano', onclick: () => { i--; const p = l[i]; s[p.k] -= (his.pop() - 2) * p.s; pinta(); } }, T('es.atras')) : ''); };
    const fin = () => { const ej = Object.keys(s), fuerte = ej.slice().sort((a, b) => Math.abs(s[b]) - Math.abs(s[a]))[0], seg = ej.slice().sort((a, b) => Math.abs(s[b]) - Math.abs(s[a]))[1], al = (k) => T(`es.${k}${s[k] >= 0 ? 'A' : 'B'}`); const W = 260, R = 92, pt = (k, v) => { const a = -Math.PI / 2 + ej.indexOf(k) * TAU / 5; return [W / 2 + Math.cos(a) * v, W / 2 + Math.sin(a) * v]; };
      const dib = Tinta.lienzo(W, W, (g) => { const p = A.SALAS[9]; Tinta.fondo(g, W, W, p, 'e'); for (const f of [0.33, 0.66, 1]) Tinta.linea(g, ej.map(k => pt(k, R * f)), 1.5, p.t, true); Tinta.mancha(g, ej.map(k => pt(k, R * (0.14 + 0.86 * (s[k] + 8) / 16))), p.a, p.t, 4, 3); }, { class: 'dib' });
      caja.replaceChildren(el('h2', { tabindex: -1 }, T('es.eres', { x: al(fuerte), y: al(seg) })), dib, el('div', { class: 'barras' }, ej.map(k => el('div', {}, el('span', {}, T('es.' + k)), el('i', { style: `width:${(s[k] + 8) / 16 * 100}%` }), el('b', {}, `${Math.round((s[k] + 8) / 16 * 100)}`)))), el('p', {}, T('es.t' + fuerte + (s[fuerte] >= 0 ? 'A' : 'B'))), el('p', { class: 'nota' }, T('es.nota')), el('button', { class: 'b si', onclick: () => c.fin({ gana: true, texto: T('es.fin') }) }, T('listo'))); caja.querySelector('h2').focus({ preventScroll: true }); c.marca(''); c.son('campana'); };
    pinta(); c.pie(T('es.pie')); return { cruda(k) { const n = +k.replace('Digit', '') - 1; if (n >= 0 && n < 5 && i < l.length) { caja.querySelectorAll('.escala button')[n].click(); return true; } } };
  },
});
