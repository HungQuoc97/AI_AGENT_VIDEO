import { simulate, ST } from './src/sim.js';
const S = simulate(), { U, rec, N, n } = S, PI = Math.PI;
// cửa sổ 4 giây: quay ròng (cùng chiều) >= 1 vòng => đang chạy vòng tròn
const W = 60, res = {};
for (const u of U) { const k = u.side + u.type; res[k] = res[k] || { units: 0, circ: 0, ex: [] }; res[k].units++; let found = false;
  for (let i = W; i < N && !found; i += 15) { const o = (i * n + u.id) * 5, p = ((i - W) * n + u.id) * 5; if (rec[o + 3] === ST.DEAD) break; const net = rec[o + 2] - rec[p + 2];
    if (Math.abs(net) >= 2 * PI) { found = true; res[k].circ++; if (res[k].ex.length < 4) { let st = {}; for (let j = i - W; j <= i; j++) st[rec[(j * n + u.id) * 5 + 3]] = (st[rec[(j * n + u.id) * 5 + 3]] || 0) + 1; res[k].ex.push(`#${u.id}@${(i / 15).toFixed(0)}s st${JSON.stringify(st)}`); } } } }
for (const k in res) console.log(k, `${res[k].circ}/${res[k].units} có vòng tròn`, res[k].ex.join(' '));
