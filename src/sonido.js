// Sonido y música hechos en el momento, sin archivos. Cada sala suena con los instrumentos de su época.
'use strict';
const Son = {
  x: null,
  arranca() {
    if (this.x) { if (this.x.state === 'suspended') this.x.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const x = this.x = new C(); this.sal = x.createDynamicsCompressor(); this.sal.connect(x.destination);
    this.ef = x.createGain(); this.mu = x.createGain(); this.ef.connect(this.sal); this.filtro = x.createBiquadFilter(); this.filtro.type = 'lowpass'; this.filtro.frequency.value = 9000; this.mu.connect(this.filtro); this.filtro.connect(this.sal);
    const n = x.createBuffer(1, x.sampleRate, x.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.ruido = n; this.volumen();
    if (this.quiere != null) this.musica(this.quiere);
  },
  volumen() { if (!this.x) return; this.ef.gain.value = A.S.aj.vol * 0.55; this.mu.gain.value = A.S.aj.mus * 0.3; },
  /** Una nota: f en hercios, t cuándo, d cuánto dura. */
  nota(f, t, d, tipo = 'triangle', v = 0.3, a = this.ef, hasta) {
    const x = this.x; if (!x) return; const o = x.createOscillator(), g = x.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (hasta) o.frequency.exponentialRampToValueAtTime(Math.max(20, hasta), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(a); o.start(t); o.stop(t + d + 0.02);
  },
  golpe(t, d, corte, v, a = this.ef, tipo = 'bandpass') { const x = this.x, s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); s.buffer = this.ruido; s.loop = true; f.type = tipo; f.frequency.value = corte; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(f); f.connect(g); g.connect(a); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02); },
  /** Cuerda o tecla: tres parciales que se apagan a distinto ritmo. */
  tecla(m, t, d, v = 0.3, a = this.ef) { const f = 440 * 2 ** ((m - 69) / 12); this.nota(f, t, d * 1.6 + 0.3, 'triangle', v, a); this.nota(f * 2.003, t, d * 0.7 + 0.1, 'sine', v * 0.35, a); this.nota(f * 4.01, t, 0.09, 'sine', v * 0.18, a); },
  ef_: {
    toque: (s, t) => s.nota(520, t, 0.05, 'triangle', 0.16), bien: (s, t) => { s.nota(660, t, 0.1, 'triangle', 0.25); s.nota(990, t + 0.07, 0.16, 'triangle', 0.25); }, mal: (s, t) => s.nota(210, t, 0.28, 'sawtooth', 0.16, s.ef, 90),
    rebote: (s, t) => s.nota(440, t, 0.06, 'square', 0.1), pared: (s, t) => s.nota(260, t, 0.05, 'square', 0.08), rompe: (s, t) => { s.golpe(t, 0.09, 1900, 0.35); s.nota(720, t, 0.06, 'square', 0.07); }, golpe: (s, t) => { s.golpe(t, 0.16, 300, 0.7); s.nota(120, t, 0.16, 'sine', 0.4, s.ef, 50); },
    ficha: (s, t) => { s.golpe(t, 0.03, 1400, 0.4); s.nota(300, t, 0.05, 'triangle', 0.2); }, dado: (s, t) => { for (let i = 0; i < 4; i++) s.golpe(t + i * 0.055, 0.03, 1700 + i * 260, 0.35); }, tiro: (s, t) => s.nota(900, t, 0.13, 'square', 0.08, s.ef, 180), campana: (s, t) => { s.nota(1320, t, 0.5, 'sine', 0.2); s.nota(1990, t, 0.3, 'sine', 0.1); },
    gana: (s, t) => [523, 659, 784, 1047].forEach((f, i) => s.nota(f, t + i * 0.1, 0.28, 'triangle', 0.26)), pierde: (s, t) => [392, 349, 311, 233].forEach((f, i) => s.nota(f, t + i * 0.14, 0.28, 'triangle', 0.2)), hoja: (s, t) => s.golpe(t, 0.14, 3400, 0.13, s.ef, 'highpass'),
  },
  /* ----- música ----- */
  ESTILOS: [ // [pulsos por minuto, escala, instrumento, bajo, percusión]
    [76, [0, 1, 4, 5, 7, 8, 10], 'cuerda', 'cuerda', 1], [84, [0, 2, 3, 5, 7, 9, 10], 'cuerda', 'organo', 0], [116, [0, 2, 4, 5, 7, 9, 11], 'organo', 'tuba', 2], [92, [0, 2, 3, 6, 7, 8, 11], 'lampara', 'lampara', 0], [104, [0, 3, 5, 7, 10], 'cuadrada', 'cuadrada', 1],
    [138, [0, 2, 3, 5, 7, 8, 10], 'cuadrada', 'sierra', 3], [120, [0, 2, 4, 7, 9], 'cuadrada', 'triang', 2], [100, [0, 2, 4, 6, 7, 9, 11], 'campana', 'triang', 1], [108, [0, 2, 4, 7, 9], 'campana', 'sierra', 3], [72, [0, 2, 3, 5, 7, 9, 10], 'cuerda', 'triang', 0],
  ],
  toca(ins, m, t, d, v) {
    const f = 440 * 2 ** ((m - 69) / 12), a = this.mu;
    if (ins === 'cuerda') { this.nota(f, t, d * 1.8, 'triangle', v, a); this.nota(f * 2.01, t, d * 0.5, 'sawtooth', v * 0.12, a); } else if (ins === 'organo') { for (const [k, w] of [[1, 1], [2, 0.5], [3, 0.25]]) this.nota(f * k, t, d * 1.1, 'sine', v * w * 0.8, a); }
    else if (ins === 'lampara') { this.nota(f, t, d * 2.2, 'sine', v, a); this.nota(f * 1.006, t, d * 2.2, 'sine', v * 0.6, a); } else if (ins === 'campana') { this.nota(f * 2, t, d * 2, 'sine', v * 0.7, a); this.nota(f * 5.4, t, d * 0.4, 'sine', v * 0.12, a); }
    else if (ins === 'tuba') this.nota(f, t, d * 0.8, 'sawtooth', v * 0.4, a); else this.nota(f, t, d * 0.85, { cuadrada: 'square', sierra: 'sawtooth', triang: 'triangle' }[ins], v * (ins === 'triang' ? 1 : 0.32), a);
  },
  calla() { clearInterval(this.reloj); this.reloj = null; },
  musica(sala) {
    this.quiere = sala; this.calla(); if (!this.x || sala == null || !A.S.aj.mus) return;
    const [ppm, esc, ins, bajo, per] = this.ESTILOS[sala], paso = 30 / ppm, az = A.azar(7001 + sala * 97), gr = (n) => esc[((n % esc.length) + esc.length) % esc.length] + 12 * Math.floor(n / esc.length);
    const motivo = () => { let n = az.ent(5); return Array.from({ length: 16 }, (_, i) => { n = lim(n + az.de([-2, -1, -1, 0, 1, 1, 2]), -2, 9); return az() < (i % 4 === 0 ? 0.92 : i % 2 ? 0.34 : 0.62) ? n : null; }); };
    const a = motivo(), b = motivo(), forma = [a, a, b, a], base = az.de([[0, 5, 3, 4], [0, 3, 4, 0], [0, 4, 5, 3]]); let i = 0, t = this.x.currentTime + 0.1;
    this.reloj = setInterval(() => {
      if (document.hidden) { t = this.x.currentTime + 0.1; return; }
      if (t < this.x.currentTime) t = this.x.currentTime + 0.05;
      while (t < this.x.currentTime + 0.45) {
        const c = (i >> 4) % 4, p = i % 16, n = forma[c][p], r = base[(i >> 3) % 4], vuelta = (i >> 6) % 3;
        if (n != null && !(vuelta === 2 && c < 2)) this.toca(ins, 60 + gr(n + (vuelta === 1 ? 2 : 0)), t, paso * 1.4, 0.5);
        if (p % 4 === 0) this.toca(bajo, 36 + gr(r) + (p % 8 ? 7 : 0), t, paso * 2.6, 0.55);
        if (per && p % (per === 3 ? 2 : 4) === 0) this.golpe(t, 0.04, p % 8 === 4 ? 1500 : 6500, 0.16, this.mu, 'highpass');
        if (per > 1 && p % 8 === 0) this.nota(110, t, 0.14, 'sine', 0.7, this.mu, 42);
        i++; t += paso;
      }
    }, 120);
  },
};
A.son = (k) => { if (Son.x && A.S.aj.vol && Son.ef_[k]) Son.ef_[k](Son, Son.x.currentTime); };
