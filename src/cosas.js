// COSAS · lo que se consigue jugando. Nada de esto da ventaja y nada se vende: se cambia por fichas o llega con la historia.
'use strict';
(() => {
  const L = (g, p, a, c, z) => Tinta.linea(g, p, a, c, z), M = (g, p, r, t, a = 3) => Tinta.mancha(g, p, r, t, a, 0), en = (x, y, l) => l.map(([a, b]) => [x + a, y + b]);
  const SOMBREROS = {
    gorra: [40, (g, x, y, p, t) => M(g, en(x, y, [[-12, -5], [21, -5], [11, -15], [-8, -16]]), p.b, t)],
    corona: [90, (g, x, y, p, t) => M(g, en(x, y, [[-11, -7], [-14, -23], [-6, -15], [0, -26], [6, -15], [14, -23], [11, -7]]), '#f0b429', t)],
    hongo: [60, (g, x, y, p, t) => { M(g, en(x, y, [[-10, -7], [-10, -18], [-4, -23], [4, -23], [10, -18], [10, -7]]), t, t); L(g, en(x, y, [[-17, -7], [17, -7]]), 4, t); }],
    antena: [50, (g, x, y, p, t) => { L(g, en(x, y, [[0, -12], [-5, -28]]), 3, t); L(g, en(x, y, [[0, -12], [8, -26]]), 3, t); Tinta.bola(g, x - 5, y - 29, 3, p.a, t, 2); Tinta.bola(g, x + 8, y - 27, 3, p.b, t, 2); }],
    audifonos: [70, (g, x, y, p, t) => { g.beginPath(); g.arc(x, y - 1, 14, Math.PI * 1.02, Math.PI * 1.98); g.lineWidth = 4; g.strokeStyle = t; g.stroke(); Tinta.caja(g, x - 17, y - 5, 7, 12, p.a, t, 2.5, 0); Tinta.caja(g, x + 10, y - 5, 7, 12, p.a, t, 2.5, 0); }],
    flor: [45, (g, x, y, p, t) => { for (let i = 0; i < 5; i++) Tinta.bola(g, x - 6 + Math.cos(i * 1.257) * 5, y - 15 + Math.sin(i * 1.257) * 5, 3.6, p.a, t, 1.5); Tinta.bola(g, x - 6, y - 15, 3, '#f0b429', t, 1.5); }],
    casco: [120, (g, x, y, p, t) => { g.beginPath(); g.arc(x, y, 18, 0, TAU); g.lineWidth = 3.5; g.strokeStyle = t; g.stroke(); g.globalAlpha = 0.25; g.fillStyle = p.b; g.fill(); g.globalAlpha = 1; L(g, en(x, y, [[-9, -9], [-3, -13]]), 2.5, p.c); }],
    barco: [30, (g, x, y, p, t) => M(g, en(x, y, [[-17, -7], [-7, -9], [0, -25], [7, -9], [17, -7], [9, -3], [-9, -3]]), '#fff', t)],
    lampara: ['paso', 41, (g, x, y, p, t) => { Tinta.bola(g, x, y - 20, 7, '#ffd666', t, 2.5); L(g, en(x, y, [[-3, -12], [3, -12]]), 4, t); }],
    tiza: ['paso', 101, (g, x, y, p, t) => { for (let i = 0; i < 3; i++) Tinta.caja(g, x - 8 + i * 5.5, y - 26 - i % 2 * 4, 5, 16, ['#fff', '#f7b6c2', '#a9d8f5'][i], t, 1.8, 0); }],
  };
  const ABRIGOS = { bermellon: [0, '#e8432e'], cobalto: [30, '#2457c5'], mostaza: [30, '#e2a516'], pino: [30, '#1e7a55'], uva: [45, '#6c3aa5'], hueso: [45, '#f2efe6'], rosa: [45, '#e5679a'], noche: [60, '#1a2233'], cielo: [45, '#58a9dd'] };
  const COMPAS = {
    perro: [80, 'perro'], robot: [110, 'robot'], bote: [70, 'bote'], arbolito: [60, 'arbol'],
    gata: [100, (g, p, t) => { const c = Math.sin(t * 2) * 5; M(g, [[-16, 0], [-14, -20], [6, -22], [10, 0]], p.t, p.t); Tinta.bola(g, 9, -25, 10, p.t, p.t, 0); M(g, [[2, -32], [4, -42], [10, -34]], p.t, p.t, 1); M(g, [[11, -34], [17, -42], [18, -30]], p.t, p.t, 1); Tinta.bola(g, 6, -26, 2, p.b, p.b, 0); Tinta.bola(g, 13, -26, 2, p.b, p.b, 0); L(g, [[-15, -5], [-27, -14], [-24, -28 + c]], 4, p.t); }],
    pelota: [40, (g, p, t) => { const y = Math.abs(Math.sin(t * 3.2)) * 42; Tinta.bola(g, 0, -9 - y, 8, p.a, p.t, 3); }],
    marciano: ['logro', 'secreto', (g, p, t) => { const y = Math.sin(t * 4) * 2; ['00100100', '00011000', '01111110', '11011011', '11111111', '10111101', '00100100', '01000010'].forEach((f, j) => [...f].forEach((q, i) => { if (q === '1') { g.fillStyle = p.a; g.fillRect(-20 + i * 5, -46 + j * 5 + y, 5.2, 5.2); } })); }],
    sombra: ['paso', 71, (g, p) => { g.globalAlpha = 0.45; Tinta.gente(g, 0, 0, 0.8, { quien: 'teo', pose: 'quieto', t: 0 }, { ...p, a: p.t, b: p.t, c: p.t }); g.globalAlpha = 1; }],
  };
  const TINTAS = { riso: [0, '#e8432e', '#2457c5'], lima: [50, '#3f8f2f', '#c23a7a'], tango: [50, '#d85a0b', '#0d7d8c'], violeta: [50, '#7a35c9', '#d17a00'], ceniza: [40, '#4a5563', '#a8321f'], marea: [60, '#007c91', '#c4366b'] };
  A.COSAS = []; const mete = (tipo, o, f) => { for (const id in o) { const v = o[id], q = { id: tipo[0] + '.' + id, tipo, n: 'c.' + tipo[0] + '.' + id, ...f(v) }; if (typeof v[0] === 'number') q.precio = v[0]; else { q[v[0]] = v[1]; } A.COSAS.push(q); } };
  mete('sombrero', SOMBREROS, (v) => ({ pinta: v[v.length - 1] })); mete('abrigo', ABRIGOS, (v) => ({ color: v[1] })); mete('compania', COMPAS, (v) => { const d = v[v.length - 1]; return { dib: typeof d === 'string' ? (g, p) => Tinta.OBJ[d](g, p) : d }; }); mete('tinta', TINTAS, (v) => ({ a: v[1], b: v[2] }));
  const ind = Object.fromEntries(A.COSAS.map(q => [q.id, q])); A.COSA = (id) => ind[id];
  A.tiene = (q) => q.precio === 0 || A.S.cosas.includes(q.id) || (q.paso && A.S.paso >= q.paso) || (q.logro && A.S.logros.includes(q.logro));

  /* ---------- logros ---------- */
  const est = (n) => Object.values(A.S.est).filter(e => e >= n).length, jug = () => A.lista.filter(d => A.S.veces[d.id]).length;
  A.LOGROS = [
    ['primera', (s) => s.paso > 1], ['sala', (s) => s.paso > 10], ['mitad', (s) => s.paso > 50], ['tiza', (s) => s.paso > 100], ['luces', () => est(1) >= 100], ['limpio', () => est(3) >= 25], ['perfecto', () => est(3) >= 100], ['curiosa', () => jug() >= 10], ['todas', () => jug() >= A.lista.length],
    ['lector', (s) => Object.keys(s.visto).filter(k => k.startsWith('f.')).length >= 21], ['noche', (s) => s.casos >= 1], ['turno', (s) => s.casos >= 25], ['jefa', (s) => s.casos >= 100], ['racha', (s) => s.racha >= 7], ['dudas', (s) => Object.keys(s.dil).length >= 12], ['todas_dudas', (s) => Object.keys(s.dil).length >= 24],
    ['bola', (s) => (s.marcas.bola || 0) >= 20000], ['baldosas', (s) => (s.marcas.baldosas || 0) >= 1500], ['caida', (s) => (s.marcas.caida || 0) >= 3000], ['moda', (s) => s.puesto.sombrero && s.puesto.compania && s.puesto.abrigo], ['capsula', (s) => !!s.visto.capsula], ['secreto', (s) => !!s.visto['sec.punto']], ['clave', (s) => !!s.visto['sec.clave']], ['lumbre', (s) => !!s.visto['sec.lumbre']],
  ];
  A.logra = () => { for (const [id, f] of A.LOGROS) if (!A.S.logros.includes(id) && f(A.S)) { A.S.logros.push(id); A.S.fichas += 15; setTimeout(() => { A.di('★ ' + T('l.' + id), 4200); A.son('campana'); }, 900); } A.guarda(); };
  A.pagaLibre = (r, d, dif) => { const n = r.gana ? 3 + Math.round(dif * 0.8) : r.puntos > 0 ? 2 : 1; A.S.fichas += n + (r.record ? 5 : 0); A.guarda(); return n + (r.record ? 5 : 0); };

  /* ---------- secretos ---------- */
  A.secreto = (k) => { if (A.S.visto['sec.' + k]) return; A.S.visto['sec.' + k] = 1; A.S.fichas += 40; A.guarda(); A.logra(); const a = A.actual(); if (a) a.pausa = true; const p = A.SALAS[5]; A.dialogo({ titulo: T('sec.' + k + '.t'), clase: 'angosto', alCerrar: () => { if (a) a.pausa = false; }, cuerpo: [Tinta.lienzo(300, 130, (g) => { Tinta.fondo(g, 300, 130, p, 's'); Tinta.gente(g, 60, 118, 0.95, { quien: 'dalia', pose: 'habla', t: 1 }, p); g.save(); g.translate(150, 112); COMPAS.marciano[2](g, p, 0); g.restore(); Tinta.gente(g, 240, 118, 0.95, { quien: 'visita', pose: 'alza', t: 0, mira: -1 }, p); }, { class: 'dib' }), el('p', {}, T('sec.' + k + '.x'))], botones: [[T('listo'), null, 'si']] }); };
  const CL = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight']; let ci = 0; addEventListener('keydown', (e) => { if (A.actual()) return; ci = e.code === CL[ci] ? ci + 1 : e.code === CL[0] ? 1 : 0; if (ci === CL.length) { ci = 0; A.secreto('clave'); } });
})();
