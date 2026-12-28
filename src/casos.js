// TURNO DE NOCHE · expedientes que no se acaban. Cada uno sale de su número: el 214 es el mismo en todos los equipos del mundo.
'use strict';
(() => {
  const FUERA = ['espejo'], tam = (id) => A.porId[id];
  /** Arma un expediente: quién lo trajo, de qué época, qué pasó y qué pide. La época y el objeto salen de la sala del juego para que todo cuadre. */
  A.caso = (n, clave = 'caso') => {
    const az = A.azar(A.semilla(clave + n)), G = A.H().casos, d = az.de(A.lista.filter(q => !FUERA.includes(q.id))), s = d.sala, dif = lim(2 + (+n ? Math.floor(n / 9) : az.ent(3)) + az.ent(3), 1, clave === 'caso' ? 10 : 7);
    const v = { nombre: az.de(G.nombres[s]), lugar: az.de(G.lugares[s]), con: az.de(G.con), juego: T('g.' + d.id + '.n'), obj: az.de(G.objetos[s]) }, llena = (t) => t.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);
    const h = az.de(G.historias), mods = d.tipo === 'lienzo' ? ['', '', 'rapido', 'lento', 'espejo'] : [''], mod = az.de(d.id === 'pianola' ? ['', 'espejo'] : mods);
    return { n, id: d.id, sala: s, dif, mod, semilla: az.ent(4294967295), titulo: llena(h.t), texto: [az.de(G.llegada), h.x, az.de(G.detalle)].map(llena).join(' '), pide: llena(h.p), a: llena(h.a), b: llena(h.b), ra: llena(h.ra), rb: llena(h.rb), obj: az.baraja(OB[s]).slice(0, 2), quien: az.de(['dalia', 'balatu', 'lumbre', 'merma']), meta: d.meta && d.id !== 'culebra' ? Math.round(d.meta(dif) * (mod === 'rapido' ? 0.85 : 1)) : null };
  };
  const OB = [['tablilla', 'balanza', 'caja'], ['corona', 'libro', 'mesa'], ['fogata', 'arbol', 'puerta'], ['archivador', 'lampara', 'reloj'], ['silla', 'lampara', 'mesa'], ['maquina', 'edificio', 'puerta'], ['ventana', 'cama', 'caja'], ['archivador', 'silla', 'reloj'], ['celular', 'cama', 'tranvia'], ['espejo', 'carta', 'libro']]; A.OB = OB;
  const juega = (k, alFin, alSalir) => { const d = tam(k.id); A.jugar(k.id, { modo: 'caso', dif: k.dif, mod: k.mod, semilla: k.semilla, meta: k.meta, rivales: d.rivales ? 1 : 0, opc: k.id === 'ajedrez' ? { modo: 'problema', cuantos: 1 } : k.id === 'dilemo' ? { cuantos: 2 } : {}, alSalir, final: (r) => { A.cierraJuego(); alFin(r); } }); };
  const chapa = (k) => el('p', { class: 'chapa' }, `${T('g.' + k.id + '.n')} · ${T('dificultad')} ${k.dif}${k.mod ? ' · ' + T('mod.' + k.mod) : ''}${k.meta ? ' · ' + T('meta_puntos', { n: k.meta }) : ''}`);

  A.turno = () => {
    const v = A.pantalla('caso', T('noche.t'), A.portada), n = A.S.casos + 1, k = A.caso(n), hoy = new Date().toLocaleDateString('sv'), hecho = A.S.dia === hoy, r = A.caso(hoy, 'dia');
    v.append(A.hoja({ sala: k.sala, objetos: k.obj, gente: [['visita', 'quieto'], [k.quien, 'senala']], semilla: k.semilla % 997 }), el('p', { class: 'expediente' }, T('noche.exp', { n: String(n).padStart(3, '0') })), el('h2', {}, k.titulo), el('p', {}, k.texto), el('p', { class: 'pide' }, k.pide), chapa(k), el('button', { class: 'b si grande', onclick: () => juega(k, (x) => cierra(k, x), A.turno) }, T('jugar')));
    v.append(el('section', { class: 'dia' }, el('h3', {}, T('dia.t')), el('p', {}, hecho ? T('dia.hecho', { n: A.S.racha }) : T('dia.x', { n: A.S.racha })), chapa(r), hecho ? '' : el('button', { class: 'b', onclick: () => juega(r, (x) => { if (!x.gana) return A.dialogo({ titulo: T('casi'), clase: 'angosto', alCerrar: A.turno, cuerpo: [el('p', {}, T('sin_castigo'))], botones: [[T('otra_vez'), () => juega(r, () => A.turno(), A.turno), 'si'], [T('volver'), A.turno]] }); const ay = new Date(Date.now() - 864e5).toLocaleDateString('sv'); A.S.racha = A.S.dia === ay ? A.S.racha + 1 : 1; A.S.dia = hoy; A.S.fichas += 25; A.guarda(); A.logra(); A.di(T('fichas_mas', { n: 25 })); A.turno(); }, A.turno) }, T('dia.jugar'))));
  };
  const cierra = (k, r) => {
    if (!r.gana) return A.dialogo({ titulo: T('casi'), clase: 'angosto', cierra: false, cuerpo: [el('p', {}, T('sin_castigo'))], botones: [[T('otra_vez'), () => juega(k, (x) => cierra(k, x), A.turno), 'si'], [T('noche.pasa'), () => { A.S.casos++; A.guarda(); A.turno(); }], [T('volver'), A.turno]] });
    const elige = (q) => { A.S.casos++; A.S.eje.g += q === 'a' ? 1 : -1; const p = 8 + k.dif * 2; A.S.fichas += p; A.guarda(); A.logra(); A.dialogo({ titulo: T('noche.cerrado', { n: String(k.n).padStart(3, '0') }), clase: 'angosto', alCerrar: A.turno, cuerpo: [el('p', {}, q === 'a' ? k.ra : k.rb), el('p', { class: 'sello' }, T('fichas_mas', { n: p }))], botones: [[T('noche.otro'), A.turno, 'si']] }); };
    const v = A.pantalla('caso', k.titulo, A.turno); v.append(A.hoja({ sala: k.sala, objetos: k.obj, gente: [['visita', 'piensa'], [k.quien, 'habla']], semilla: k.semilla % 997 }), el('p', {}, T('noche.decide')), el('div', { class: 'ops' }, el('button', { class: 'b op', onclick: () => elige('a') }, k.a), el('button', { class: 'b op', onclick: () => elige('b') }, k.b)));
  };
})();
