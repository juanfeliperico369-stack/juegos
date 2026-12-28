// La mano que dibuja: diez salas con sus tintas, trama de puntos, personajes de palito, objetos e íconos. Todo es dibujo propio hecho por código.
'use strict';
/** Cada sala tiene su papel, su tinta y sus dos o tres colores, como una impresión barata de su época. */
A.SALAS = [
  { id: 'arcilla', p: '#d8ad86', t: '#2a1712', a: '#0f6d73', b: '#a8321f', c: '#f3dcc0' },
  { id: 'reinos', p: '#c5d2bb', t: '#18211c', a: '#7c2549', b: '#c98d12', c: '#eef3e6' },
  { id: 'feria', p: '#f0b9bd', t: '#2c1431', a: '#c4263c', b: '#17669c', c: '#fdeceb' },
  { id: 'valvulas', p: '#25343f', t: '#f0e8da', a: '#ff9a2b', b: '#64bdb9', c: '#3b4f5c' },
  { id: 'fosforo', p: '#0e211a', t: '#c3f3cf', a: '#53e08c', b: '#eef3a8', c: '#1c3b2e' },
  { id: 'fichas', p: '#211650', t: '#f5efff', a: '#ff5480', b: '#ffcf3d', c: '#3a2a7c' },
  { id: 'cartucho', p: '#c4bfb2', t: '#211d18', a: '#d2531a', b: '#2f7040', c: '#ece8dd' },
  { id: 'escritorio', p: '#bccbd6', t: '#0f1822', a: '#0a5cb5', b: '#d9a800', c: '#eaf1f6' },
  { id: 'bolsillo', p: '#d5dfff', t: '#13153a', a: '#5542ee', b: '#f0623d', c: '#f6f8ff' },
  { id: 'espejo', p: '#eceef1', t: '#12151b', a: '#dd3a22', b: '#2356c4', c: '#ffffff' },
];
const Tinta = {
  /** Papel con trama de puntos que se apaga hacia el centro. Se dibuja una vez por tamaño y color. */
  _cache: new Map(),
  fondo(g, w, h, pal, clave = '') {
    const k = [w, h, pal.p, clave, A.S.aj.contraste].join(); let c = this._cache.get(k);
    if (!c) {
      const e = 2; c = document.createElement('canvas'); c.width = w * e; c.height = h * e; const x = c.getContext('2d'); x.scale(e, e);
      x.fillStyle = pal.p; x.fillRect(0, 0, w, h);
      if (!A.S.aj.contraste) { x.fillStyle = pal.t; x.globalAlpha = 0.13; const s = 9;
        for (let i = 0, y = 0; y < h + s; y += s * 0.86, i++) for (let q = (i % 2) * s / 2; q < w + s; q += s) { const d = Math.max(Math.abs(q / w - 0.5), Math.abs(y / h - 0.5)) * 2, r = (d - 0.55) * 5.4; if (r > 0.35) { x.beginPath(); x.arc(q, y, r, 0, TAU); x.fill(); } } }
      if (this._cache.size > 14) this._cache.delete(this._cache.keys().next().value);
      this._cache.set(k, c);
    }
    g.drawImage(c, 0, 0, w, h);
  },
  linea(g, pts, ancho, color, cerrar) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (cerrar) g.closePath(); g.lineWidth = ancho; g.strokeStyle = color; g.lineJoin = g.lineCap = 'round'; g.stroke(); },
  /** Mancha de color con el registro corrido, como en un cómic mal impreso, y su contorno. */
  mancha(g, pts, relleno, tinta, ancho = 3, corre = 2) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + corre, y + corre) : g.moveTo(x + corre, y + corre)); g.closePath(); g.fillStyle = relleno; g.fill(); if (ancho) this.linea(g, pts, ancho, tinta, true); },
  caja(g, x, y, w, h, relleno, tinta, ancho = 3, corre = 2) { this.mancha(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], relleno, tinta, ancho, corre); },
  bola(g, x, y, r, relleno, tinta, ancho = 3) { g.beginPath(); g.arc(x, y, r, 0, TAU); if (relleno) { g.fillStyle = relleno; g.fill(); } if (ancho) { g.lineWidth = ancho; g.strokeStyle = tinta; g.stroke(); } },
  letra(g, s, x, y, tam, color, al = 'center', peso = 900, ancho = 0) { if (ancho) { g.font = `${peso} ${tam}px Titulo, system-ui, sans-serif`; tam = Math.min(tam, tam * ancho / g.measureText(s).width); } g.font = `${peso} ${tam}px Titulo, system-ui, sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); },
  /** Los cuatro jugadores se distinguen por color y por forma. */
  forma(g, j, x, y, r, color, tinta) {
    const f = [null, 4, 3, 6][j]; g.beginPath();
    if (!f) g.arc(x, y, r, 0, TAU); else for (let i = 0; i < f; i++) { const a = -Math.PI / 2 + i * TAU / f + (f === 4 ? Math.PI / 4 : 0); g.lineTo(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15); }
    g.closePath(); g.fillStyle = color; g.fill(); if (tinta) { g.lineWidth = 2.5; g.strokeStyle = tinta; g.stroke(); }
  },
  JUG: ['#e8452f', '#2f7de0', '#e7ab12', '#22a06b'],
};
A.colorJ = (j) => A.S.aj.formas ? ['#d55e00', '#0072b2', '#f0e442', '#009e73'][j] : Tinta.JUG[j];

/* ---------- personajes de palito ---------- */
const POSES = { // ángulos en grados: brazo izq (hombro, codo), brazo der, pierna izq (cadera, rodilla), pierna der, inclinación
  quieto: [20, 10, -20, -10, 10, 0, -10, 0, 0], habla: [25, 20, -80, -70, 10, 0, -10, 0, 2], piensa: [25, 15, -35, -150, 8, 0, -8, 0, 4], corre: [70, 90, -60, -90, 55, -60, -40, -20, 14],
  salta: [150, 20, -150, -20, 35, -50, -35, 50, 0], sentado: [30, -40, -30, 40, 85, -88, 75, -80, 0], cae: [130, 10, -120, 10, 50, 20, -60, 10, -30], alza: [165, 0, -165, 0, 10, 0, -10, 0, 0], empuja: [85, 5, 80, 5, 30, -10, -35, -5, 14], triste: [8, 5, -8, -5, 6, 0, -6, 0, 12], senala: [20, 10, -90, 0, 10, 0, -10, 0, 0],
};
const rad = (d) => d * Math.PI / 180;
/** o: { quien, pose, mira (1 o -1), t (para respirar o caminar), puesto } · (x, y) son los pies. */
Tinta.gente = function (g, x, y, e, o, pal) {
  const q = o.quien || 'visita', tinta = pal.t, mira = o.mira || 1, m = A.S.aj.quieto ? 0 : Math.sin((o.t || 0) * 2.2) * 1.4;
  let P = POSES[o.pose] || POSES.quieto;
  if (o.pose === 'camina') { const s = Math.sin((o.t || 0) * 9); P = [35 * s, 15, -35 * s, -15, 30 * s, -18, -30 * s, -18, 4]; }
  g.save(); g.translate(x, y); g.scale(e * mira, e); g.lineCap = g.lineJoin = 'round';
  const ropa = q === 'visita' ? (A.COSA?.(A.S.puesto.abrigo)?.color || pal.a) : { balatu: pal.a, dalia: pal.b, merma: tinta, teo: pal.b, lumbre: pal.b }[q] || pal.a;
  if (q === 'lumbre') { // una máquina de lámparas con patas
    Tinta.caja(g, -24, -74, 48, 54, pal.c, tinta, 4); for (let i = 0; i < 9; i++) Tinta.bola(g, -14 + (i % 3) * 14, -62 + ((i / 3) | 0) * 13, 4.4, Math.sin((o.t || 0) * 3 + i * 2.1) > 0 ? pal.a : pal.p, tinta, 2);
    Tinta.linea(g, [[-12, -20], [-14, 0], [-20, 0]], 4, tinta); Tinta.linea(g, [[12, -20], [14, 0], [20, 0]], 4, tinta); Tinta.linea(g, [[0, -74], [6, -88]], 3, tinta); Tinta.bola(g, 6, -90, 4, pal.a, tinta, 2); g.restore(); return;
  }
  const alto = q === 'teo' ? 0.74 : q === 'merma' ? 1.18 : 1; g.scale(alto, alto);
  g.rotate(rad(P[8]) * 0.5);
  const cad = [0, -38], hom = [P[8] * 0.12, -70 + m * 0.6], cab = [P[8] * 0.2, -88 + m];
  const seg = (o1, a, l) => [o1[0] + Math.sin(rad(a)) * l, o1[1] + Math.cos(rad(a)) * l];
  const miembro = (de, a, b, l1, l2, w) => { const c = seg(de, -a, l1), f = seg(c, -(a + b), l2); Tinta.linea(g, [de, c, f], w, tinta); return f; };
  miembro(cad, P[4], P[5], 20, 20, 5); miembro(cad, P[6], P[7], 20, 20, 5);
  if (q === 'merma') { Tinta.mancha(g, [[-9, -76], [9, -76], [22, -4], [-22, -4]], pal.p, tinta, 4, 0); for (let i = 0; i < 4; i++) { Tinta.linea(g, [[-10 - i * 2.4, -58 + i * 15], [10 + i * 2.4, -58 + i * 15]], 2.5, tinta); Tinta.bola(g, 0, -51 + i * 15, 1.8, tinta, tinta, 0); } }
  else Tinta.mancha(g, [[hom[0] - 8, hom[1]], [hom[0] + 8, hom[1]], [10, -34], [-10, -34]], ropa, tinta, 3.5, 1.5);
  const mi = miembro(hom, P[0], P[1], 17, 16, 4.5), md = miembro(hom, P[2], P[3], 17, 16, 4.5);
  Tinta.bola(g, cab[0], cab[1], 12, q === 'merma' ? tinta : pal.c, tinta, 4);
  if (q !== 'merma') { Tinta.bola(g, cab[0] + 4, cab[1] - 1, 1.7, tinta, tinta, 0); Tinta.bola(g, cab[0] + 9, cab[1] - 1, 1.7, tinta, tinta, 0); }
  if (q === 'balatu') { Tinta.mancha(g, [[cab[0] - 10, cab[1] + 5], [cab[0] + 11, cab[1] + 5], [cab[0] + 7, cab[1] + 27], [cab[0] - 5, cab[1] + 24]], tinta, tinta, 2, 0); Tinta.mancha(g, [[cab[0] - 12, cab[1] - 7], [cab[0] + 12, cab[1] - 7], [cab[0] + 9, cab[1] - 21], [cab[0] - 9, cab[1] - 21]], pal.b, tinta, 3, 1); Tinta.linea(g, [md, [md[0] + 3, md[1] - 14]], 3, tinta); }
  if (q === 'dalia') { Tinta.bola(g, cab[0] - 9, cab[1] - 12, 8, tinta, tinta, 0); Tinta.linea(g, [[cab[0] - 12, cab[1] - 5], [cab[0] + 12, cab[1] - 6]], 5, pal.a); Tinta.linea(g, [md, [md[0] + 7, md[1] - 13]], 5, tinta); Tinta.bola(g, md[0] + 8, md[1] - 16, 4.5, null, tinta, 3); }
  if (q === 'teo') { Tinta.mancha(g, [[cab[0] - 12, cab[1] - 4], [cab[0] + 20, cab[1] - 4], [cab[0] + 10, cab[1] - 14], [cab[0] - 8, cab[1] - 15]], pal.a, tinta, 3, 0); }
  if (q === 'visita') { const s = A.COSA?.(A.S.puesto.sombrero); if (s?.pinta) s.pinta(g, cab[0], cab[1], pal, tinta); }
  if (o.lleva) Tinta.objeto(g, o.lleva, md[0] + 8, md[1] + 8, 0.45, pal, 1);
  g.restore(); void mi;
};

/* ---------- objetos de escena · (x, y) es el punto del piso ---------- */
const OBJ = {
  mesa(g, p) { Tinta.caja(g, -46, -44, 92, 8, p.b, p.t); Tinta.linea(g, [[-38, -36], [-40, 0]], 4, p.t); Tinta.linea(g, [[38, -36], [40, 0]], 4, p.t); },
  maquina(g, p) { Tinta.mancha(g, [[-26, 0], [-26, -62], [-20, -104], [26, -104], [26, 0]], p.a, p.t, 4); Tinta.caja(g, -16, -92, 34, 28, p.t, p.t, 3, 0); Tinta.linea(g, [[-10, -72], [-2, -84], [6, -74], [12, -86]], 2.5, p.b); Tinta.caja(g, -26, -56, 52, 8, p.b, p.t); Tinta.bola(g, -10, -61, 4, p.c, p.t, 2.5); },
  estante(g, p) { Tinta.caja(g, -40, -112, 80, 112, p.c, p.t, 4); for (let i = 0; i < 3; i++) { const y = -78 + i * 36; Tinta.linea(g, [[-40, y], [40, y]], 3, p.t); for (let k = 0; k < 7; k++) Tinta.caja(g, -36 + k * 10.5, y - 24 - (k * 7 % 5), 8, 24 + (k * 7 % 5), [p.a, p.b, p.p][(k + i) % 3], p.t, 2, 0); } },
  lampara(g, p) { Tinta.linea(g, [[0, 0], [0, -92]], 4, p.t); Tinta.mancha(g, [[-20, -84], [20, -84], [11, -108], [-11, -108]], p.b, p.t); Tinta.linea(g, [[-13, 0], [13, 0]], 5, p.t); },
  puerta(g, p) { Tinta.caja(g, -27, -112, 54, 112, p.a, p.t, 4); Tinta.caja(g, -18, -102, 36, 40, p.c, p.t, 2.5, 0); Tinta.bola(g, 17, -50, 3.5, p.b, p.t, 2); },
  ventana(g, p) { Tinta.caja(g, -32, -112, 64, 62, p.c, p.t, 4); Tinta.linea(g, [[0, -112], [0, -50]], 3, p.t); Tinta.linea(g, [[-32, -82], [32, -82]], 3, p.t); Tinta.bola(g, 16, -98, 6, p.b, p.t, 2); },
  reloj(g, p) { Tinta.bola(g, 0, -86, 25, p.c, p.t, 4); Tinta.linea(g, [[0, -102], [0, -86], [11, -78]], 3.5, p.t); },
  caja(g, p) { Tinta.caja(g, -24, -40, 48, 40, p.b, p.t, 3.5); Tinta.linea(g, [[-24, -27], [24, -27]], 3, p.t); Tinta.caja(g, -7, -31, 14, 9, p.c, p.t, 2, 0); },
  carta(g, p) { Tinta.caja(g, -20, -28, 40, 26, p.c, p.t, 3); Tinta.linea(g, [[-20, -28], [0, -12], [20, -28]], 3, p.t); },
  arbol(g, p) { Tinta.linea(g, [[0, 0], [2, -56]], 8, p.t); Tinta.bola(g, -14, -72, 21, p.a, p.t, 3.5); Tinta.bola(g, 15, -78, 23, p.a, p.t, 3.5); Tinta.bola(g, 0, -96, 18, p.a, p.t, 3.5); },
  bote(g, p) { Tinta.mancha(g, [[-56, -26], [56, -26], [38, 0], [-38, 0]], p.b, p.t, 4); for (let i = -2; i < 3; i++) Tinta.linea(g, [[i * 26 - 13, 6], [i * 26, 1], [i * 26 + 13, 6]], 3, p.a); },
  tranvia(g, p) { Tinta.caja(g, -56, -72, 112, 60, p.a, p.t, 4); for (let i = 0; i < 4; i++) Tinta.caja(g, -48 + i * 25, -62, 19, 22, p.c, p.t, 2.5, 0); Tinta.bola(g, -32, -7, 8, p.p, p.t, 4); Tinta.bola(g, 32, -7, 8, p.p, p.t, 4); Tinta.linea(g, [[-72, 2], [72, 2]], 4, p.t); },
  cama(g, p) { Tinta.caja(g, -52, -32, 104, 18, p.c, p.t, 3.5); Tinta.caja(g, -14, -34, 66, 18, p.a, p.t, 3); Tinta.caja(g, -50, -42, 26, 12, p.b, p.t, 2.5); Tinta.linea(g, [[-52, -56], [-52, 0]], 5, p.t); Tinta.linea(g, [[52, -36], [52, 0]], 5, p.t); },
  robot(g, p) { Tinta.caja(g, -17, -58, 34, 38, p.c, p.t, 4); Tinta.caja(g, -14, -86, 28, 24, p.a, p.t, 4); Tinta.bola(g, -5, -75, 3.4, p.b, p.t, 2); Tinta.bola(g, 6, -75, 3.4, p.b, p.t, 2); Tinta.linea(g, [[-9, -20], [-9, 0]], 5, p.t); Tinta.linea(g, [[9, -20], [9, 0]], 5, p.t); Tinta.linea(g, [[-17, -48], [-29, -28]], 4, p.t); Tinta.linea(g, [[17, -48], [29, -28]], 4, p.t); },
  perro(g, p) { Tinta.mancha(g, [[-24, -26], [14, -26], [16, -12], [-24, -12]], p.b, p.t, 3.5); for (const x of [-20, -10, 6, 13]) Tinta.linea(g, [[x, -12], [x, 0]], 4, p.t); Tinta.mancha(g, [[10, -40], [28, -36], [27, -26], [11, -24]], p.b, p.t, 3.5, 0); Tinta.linea(g, [[13, -40], [9, -30]], 4, p.t); Tinta.linea(g, [[-24, -26], [-34, -38]], 4, p.t); Tinta.bola(g, 19, -33, 1.6, p.t, p.t, 0); },
  espejo(g, p) { g.save(); g.scale(0.62, 1); Tinta.bola(g, 0, -64, 46, p.c, p.t, 5); g.restore(); Tinta.linea(g, [[-14, -84], [6, -100]], 3, p.b); Tinta.linea(g, [[-14, -66], [14, -90]], 3, p.b); Tinta.linea(g, [[0, -18], [0, 0], [-16, 0], [16, 0]], 4, p.t); },
  balanza(g, p) { Tinta.linea(g, [[0, 0], [0, -86]], 4, p.t); Tinta.linea(g, [[-36, -72], [36, -90]], 4, p.t); for (const [x, y] of [[-36, -72], [36, -90]]) { Tinta.linea(g, [[x - 14, y + 34], [x, y], [x + 14, y + 34]], 2.5, p.t); Tinta.mancha(g, [[x - 17, y + 34], [x + 17, y + 34], [x + 8, y + 43], [x - 8, y + 43]], p.b, p.t, 3, 1); } Tinta.linea(g, [[-16, 0], [16, 0]], 5, p.t); },
  celular(g, p) { Tinta.caja(g, -14, -52, 28, 50, p.t, p.t, 3, 0); Tinta.caja(g, -10, -46, 20, 34, p.c, p.t, 1, 0); Tinta.linea(g, [[-5, -36], [6, -36]], 2.5, p.a); Tinta.linea(g, [[-5, -28], [3, -28]], 2.5, p.a); },
  libro(g, p) { Tinta.mancha(g, [[-26, -20], [0, -13], [26, -20], [26, -2], [0, 4], [-26, -2]], p.c, p.t, 3.5); Tinta.linea(g, [[0, -13], [0, 4]], 3, p.t); },
  fogata(g, p) { Tinta.mancha(g, [[-17, -8], [-13, -30], [-4, -20], [2, -46], [11, -22], [17, -32], [19, -8]], p.a, p.t, 3.5); Tinta.linea(g, [[-24, 0], [22, -8]], 6, p.t); Tinta.linea(g, [[-22, -8], [24, 0]], 6, p.t); },
  edificio(g, p) { Tinta.caja(g, -32, -118, 64, 118, p.a, p.t, 4); for (let i = 0; i < 12; i++) Tinta.caja(g, -24 + (i % 3) * 18, -108 + ((i / 3) | 0) * 25, 11, 14, i % 5 === 2 ? p.b : p.c, p.t, 2, 0); },
  corona(g, p) { Tinta.mancha(g, [[-22, -4], [-26, -28], [-11, -16], [0, -34], [11, -16], [26, -28], [22, -4]], p.b, p.t, 3.5); },
  tablilla(g, p) { Tinta.mancha(g, [[-20, -2], [-23, -46], [21, -49], [23, -4]], p.p, p.t, 4); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) Tinta.linea(g, [[-14 + k * 9, -40 + i * 10], [-9 + k * 9, -37 + i * 10]], 2.5, p.t); },
  tiza(g, p) { for (let i = 0; i < 5; i++) { if (i % 2) { Tinta.linea(g, [[-34, -i * 13], [34, -i * 13], [30, -i * 13 - 13], [-30, -i * 13 - 13]], 3, p.c, true); Tinta.linea(g, [[0, -i * 13], [0, -i * 13 - 13]], 3, p.c); } else Tinta.linea(g, [[-17, -i * 13], [17, -i * 13], [15, -i * 13 - 13], [-15, -i * 13 - 13]], 3, p.c, true); } },
  archivador(g, p) { Tinta.caja(g, -30, -96, 60, 96, p.b, p.t, 4); for (let i = 0; i < 3; i++) { Tinta.caja(g, -24, -90 + i * 31, 48, 25, p.c, p.t, 3, 0); Tinta.linea(g, [[-7, -78 + i * 31], [7, -78 + i * 31]], 4, p.t); } },
  silla(g, p) { Tinta.linea(g, [[-15, 0], [-15, -64]], 5, p.t); Tinta.linea(g, [[15, 0], [15, -30]], 5, p.t); Tinta.caja(g, -17, -34, 34, 7, p.a, p.t, 3); Tinta.caja(g, -18, -64, 7, 24, p.a, p.t, 3); },
};
Tinta.OBJ = OBJ;
Tinta.objeto = (g, k, x, y, e, pal, mira = 1) => { if (!OBJ[k]) return; g.save(); g.translate(x, y); g.scale(e * mira, e); OBJ[k](g, pal); g.restore(); };

/** Una viñeta de cómic. v: { objetos: [...], gente: [[quien, pose, mira]...], sala, semilla } */
Tinta.vineta = function (g, w, h, v, t = 0) {
  const pal = A.SALAS[v.sala], az = A.azar(v.semilla || 1), piso = h * 0.86;
  Tinta.fondo(g, w, h, pal, 'v');
  const corte = h * (0.6 + az() * 0.12); g.fillStyle = pal.c; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(0, corte); g.lineTo(w, corte - 12 + az() * 24); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.globalAlpha = 1;
  const e = h / 170, os = v.objetos || []; os.forEach((o, i) => Tinta.objeto(g, o, w * (os.length === 1 ? 0.5 : 0.24 + 0.52 * i / (os.length - 1)) + (az() - 0.5) * 16, piso - 8 * e, e * 0.98, pal, az() > 0.5 ? 1 : -1));
  const n = v.gente.length; v.gente.forEach(([q, pose, mira], i) => Tinta.gente(g, w * (n === 1 ? 0.5 : 0.13 + 0.74 * i / (n - 1)), piso + 6 * e, e * 1.12, { quien: q, pose, mira: mira || (i < n / 2 ? 1 : -1), t: t + i }, pal));
};

/* ---------- el ícono de cada juego · caben en un cuadro de 60 × 60 centrado en (0, 0) ---------- */
const ICO = {
  ur(g, p) { for (let i = 0; i < 6; i++) Tinta.caja(g, -27 + (i % 3) * 18, -17 + ((i / 3) | 0) * 18, 18, 18, i === 4 ? p.a : p.c, p.t, 3, 0); for (let k = 0; k < 4; k++) Tinta.linea(g, [[0 - 6 * Math.cos(k * 0.785), 10 - 6 * Math.sin(k * 0.785)], [6 * Math.cos(k * 0.785), 10 + 6 * Math.sin(k * 0.785)]], 2, p.c); Tinta.bola(g, -18, -8, 6, p.b, p.t, 2.5); },
  siembra(g, p) { g.save(); g.scale(1, 0.62); Tinta.bola(g, 0, 0, 29, p.b, p.t, 4); g.restore(); for (let i = 0; i < 6; i++) Tinta.bola(g, -15 + (i % 3) * 15, -7 + ((i / 3) | 0) * 14, 5, i === 4 ? '#ffd23f' : p.c, p.t, 2.5); },
  ajedrez(g, p) { Tinta.mancha(g, [[-18, 26], [18, 26], [12, 14], [8, -2], [14, -14], [6, -26], [-6, -22], [-18, -6], [-12, 0], [-2, -5], [-12, 14]], p.c, p.t, 4); Tinta.bola(g, -1, -14, 2.4, p.t, p.t, 0); },
  quince(g, p) { for (let i = 0; i < 8; i++) Tinta.caja(g, -27 + (i % 3) * 18, -27 + ((i / 3) | 0) * 18, 17, 17, i % 2 ? p.a : p.b, p.t, 2.5, 0); },
  bola(g, p) { Tinta.bola(g, 0, -12, 12, p.c, p.t, 4); Tinta.linea(g, [[-26, 14], [-6, 24]], 9, p.t); Tinta.linea(g, [[-26, 14], [-6, 24]], 4, p.a); Tinta.linea(g, [[26, 14], [6, 24]], 9, p.t); Tinta.linea(g, [[26, 14], [6, 24]], 4, p.a); },
  pianola(g, p) { for (let i = 0; i < 4; i++) Tinta.caja(g, -28 + i * 14, -24, 14, 48, p.c, p.t, 3, 0); for (const x of [-18, -4, 10]) Tinta.caja(g, x, -24, 8, 28, p.t, p.t, 1, 0); Tinta.caja(g, 0, 8, 14, 16, p.a, p.t, 3, 0); },
  montones(g, p) { for (let f = 0; f < 3; f++) for (let i = 0; i <= f * 2; i++) Tinta.bola(g, -f * 12 + i * 12, -18 + f * 18, 5.5, (i + f) % 2 ? p.a : p.b, p.t, 2.5); },
  cuatro(g, p) { Tinta.caja(g, -28, -24, 56, 48, p.b, p.t, 4); for (let i = 0; i < 12; i++) Tinta.bola(g, -20 + (i % 4) * 13.4, -14 + ((i / 4) | 0) * 14, 4.8, [3, 6, 9].includes(i) ? p.a : p.p, p.t, 2); },
  rebote(g, p) { Tinta.caja(g, -28, -18, 7, 26, p.a, p.t, 3); Tinta.caja(g, 21, -6, 7, 26, p.b, p.t, 3); Tinta.bola(g, 4, -2, 6, p.t, p.t, 0); Tinta.linea(g, [[-18, 10], [-6, 5]], 2.5, p.t); },
  orbitas(g, p) { Tinta.bola(g, 0, 0, 9, p.b, p.t, 3); g.save(); g.rotate(-0.4); g.scale(1, 0.45); Tinta.bola(g, 0, 0, 27, null, p.t, 3); g.restore(); Tinta.mancha(g, [[24, -20], [12, -14], [22, -8]], p.a, p.t, 3); },
  muro(g, p) { for (let i = 0; i < 6; i++) if (i !== 4) Tinta.caja(g, -28 + (i % 3) * 19, -24 + ((i / 3) | 0) * 11, 18, 10, i % 2 ? p.a : p.b, p.t, 2.5, 0); Tinta.bola(g, 2, 6, 5, p.t, p.t, 0); Tinta.caja(g, -14, 20, 28, 6, p.c, p.t, 3); },
  culebra(g, p) { Tinta.linea(g, [[-24, 20], [-24, -2], [0, -2], [0, 18], [22, 18], [22, -18]], 13, p.t); Tinta.linea(g, [[-24, 20], [-24, -2], [0, -2], [0, 18], [22, 18], [22, -18]], 7, p.a); Tinta.bola(g, -6, -20, 5, p.b, p.t, 2.5); },
  llaves(g, p) { Tinta.bola(g, -13, -8, 11, p.b, p.t, 4); Tinta.linea(g, [[-4, -1], [22, 20], [28, 12]], 5, p.t); Tinta.linea(g, [[13, 12], [19, 6]], 5, p.t); },
  faroles(g, p) { Tinta.mancha(g, [[-13, -10], [13, -10], [17, 16], [-17, 16]], p.b, p.t, 4); Tinta.linea(g, [[-8, -10], [0, -25], [8, -10]], 4, p.t); Tinta.mancha(g, [[-5, 12], [0, -4], [5, 12]], p.a, p.t, 2, 0); Tinta.linea(g, [[-20, 22], [20, 22]], 5, p.t); },
  bodega(g, p) { Tinta.caja(g, -6, -20, 32, 32, p.b, p.t, 4); Tinta.linea(g, [[-6, -20], [26, 12]], 3, p.t); Tinta.linea(g, [[26, -20], [-6, 12]], 3, p.t); Tinta.linea(g, [[-28, 22], [28, 22]], 4, p.t); Tinta.bola(g, -21, -12, 6, p.c, p.t, 3); Tinta.linea(g, [[-21, -6], [-19, 8], [-26, 20]], 4, p.t); Tinta.linea(g, [[-20, -1], [-8, -2]], 4, p.t); },
  minas(g, p) { Tinta.bola(g, 0, 0, 14, p.t, p.t, 0); for (let i = 0; i < 8; i++) Tinta.linea(g, [[0, 0], [Math.cos(i * TAU / 8) * 24, Math.sin(i * TAU / 8) * 24]], 5, p.t); Tinta.bola(g, -5, -5, 4, p.b, p.t, 0); },
  baldosas(g, p) { for (const [x, y, c] of [[-27, -27, p.a], [-9, -27, p.a], [-9, -9, p.a], [9, 9, p.b], [-9, 9, p.b], [-27, 9, p.b]]) Tinta.caja(g, x, y, 17, 17, c, p.t, 3, 0); },
  caida(g, p) { for (let i = 2; i >= 0; i--) { g.save(); g.translate(0, 4 + i * 11); g.scale(1, 0.36); Tinta.bola(g, 0, 0, 27, [p.a, p.b, p.c][i], p.t, 5); g.restore(); } Tinta.bola(g, 0, -17, 8, p.b, p.t, 3.5); },
  dilemo(g, p) { Tinta.linea(g, [[0, 26], [0, 4], [-20, -20]], 7, p.t); Tinta.linea(g, [[0, 4], [20, -20]], 7, p.t); Tinta.mancha(g, [[-28, -14], [-24, -28], [-12, -20]], p.a, p.t, 3, 0); Tinta.mancha(g, [[28, -14], [24, -28], [12, -20]], p.b, p.t, 3, 0); },
  ingenio(g, p) { for (let i = 0; i < 9; i++) { const x = -19 + (i % 3) * 19, y = -19 + ((i / 3) | 0) * 19; if (i === 8) Tinta.letra(g, '?', x, y + 1, 22, p.a); else Tinta.forma(g, i % 3 ? (i % 3) + 1 : 0, x, y, 6, ((i / 3) | 0) % 2 ? p.b : p.c, p.t); } },
  espejo(g, p) { g.save(); g.scale(0.72, 1); Tinta.bola(g, 0, 0, 27, p.c, p.t, 5); g.restore(); Tinta.bola(g, -6, -5, 2.6, p.t, p.t, 0); Tinta.bola(g, 7, -5, 2.6, p.t, p.t, 0); Tinta.linea(g, [[-7, 9], [0, 13], [8, 8]], 3.5, p.a); },
};
Tinta.icono = (g, id, x, y, e, pal) => { if (!ICO[id]) return; g.save(); g.translate(x, y); g.scale(e, e); ICO[id](g, pal); g.restore(); };
/** Un lienzo suelto, nítido en cualquier pantalla. */
Tinta.lienzo = (w, h, pinta, at = {}) => { const c = el('canvas', { 'aria-hidden': 'true', ...at }), e = Math.min(3, Math.max(2, devicePixelRatio || 1)); c.width = w * e; c.height = h * e; c.style.aspectRatio = `${w}/${h}`; const g = c.getContext('2d'); g.scale(e, e); pinta(g); return c; };
