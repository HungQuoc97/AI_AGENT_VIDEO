import { simulate, ST } from './src/sim.js';
const S = simulate(), { U, rec, N, n } = S, PI = Math.PI;
const ad = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
for (const type of ['cav', 'chr']) { let flips = 0, stch = 0, secs = 0, wob = 0, ex = [];
  for (const u of U) { if (u.side !== 0 || u.type !== type) continue; let lastS = -1, lastW = 0, lastI = -99;
    for (let i = 1; i < 50 * 15; i++) { const o = (i * n + u.id) * 5, p = ((i - 1) * n + u.id) * 5; secs += 1 / 15;
      const st = rec[o + 3]; if (lastS >= 0 && st !== lastS) { stch++; if (ex.length < 6) ex.push(`#${u.id}@${(i / 15).toFixed(1)} ${lastS}->${st} z=${rec[o + 1].toFixed(1)}`); } lastS = st;
      const w = ad(rec[o + 2], rec[p + 2]) * 15; if (Math.abs(w) > 0.3) { const sg = Math.sign(w); if (lastW && sg !== lastW && i - lastI < 10) flips++; lastW = sg; lastI = i; } if (Math.abs(w) > 0.3) wob++; } }
  console.log(type, 'đổi trạng thái/phút', (stch / secs * 60).toFixed(1), ' đổi chiều quay/phút', (flips / secs * 60).toFixed(1), ' %khung đang quay', (100 * wob / (secs * 15)).toFixed(1)); console.log('  ', ex.join(' | ')); }
