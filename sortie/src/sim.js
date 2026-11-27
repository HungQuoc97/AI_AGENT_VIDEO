// Mô phỏng trận đánh xác định cho ~1000 quân (lưới không gian); tính trước toàn bộ rồi phát lại theo thời gian.
export const T_END = 112, DT = 1 / 15, WZ = -72, GATE_OPEN_T = 7, GATES = [-26, 0, 26];
// Kinh thành kiểu Huế: tường cao WALL_H, hào nước chạy song song mặt tường (z từ MOAT_IN đến MOAT_OUT), cầu đá trước mỗi cửa rộng 2*BRIDGE_HW
// Hoàng thành kiểu Huế: Ngọ Môn chữ U (cửa giữa ở mặt tường z=WZ, hai cửa Dịch Môn xuyên qua hai cánh, đầu cánh ở WING_Z)
export const WALL_H = 6, NM_H = 6.5, WING_Z = WZ + 18, GATE_FACE = [WING_Z, WZ, WING_Z], MOAT_IN = -52, MOAT_OUT = -44, BRIDGE_HW = 3.2;
// hào nước: đường tâm khép kín, rộng 2*MOAT_HW; ôm sát tường và vòng ra trước Ngọ Môn
export const MOAT_HW = 4, MOAT_LOOP = [[-38, -48], [38, -48], [38, -66], [102, -66], [102, -196], [-102, -196], [-102, -66], [-38, -66]];
export const MOAT_RECTS = MOAT_LOOP.map((a, i) => { const b = MOAT_LOOP[(i + 1) % MOAT_LOOP.length]; return [Math.min(a[0], b[0]) - MOAT_HW, Math.min(a[1], b[1]) - MOAT_HW, Math.max(a[0], b[0]) + MOAT_HW, Math.max(a[1], b[1]) + MOAT_HW]; });
export const ST = { IDLE: 0, WALK: 1, RUN: 2, ATK: 3, AIM: 4, DEAD: 5 };
const PI = Math.PI;
// sqrt thay Math.hypot: kết quả IEEE chính xác -> tất định giữa node và trình duyệt
const hyp = (x, z) => Math.sqrt(x * x + z * z);
// sin/cos/atan2 tự tính bằng đa thức (chỉ + - * / sqrt): Math.sin/cos/atan2 của node và Chrome lệch nhau ở bit cuối -> trận đánh rẽ nhánh
const HPI = PI / 2;
function msin(x) { const k = Math.round(x / HPI), r = x - k * HPI, r2 = r * r, q = ((k % 4) + 4) % 4;
  const sn = r * (1 + r2 * (-1 / 6 + r2 * (1 / 120 + r2 * (-1 / 5040 + r2 * (1 / 362880 + r2 * (-1 / 39916800 + r2 / 6227020800))))));
  const cs = 1 + r2 * (-0.5 + r2 * (1 / 24 + r2 * (-1 / 720 + r2 * (1 / 40320 + r2 * (-1 / 3628800 + r2 / 479001600)))));
  return q === 0 ? sn : q === 1 ? cs : q === 2 ? -sn : -cs; }
const mcos = x => msin(x + HPI);
function matan(x) { const neg = x < 0; let a = neg ? -x : x, off = 0;
  if (a > 1) { a = 1 / a; off = 1; } let b = 0; if (a > 0.41421356237309503) { a = (a - 1) / (a + 1); b = PI / 4; }
  const a2 = a * a; let sum = 0; for (let k = 13; k >= 0; k--) sum = sum * a2 + (k % 2 ? -1 : 1) / (2 * k + 1);
  let r = b + a * sum; if (off) r = HPI - r; return neg ? -r : r; }
const matan2 = (y, x) => x > 0 ? matan(y / x) : x < 0 ? (y >= 0 ? matan(y / x) + PI : matan(y / x) - PI) : y > 0 ? HPI : y < 0 ? -HPI : 0;
// lịch trận: hiệu lệnh chiến xa đỏ, bộ binh đỏ, bộ binh xanh tiến, kỵ binh đỏ, kỵ/xa xanh, cung (dưới trận + trên thành)
export const T_CHR = 64, T_ADV = 66, T_BADV = 61.5, T_CAV = 74, T_BCAV = 76, T_ARC = 54, BZ = 12;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const angDiff = (a, b) => { let d = (a - b) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const HP = { inf: 3, arc: 3, cav: 5, chr: 8 }, RAD = { inf: 0.6, arc: 0.58, cav: 1.1, chr: 1.9 }, ATK_T = { inf: 1.5, cav: 1.0, chr: 1.0 }, AIM_T = 3.2;
export const REL = 0.625, TR_IN = 0.4, G_ACC = 9.8;
// mốc nhả loạt 0 của từng nhóm (đỏ dưới trận, tường trái, tường phải, xanh); loạt k = VB + k*AIM_T
export const VB = [56.0, 56.3, 56.6, 66.6];
const GN = [0, 0, 0, 0];   // số cung thủ mỗi nhóm (điền khi mô phỏng)
// e^-y chỉ bằng + - * / (tất định giữa node/Chrome)
function mexpn(y) { const z = y / 16; let s = 1, term = 1; for (let k = 1; k < 24; k++) { term *= z / k; s += term; } for (let k = 0; k < 4; k++) s *= s; return 1 / s; }
// phân vị chuẩn tắc Φ⁻¹(p) bằng bảng tích phân hình thang
const NQ = (() => { const h = 0.002, xs = [], cs = []; let c = 0, x = -5, prev = mexpn(12.5); for (let i = 0; i <= 5000; i++, x += h) { const f = mexpn(x * x / 2); if (i) c += (prev + f) * h / 2; prev = f; xs.push(x); cs.push(c); } const tot = c; return p => { const q = p * tot; let lo = 0, hi = cs.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cs[m] < q) lo = m; else hi = m; } return xs[lo] + (q - cs[lo]) / Math.max(1e-12, cs[hi] - cs[lo]) * h; }; })();
const VOFF = new Map();
// lệch cá nhân của người hạng r trong loạt k của nhóm g: e phân tầng theo phân vị N(0, .15) rồi xáo trộn theo loạt; s đều 0..0.4
function volleyOff(g, k, r) { const key = g * 100000 + k; let V = VOFF.get(key);
  if (!V) { const m = Math.max(1, GN[g]), R = rng(9000 + key * 7), perm = [...Array(m).keys()]; for (let i = m - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const x = perm[i]; perm[i] = perm[j]; perm[j] = x; }
    V = perm.map(j => ({ e: Math.max(-0.35, Math.min(0.35, 0.15 * NQ((j + 0.5) / m))), s: R() * 0.4 })); VOFF.set(key, V); }
  return V[r % V.length]; }
