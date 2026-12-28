// El marco donde corren todos los juegos: reloj de paso fijo (igual de rápido en cualquier equipo), controles, pausa, relevos, red y final.
'use strict';
/**
 * Registra un juego. d: { id, sala, tipo: 'lienzo' | 'caja', w, h, max (personas en la misma pantalla), rivales (acepta máquina),
 *   lan: 'marcas' | 'turnos' | 'vivo', meta: (dif) => puntos | null, mandos: [[acción, dibujo]…], iniciar(c) }
 * iniciar devuelve lo que tenga: { paso(dt), pinta(g), toca(x, y, fase, id), tecla(j, acción, abajo), mueve(jugada), estado(), fija(e), cerrar() }
 */
A.juego = (d) => { A.lista.push(d); A.porId[d.id] = d; };

A.dialogo = ({ titulo, cuerpo = [], botones = [], cierra = true, clase = '', alCerrar }) => {
  let ido = false; const id = 'd' + Math.random().toString(36).slice(2, 7);
  const d = el('dialog', { class: 'dialogo ' + clase, 'aria-labelledby': id });
  const sal = (fn) => { if (ido) return; ido = true; d.close(); d.remove(); if (fn) fn(); else if (alCerrar) alCerrar(); };
  d.append(el('h2', { id, tabindex: -1 }, titulo), el('div', { class: 'cuerpo' }, cuerpo), botones.length ? el('div', { class: 'botones' }, botones.map(([t, fn, k]) => el('button', { class: 'b ' + (k || ''), onclick: () => { A.son('toque'); sal(fn || (() => alCerrar && alCerrar())); } }, t))) : '');
  if (cierra) d.prepend(el('button', { class: 'cerrar', 'aria-label': T('cerrar'), onclick: () => sal() }, '×'));
  d.addEventListener('cancel', (e) => { e.preventDefault(); if (cierra) sal(); });
  document.body.append(d); d.showModal(); (d.querySelector('.b.si') || d.querySelector('.b') || d.querySelector('h2')).focus({ preventScroll: true });
  return { cierra: sal, nodo: d };
};

const TECLAS = [
  { izq: 'KeyA', der: 'KeyD', arr: 'KeyW', aba: 'KeyS', a: 'Space', b: 'KeyE' }, { izq: 'ArrowLeft', der: 'ArrowRight', arr: 'ArrowUp', aba: 'ArrowDown', a: 'Enter', b: 'ShiftRight' },
  { izq: 'KeyJ', der: 'KeyL', arr: 'KeyI', aba: 'KeyK', a: 'KeyO', b: 'KeyU' }, { izq: 'Numpad4', der: 'Numpad6', arr: 'Numpad8', aba: 'Numpad5', a: 'Numpad0', b: 'NumpadDecimal' },
];
A.TECLAS = TECLAS; A.teclaDe = (j, acc) => A.S.aj.teclas[j + '.' + acc] || TECLAS[j][acc];
A.nombreTecla = (c) => ({ Space: '␣', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Enter: '↵', ShiftRight: '⇧' }[c] || c.replace(/^Key|^Digit/, '').replace('Numpad', 'Num '));

/** Convierte el arrastre del dedo en direcciones: sirve para culebra, laberinto, bodega. */
A.desliza = (cb, toque) => { const d = {}; return (x, y, f, id) => { if (f === 'baja') d[id] = [x, y, false]; else if (f === 'mueve' && d[id]) { const dx = x - d[id][0], dy = y - d[id][1]; if (Math.hypot(dx, dy) > 20) { cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'der' : 'izq') : dy > 0 ? 'aba' : 'arr'); d[id] = [x, y, true]; } } else if (f === 'sube') { if (d[id] && !d[id][2] && toque) toque(x, y); delete d[id]; } }; };
A.DIR = { izq: [-1, 0], der: [1, 0], arr: [0, -1], aba: [0, 1] };
/** Flechas para moverse entre los botones de una cuadrícula. */
A.rejilla = (nodo, cols) => nodo.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key]; if (!d) return; const l = [...nodo.children], i = l.indexOf(document.activeElement); if (i < 0) return; e.preventDefault(); let k = i + d; while (l[k] && l[k].disabled) k += d; if (l[k] && !(Math.abs(d) === 1 && Math.floor(k / cols) !== Math.floor(i / cols))) l[k].focus(); });

