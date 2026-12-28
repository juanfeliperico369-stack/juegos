// Lo que usa todo lo demás: azar con semilla, textos, partida guardada y ajustes.
'use strict';
const A = { v: '__VERSION__', canal: '__CANAL__', lista: [], porId: {}, txt: {}, hist: {} };
const $ = (s, e = document) => e.querySelector(s);
const lim = (v, a, b) => v < a ? a : v > b ? b : v;
const mezcla = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

/** Crea un elemento. Los textos siempre entran como texto: nada de lo que escribe una persona se vuelve HTML. */
function el(tag, at = {}, ...hijos) {
  const e = document.createElement(tag);
  for (const k in at) {
    const v = at[k]; if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...hijos.flat(3).filter(h => h != null && h !== false));
  return e;
}
const svg = (s) => { const d = document.createElement('div'); d.innerHTML = s; return d.firstElementChild; }; // solo con dibujos escritos aquí

/** Azar con semilla (mulberry32): la misma semilla da siempre el mismo juego en cualquier equipo. */
A.azar = (semilla) => {
  let a = semilla >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.ent = (n) => Math.floor(r() * n);
  r.entre = (x, y) => x + r() * (y - x);
  r.de = (l) => l[r.ent(l.length)];
  r.baraja = (l) => { const c = l.slice(); for (let i = c.length - 1; i > 0; i--) { const j = r.ent(i + 1);[c[i], c[j]] = [c[j], c[i]]; } return c; };
  return r;
};
A.semilla = (s) => { let x = 2166136261; for (const c of String(s)) x = Math.imul(x ^ c.codePointAt(0), 16777619); return x >>> 0; };
A.nueva = () => (Math.random() * 4294967296) >>> 0;

/* ---------- textos ---------- */
A.IDIOMAS = [['es', 'Español'], ['en', 'English'], ['pt', 'Português'], ['fr', 'Français'], ['it', 'Italiano'], ['ru', 'Русский'], ['ja', '日本語'], ['zh', '简体中文'], ['hi', 'हिन्दी']];
A.idioma = () => A.S.aj.idioma;
function T(k, v) {
  let s = (A.txt[A.S.aj.idioma] || {})[k] ?? A.txt.en[k] ?? A.txt.es[k] ?? k;
  if (v) s = s.replace(/\{(\w+)\}/g, (m, c) => v[c] ?? m);
  return s;
}
/** La historia y los textos largos existen completos en español y en inglés; las demás lenguas la leen en inglés. */
A.H = () => A.hist[A.S.aj.idioma] || A.hist.en;

/* ---------- partida ---------- */
const CLAVE = 'archivo.v1';
const AJ = { idioma: 'es', tema: 'auto', tam: 1, contraste: false, quieto: false, vel: 1, ayuda: false, vol: 0.8, mus: 0.45, vib: true, zurdo: false, formas: false, aire: false, botones: 'auto', teclas: {} };
const nuevaPartida = () => ({ v: 1, nombre: '', fichas: 0, paso: 1, est: {}, dec: {}, eje: { g: 0, v: 0 }, marcas: {}, veces: {}, cosas: [], puesto: {}, logros: [], dil: {}, casos: 0, dia: '', racha: 0, visto: {}, regla: null, completo: false, aj: { ...AJ } });
const llano = (o) => o && typeof o === 'object' && !Array.isArray(o);
/** Une lo guardado sobre una partida nueva, dejando pasar solo campos conocidos y del tipo que toca. */
A.sanea = (d) => {
  const s = nuevaPartida(); if (!llano(d)) return s;
  for (const k in s) if (k !== 'aj' && d[k] != null && typeof d[k] === typeof s[k] && Array.isArray(d[k]) === Array.isArray(s[k])) s[k] = d[k];
  if (llano(d.regla)) s.regla = { r: (Array.isArray(d.regla.r) ? d.regla.r : []).slice(0, 3).map(n => n | 0), m: String(d.regla.m || '').slice(0, 240) };
  if (llano(d.aj)) for (const k in AJ) if (typeof d.aj[k] === typeof AJ[k]) s.aj[k] = d.aj[k];
  s.nombre = String(s.nombre).slice(0, 18); s.paso = lim(s.paso | 0, 1, 101); s.fichas = Math.max(0, s.fichas | 0);
  s.aj.vel = lim(+s.aj.vel || 1, 0.5, 1.3); s.aj.tam = lim(+s.aj.tam || 1, 0.9, 1.5); s.aj.vol = lim(+s.aj.vol, 0, 1) || 0; s.aj.mus = lim(+s.aj.mus, 0, 1) || 0;
  if (!A.IDIOMAS.some(([i]) => i === s.aj.idioma)) s.aj.idioma = 'es';
  s.cosas = s.cosas.filter(c => typeof c === 'string'); s.logros = s.logros.filter(c => typeof c === 'string');
  return s;
};
A.carga = () => {
  let d = null; try { d = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* sin permiso de guardar: se juega igual */ }
  A.S = A.sanea(d);
  if (!d) { const l = (navigator.language || 'es').slice(0, 2); A.S.aj.idioma = A.IDIOMAS.some(([i]) => i === l) ? l : 'en'; if (matchMedia('(prefers-reduced-motion: reduce)').matches) A.S.aj.quieto = true; }
};
A.guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(A.S)); } catch { /* memoria llena o bloqueada */ } };
A.todoAbierto = () => A.canal !== 'tienda' || A.S.completo;

A.vibra = (ms) => { if (A.S.aj.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch { /* el navegador no deja */ } };
/** Avisos cortos que también oye un lector de pantalla. */
A.di = (t, ms = 2600) => { const v = $('#voz'); if (!v) return; v.textContent = t; v.classList.add('ver'); clearTimeout(A.di.t); A.di.t = setTimeout(() => v.classList.remove('ver'), ms); };