export const COMPOSITION = { 0: { inf: 320, arc: 100, cav: 50, chr: 10, wall: 20 }, 1: { inf: 340, arc: 90, cav: 60, chr: 10 } };

// tâm khe châu mai gần x nhất (đoạn tường dài 64 m, n = round(64/2.6) = 25 răng, khe nằm giữa hai răng)
export const CRENEL = (() => { const L = 64, n = Math.max(1, Math.round(L / 2.6)), s = L / n; return { n, s }; })();
export function crenelX(x) { const { n, s } = CRENEL, a = x < 0 ? -96 : 32, i = Math.max(1, Math.min(n - 1, Math.round((x - a) / s))); return a + i * s; }
export function buildUnits() {
  const U = [], R = rng(5);
  const add = o => { const u = { id: U.length, alive: true, state: 0, aux: 0, atkT: 0, hitDone: true, cd: 0, path: [], pi: 0, startT: 0, yaw: 0, tgt: -1, retarget: 0, ...o }; u.hp = HP[u.type]; u.rad = RAD[u.type]; U.push(u); return u; };
  // ===== quân thủ thành (đỏ): 3 cổng, xếp hàng trong thành, ra cổng rồi về vị trí =====
  const queues = [[], [], []];   // 0: cổng trái, 1: cổng giữa, 2: cổng phải
  for (let k = 0; k < 10; k++) queues[1].push({ type: 'chr', slot: { x: (k - 4.5) * 6.5, z: -12 } });
  for (const g of [0, 2]) for (let k = 0; k < 25; k++) { const sd = g === 0 ? -1 : 1, c = k % 5, r = Math.floor(k / 5); queues[g].push({ type: 'cav', slot: { x: sd * (40 + c * 3.2), z: -18 - r * 4.2 } }); }
  for (let r = 0; r < 8; r++) for (let c = 0; c < 40; c++) { const g = c < 14 ? 0 : c < 26 ? 1 : 2; queues[g].push({ type: 'inf', slot: { x: (c - 19.5) * 1.6, z: -20 - r * 1.8 } }); }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 25; c++) queues[c < 13 ? 0 : 2].push({ type: 'arc', slot: { x: (c - 12) * 2.0, z: -34 - r * 2.0 } });
  queues.forEach((q, g) => {
    const gx = GATES[g], hasC = q.some(e => e.type === 'chr'); let t = 9, nc = 0, k = 0;
    q.forEach((d, i) => {
      const lane = ((i % 4) - 1.5) * 0.95, u = add({ side: 0, type: d.type, sp: d.type === 'cav' || d.type === 'chr' ? 6.5 : 4.4, gate: g, slot: d.slot, grp: 0 });
      if (d.type === 'chr') { u.x = gx + ((nc % 5) - 2) * 3.4; u.z = WZ - 17 - Math.floor(nc / 5) * 6.5; nc++; } else { u.x = gx + ((k % 12) - 5.5) * 1.55; u.z = (hasC ? WZ - 30 : WZ - 16) - Math.floor(k / 12) * 1.8; k++; }
      const mt = d.type === 'chr' || d.type === 'cav';
      u.path = [[gx + (d.type === 'chr' ? 0 : lane), WZ - 11], [gx + (d.type === 'chr' ? 0 : lane * 0.5), MOAT_OUT + 2], ...(mt ? [[d.slot.x, d.slot.z - (d.type === 'chr' ? 9 : 6)]] : []), [d.slot.x, d.slot.z]];
      u.startT = t; t += d.type === 'chr' ? 1.3 : d.type === 'cav' ? 0.3 : 0.07;
    });
  });
  // cung thủ trên thành: đứng đúng tâm khe châu mai (cùng công thức merlons() trong main.js: đoạn tường [-96,-32] và [32,96], bước 2.6)
  for (let k = 0; k < 20; k++) { const sd = k < 10 ? -1 : 1, j = k % 10; const u = add({ side: 0, type: 'arc', sp: 0, fixed: true, grp: sd < 0 ? 1 : 2 }); u.x = crenelX(sd * (36 + j * 6)); u.z = WZ - 1.1; u.y0 = WALL_H + 0.12; }
  // ===== quân công thành (xanh): trại bên ngoài, lập trận khi có hiệu lệnh =====
  const camp = (cx, cz, s = 9) => ({ x: cx + (R() - 0.5) * s * 2, z: cz + (R() - 0.5) * s });
  for (let k = 0; k < 10; k++) { const p = camp(-45 + k * 10, 52 + BZ, 4); add({ side: 1, type: 'chr', sp: 6.5, x: p.x, z: p.z, yaw: PI, slot: { x: (k - 4.5) * 6.5 + 3.25, z: 3 + BZ }, formT: 24 + k * 0.4 }); }
  for (let k = 0; k < 60; k++) { const sd = k < 30 ? -1 : 1, c = k % 6, r = Math.floor((k % 30) / 6), p = camp(sd * 60, 46 + BZ, 10); add({ side: 1, type: 'cav', sp: 6.5, x: p.x, z: p.z, yaw: PI, slot: { x: sd * (40 + c * 3.2), z: 8 + BZ + r * 4.2 }, formT: 24 + (k % 30) * 0.12 }); }
  const camps = [[-45, 30], [-15, 38], [15, 32], [45, 40]];
  for (let r = 0; r < 10; r++) for (let c = 0; c < 34; c++) { const cp = camps[(r * 34 + c) % 4], p = camp(cp[0], cp[1] + BZ, 12); add({ side: 1, type: 'inf', sp: 3.1, x: p.x, z: p.z, yaw: PI, slot: { x: (c - 16.5) * 1.6, z: 10 + BZ + r * 1.8 }, formT: 24 + (c % 6) * 0.5 + r * 0.25 }); }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 30; c++) { const p = camp((c - 14.5) * 3, 56 + BZ, 6); add({ side: 1, type: 'arc', grp: 3, sp: 3.1, x: p.x, z: p.z, yaw: PI, slot: { x: (c - 14.5) * 1.9, z: 30 + BZ + r * 2.0 }, formT: 26 + c * 0.1 }); }
  return U;
}

