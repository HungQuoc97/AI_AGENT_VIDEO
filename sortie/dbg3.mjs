import { simulate } from './src/sim.js';
const S = simulate(); const k = Math.round(30 * 15);
for (const g of [0, 1, 2]) {
  const us = S.U.filter(u => u.side === 0 && !u.fixed && u.gate === g);
  const started = us.filter(u => u.startT <= 30);
  const zs = started.map(u => S.rec[(k * S.n + u.id) * 5 + 1]), xs = started.map(u => S.rec[(k * S.n + u.id) * 5]);
  const hist = {}; zs.forEach(z => { const b = Math.floor(z / 5) * 5; hist[b] = (hist[b] || 0) + 1; });
  console.log('gate', g, 'started', started.length, 'of', us.length, JSON.stringify(hist));
  const near = started.filter((u, i) => zs[i] > -75 && zs[i] < -60).slice(0, 6).map(u => { const o = (k * S.n + u.id) * 5; return `${u.type} x${S.rec[o].toFixed(1)} z${S.rec[o + 1].toFixed(1)} st${S.rec[o + 3]} pi?`; });
  console.log(near.join(' | '));
}
