import { simulate, ST } from './src/sim.js';
const S = simulate(), { U, rec, n } = S;
const rows = [];
for (let t = 60; t <= 86; t += 2) { const i = t * 15, c = {};
  for (const u of U) { if (u.fixed || u.type === 'arc') continue; const o = (i * n + u.id) * 5, st = rec[o + 3]; if (st === ST.DEAD) continue; const p = ((i - 3) * n + u.id) * 5, v = Math.hypot(rec[o] - rec[p], rec[o + 1] - rec[p + 1]) * 5;
    const k = (u.side ? 'X' : 'Đ') + u.type; c[k] = c[k] || { I: 0, W: 0, R: 0, A: 0, v: 0, n: 0 }; c[k][st === 0 ? 'I' : st === 1 ? 'W' : st === 2 ? 'R' : 'A']++; c[k].v += v; c[k].n++; }
  rows.push(t + 's ' + Object.entries(c).map(([k, x]) => `${k}[đứng${x.I} đi${x.W} chạy${x.R} đánh${x.A} v${(x.v / x.n).toFixed(1)}]`).join(' ')); }
console.log(rows.join('\n'));
