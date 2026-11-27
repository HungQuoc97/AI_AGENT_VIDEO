import { simulate } from './src/sim.js';
const t0 = Date.now(); const S = simulate(); console.log('ms', Date.now() - t0, 'units', S.n, 'tot', S.tot, 'arrows', S.arrows.length, 'routT', S.routT.toFixed(1));
console.log('stats [t, def, bes]:', JSON.stringify(S.stats));
const cnt = (side, type) => S.U.filter(u => u.side === side && u.type === type && u.alive).length;
for (const s of [0, 1]) console.log('side', s, ['inf', 'arc', 'cav', 'chr'].map(t => t + ':' + cnt(s, t) + '/' + S.U.filter(u => u.side === s && u.type === t).length).join(' '));
// kiểm tra đã ra hết khỏi cổng lúc nào
const out = S.U.filter(u => u.side === 0 && !u.fixed); let tAll = -1;
for (let i = 0; i < S.N; i++) { let ok = true; for (const u of out) { if (S.rec[(i * S.n + u.id) * 5 + 1] < -43) { ok = false; break; } } if (ok) { tAll = i / 15; break; } }
console.log('all defenders outside gate at t =', tAll);