export function simulate(onProgress) {
  const U = buildUnits(), n = U.length, N = Math.round(T_END / DT) + 1, R = rng(2026);
  const rec = new Float32Array(N * n * 5), arrows = [], pending = [], stats = [], AIMP = new Float32Array(N * n), RA = rng(4242), VCNT = new Map();
  const VX = new Float64Array(n), VZ = new Float64Array(n); let step = 0;
  { const rk = [0, 0, 0, 0]; for (const u of U) if (u.type === 'arc') { u.rank = rk[u.grp]++; u.range = u.fixed ? 100 : u.side === 0 ? 60 : 52; } GN.splice(0, 4, ...rk); VOFF.clear(); }
  const tot = [0, 0]; for (const u of U) tot[u.side]++;
  let routed = false, routT = -1;
  // ---- lưới không gian ----
  const CS = 6, grid = new Map(), key = (cx, cz) => (cx + 512) * 1024 + (cz + 512);
  const rebuild = () => { grid.clear(); for (const u of U) { if (!u.alive) continue; const k = key(Math.floor(u.x / CS), Math.floor(u.z / CS)); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(u); } };
  const dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
  const search = (u, r, score) => { const cx = Math.floor(u.x / CS), cz = Math.floor(u.z / CS), m = Math.ceil(r / CS); let best = null, bs = 1e9;
    for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const a = grid.get(key(cx + i, cz + j)); if (!a) continue; for (const e of a) { if (e.side === u.side || !e.alive) continue; const d = dist(u, e); if (d > r) continue; const s = score ? score(e, d) : d; if (s < bs) { bs = s; best = e; } } }
    return best; };
  const attackers = new Int16Array(n), MAX_ATK = 3;
  // đã có >= MAX_ATK kẻ khác đánh mục tiêu này
  const crowded = (u, e) => attackers[e.id] - (u.tgt === e.id ? 1 : 0) >= MAX_ATK;
  const target = (u, r, melee, filt) => {   // mục tiêu có bộ nhớ đệm (đổi mục tiêu mỗi ~0.5 s)
    u.retarget -= DT; let e = u.tgt >= 0 ? U[u.tgt] : null;
    if (!e || !e.alive || (filt && !filt(e)) || dist(u, e) > r || (u.retarget <= 0 && !(melee && dist(u, e) < (u.rad > 1 ? 4 : 2.6)))) {
      e = search(u, r, (x, d) => (filt && !filt(x)) ? 1e9 : melee ? d + 1.6 * attackers[x.id] + (crowded(u, x) ? 6 : 0) - (x.id === u.tgt ? 1.2 : 0) + 2.2 * (1 - mcos(angDiff(matan2(x.x - u.x, x.z - u.z), u.yaw))) : d);
      if (e && filt && !filt(e)) e = null;
      u.tgt = e ? e.id : -1; u.retarget = 0.45 + R() * 0.25;
    }
    return e;
  };
  // quay có giới hạn tốc độ góc (người ~5 rad/s, ngựa ~2.6, xe 2 ngựa ~1.6) -> không còn xoay tít
  const TURN_MAX = { inf: 5, arc: 5, cav: 1.4, chr: 1.0 };
  const turn = (u, ang, dt, k = 8) => { const m = TURN_MAX[u.type] * dt, st = angDiff(ang, u.yaw) * Math.min(1, dt * k); u.yaw += Math.max(-m, Math.min(m, st)); };
  // bộ binh bước thẳng tới đích; ngựa / chiến xa đi theo hướng đầu, lệch nhiều thì chậm lại để vòng cung (không trượt ngang)
  const moveTo = (u, tx, tz, sp, dt) => { const dx = tx - u.x, dz = tz - u.z, d = hyp(dx, dz); if (d < 1e-4) return 0; const ang = matan2(dx, dz);
    if (d > 0.3) turn(u, ang, dt); let s = Math.min(d, sp * dt);
    if ((u.type === 'cav' || u.type === 'chr') && (sp > 4 || u.formed)) { const err = Math.abs(angDiff(ang, u.yaw)); s *= err < PI / 2 ? Math.max(0.25, mcos(err)) : 0.25; u.x += msin(u.yaw) * s; u.z += mcos(u.yaw) * s; return hyp(tx - u.x, tz - u.z); }
    // người: lệch hướng mặt nhiều thì bước chậm lại (xoay người trước rồi mới đi) -> không đi giật lùi
    const err = Math.abs(angDiff(ang, u.yaw)); if (err > 1.0) s *= Math.max(0.15, mcos(err) + 0.4);
    u.x += dx / d * s; u.z += dz / d * s; return d - s; };
  const damage = (e, dmg) => { e.hp -= dmg; if (e.hp <= 0 && e.alive) { e.alive = false; e.state = ST.DEAD; e.deadT = 0; } };
  const PA = (globalThis.__PA || [0.13, 0.16, 0.22]);
  const P_HIT = [+(globalThis.__PH0 || 0.65), +(globalThis.__PH1 || 0.5)], ROUT_K = +(globalThis.__RK || 0.6);
  // ride > 0: đánh khi đang phi (truy kích) — vẫn bám theo mục tiêu trong lúc vung giáo; ghi trạng thái RUN, aux = 1 + pha đòn
  function meleeStep(u, e, dt, T, reach, dmg, p, ride = 0) {
    if (u.atkT > 0) { u.atkT -= dt; u.aux = 1 - Math.max(0, u.atkT) / T;
      if (ride) { moveTo(u, e.x, e.z, ride, dt); u.state = ST.RUN; u.aux += 1; }
      else { u.state = ST.ATK; const m = Math.min(1.6, TURN_MAX[u.type]) * dt; u.yaw += Math.max(-m, Math.min(m, angDiff(matan2(e.x - u.x, e.z - u.z), u.yaw) * Math.min(1, dt * 6))); }
      const ph = ride ? u.aux - 1 : u.aux;
      if (!u.hitDone && ph >= 0.55) { u.hitDone = true; if (e.alive && dist(u, e) <= reach + 0.6 && R() < p) damage(e, dmg); }
      if (u.atkT <= 0) u.cd = 0.25 + R() * 0.35; return true; }
    u.cd -= dt; if (dist(u, e) <= reach) { if (ride) moveTo(u, e.x, e.z, ride, dt), u.state = ST.RUN; else turn(u, matan2(e.x - u.x, e.z - u.z), dt); if (u.cd <= 0 && Math.abs(angDiff(matan2(e.x - u.x, e.z - u.z), u.yaw)) < 0.6) { u.atkT = T; u.hitDone = false; } return true; }
    return false;
  }
  // đồng đội chắn ngay phía trước theo hướng đi -> đứng chờ thay vì chen vào
  const blocked = (u, tx, tz) => { if (u.type !== 'inf') return false; const dx = tx - u.x, dz = tz - u.z, L = hyp(dx, dz); if (L < 1e-3) return false; const cx = Math.floor(u.x / CS), cz = Math.floor(u.z / CS);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = grid.get(key(cx + i, cz + j)); if (!a) continue; for (const b of a) { if (b === u || b.side !== u.side || !b.alive || b.fixed || b.state === ST.WALK || b.state === ST.RUN) continue; const bx = b.x - u.x, bz = b.z - u.z, d = hyp(bx, bz); if (d < 1.3 && d > 1e-4 && (bx * dx + bz * dz) / (d * L) > 0.55) return true; } }
    return false; };
  const chase = (u, e, dt, walk, run, runR) => { const d = dist(u, e); if (d > 2.6 && blocked(u, e.x, e.z)) { hold(u, e, dt); return; } const sp = d < runR ? run : walk; moveTo(u, e.x, e.z, sp, dt); u.state = sp > 3.6 ? ST.RUN : ST.WALK; };
  // đứng chờ sau lưng đồng đội khi mục tiêu đã đủ người đánh (không dồn cục)
  const hold = (u, e, dt) => { turn(u, matan2(e.x - u.x, e.z - u.z), dt); u.state = ST.IDLE; };
  // ===== cung thủ: bắn theo LOẠT có hiệu lệnh chung từng nhóm, quỹ đạo đạn đạo g = 9.8, bắn vùng =====
  // pha (u.aux, 0..1): A rút tên 0-.15, B lắp tên .15-.30, C giương+kéo .30-.50, D giữ ngắm .50-.625, nhả tại .625, E theo đà .625-.70, F hạ cung .70-1
  // lịch: loạt k của nhóm nhả tại VB[g] + k*AIM_T; mỗi người lệch e ~ N(0, .15) (kẹp ±.35, phân tầng), bắt đầu kéo trễ s ∈ [0, .4]
  function archer(u, t, dt, range, pHit) {
    const e = target(u, range, false); if (!e) return false;
    const g = u.grp, fresh = u.aimStep !== step - 1; u.aimStep = step;
    if (fresh) { u.sch = null; schedule(u, t, t + TR_IN, -1, t); }
    let s = u.sch;
    if (t >= s.rel) { fire(u, s, t, range, pHit); const prev = s.rel; schedule(u, t, prev + 0.85, prev, t); s = u.sch; }
    let ph; if (s.prev >= 0 && t < s.aStart && t < s.prev + s.post) ph = REL + (1 - REL) * (t - s.prev) / s.post;
    else if (t < s.aStart) ph = 0;
    else if (t < s.acEnd) ph = 0.5 * (t - s.aStart) / (s.acEnd - s.aStart);
    else ph = 0.5 + (REL - 0.5) * Math.min(1, (t - s.acEnd) / Math.max(1e-3, s.rel - s.acEnd));
    const tg = U[s.tg], ax = (tg && tg.alive ? tg.x : e.x), az = (tg && tg.alive ? tg.z : e.z);
    turn(u, matan2(ax - u.x, az - u.z), dt, 6); u.state = ST.AIM; u.aux = Math.min(0.9999, ph);
    AIMP[step * n + u.id] = u.th === undefined ? 0 : u.th;
    return true;
  }
  // xếp lịch loạt kế tiếp khả thi: kéo (A..C) cần >= 1.2 s, bắt đầu không sớm hơn `earliest`
  function schedule(u, t, earliest, prev, now) {
    const g = u.grp, base = VB[g]; let k = Math.max(0, Math.floor((earliest - base) / AIM_T) - 1);
    for (;; k++) { const R0 = base + k * AIM_T, o = volleyOff(g, k, u.rank), aS = Math.max(R0 - (AIM_T * REL) + o.s, earliest), rel = R0 + o.e;
      if (rel <= now) continue; const ac = rel - 0.25 - aS; if (ac < 1.0) continue;   // giữ ngắm (D) >= 0.25 s
      u.sch = { k, rel, aStart: aS, acEnd: aS + Math.min(1.6, ac), prev, post: prev >= 0 ? Math.min(1.2, aS - prev) : 1.2, tg: pickTarget(u, k) }; break; }
    const tg = U[u.sch.tg]; if (tg) u.th = ballistic(u, tg.x, tg.z).th;
  }
  // bắn vùng: chọn ngẫu nhiên (tất định) một địch trong tầm, mỗi người tối đa 2 tên / loạt; lệch điểm rơi theo chiều sâu nhiều hơn chiều ngang
  function pickTarget(u, k) {
    const vk = u.grp * 100000 + k; let cnt = VCNT.get(vk); if (!cnt) VCNT.set(vk, cnt = new Map());
    const r = u.range, cx = Math.floor(u.x / CS), cz = Math.floor(u.z / CS), m = Math.ceil(r / CS), C = [];
    for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const a = grid.get(key(cx + i, cz + j)); if (!a) continue; for (const e of a) if (e.side !== u.side && e.alive && dist(u, e) <= r) C.push(e); }
    if (!C.length) return u.tgt;
    C.sort((a, b) => a.id - b.id);
    for (let tries = 0; tries < 8; tries++) { const e = C[Math.floor(RA() * C.length)]; if ((cnt.get(e.id) || 0) < 2) { cnt.set(e.id, (cnt.get(e.id) || 0) + 1); return e.id; } }
    const e = C[Math.floor(RA() * C.length)]; cnt.set(e.id, (cnt.get(e.id) || 0) + 1); return e.id;
  }
  const D2R = PI / 180, tanD = d => msin(d * D2R) / mcos(d * D2R);
  // góc bắn theo nhóm + thời gian bay theo trọng lực; (x, z): điểm rơi trên mặt đất
  function ballistic(u, x, z) {
    const D = Math.max(1, hyp(x - u.x, z - u.z)), sy = (u.y0 || 0) + 1.5; let th;
    if (u.grp === 0) th = Math.max(28, Math.min(38, 28 + 0.2 * (D - 30)));
    else if (u.grp === 3) th = Math.max(8, Math.min(12, 8 + 0.4 * (D - 26)));
    else if (D >= 35) th = Math.max(18, Math.min(25, 18 + 7 * (D - 60) / 40));
    else th = Math.max(-15, matan(-sy / D) / D2R + 3);   // tường, mục tiêu gần: chúc xuống
    const T = Math.sqrt(2 * (D * tanD(th) + sy) / G_ACC);
    return { th, T, D, sy };
  }
  function fire(u, s, t, range, pHit) {
    let tg = U[s.tg]; if (!tg || !tg.alive) { const id = pickTarget(u, s.k); tg = U[id >= 0 ? id : u.tgt]; }
    if (!tg) return;
    const vx = VX[tg.id], vz = VZ[tg.id], L = hyp(tg.x - u.x, tg.z - u.z) || 1, fx = (tg.x - u.x) / L, fz = (tg.z - u.z) / L;
    const od = (RA() * 2 - 1) * 4.0, ol = (RA() * 2 - 1) * 1.8, ox = fx * od - fz * ol, oz = fz * od + fx * ol;
    let B = ballistic(u, tg.x + ox, tg.z + oz), px = 0, pz = 0;
    for (let it = 0; it < 3; it++) { px = tg.x + vx * B.T + ox; pz = tg.z + vz * B.T + oz; B = ballistic(u, px, pz); }
    u.th = B.th; const a = { t0: s.rel, t1: s.rel + B.T, src: u.id, dst: tg.id, th: B.th, T: B.T, sx: u.x, sy: B.sy, sz: u.z, px, pz, hit: -1, g: u.grp, k: s.k };
    arrows.push(a); pending.push({ t: a.t1, a, p: pHit, side: u.side });
  }
  // người gần điểm rơi nhất (bán kính 3 m) nhận tên với xác suất p
  function landHit(p) { if (!(R() < p.p)) return; const a = p.a, cx = Math.floor(a.px / CS), cz = Math.floor(a.pz / CS); let best = null, bd = 3;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const L = grid.get(key(cx + i, cz + j)); if (!L) continue; for (const e of L) { if (e.side === p.side || !e.alive) continue; const d = hyp(e.x - a.px, e.z - a.pz); if (d < bd) { bd = d; best = e; } } }
    if (!best) return; a.hit = best.id;
    // tên có sức sát thương thật: người trúng tên có thể ngã ngay; kỵ binh/chiến xa có thể trúng NGỰA -> ngựa quỵ, người ngã theo
    const r = R();
    if (best.type === 'inf' || best.type === 'arc') { if (r < 0.42) { best.deadBy = 'arrow'; damage(best, 99); } else damage(best, 1); }
    else if (best.type === 'cav') { if (r < 0.5) { if (R() < 0.38) { best.horseDown = true; best.deadBy = 'arrow'; damage(best, 99); } else damage(best, 1); }   // trúng ngựa
      else if (R() < 0.36) { best.deadBy = 'arrow'; damage(best, 99); } else damage(best, 1); }                                                   // trúng kỵ sĩ
    else if (best.type === 'chr') { if (r < 0.6) { if (R() < 0.12) { best.horseDown = true; best.deadBy = 'arrow'; damage(best, 99); } else damage(best, 1); }
      else if (R() < 0.18) { best.deadBy = 'arrow'; damage(best, 99); } else damage(best, 1); }
    else damage(best, 1); }
  function followPath(u, dt) { if (u.pi >= u.path.length) return true; const w = u.path[u.pi], sp = mounted(u) && u.pi < 2 ? (u.pi === 0 ? 2.6 : 3.4) : u.sp, left = moveTo(u, w[0], w[1], sp, dt); u.state = sp > 3.6 ? ST.RUN : ST.WALK; if (left < (mounted(u) ? 1.2 : 0.4) || (u.pi < 2 && u.z > w[1] - 0.3)) u.pi++; if (u.pi >= u.path.length) { u.state = ST.IDLE; return true; } return false; }
  const mounted = u => u.type === 'cav' || u.type === 'chr';
  const notChr = x => x.type !== 'chr';
  // điểm tập hợp sau thắng trận: tránh bãi xác (trận địa z ~ -12..10)
  const rally = u => { const sl = u.slot;
    if (u.type === 'inf') return [sl.x, sl.z - 2];
    if (u.type === 'chr') return [sl.x, -37.8];
    if (u.type === 'cav') return [sl.x - Math.sign(sl.x) * 1.4, sl.z];
    return [sl.x * 1.05, sl.z + 20]; };
  function defend(u, t, dt) {
    if (t < u.startT) { turn(u, 0, dt); return; }
    if (!u.formed) { if (!followPath(u, dt)) return; u.formed = true; }
    if (routed && (u.ret || t > routT + (u.type === 'arc' ? 3 : mounted(u) ? 9.5 : 6) || u.z > 48)) {   // thắng trận: rút về chỉnh đốn đội hình
      if (!u.ret) { u.ret = true; u.atkT = 0; }
      // ngựa / xe: vòng qua điểm chờ phía sau vị trí rồi tiến vào hàng theo hướng mặt trận (không xoay tại chỗ)
      const sl = rally(u), M = mounted(u);
      if (M && !u.rw) { const wz = Math.max(-41.5, sl[1] - 7), far = hyp(sl[0] - u.x, wz - u.z); if (far < 2.5) u.rw = true; else { moveTo(u, sl[0], wz, far > 10 ? 9 : 4.5, dt); u.state = ST.RUN; return; } }
      const far = hyp(sl[0] - u.x, sl[1] - u.z); if (far < (M ? 1.5 : 0.5)) { turn(u, 0, dt); return; }
      const sp = M ? (far > 10 ? 6 : 2.4) : far > 6 ? 4.0 : 2.2; moveTo(u, sl[0], sl[1], sp, dt); u.state = sp > 3.6 ? ST.RUN : ST.WALK; return; }
    const adv = t >= T_ADV, charge = (u.type === 'cav' && t >= T_CAV) || (u.type === 'chr' && t >= T_CHR);
    if (u.type === 'inf') {
      const e = target(u, routed ? 60 : 45, true);
      if (!adv && !(e && dist(u, e) < 5)) { turn(u, 0, dt); return; }
      if (!e) { if (routed || u.z > 0) { turn(u, 0, dt); return; } moveTo(u, u.x, u.z + 5, 2.2, dt); u.state = ST.WALK; return; }
      if (meleeStep(u, e, dt, ATK_T.inf, 1.9, routed ? 3 : 1, routed ? 0.8 : P_HIT[0], routed ? 4.6 : 0)) return;
      if (!routed && crowded(u, e) && dist(u, e) < 3.6) { hold(u, e, dt); return; }
      chase(u, e, dt, 2.4, routed ? 4.8 : 4.4, routed ? 99 : 26);
    } else if (u.type === 'arc') {
      if (t >= T_ARC && !routed && archer(u, t, dt, 60, PA[0])) return;
      if (adv && !routed && u.z < -16) { moveTo(u, u.x, u.z + 2, 1.8, dt); u.state = ST.WALK; } else turn(u, 0, dt);
    } else {
      if (!charge) {   // chưa có hiệu lệnh: chỉ phản kích khi bị áp sát < 4 m
        const f = target(u, 4, true, notChr); if (f && meleeStep(u, f, dt, ATK_T[u.type], 2.4, 1, 0.45)) return;
        turn(u, f ? matan2(f.x - u.x, f.z - u.z) : 0, dt); return; }
      const f = target(u, routed ? 70 : 95, true, notChr);
      if (!f) { turn(u, 0, dt); return; }
      const big = mounted(f), sp = routed ? 9.5 : u.type === 'chr' ? 10 : 8.5;
      if (meleeStep(u, f, dt, ATK_T[u.type], 2.4, routed ? 3 : big ? 1 : 2, routed ? 0.85 : big ? 0.45 : 0.75, routed ? 8.5 : 0)) return;
      chase(u, f, dt, sp, sp, 99); u.state = ST.RUN;
    }
  }
  function besiege(u, t, dt) {
    if (routed) { const ra = (u.id % 7 - 3) * 0.07; moveTo(u, u.x + msin(ra) * 40, u.z + mcos(ra) * 40, mounted(u) ? 7.2 : 3.7, dt); u.state = ST.RUN; return; }
    if (t < u.formT) { turn(u, PI, dt, 2); return; }
    if (!u.formed) { const left = moveTo(u, u.slot.x, u.slot.z, u.sp, dt); u.state = u.sp > 3.6 ? ST.RUN : ST.WALK; if (left < 0.5) u.formed = true; return; }
    if (u.type === 'inf') {
      const e = target(u, 45, true);
      if (t < T_BADV) { if (e && dist(u, e) < 4 && meleeStep(u, e, dt, ATK_T.inf, 1.9, 1, P_HIT[1])) return; turn(u, PI, dt); return; }
      if (!e) { if (u.z > -30) { moveTo(u, u.x, u.z - 5, 2.2, dt); u.state = ST.WALK; } else turn(u, PI, dt); return; }
      if (meleeStep(u, e, dt, ATK_T.inf, 1.9, 1, P_HIT[1])) return;
      if (crowded(u, e) && dist(u, e) < 3.6) { hold(u, e, dt); return; }
      chase(u, e, dt, 2.4, 4.2, 24);
    } else if (u.type === 'arc') { if (!(t >= T_ARC + 2 && archer(u, t, dt, 52, PA[2]))) turn(u, PI, dt); }
    else {
      const f = target(u, t < T_BCAV ? 4 : 60, true, notChr);
      if (t < T_BCAV) { if (f && meleeStep(u, f, dt, ATK_T[u.type], 2.4, 1, 0.35)) return; turn(u, PI, dt); return; }
      if (!f) { turn(u, PI, dt); return; }
      const big = mounted(f);
      if (meleeStep(u, f, dt, ATK_T[u.type], 2.4, big ? 1 : 2, big ? 0.35 : 0.5)) return;
      chase(u, f, dt, 8, 8, 99); u.state = ST.RUN;
    }
  }
  const PX = new Float32Array(n), PZ = new Float32Array(n), DX = new Float64Array(n), DZ = new Float64Array(n);
  const MASS = { inf: 1, arc: 1, cav: 4, chr: 8 }, PUSH_CAP = { inf: 3, arc: 3, cav: 1.5, chr: 1.2 };
  for (let i = 0; i < N; i++) {
    const t = i * DT, dt = DT; step = i;
    rebuild();
    for (const u of U) { PX[u.id] = u.x; PZ[u.id] = u.z; }
    for (let k = pending.length - 1; k >= 0; k--) { const p = pending[k]; if (p.t <= t) { landHit(p); pending.splice(k, 1); } }
    attackers.fill(0); for (const u of U) if (u.alive && u.tgt >= 0 && (u.type === 'inf' || u.type === 'cav')) attackers[u.tgt]++;
    let liveB = 0; for (const u of U) if (u.side === 1 && u.alive) liveB++;
    if (!routed && t > 80 && (t >= 90 || liveB <= tot[1] * ROUT_K)) { routed = true; routT = t; }
    for (const u of U) {
      if (!u.alive) { u.deadT += dt; u.state = ST.DEAD; u.aux = u.deadT; continue; }
      u.state = ST.IDLE; u.aux = 0;
      if (u.fixed) { if (!(t >= T_ARC && !routed && archer(u, t, dt, 100, PA[1]))) turn(u, 0, dt); continue; }
      if (u.side === 0) defend(u, t, dt); else besiege(u, t, dt);
    }
    // giãn cách (ô lân cận) + không xuyên khung cổng
    for (const [k, a] of grid) {
      const cx = Math.floor(k / 1024) - 512, cz = (k % 1024) - 512;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { const b = grid.get(key(cx + di, cz + dj)); if (!b) continue;
        for (const A of a) { if (!A.alive || A.fixed) continue; for (const B of b) { if (B.id <= A.id || !B.alive || B.fixed) continue;
          const dx = B.x - A.x, dz = B.z - A.z, m = (A.side === 0 && !A.formed && !A.fixed && A.rad < 1 ? A.rad * 0.72 : A.rad) + (B.side === 0 && !B.formed && !B.fixed && B.rad < 1 ? B.rad * 0.72 : B.rad), d2 = dx * dx + dz * dz; if (d2 >= m * m || d2 < 1e-8) continue;
          const d = Math.sqrt(d2), push = (m - d) * 0.5, ax = dx / d * push, az = dz / d * push;
          // nặng (ngựa, xe) bị đẩy ít hơn người; đang đánh / giương cung bị đẩy một nửa
          const ma = MASS[A.type], mb = MASS[B.type], wa = (A.state === ST.ATK || A.state === ST.AIM ? 0.5 : 1) * 2 * mb / (ma + mb), wb = (B.state === ST.ATK || B.state === ST.AIM ? 0.5 : 1) * 2 * ma / (ma + mb);
          DX[A.id] -= ax * wa; DZ[A.id] -= az * wa; DX[B.id] += ax * wb; DZ[B.id] += az * wb; } } }
    }
    // áp lực đẩy có giới hạn mỗi bước -> không ai bị hất văng / dịch ngang tức thời
    for (const u of U) { const dx = DX[u.id], dz = DZ[u.id]; if (dx === 0 && dz === 0) continue; DX[u.id] = DZ[u.id] = 0; const L = hyp(dx, dz), cap = PUSH_CAP[u.type] * DT, k = L > cap ? cap / L : 1; u.x += dx * k; u.z += dz * k; }
    // chống trượt / đi giật lùi do bị chen đẩy: người đứng/đánh bị đẩy tối đa 1 m/s; người đang đi bị đẩy lệch > 70° so với hướng mặt thì giảm tốc
    for (const u of U) { if (!u.alive || u.fixed || !u.formed) continue;
      const dx = u.x - PX[u.id], dz = u.z - PZ[u.id], v = hyp(dx, dz) / dt; if (v < 0.75) continue;
      const mv = u.state === ST.WALK || u.state === ST.RUN, err = Math.abs(angDiff(matan2(dx, dz), u.yaw));
      const lim = !mv ? 0.95 : err > 1.2 ? 0.75 : 1e9; if (v > lim) { const k = lim / v; u.x = PX[u.id] + dx * k; u.z = PZ[u.id] + dz * k; } }
    // lối qua cửa thành + cầu: không xuyên tường cửa / lan can cầu
    for (const u of U) if (u.side === 0 && u.alive && !u.fixed && !u.formed && t >= u.startT && u.z > WZ - 13 && u.z < MOAT_OUT + 1) { const gx = GATES[u.gate], hw = u.type === 'chr' ? 0.35 : u.type === 'cav' ? 1.2 : 1.7, tx = Math.max(gx - hw, Math.min(gx + hw, u.x)), mx = (mounted(u) ? 2 : u.z > WZ - 10.5 ? 6 : 2.5) * dt; u.x += Math.max(-mx, Math.min(mx, tx - u.x)); }
    // hào nước: ngoài cầu thì không ai lội qua được
    for (const u of U) { if (!u.alive || u.fixed) continue; for (let r = 0; r < MOAT_RECTS.length; r++) { const q = MOAT_RECTS[r], e = 0.6; if (u.x <= q[0] - e || u.x >= q[2] + e || u.z <= q[1] - e || u.z >= q[3] + e) continue;
      if (r === 0 && GATES.some(g => Math.abs(u.x - g) < BRIDGE_HW - 0.5)) continue;
      const dl = u.x - q[0] + e, dr = q[2] + e - u.x, db = u.z - q[1] + e, df = q[3] + e - u.z, m = Math.min(dl, dr, db, df);
      if (m === dl) u.x = q[0] - e; else if (m === dr) u.x = q[2] + e; else if (m === db) u.z = q[1] - e; else u.z = q[3] + e; } }
    for (const u of U) { VX[u.id] = (u.x - PX[u.id]) / dt; VZ[u.id] = (u.z - PZ[u.id]) / dt; }
    for (let a = 0; a < n; a++) { const u = U[a]; if (!u.alive || u.fixed || i === 0) continue; const o = ((i - 1) * n + a) * 5, v = hyp(u.x - rec[o], u.z - rec[o + 1]) / DT, M = mounted(u);
      if (u.state === ST.RUN || u.state === ST.WALK) u.state = v < 0.3 ? ST.IDLE : v < (M ? 4.2 : 3.2) ? ST.WALK : ST.RUN;
      else if (u.state === ST.IDLE && v > (M ? 1.2 : 0.9)) u.state = ST.WALK; }
    for (let a = 0; a < n; a++) { const u = U[a], o = (i * n + a) * 5; rec[o] = u.x; rec[o + 1] = u.z; rec[o + 2] = u.yaw; rec[o + 3] = u.state; rec[o + 4] = u.aux; }
    if (i % 150 === 0) { let a0 = 0, a1 = 0; for (const u of U) if (u.alive) u.side ? a1++ : a0++; stats.push([Math.round(t), a0, a1]); if (onProgress) onProgress(i / N); }
  }
  return { U, rec, N, n, arrows, stats, routT, tot, aimP: AIMP };
}
