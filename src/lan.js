// RED LOCAL · dos equipos en la misma red Wi-Fi se conectan directo, sin servidor ni cuenta. El saludo viaja en un QR o en un texto.
'use strict';
(() => {
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const comp = (h) => { let o = ''; for (let i = 0; i < h.length; i += 3) { const n = parseInt(h.slice(i, i + 3).padEnd(3, '0'), 16); o += B64[n >> 6] + B64[n & 63]; } return o; };
  const desc = (s, n) => { let o = ''; for (let i = 0; i < s.length; i += 2) o += ((B64.indexOf(s[i]) << 6) | B64.indexOf(s[i + 1])).toString(16).padStart(3, '0'); return o.slice(0, n); };
  const empaca = (d) => { const s = d.sdp, q = (k) => ((s.match(new RegExp('a=' + k + ':(.+)')) || [])[1] || '').trim(), fp = q('fingerprint').split(' ')[1].replace(/:/g, '').toLowerCase(), ca = [...s.matchAll(/a=candidate:\S+ \d+ udp \d+ (\S+) (\d+) typ host/gi)].map(m => m[1] + ',' + m[2]); return ['AJ' + (d.type === 'offer' ? 'O' : 'A'), q('ice-ufrag'), q('ice-pwd'), comp(fp), [...new Set(ca)].slice(0, 6).join(';')].join('|'); };
  const limpio = /^[A-Za-z0-9+/=_-]+$/, dir = /^[A-Za-z0-9.:-]{1,64}$/;
  const abre = (cod) => { // el código viene de otra persona: nada pasa a la descripción sin revisarse
    const [h, u, p, f, cs] = String(cod).trim().split('|'); if (!/^AJ[OA]$/.test(h) || !limpio.test(u || '') || !limpio.test(p || '') || !/^[\w-]{44}$/.test(f || '')) throw new Error('codigo');
    const type = h === 'AJO' ? 'offer' : 'answer', F = desc(f, 64).match(/../g).join(':').toUpperCase(), cl = (cs || '').split(';').map(x => x.split(',')).filter(([ip, pu]) => dir.test(ip || '') && +pu > 0 && +pu < 65536).slice(0, 8).map(([ip, pu], i) => `a=candidate:${i + 1} 1 udp ${2122260223 - i * 100} ${ip} ${+pu} typ host generation 0\r\n`).join('');
    return { type, sdp: `v=0\r\no=- ${Date.now()} 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\na=group:BUNDLE 0\r\na=msid-semantic: WMS\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\nc=IN IP4 0.0.0.0\r\n${cl}a=ice-ufrag:${u}\r\na=ice-pwd:${p}\r\na=ice-options:trickle\r\na=fingerprint:sha-256 ${F}\r\na=setup:${type === 'offer' ? 'actpass' : 'active'}\r\na=mid:0\r\na=sctp-port:5000\r\na=max-message-size:262144\r\n` };
  };
  const espera = (pc) => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });
  const R = A.Red = {
    pc: null, dc: null, rol: '', rival: '', vivo: false, ult: null,
    cierra() { this.vivo = false; try { this.dc?.close(); this.pc?.close(); } catch { /* ya estaba cerrado */ } this.pc = this.dc = null; this.rival = ''; },
    nuevo(rol) { this.cierra(); this.rol = rol; const pc = this.pc = new RTCPeerConnection({ iceServers: [] }); pc.addEventListener('connectionstatechange', () => { if (pc === this.pc && ['failed', 'closed', 'disconnected'].includes(pc.connectionState) && this.vivo) this.perdida(); }); return pc; },
    ata(dc) { this.dc = dc; dc.onopen = () => { this.vivo = true; this.manda({ t: 'hola', n: A.S.nombre }); this.rival = T('rival'); A.son('campana'); R.vista(); }; dc.onmessage = (e) => { if (typeof e.data !== 'string' || e.data.length > 20000) return; let m; try { m = JSON.parse(e.data); } catch { return; } if (m && typeof m === 'object') this.llega(m); }; dc.onclose = () => { if (dc === this.dc && this.vivo) this.perdida(); }; },
    async sala() { const pc = this.nuevo('sala'); this.ata(pc.createDataChannel('aj')); await pc.setLocalDescription(await pc.createOffer()); await espera(pc); return empaca(pc.localDescription); },
    async entra(cod) { const d = abre(cod); if (d.type !== 'offer') throw new Error('codigo'); const pc = this.nuevo('visita'); pc.ondatachannel = (e) => this.ata(e.channel); await pc.setRemoteDescription(d); await pc.setLocalDescription(await pc.createAnswer()); await espera(pc); return empaca(pc.localDescription); },
    async acepta(cod) { const d = abre(cod); if (d.type !== 'answer') throw new Error('codigo'); await this.pc.setRemoteDescription(d); },
    manda(m) { try { if (this.dc?.readyState === 'open') this.dc.send(JSON.stringify(m)); } catch { /* se avisa al perder la conexión */ } },
    perdida() { this.cierra(); if (A.actual()?.o.modo === 'red') { A.cierraJuego(); cierraDialogos(); } A.di(T('red.perdida')); A.portada(); },
    inicia(id, dif, opc) { this.ult = { id, dif, opc }; const semilla = A.nueva(); this.manda({ t: 'ini', id, dif, opc, s: semilla }); this.juega(id, dif, opc, semilla); },
    juega(id, dif, opc, semilla) { cierraDialogos(); A.jugar(id, { modo: 'red', dif, opc, semilla, meta: null }); },
    revancha() { if (this.rol === 'sala' && this.ult) this.inicia(this.ult.id, this.ult.dif, this.ult.opc); else { this.manda({ t: 'rev' }); A.di(T('red.espera')); } },
    sale() { this.manda({ t: 'sale' }); this.vista(); },
    llega(m) {
      if (m.t === 'hola') { this.rival = String(m.n || '').slice(0, 18) || T('rival'); if (!A.actual()) this.vista(); }
      else if (m.t === 'ini' && this.rol === 'visita') { const d = A.porId[m.id]; if (d?.lan) this.juega(m.id, lim(m.dif | 0, 1, 10), m.opc && typeof m.opc === 'object' ? { modo: ['partida', '960'].includes(m.opc.modo) ? m.opc.modo : undefined, rollo: Number.isInteger(m.opc.rollo) ? Math.abs(m.opc.rollo) : undefined } : {}, m.s >>> 0); }
      else if (m.t === 'rev' && this.rol === 'sala' && this.ult) this.inicia(this.ult.id, this.ult.dif, this.ult.opc);
      else if (m.t === 'sale') { if (A.actual()?.o.modo === 'red') { A.cierraJuego(); cierraDialogos(); A.di(T('red.salio', { x: this.rival })); } this.vista(); }
      else if (A.actual()?.o.modo === 'red') A.actual().deRed(m);
    },
  };
  const cierraDialogos = () => document.querySelectorAll('dialog').forEach(d => { d.close(); d.remove(); });
  A.cierraDialogos = cierraDialogos;

  const qr = (s) => { try { const q = qrcode(0, 'L'); q.addData(s); q.make(); const n = q.getModuleCount(), e = Math.max(4, Math.floor(300 / (n + 8))), c = el('canvas', { class: 'qr', role: 'img', 'aria-label': 'QR' }); c.width = c.height = (n + 8) * e; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * e, (y + 4) * e, e, e); return c; } catch { return ''; } };
  A.qr = qr;
  let cam = null; const apaga = () => { if (cam) { cam.vivo = false; cam.st.getTracks().forEach(t => t.stop()); cam = null; } };
  const lee = async (caja, ok) => {
    apaga(); if (!navigator.mediaDevices?.getUserMedia) return A.di(T('red.sincamara'));
    try {
      const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }), v = el('video', { playsinline: true, muted: true }); v.muted = true; v.srcObject = st; caja.replaceChildren(v); await v.play(); const yo = cam = { st, vivo: true }, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), bd = 'BarcodeDetector' in window ? new window.BarcodeDetector({ formats: ['qr_code'] }) : null;
      const vuelta = async () => { if (!yo.vivo) return; let s = null; if (v.readyState >= 2) { try { if (bd) s = (await bd.detect(v))[0]?.rawValue; } catch { /* sin lector propio */ } if (!s && window.jsQR) { cv.width = v.videoWidth; cv.height = v.videoHeight; g.drawImage(v, 0, 0); s = jsQR(g.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'dontInvert' })?.data; } } if (s && /^AJ[OA]\|/.test(s) && yo.vivo) { apaga(); caja.replaceChildren(); A.son('bien'); return ok(s); } setTimeout(vuelta, 170); }; vuelta();
    } catch { A.di(T('red.sincamara')); }
  };

  /* ---------- pantalla ---------- */
  R.vista = (paso = '') => {
    apaga(); const v = A.pantalla('red', T('red.t'), () => { apaga(); if (!R.vivo) R.cierra(); A.portada(); }), pon = (...x) => v.append(...x.filter(Boolean));
    const codigo = (s) => el('div', { class: 'codigo' }, qr(s), el('textarea', { readonly: true, rows: 3, 'aria-label': T('red.codigo'), onclick: (e) => e.target.select() }, s), el('button', { class: 'b', onclick: () => A.copia(s) }, T('copiar')));
    const pide = (ok, tx) => { const caja = el('div', { class: 'camara' }), t = el('textarea', { rows: 3, placeholder: T('red.pega'), 'aria-label': T('red.pega') }), va = async (s) => { try { await ok(s); } catch { A.son('mal'); A.di(T('red.malcodigo')); } }; return el('div', { class: 'codigo' }, el('button', { class: 'b si', onclick: () => lee(caja, va) }, tx), caja, t, el('button', { class: 'b', onclick: () => va(t.value) }, T('red.usar'))); };
    if (R.vivo) {
      pon(el('p', { class: 'sello' }, T('red.con', { x: R.rival }))); if (R.rol !== 'sala') return pon(el('p', {}, T('red.escoge_otro', { x: R.rival })), el('button', { class: 'b', onclick: () => { R.cierra(); A.portada(); } }, T('red.cortar')));
      let dif = 4; const rg = el('input', { type: 'range', min: 1, max: 10, value: dif, 'aria-label': T('dificultad'), oninput: (e) => { dif = +e.target.value; } });
      return pon(el('label', { class: 'fila' }, T('dificultad'), rg), el('div', { class: 'cuadros' }, A.lista.filter(d => d.lan).sort((a, b) => a.sala - b.sala).map(d => A.boton(d.id, () => R.inicia(d.id, dif, {})))), el('button', { class: 'b', onclick: () => { R.cierra(); A.portada(); } }, T('red.cortar')));
    }
    if (typeof RTCPeerConnection === 'undefined') return pon(el('p', {}, T('red.nohay')));
    if (!paso) pon(el('p', {}, T('red.que')), el('div', { class: 'dosb' }, el('button', { class: 'b si', onclick: () => R.vista('sala') }, T('red.abrir')), el('button', { class: 'b', onclick: () => R.vista('entra') }, T('red.unirme'))), el('p', { class: 'nota' }, T('red.nota')));
    if (paso === 'sala') { const z = el('div', {}, el('p', {}, '…')); pon(z); R.sala().then(s => z.replaceChildren(el('h3', {}, '1 · ' + T('red.paso1')), codigo(s), el('h3', {}, '2 · ' + T('red.paso2')), pide((q) => R.acepta(q), T('red.leer')))).catch(() => z.replaceChildren(el('p', {}, T('red.nohay')))); }
    if (paso === 'entra') { const z = el('div', {}, el('h3', {}, '1 · ' + T('red.paso1b')), pide(async (q) => { const s = await R.entra(q); z.replaceChildren(el('h3', {}, '2 · ' + T('red.paso2b')), codigo(s)); }, T('red.leer'))); pon(z); }
  };
})();