let ACT = null; // el juego que está abierto
A.actual = () => ACT;
A.cierraJuego = () => { if (!ACT) return; const a = ACT; ACT = null; a.vivo = false; cancelAnimationFrame(a.raf); a.relojes.forEach(clearTimeout); try { a.j.cerrar?.(); } catch (e) { console.error(e); } a.ro?.disconnect(); a.nodo.remove(); document.body.classList.remove('jugando'); };

/** o: { modo: 'libre' | 'historia' | 'caso' | 'relevo' | 'red', dif, jug, rivales, semilla, meta, mod, opc, sinIntro, final(res) } */
A.jugar = (id, o = {}) => {
  A.cierraJuego(); const d = A.porId[id], S = A.S, pal = { ...A.SALAS[d.sala] }, red = o.modo === 'red' ? A.Red : null, vivoRed = red && d.lan === 'vivo', turnosRed = red && d.lan === 'turnos';
  const semilla = o.semilla ?? A.nueva(), dif = lim(o.dif || 3, 1, 10), jug = red ? (d.lan === 'marcas' ? 1 : 2) : o.jug || 1, rivales = red ? 0 : o.rivales ?? 0;
  const mod = o.mod || '', vel = S.aj.vel * ({ rapido: 1.2, lento: 0.8 }[mod] || 1);
  const yo = red ? (red.rol === 'sala' ? 0 : 1) : 0, a = ACT = { d, o, vivo: true, pausa: false, relojes: new Set(), pts: 0, rival: 0, listo: false, abajo: [{}, {}, {}, {}] };
  document.body.classList.add('jugando'); if (S.aj.mus) Son.musica(d.sala);

  /* ---------- escena ---------- */
  const marc = el('div', { class: 'marc', 'aria-live': d.tipo === 'caja' ? 'polite' : 'off' }), pie = el('p', { class: 'pie', 'aria-live': 'polite' }), zona = el('div', { class: 'zona' });
  const nodo = a.nodo = el('section', { class: `escena ${d.tipo} ${mod}`, 'aria-label': T('g.' + id + '.n'), style: `--p:${pal.p};--t:${pal.t};--a:${pal.a};--b:${pal.b};--c:${pal.c}` },
    el('header', {}, el('button', { class: 'pau', 'aria-label': T('pausa'), onclick: () => pausar() }, 'Ⅱ'), el('h1', {}, T('g.' + id + '.n')), marc), zona, pie);
  document.body.append(nodo);
  let cv, g, esc = 1;
  if (d.tipo === 'lienzo') {
    cv = el('canvas', { role: 'img', 'aria-label': T('g.' + id + '.l') }); zona.append(cv); g = cv.getContext('2d');
    const mide = () => { const r = zona.getBoundingClientRect(), k = Math.min(r.width / d.w, r.height / d.h); if (k <= 0) return; const e = Math.min(2.5, devicePixelRatio || 1); cv.style.width = d.w * k + 'px'; cv.style.height = d.h * k + 'px'; cv.width = Math.round(d.w * k * e); cv.height = Math.round(d.h * k * e); esc = k * e; if (a.pausa && a.j) dibuja(); };
    a.ro = new ResizeObserver(mide); a.ro.observe(zona); mide();
    const pos = (e) => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * d.w; return [mod === 'espejo' ? d.w - x : x, (e.clientY - r.top) / r.height * d.h]; };
    const manda = (f) => (e) => { if (a.pausa || !a.vivo) return; e.preventDefault(); if (f === 'baja') { Son.arranca(); try { cv.setPointerCapture(e.pointerId); } catch { /* puntero ya suelto */ } } toque(...pos(e), f, e.pointerId, e.pointerType); };
    cv.addEventListener('pointerdown', manda('baja')); cv.addEventListener('pointermove', manda('mueve')); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, manda('sube'));
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /* ---------- lo que recibe el juego ---------- */
  const total = jug + rivales;
  const c = a.c = {
    w: d.w, h: d.h, azar: A.azar(semilla), semilla, dif, jug, rivales, total, pal, mod, ayuda: S.aj.ayuda, opc: o.opc || {}, caja: zona, meta: o.meta || null, t: 0, yo, abajo: a.abajo, esRed: !!red,
    quien: Array.from({ length: Math.max(2, total) }, (_, j) => red && d.lan !== 'marcas' ? (j === yo ? 'yo' : 'red') : j < jug ? 'yo' : 'bot'),
    nombre: (j) => red && j !== yo ? red.rival || T('rival') : jug > 1 && !red ? T('jugador', { n: j + 1 }) : j === yo ? S.nombre || T('tu') : T('maquina'),
    esMio: (j) => c.quien[j] === 'yo', son: A.son, vibra: A.vibra,
    pie: (t) => { if (pie.textContent !== t) pie.textContent = t; }, marca: (t) => { if (marc.textContent !== t) marc.textContent = t; },
    pts: () => a.pts,
    suma(n) { if (a.listo) return; a.pts = Math.max(0, Math.round(a.pts + n)); pintaMarca(); if (red && d.lan === 'marcas') red.manda({ t: 'pts', n: a.pts }); if (c.meta && a.pts >= c.meta && n > 0) c.fin({ gana: true }); },
    vidas(n, m) { a.vid = '●'.repeat(Math.max(0, n)) + '○'.repeat(Math.max(0, m - n)); pintaMarca(); },
    luego(fn, ms) { const r = setTimeout(() => { a.relojes.delete(r); if (!a.vivo) return; if (a.pausa) return void c.luego(fn, 250); fn(); }, ms); a.relojes.add(r); return r; },
    juega(m) { if (a.listo) return; if (turnosRed) red.manda({ t: 'mov', m }); a.j.mueve(m); },
    /** r: { gana, texto, ganador } · «gana» se mira desde quien tiene este equipo en las manos. */
    fin(r = {}) { if (a.listo) return; a.listo = true; r.puntos = a.pts; if (r.ganador != null) r.gana = c.quien[r.ganador] === 'yo'; if (vivoRed && yo === 0) red.manda({ t: 'fin', g: r.ganador }); A.son(r.gana ? 'gana' : 'pierde'); A.vibra(r.gana ? [30, 40, 60] : 80); const rr = setTimeout(() => { if (a.vivo) termina(r); }, 850); a.relojes.add(rr); },
  };
  const pintaMarca = () => c.marca([d.meta || d.puntua ? (c.meta ? `${a.pts} / ${c.meta}` : `${a.pts}`) : '', red && d.lan === 'marcas' ? `${red.rival || T('rival')} ${a.rival}` : '', a.vid || ''].filter(Boolean).join('   '));

  /* ---------- controles ---------- */
  const tecla = (j, acc, ab) => { if (a.pausa || a.listo || !a.j) return; if (mod === 'espejo') acc = { izq: 'der', der: 'izq' }[acc] || acc; if (a.abajo[j][acc] === ab) return; a.abajo[j][acc] = ab; if (vivoRed && yo === 1) return red.manda({ t: 'tec', a: acc, d: ab ? 1 : 0 }); a.j.tecla?.(vivoRed ? 0 : j, acc, ab); };
  const toque = (x, y, f, idp, tipo) => { if (a.listo || !a.j) return; if (vivoRed && yo === 1) return red.manda({ t: 'toc', x: Math.round(x), y: Math.round(y), f }); a.j.toca?.(x, y, f, idp, vivoRed ? 0 : null, tipo); };
  a.teclado = (e, ab) => {
    if (document.querySelector('dialog[open]')) return; if (e.code === 'Escape' || (e.code === 'KeyP' && d.tipo === 'lienzo')) { if (ab && !e.repeat) { e.preventDefault(); pausar(); } return; }
    if (e.repeat || !a.j?.tecla || a.pausa || e.target.matches?.('input,textarea,select') || (d.tipo === 'caja' && e.target.closest?.('button') && /Space|Enter/.test(e.code))) { if (d.tipo === 'lienzo' && /Arrow|Space/.test(e.code)) e.preventDefault(); return; }
    Son.arranca(); const locales = red ? 1 : jug;
    for (let j = 0; j < (locales === 1 ? 2 : locales); j++) for (const acc in TECLAS[j]) if (A.teclaDe(j, acc) === e.code) { if (d.tipo === 'lienzo' || /Arrow/.test(e.code)) e.preventDefault(); return tecla(locales === 1 ? 0 : j, acc, ab); }
    if (ab && a.j.cruda?.(e.code)) e.preventDefault();
  };
  const PAD = [[14, 'izq'], [15, 'der'], [12, 'arr'], [13, 'aba'], [0, 'a'], [1, 'b'], [2, 'b'], [5, 'a']], antes = [{}, {}, {}, {}];
  const mando = () => { if (!navigator.getGamepads) return; const l = navigator.getGamepads(); for (let i = 0; i < 4; i++) { const p = l[i]; if (!p) continue; const j = jug === 1 || red ? 0 : Math.min(i, jug - 1), n = {}; for (const [b, ac] of PAD) if (p.buttons[b]?.pressed) n[ac] = true; if (p.axes[0] < -0.5) n.izq = true; if (p.axes[0] > 0.5) n.der = true; if (p.axes[1] < -0.5) n.arr = true; if (p.axes[1] > 0.5) n.aba = true; for (const ac of ['izq', 'der', 'arr', 'aba', 'a', 'b']) if (!!n[ac] !== !!antes[i][ac]) tecla(j, ac, !!n[ac]); if (p.buttons[9]?.pressed && !antes[i].st) pausar(); n.st = p.buttons[9]?.pressed; antes[i] = n; } };
  const tactil = S.aj.botones === 'si' || (S.aj.botones === 'auto' && matchMedia('(pointer: coarse)').matches);
  if (d.mandos && tactil) { const n = red ? 1 : jug; nodo.classList.add('conmandos'); if (n > 2) nodo.classList.add('cuatro'); for (let j = 0; j < n; j++) { const lista = n > 1 && d.mandosVarios ? d.mandosVarios : d.mandos; nodo.append(el('div', { class: `mandos m${j} ${S.aj.zurdo ? 'zurdo' : ''}`, style: n > 1 ? `--j:${A.colorJ(j)}` : null }, lista.map(([acc, dib]) => { const b = el('button', { class: 'mando ' + acc, 'aria-label': T('acc.' + acc) }, dib); const p = (ab) => (e) => { e.preventDefault(); Son.arranca(); if (ab) try { b.setPointerCapture(e.pointerId); } catch { /* ya soltó */ } tecla(j, acc, ab); }; b.addEventListener('pointerdown', p(true)); b.addEventListener('pointerup', p(false)); b.addEventListener('pointercancel', p(false)); b.addEventListener('contextmenu', (e) => e.preventDefault()); return b; }))); } }

  /* ---------- reloj ---------- */
  const PASO = 1 / 120; let acum = 0, antesT = 0, envia = 0;
  const dibuja = () => { g.setTransform(esc, 0, 0, esc, 0, 0); if (mod === 'espejo') { g.translate(d.w, 0); g.scale(-1, 1); } a.j.pinta(g); };
  const ciclo = (t) => {
    if (!a.vivo) return; a.raf = requestAnimationFrame(ciclo); mando(); const dt = Math.min(0.1, (t - antesT) / 1000 || 0); antesT = t; if (a.pausa) return;
    if (!(vivoRed && yo === 1)) { acum += dt * vel; while (acum >= PASO) { acum -= PASO; if (!a.listo) { c.t += PASO; a.j.paso?.(PASO); } } if (vivoRed && (envia += dt) > 1 / 30) { envia = 0; red.manda({ t: 'est', e: a.j.estado() }); } } else c.t += dt;
    if (a.vivo && g) dibuja();
  };

  /* ---------- pausa y final ---------- */
  function pausar() {
    if (a.pausa || a.listo || !a.vivo) return; if (red && !vivoRed && d.lan !== 'marcas') { /* en turnos la pausa solo tapa tu pantalla */ } a.pausa = true; a.abajo.forEach(x => { for (const k in x) { if (x[k]) a.j.tecla?.(0, k, false); x[k] = false; } }); if (Son.x) Son.calla();
    const sigue = () => { a.pausa = false; Son.musica(d.sala); };
    A.dialogo({ titulo: T('pausa'), clase: 'angosto', alCerrar: sigue, cuerpo: [el('p', {}, T('g.' + id + '.r'))], botones: [[T('seguir'), sigue, 'si'], red ? null : [T('empezar_otra'), () => A.jugar(id, { ...o, sinIntro: true })], [T('ajustes'), () => A.vistaAjustes(sigue)], [T('salir'), () => sal()]].filter(Boolean) });
  }
  const sal = () => { A.cierraJuego(); if (red) red.sale(); else if (o.alSalir) o.alSalir(); else A.portada(); };
  a.sal = sal; a.pausar = pausar;
  function termina(r) {
    S.veces[id] = (S.veces[id] || 0) + 1; let record = false;
    if ((d.meta || d.puntua) && o.modo !== 'relevo' && r.puntos > (S.marcas[id] || 0)) { record = !!S.marcas[id]; S.marcas[id] = r.puntos; }
    A.guarda(); A.logra?.(); r.record = record; r.id = id;
    if (red && d.lan === 'marcas') { red.manda({ t: 'listo', n: r.puntos }); a.acabe = true; return finMarcas(); }
    if (o.final) return o.final(r, a);
    const gan = r.ganador, varios = jug > 1 || red, tit = r.titulo || (varios && gan != null ? T('gana_x', { x: c.nombre(gan) }) : r.gana ? T('ganaste') : d.meta || d.puntua ? T('se_acabo') : T('perdiste'));
    const premio = !red && !varios ? A.pagaLibre(r, d, dif) : 0;
    A.dialogo({ titulo: tit, clase: 'angosto', cierra: false, cuerpo: [r.texto && el('p', {}, r.texto), (d.meta || d.puntua) && el('p', { class: 'cifra' }, String(r.puntos)), record && el('p', { class: 'sello' }, T('marca_nueva')), premio ? el('p', {}, T('fichas_mas', { n: premio })) : '', r.nodo], botones: [[T('otra_vez'), () => red ? red.revancha() : A.jugar(id, { ...o, semilla: undefined, sinIntro: true }), 'si'], ...(r.botones || []), [T('salir'), sal]] });
  }
  function finMarcas() { if (a.finR == null) { c.pie(T('espera_rival')); return; } if (!a.acabe) return; const g_ = a.pts > a.finR; A.dialogo({ titulo: a.pts === a.finR ? T('empate') : g_ ? T('ganaste') : T('gana_x', { x: red.rival || T('rival') }), clase: 'angosto', cierra: false, cuerpo: [el('p', { class: 'cifra' }, `${a.pts} · ${a.finR}`)], botones: [[T('otra_vez'), () => red.revancha(), 'si'], [T('salir'), sal]] }); }
  // Las jugadas que llegan mientras todavía se anima la anterior esperan su turno: así las dos mesas nunca se separan.
  a.cola = []; const vacia = () => { while (a.cola.length && !a.listo && a.j) { if (a.j.ocupado?.() || c.esMio(a.j.turno())) { if (!a.reint) a.reint = c.luego(() => { a.reint = 0; vacia(); }, 120); return; } try { a.j.mueve(a.cola.shift()); } catch (e) { console.error('jugada de red', e); } } };
  a.deRed = (m) => {
    if (m.t === 'pts') { a.rival = m.n | 0; pintaMarca(); } else if (m.t === 'listo') { a.finR = a.rival = m.n | 0; pintaMarca(); if (a.acabe) finMarcas(); }
    else if (m.t === 'mov' && turnosRed) { if (a.cola.length < 40) a.cola.push(m.m); vacia(); }
    else if (m.t === 'tec' && vivoRed && yo === 0 && TECLAS[0][m.a]) { a.abajo[1][m.a] = !!m.d; a.j.tecla?.(1, m.a, !!m.d); } else if (m.t === 'toc' && vivoRed && yo === 0) a.j.toca?.(+m.x || 0, +m.y || 0, m.f, 'red', 1);
    else if (m.t === 'est' && vivoRed && yo === 1) { try { a.j.fija(m.e); } catch { /* foto incompleta */ } } else if (m.t === 'fin' && vivoRed && yo === 1) c.fin({ ganador: m.g });
  };

  /* ---------- empieza ---------- */
  const empieza = () => { Son.arranca(); a.j = d.iniciar(c); if (!a.vivo) return; pintaMarca(); if (a.vid == null && !d.meta && !d.puntua) marc.textContent ||= ''; antesT = performance.now(); a.pausa = false; a.raf = requestAnimationFrame(ciclo); S.visto['j.' + id] = 1; };
  if (o.sinIntro || red) empieza();
  else {
    a.pausa = true; const lz = Tinta.lienzo(120, 100, (x) => { Tinta.fondo(x, 120, 100, pal, 'i'); Tinta.icono(x, id, 60, 50, 1.4, pal); }, { class: 'dib' });
    A.dialogo({ titulo: T('g.' + id + '.n'), clase: 'angosto', alCerrar: sal, cuerpo: [lz, el('p', {}, T('g.' + id + '.r')), c.meta ? el('p', { class: 'metita' }, T('meta_puntos', { n: c.meta })) : '', d.max > 1 && jug > 1 && d.tipo === 'lienzo' && !tactil ? el('ul', { class: 'teclas' }, Array.from({ length: jug }, (_, j) => el('li', { style: `--j:${A.colorJ(j)}` }, `${T('jugador', { n: j + 1 })}: `, (d.usa || ['izq', 'der']).map(k => A.nombreTecla(A.teclaDe(j, k))).join(' ')))) : ''], botones: [[T('jugar'), empieza, 'si']] });
  }
};
addEventListener('keydown', (e) => ACT?.teclado(e, true)); addEventListener('keyup', (e) => ACT?.teclado(e, false));
document.addEventListener('visibilitychange', () => { if (document.hidden && ACT && ACT.d.tipo === 'lienzo' && !ACT.o.modo?.includes('red')) ACT.pausar(); });

