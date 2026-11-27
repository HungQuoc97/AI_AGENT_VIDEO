import { simulate, ST } from './src/sim.js';
const S = simulate(), { U, rec, N, n } = S, PI = Math.PI;
for (const type of ['cav', 'inf', 'chr']) { let flips = 0, secs = 0, big = 0;
  for (const u of U) { if (u.type !== type || u.fixed) continue; let last = 0, lastI = -99;
    for (let i = 1; i < N; i++) { const o = (i * n + u.id) * 5, p = ((i - 1) * n + u.id) * 5; if (rec[o + 3] === ST.DEAD) break; secs += 1 / 15;
      const w = (rec[o + 2] - rec[p + 2]) * 15; if (Math.abs(w) < 0.8) continue; const sg = Math.sign(w); if (last && sg !== last && i - lastI < 8) { flips++; } if (sg !== last || true) { last = sg; lastI = i; } if (Math.abs(w) > 2) big++; } }
  console.log(type, 'đổi chiều quay nhanh (<0.5s) / phút:', (flips / secs * 60).toFixed(2), '  % khung quay >2 rad/s:', (100 * big / (secs * 15)).toFixed(2)); }
