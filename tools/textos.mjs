// Lee los textos: textos/<idioma>.txt (clave|texto) y textos/historia/<es|en>.txt (la historia, los dilemas y los expedientes).
import { readFileSync as lee, readdirSync } from 'node:fs';
export const LENGUAS = ['es', 'en', 'pt', 'fr', 'it', 'ru', 'ja', 'zh', 'hi'];
export function leeTextos(R) {
  const o = {}; for (const l of LENGUAS) { let s; try { s = lee(`${R}textos/${l}.txt`, 'utf8'); } catch { continue; } const d = o[l] = {}; for (const f of s.split('\n')) { if (!f.trim() || f.startsWith('#')) continue; const i = f.indexOf('|'); if (i < 1) throw new Error(`${l}: ${f}`); d[f.slice(0, i)] = f.slice(i + 1).replaceAll('\\n', '\n'); } } return o;
}
const barra = (s) => s.split('|');
export function leeHistoria(R) {
  const es = una(lee(`${R}textos/historia/es.txt`, 'utf8')), o = { es };
  for (const f of readdirSync(`${R}textos/historia`)) { const l = f.slice(0, 2); if (l === 'es' || !f.endsWith('.txt')) continue; const h = una(lee(`${R}textos/historia/${f}`, 'utf8')); // el dibujo y las cuentas viven solo en el español
    h.dilemas = h.dilemas.map(q => { const b = es.dilemas.find(x => x.id === q.id); return { ...b, ...q, par: b.par, obj: b.obj, gente: b.gente, ops: q.ops.map((p, i) => ({ ...p, m: b.ops[i].m })) }; }); o[l] = h; }
  return o;
}
function una(s) {
  const H = { prologo: [], salas: [], tiza: '', epi: {}, dilemas: [], casos: { nombres: [], lugares: [], objetos: [], historias: [] } }; let sec = '', S, D, Q;
  for (const f of s.split('\n')) {
    if (!f.trim()) continue;
    if (f.startsWith('== ')) { sec = f.slice(3); Q = null; if (sec.startsWith('sala ')) { const [n, e] = barra(sec.slice(5)); S = { n, f: e, intro: [], niv: [], dec: {} }; H.salas.push(S); sec = 'sala'; } else if (sec.startsWith('epilogo ')) { S = H.epi[sec.slice(8)] = []; sec = 'epi'; } continue; }
    if (sec === 'prologo' || sec === 'epi') { const p = barra(f), q = { q: p[0], t: p[p.length - 1] }; (sec === 'epi' ? S : H.prologo).push(q); }
    else if (sec === 'sala') { let m; if (f.startsWith('> ')) { const [q, t] = barra(f.slice(2)); S.intro.push({ q, t }); } else if ((m = f.match(/^(\d+)\? (.*)/))) { D = S.dec[m[1]] = { x: m[2] }; } else if ((m = f.match(/^([ab]) (.*)/)) && D) { const [t, r] = barra(m[2]); D[m[1]] = { t, r }; } else if ((m = f.match(/^(\d+) (.*)/))) { const [q, t] = barra(m[2]); S.niv[m[1] - 1] = { q, t }; } else throw new Error(f); }
    else if (sec === 'tiza') H.tiza += f;
    else if (sec === 'dilemas') { if (f[0] === '@') { const [id, par, ob, ge] = barra(f.slice(2)); Q = { id, ops: [], v: {} }; if (ob) { Q.par = par === '-' ? '' : par; Q.obj = ob.split(','); Q.gente = ge.split(',').map(g => g.split('.')); } H.dilemas.push(Q); } else { const k = f[0], r = f.slice(2); if (k === 't' || k === 'x') Q[k] = r; else if (k === 'a' || k === 'b') { const [t, q, m] = barra(r); Q.ops.push(m ? { t, r: q, m } : { t, r: q }); } else Q.v[k] = r; } }
    else if (sec === 'casos') { const C = H.casos; if (f === '@ h') { Q = {}; C.historias.push(Q); continue; } const i = f.indexOf(' '), k = f.slice(0, i), r = f.slice(i + 1); if (Q) { if (k === 'a' || k === 'b') [Q[k], Q['r' + k]] = barra(r); else Q[k] = r; } else { const [n, j] = k.split('.'); if (j != null) C[n][j] = barra(r); else C[k] = barra(r); } }
  }
  return H;
}
