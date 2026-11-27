import { simulate, ST } from './src/sim.js';
const S = simulate(), { U, rec, N, n } = S; const PI = Math.PI;
const ad = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
const agg = {};
for (const u of U) { let spin = 0, maxw = 0, tmax = 0, moveSpin = 0;
  for (let i = 1; i < N; i++) { const o = (i * n + u.id) * 5, p = ((i - 1) * n + u.id) * 5; if (rec[o + 3] === ST.DEAD) break; const dy = Math.abs(rec[o + 2] - rec[p + 2]); spin += dy; const w = dy * 15; if (w > maxw) { maxw = w; tmax = i / 15; } }
  const k = u.side + u.type + (u.fixed ? 'W' : ''); (agg[k] = agg[k] || []).push({ id: u.id, spin, maxw, tmax }); }
for (const k in agg) { const a = agg[k].sort((x, y) => y.spin - x.spin); const avg = a.reduce((s, x) => s + x.spin, 0) / a.length; console.log(k, 'avg turns', (avg / 2 / PI).toFixed(1), 'top', a.slice(0, 3).map(x => `#${x.id} ${(x.spin / 2 / PI).toFixed(1)}vòng maxω=${x.maxw.toFixed(1)}@${x.tmax.toFixed(1)}`).join(' | ')); }
