// MANDO · mandos de consola y flechas. Con esto se puede jugar todo sin tocar la pantalla: menús, tableros y juegos de acción.
'use strict';
(() => {
  const QUE = 'button:not([disabled]),a[href],input:not([type=file]):not([disabled]),select,textarea,summary', RAIZ = document.documentElement;
  const BASE = { 12: 'arr', 13: 'aba', 14: 'izq', 15: 'der', 0: 'a', 1: 'b', 2: 'b', 5: 'a' }, DIRS = ['izq', 'der', 'arr', 'aba'];
  const raiz = () => [...document.querySelectorAll('dialog[open]')].pop() || A.actual()?.nodo || document.body;
  const lista = () => [...raiz().querySelectorAll(QUE)].filter(n => { const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(n).visibility !== 'hidden'; });
  let visto = null, ultimo = null; // dónde estaba la atención: los tableros se vuelven a dibujar y el botón puede desaparecer
  const caja = (n) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2, h: r.height / 2 }; };
  const enfoca = (n) => { n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' }); ultimo = caja(n); };
  /** Mueve la atención al botón más cercano en esa dirección. Devuelve false si no hay ninguno. */
  A.enfocaHacia = (dir) => {
    const l = lista(); if (!l.length) return false; const act = document.activeElement, esta = l.includes(act), o = esta ? caja(act) : ultimo;
    if (!esta) {
      const r = raiz(), nueva = r !== visto; visto = r; let n;
      if (o && !nueva) n = l.map(q => [q, caja(q)]).sort((a, b) => Math.hypot(a[1].x - o.x, a[1].y - o.y) - Math.hypot(b[1].x - o.x, b[1].y - o.y))[0][0];
      else { const cel = l.filter(q => q.matches('.cel')), si = l.find(q => q.matches('.b.si')); n = cel[cel.length >> 1] || si || (r === document.body ? l[0] : l.find(q => !q.closest('header')) || l[0]); } // en un tablero se empieza por el centro
      enfoca(n); return true;
    }
    const [dx, dy] = A.DIR[dir]; let mejor = null, m = Infinity;
    for (const n of l) { if (n === act) continue; const q = caja(n), av = dx ? (q.x - o.x) * dx : (q.y - o.y) * dy; if (av <= 2) continue;
      const hueco = Math.max(0, dx ? Math.abs(q.x - o.x) - q.w - o.w : Math.abs(q.y - o.y) - q.h - o.h), lado = dx ? Math.abs(q.y - o.y) - q.h - o.h : Math.abs(q.x - o.x) - q.w - o.w, centro = dx ? Math.abs(q.y - o.y) : Math.abs(q.x - o.x);
      if (dx && lado > 8) continue; const p = hueco + Math.max(0, lado) * 3 + centro * 0.35 + av * 0.1; if (p < m) { m = p; mejor = n; } }
    if (!mejor) return false; enfoca(mejor); return true;
  };
  const avisa = (n, ...e) => e.forEach(t => n.dispatchEvent(new Event(t, { bubbles: true })));
  const cambia = (n, s) => { if (n.tagName === 'SELECT') { const i = lim(n.selectedIndex + s, 0, n.options.length - 1); if (i !== n.selectedIndex) { n.selectedIndex = i; avisa(n, 'input', 'change'); } return true; } if (n.type === 'range') { s > 0 ? n.stepUp() : n.stepDown(); avisa(n, 'input', 'change'); return true; } return false; };
  const menu = (acc) => {
    const n = document.activeElement;
    if (A.DIR[acc]) { if (A.DIR[acc][0] && raiz().contains(n) && cambia(n, A.DIR[acc][0])) return; if (!A.enfocaHacia(acc) && !A.DIR[acc][0]) rueda(A.DIR[acc][1] * 90); }
    else if (acc === 'a') { if (!lista().includes(n)) return void A.enfocaHacia('aba'); if (n.tagName === 'SELECT') { n.selectedIndex = (n.selectedIndex + 1) % n.options.length; avisa(n, 'input', 'change'); } else if (n.type !== 'range') { ultimo = caja(n); n.click(); } }
    else if (acc === 'b') { A.mandoAtras = performance.now(); A.atras(); } else if (acc === 'x' && raiz().contains(n)) n.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
  };
  const rueda = (y) => { let n = document.activeElement; if (!raiz().contains(n)) n = raiz(); while (n && n !== document.body && !(n.scrollHeight > n.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(n).overflowY))) n = n.parentElement; (n && n !== document.body ? n : document.scrollingElement).scrollBy(0, y); };

  /* ---------- teclado: las flechas también recorren los menús (sirve para controles de televisor) ---------- */
  const FL = { ArrowLeft: 'izq', ArrowRight: 'der', ArrowUp: 'arr', ArrowDown: 'aba' };
  addEventListener('keydown', (e) => { const d = FL[e.key]; if (!d || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.target.matches?.('input:not([type=checkbox]),select,textarea')) return; const a = A.actual(); if (a && a.d.tipo === 'lienzo' && !a.pausa) return; if (A.enfocaHacia(d)) e.preventDefault(); });
  addEventListener('pointerdown', () => { RAIZ.classList.remove('pad'); ultimo = null; }, true);

  /* ---------- mandos ---------- */
  const est = [{}, {}, {}, {}]; let raf = 0, conMando = false;
  const lee = (p, m) => { const n = {}; for (const b in m) if (p.buttons[b]?.pressed) n[m[b]] = true; const [x = 0, y = 0] = p.axes; if (Math.max(Math.abs(x), Math.abs(y)) > 0.5) { const h = Math.abs(x) >= Math.abs(y); n[h ? (x < 0 ? 'izq' : 'der') : y < 0 ? 'arr' : 'aba'] = true; } return n; };
  const ciclo = (t) => {
    raf = requestAnimationFrame(ciclo); if (document.hidden) return; const l = navigator.getGamepads(), a = A.actual(), juega = !!a && a.d.tipo === 'lienzo' && !a.pausa && !a.listo && !document.querySelector('dialog[open]');
    for (let i = 0; i < 4; i++) {
      const p = l[i], e = est[i]; if (!p) { if (e.n) { if (juega) for (const k in e.n) a.mando(i, k, false); est[i] = {}; } continue; }
      const n = lee(p, juega ? { ...BASE, ...a.d.pad } : { ...BASE, 2: 'x', 3: 'x', 5: '', 9: '' }), ini = !!p.buttons[9]?.pressed; delete n[''];
      // Al pasar de un menú al juego (o al revés) lo que venía apretado no cuenta hasta soltarlo.
      if (e.juega !== juega || e.quien !== a) { e.gasta = new Set(Object.keys(n)); e.n = {}; e.juega = juega; e.quien = a; }
      for (const k of e.gasta) if (n[k]) delete n[k]; else e.gasta.delete(k);
      if (Object.keys(n).length && !RAIZ.classList.contains('pad')) RAIZ.classList.add('pad'); if (Object.keys(n).length) Son.arranca();
      if (juega) { for (const k of new Set([...Object.keys(n), ...Object.keys(e.n)])) if (!!n[k] !== !!e.n[k]) a.mando(i, k, !!n[k]); }
      else { for (const k in n) if (!e.n[k]) { e.rep = t + 380; menu(k); break; } else if (DIRS.includes(k) && t > e.rep) { e.rep = t + 110; menu(k); break; } const y = p.axes[3] || 0; if (Math.abs(y) > 0.25) rueda(y * 16); }
      if (ini && !e.ini && a && !a.pausa) a.pausar(); e.ini = ini; e.n = n;
    }
  };
  const hay = () => [...(navigator.getGamepads?.() || [])].some(Boolean);
  const prende = () => { if (!raf) raf = requestAnimationFrame(ciclo); if (!conMando) { conMando = true; A.di(T('mando_si')); } };
  addEventListener('gamepadconnected', prende);
  addEventListener('gamepaddisconnected', () => { const a = A.actual(); if (a && a.d.tipo === 'lienzo') a.pausar(); if (!hay()) { cancelAnimationFrame(raf); raf = 0; conMando = false; est.forEach((_, i) => { est[i] = {}; }); RAIZ.classList.remove('pad'); A.di(T('mando_no')); } });
  const vibra = A.vibra; A.vibra = (ms) => { vibra(ms); if (!conMando || !A.S.aj.vib || !RAIZ.classList.contains('pad')) return; const d = [].concat(ms).reduce((x, y) => x + y, 0); for (const p of navigator.getGamepads()) p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: Math.min(d, 200), weakMagnitude: 0.5, strongMagnitude: d > 40 ? 0.5 : 0.1 }).catch(() => { /* este mando no vibra */ }); };
})();