/** De 2 a 4 personas, un juego de puntos, el mismo reto para todas, por turnos. */
A.relevo = (id, n, dif) => {
  const semilla = A.nueva(), res = []; const turno = (j) => A.dialogo({ titulo: T('turno_de', { x: T('jugador', { n: j + 1 }) }), clase: 'angosto', alCerrar: A.portada, cuerpo: [el('p', {}, T('mismo_reto')), res.length ? tabla() : ''], botones: [[T('jugar'), () => A.jugar(id, { modo: 'relevo', dif, semilla, sinIntro: true, alSalir: A.portada, final: (r) => { res.push([j, r.puntos]); A.cierraJuego(); j + 1 < n ? turno(j + 1) : fin(); } }), 'si']] });
  const tabla = () => el('ol', { class: 'tablap' }, res.slice().sort((x, y) => y[1] - x[1]).map(([j, p]) => el('li', { style: `--j:${A.colorJ(j)}` }, el('b', {}, T('jugador', { n: j + 1 })), ' ', String(p))));
  const fin = () => { const m = Math.max(...res.map(r => r[1])), g = res.filter(r => r[1] === m); A.son('gana'); A.dialogo({ titulo: g.length > 1 ? T('empate') : T('gana_x', { x: T('jugador', { n: g[0][0] + 1 }) }), clase: 'angosto', cierra: false, cuerpo: [tabla()], botones: [[T('otra_vez'), () => A.relevo(id, n, dif), 'si'], [T('salir'), A.portada]] }); };
  turno(0);
};
