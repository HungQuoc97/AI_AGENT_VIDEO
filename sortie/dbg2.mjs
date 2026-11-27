import { simulate } from './src/sim.js';
const S = simulate(); const i = S.N - 1;
const stuck = S.U.filter(u => u.side === 0 && !u.fixed && S.rec[(i * S.n + u.id) * 5 + 1] < -52);
console.log('stuck', stuck.length); const by = {}; for (const u of stuck) { const k = u.type + '@g' + u.gate; by[k] = (by[k] || 0) + 1; } console.log(by);
for (const u of stuck.slice(0, 8)) { const o = (i * S.n + u.id) * 5; console.log(u.type, u.gate, 'x', S.rec[o].toFixed(1), 'z', S.rec[o + 1].toFixed(1), 'st', S.rec[o + 3], 'pi', u.pi, 'startT', u.startT.toFixed(1), 'alive', u.alive); }
for (const tt of [20, 30, 40, 50]) { const k = Math.round(tt * 15); let c = 0; for (const u of S.U) if (u.side === 0 && !u.fixed && S.rec[(k * S.n + u.id) * 5 + 1] < -52) c++; console.log('t', tt, 'still inside', c); }
