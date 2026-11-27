// Trận Di Lăng (Hào Đình, 222) — dựng theo KICH-BAN-gemini.md. Mô phỏng tất định bằng kịch bản có seed:
// mỗi quân có một "đường đi" (keyframe [t,x,z,trạng thái]) sinh từ RNG cố định; lửa lan theo hàm thời điểm cháy fireT(x,z).
const _H = typeof location !== 'undefined' ? new URLSearchParams(location.hash.slice(1)) : new URLSearchParams(typeof process !== 'undefined' && process.env.PART ? 'part=' + process.env.PART : '');
export const PART = _H.get('part') || 'v2';   // 'v2' = bản dài cũ; '2' = Phần 2 (kịch bản V3): Đột kích trại chính
export const T_END = PART === '2' ? 22 : 110, SEED = 22206;
export const IMPACT = PART === '2' ? 8.5 + (304 - 262) / 9 : null;   // giây xe cỏ đầu tiên húc cổng
export const ENV = PART === '2' ? { k0: 0.62, k1: 0.82, title: 'PHẦN 2 — ĐỘT KÍCH TRẠI CHÍNH' } : null;
export const ST = { IDLE: 0, WALK: 1, RUN: 2, ATK: 3, AIM: 4, DEAD: 5 };
export const WIND = (typeof location !== 'undefined' && /part=2/.test(location.hash)) || (typeof process !== 'undefined' && process.env.PART === '2') ? [-1, -0.16] : [-0.82, -0.57];   // P2: gió thổi thẳng từ Đông sang Tây, khớp hướng lửa lan
export const A = { C1: [210, 15], C2: [100, 20], C3: [-20, 10], C4: [-150, 0], C5: [-280, -30], C6: [-410, -60], WU_HQ: [440, 30], LU_HILL: [460, 70], WU_LINE: [285, 20], PASS: [140, 195], MAAN: [-340, 160], REAR: [-270, 45], SHU_NAVY: [-220, -275], WU_NAVY0: [380, -200], WU_NAVY1: [-120, -195], EXIT: [-590, -40], EPI: [40, 80] };
const CAMPS = [ // [tên, tâm, rộng, sâu, lều lính, xe lương]
  ['C1', A.C1, 100, 80, 14, 0], ['C2', A.C2, 75, 65, 9, 5], ['C3', A.C3, 80, 70, 10, 6], ['C4', A.C4, 80, 65, 9, 7], ['C5', A.C5, 90, 75, 8, 0], ['C6', A.C6, 75, 60, 6, 4]];
export const ALARM = [39, 45, 56, 62, 66, 86];
const FIRE_PTS = [[262, 22], [172, 40], [100, 44], [-20, 56], [-150, 62], [-280, 68], [-410, 88], [-600, 98]];
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(SEED), rr = (a, b) => a + (b - a) * R(), ri = (a, b) => Math.floor(rr(a, b + 1));
// thời điểm một vật tại (x,z) bắt lửa: lửa tiến về phía tây theo gió Đông Nam; phía nam (đầu gió) cháy trước chút
export function fireT(x, z) { let i = 0; while (i < FIRE_PTS.length - 2 && x < FIRE_PTS[i + 1][0]) i++; const [x0, t0] = FIRE_PTS[i], [x1, t1] = FIRE_PTS[i + 1], u = Math.min(1, Math.max(0, (x0 - x) / (x0 - x1))); return t0 + (t1 - t0) * u - 0.03 * (z - 15); }
const inRect = (x, z, c, pad = 0) => Math.abs(x - c[1][0]) < c[2] / 2 + pad && Math.abs(z - c[1][1]) < c[3] / 2 + pad;
const dist = (a, b, c, d) => Math.sqrt((a - c) * (a - c) + (b - d) * (b - d));

// ---------- bố cục tĩnh ----------
export const L = { tents: [], carts: [], chariots: [], drums: [], banners: [], trees: [], peaks: [], boats: [], granaries: [], wuch: [], walls: [] };
const put = (arr, o) => (arr.push(o), o);
for (const c of CAMPS) { const [nm, [cx, cz], w, d, nt, nc] = c, placed = [];
  put(L.tents, { x: cx, z: cz, rot: 0, big: true, camp: nm, side: 0 });
  for (let k = 0, tries = 0; k < Math.round(nt * 1.7) && tries < 900; tries++) { const x = cx + rr(-w / 2 + 3, w / 2 - 3), z = cz + rr(-d / 2 + 3, d / 2 - 3); if (dist(x, z, cx, cz) < 9 || placed.some(p => dist(x, z, p[0], p[1]) < 7)) continue; placed.push([x, z]); put(L.tents, { x, z, rot: rr(0, 6.28), camp: nm, side: 0 }); k++; }
  for (let k = 0; k < nc; k++) put(L.carts, { x: cx + rr(-w / 2, w / 2), z: cz + (k % 2 ? 1 : -1) * rr(d / 2 - 4, d / 2 + 6), rot: rr(0, 6.28), side: 0 });
  for (let k = 0; k < 1; k++) put(L.drums, { x: cx + rr(-8, 8), z: cz + rr(-8, 8), side: 0 });
  for (let k = 0; k < 4; k++) put(L.banners, { x: cx + (k < 2 ? -1 : 1) * w / 2, z: cz + (k % 2 ? 1 : -1) * d / 2, side: 0, ph: R() * 6 }); }
// trại chính C1 (cận cảnh): 12 xe lương ở sân hậu cần, 4 kho lương nâng cao (vựa) khu Tây-Bắc
for (let k = 0; k < 6; k++) put(L.carts, { x: 225 + (k % 3) * 7 + rr(-1, 1), z: 9 + Math.floor(k / 3) * 7 + rr(-1, 1), rot: rr(-0.3, 0.3), side: 0 });
for (let k = 0; k < 6; k++) put(L.carts, { x: 202 + (k % 3) * 8 + rr(-1, 1), z: 25 + Math.floor(k / 3) * 7 + rr(-1, 1), rot: rr(-0.3, 0.3), side: 0 });
for (const [x, z] of [[180, -5], [180, 9], [194, -9], [172, 27]]) put(L.granaries, { x, z, rot: rr(0, 6.28), s: 1, ign: 38 + rr(0, 2), burn: 60 + rr(0, 10), camp: 'C1', big: false });
// tường rào cọc gỗ quanh trại chính C1 (x 160..260, z -25..55), cổng Đông (260,15), tháp canh ở 4 góc và hai bên cổng
{ const x0 = 160, x1 = 260, z0 = -25, z1 = 55, SEG = 5.2;
  for (let zc = z0 + 2.6; zc < z1; zc += SEG) { if (Math.abs(zc - 15) < 6.4) continue; put(L.walls, { x: x1, z: zc, rot: Math.PI / 2, kind: 'pal', s: 1, out: [1, 0] }); put(L.walls, { x: x0, z: zc, rot: -Math.PI / 2, kind: 'pal', s: 1, out: [-1, 0] }); }
  for (let xc = x0 + 2.6; xc < x1; xc += SEG) { put(L.walls, { x: xc, z: z0, rot: Math.PI, kind: 'pal', s: 1, out: [0, -1] }); put(L.walls, { x: xc, z: z1, rot: 0, kind: 'pal', s: 1, out: [0, 1] }); }
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [x1, 5], [x1, 25]]) put(L.walls, { x, z, rot: 0, kind: 'tower', s: 1 });
  put(L.walls, { x: x1, z: 15, rot: Math.PI / 2, kind: 'gate', s: 1 }); }
L.torches = []; L.stuck = [];
{ const pal = L.walls.filter(o => o.kind === 'pal'); pal.forEach((o, i) => { if (i % 2 === 0) L.torches.push({ x: o.x + o.out[0] * 1.7, z: o.z + o.out[1] * 1.7, y: 0 }); });
  for (const o of L.walls) if (o.kind === 'tower') { for (const [dx, dz] of [[-2.75, -2.75], [2.75, 2.75]]) L.torches.push({ x: o.x + dx, z: o.z + dz, y: 9.75 }); L.torches.push({ x: o.x + 3.6, z: o.z, y: 0 }); }
  for (const dz of [-6.5, 6.5]) L.torches.push({ x: 266, z: 15 + dz, y: 0 });
  for (let k = 0; k < 64; k++) { const o = pal[ri(0, pal.length - 1)], tx = o.out[0] === 0 ? 1 : 0, tz = o.out[1] === 0 ? 1 : 0, a = rr(-2.2, 2.2);
    L.stuck.push({ x: o.x + o.out[0] * 0.55 + tx * a, z: o.z + o.out[1] * 0.55 + tz * a, y: 0.9 + rr(0, 1.9), yaw: Math.atan2(-o.out[0], -o.out[1]) + rr(-0.25, 0.25), pitch: rr(0.2, 0.7), t0: 6.5 + rr(0, 14) }); } }
L.chariots = L.chariots.filter(o => !(o.side === 0 && Math.abs(o.x - 262) < 14 && Math.abs(o.z - 15) < 14));   // cổng thay cho rào chiến xa
// vùng quang (không có cây) để camera/hành động nhìn thấy được: lối kỵ binh Ngô, Mã An Sơn, đoạn hậu, gò Lục Tốn cuối phim
const segDist = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return dist(x, z, ax + u * dx, az + u * dz); };
const CLEAR = [[A.MAAN[0], A.MAAN[1], 75], [-280, 65, 65], [50, 90, 42], [210, 62, 24], [255, 15, 24], [292, 15, 50]], LANE = [[140, 195], [60, 55], [-20, 40], [-150, 40]];
const inClear = (x, z) => CLEAR.some(c => dist(x, z, c[0], c[1]) < c[2]) || LANE.some((p, i) => i < LANE.length - 1 && segDist(x, z, p, LANE[i + 1]) < 16);
// trại phụ: 14 doanh trại nhỏ xen giữa các trại chính, nằm trong rừng (cùng tiến trình cháy theo vị trí)
export const SUB = []; for (let k = 0; k < 42; k++) { const col = k >> 1, side = k & 1 ? 1 : -1, near = (col % 2 === 0) === (side < 0), w = rr(34, 46), d = rr(28, 38); let cx = 245 - col * 36 + rr(-6, 6), cz = 15 + side * (near ? rr(62, 78) : rr(102, 125));
  if (inClear(cx, cz) || dist(cx, cz, A.WU_LINE[0], A.WU_LINE[1]) < 30) continue; SUB.push(['S' + k, [cx, cz], w, d]); const placed = [];
  put(L.tents, { x: cx, z: cz, rot: 0, big: true, camp: 'S' + k, side: 0 });
  for (let n = 0, tries = 0; n < 8 && tries < 300; tries++) { const x = cx + rr(-w / 2 + 3, w / 2 - 3), z = cz + rr(-d / 2 + 3, d / 2 - 3); if (dist(x, z, cx, cz) < 8 || placed.some(p => dist(x, z, p[0], p[1]) < 7)) continue; placed.push([x, z]); put(L.tents, { x, z, rot: rr(0, 6.28), camp: 'S' + k, side: 0 }); n++; }
  for (let n = 0; n < 2; n++) put(L.carts, { x: cx + rr(-w / 2, w / 2), z: cz + (n ? 1 : -1) * (d / 2 + 3), rot: rr(0, 6.28), side: 0 });
  for (let n = 0; n < 2; n++) put(L.banners, { x: cx + (n ? 1 : -1) * w / 2, z: cz - d / 2, side: 0, ph: R() * 6 }); }
// Thục: 50 lều lính + 6 lều chỉ huy (đã có), 22 xe lương, 6 trống; thêm cờ tới 26, chiến xa 14 (chắn cửa trại)
while (L.banners.length < 26) { const c = CAMPS[ri(0, 5)]; put(L.banners, { x: c[1][0] + rr(-c[2] / 2, c[2] / 2), z: c[1][1] + rr(-c[3] / 2, c[3] / 2), side: 0, ph: R() * 6 }); }
for (const [x, z, n] of [[A.C1[0] + 52, A.C1[1], 3], [A.C5[0], A.C5[1] + 45, 4], [A.C6[0] + 30, A.C6[1] + 45, 3], [A.REAR[0], A.REAR[1], 4]]) for (let k = 0; k < n; k++) put(L.chariots, { x: x + (k - (n - 1) / 2) * 7, z: z + rr(-2, 2), rot: 1.57, side: 0 });
// Ngô: đại doanh Hào Đình
{ const [cx, cz] = A.WU_HQ; put(L.tents, { x: A.LU_HILL[0], z: A.LU_HILL[1], rot: 0, big: true, camp: 'HQ', side: 1 }); put(L.tents, { x: cx, z: cz, rot: 0, big: true, camp: 'HQ', side: 1 });
  for (let k = 0; k < 10; k++) put(L.tents, { x: cx + rr(-55, 55), z: cz + rr(-45, 45), rot: rr(0, 6.28), camp: 'HQ', side: 1 });
  for (let k = 0; k < 6; k++) put(L.carts, { x: cx + rr(-50, 50), z: cz + rr(-45, 45), rot: rr(0, 6.28), side: 1 });
  for (let k = 0; k < 4; k++) put(L.drums, { x: cx + rr(-20, 20), z: cz + rr(-20, 20), side: 1 });
  for (let k = 0; k < 2; k++) put(L.chariots, { x: A.LU_HILL[0] - 18, z: A.LU_HILL[1] - 8 + k * 14, rot: -1.57, side: 1 });
  for (let k = 0; k < 6; k++) { const z = cz - 28 + k * 11, t0 = 8 + k * 0.6; put(L.wuch, { yaw: -1.57, tr: [[0, cx - 70, z], [t0, cx - 70, z], [t0 + 26, 322, z], [T_END, 322, z]] }); }
  for (let k = 0; k < 16; k++) put(L.banners, { x: cx + rr(-60, 60), z: cz + rr(-50, 50), side: 1, ph: R() * 6 }); }
// rừng thông/du/tre quanh các trại (vật dẫn lửa)
for (let k = 0, tries = 0; k < 1900 && tries < 20000; tries++) { const x = rr(-480, 280), z = rr(-150, 175); if (CAMPS.some(c => inRect(x, z, c, 2)) || SUB.some(c => inRect(x, z, c, 2)) || inClear(x, z)) continue; put(L.trees, { x, z, kind: R() < 0.22 ? 0 : 1, s: rr(0.8, 1.3), rot: rr(0, 6.28) }); k++; }
for (let k = 0; k < 110; k++) put(L.trees, { x: rr(-480, 280), z: rr(-165, -100), kind: 2, s: rr(0.8, 1.3), rot: rr(0, 6.28) });
for (let k = 0; k < 10; k++) put(L.peaks, { x: -560 + k * 125 + rr(-30, 30), z: rr(235, 330), s: rr(0.8, 1.5), rot: rr(0, 6.28) });
for (let k = 0; k < 8; k++) put(L.peaks, { x: -500 + k * 150 + rr(-30, 30), z: rr(-340, -300), s: rr(0.8, 1.3), rot: rr(0, 6.28) });
put(L.peaks, { x: A.MAAN[0] - 30, z: A.MAAN[1] + 70, s: 1.4, rot: 1 });
for (const o of [...L.tents, ...L.carts, ...L.chariots, ...L.trees, ...L.granaries, ...L.walls]) { if (L.granaries.includes(o)) continue; o.ign = Math.max(21.5 + rr(0, 1.5), fireT(o.x, o.z) + rr(-1.5, 2.5)) + (o.side === 1 ? 999 : 0) + (o.kind === 2 ? 2 : 0); o.burn = rr(20, 38); }
for (const o of L.chariots) if (o.side === 0 && Math.abs(o.x - A.REAR[0]) < 20) o.ign = 82 + rr(0, 4); // chiến xa đoạn hậu bốc cháy khi giao chiến
// thuyền: Thục neo bờ bắc (cố định), Ngô chèo ngược dòng dọc z=-195 (t=30→100)
for (let k = 0; k < 8; k++) put(L.boats, { side: 0, tr: [[0, A.SHU_NAVY[0] + (k - 3.5) * 14, A.SHU_NAVY[1] + (k % 2) * 8, 0], [T_END, A.SHU_NAVY[0] + (k - 3.5) * 14, A.SHU_NAVY[1] + (k % 2) * 8, 0]], yaw: 0 });
for (let k = 0; k < 10; k++) { const z = A.WU_NAVY0[1] + (k % 3) * 9 - 9, x0 = A.WU_NAVY0[0] + k * 10; put(L.boats, { side: 1, tr: [[0, x0, z, 0], [30 + k * 1.5, x0, z, 1], [100, A.WU_NAVY1[0] + k * 14, z, 0], [T_END, A.WU_NAVY1[0] + k * 14, z, 0]], yaw: -1.57 }); }

// xe chở cỏ cháy (hư cấu, mượn hỏa ngưu trận của Điền Đan): 14 xe, 2 ngựa kéo; châm lửa ở x≈290 (t≈21), đâm cửa Đông C1 (t≈23-25)
L.ox = []; for (let k = 0; k < 14; k++) { const z0 = 25 + (k - 6.5) * 5.5, tx = 224 + rr(-12, 14), tz = 14 + (k - 6.5) * 4.4 + rr(-2, 2), tg = 16 + k * 0.15, sp = 13.5 + rr(0, 2), x0 = 360, dd = Math.sqrt((x0 - tx) ** 2 + (z0 - tz) ** 2), ig = tg + (x0 - 290) / sp;
  put(L.ox, { x: x0, z: z0, h: 4.5, yaw: Math.atan2(tx - x0, tz - z0), ign: ig, burn: 50, tr: [[0, x0, z0], [tg, x0, z0], [tg + dd / sp, tx, tz], [T_END, tx, tz]], k }); }
// ---------- quân ----------
export const U = []; export const ARROWS = [];
class B { constructor(side, type, x, z, camp = -1) { this.id = U.length; this.side = side; this.type = type; this.camp = camp; this.t = 0; this.x = x; this.z = z; this.tr = []; this.dead = 1e9; this.vols = []; this.face = side ? Math.PI * 1.5 : Math.PI / 2; U.push(this); }
  hold(until, st = ST.IDLE, face) { if (until <= this.t) return this; this.tr.push([this.t, this.x, this.z, st, face]); this.t = until; return this; }
  move(x, z, speed, st) { const d = dist(this.x, this.z, x, z); if (d < 0.01) return this; this.tr.push([this.t, this.x, this.z, st === undefined ? (speed > 3.2 ? ST.RUN : ST.WALK) : st, undefined]); this.t += d / speed; this.x = x; this.z = z; return this; }
  wander(until, w, cx, cz, sp = 1.8) { while (this.t < until) { this.hold(this.t + rr(1.5, 6)); this.move(Math.min(cx + w[0], Math.max(cx - w[0], this.x + rr(-8, 8))), Math.min(cz + w[1], Math.max(cz - w[1], this.z + rr(-8, 8))), sp); } return this; }
  fin() { this.tr.push([Math.max(this.t, T_END), this.x, this.z, ST.IDLE]); if (this.tr.length === 1 || this.tr[this.tr.length - 1][0] > this.tr[this.tr.length - 2][0]) return this; this.tr.pop(); this.tr.push([T_END + 1, this.x, this.z, ST.IDLE]); return this; }
  at(t) { const k = this.tr; let i = 0; while (i < k.length - 2 && k[i + 1][0] <= t) i++; const a = k[i], b = k[Math.min(i + 1, k.length - 1)], u = b[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))) : 0; return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3], a[1], a[2], b[1], b[2]]; } }
const camp = i => CAMPS[i];
const cut = (u, t) => { u.tr = u.tr.filter(f => f[0] < t); const l = u.tr[u.tr.length - 1]; if (l) { u.x = l[1]; u.z = l[2]; } if (l && l[0] < t) u.tr.push([l[0] + 0.001, u.x, u.z, ST.IDLE]); u.t = t; return u; };
const inCamp = (i, pad = 5) => { const [, [cx, cz], w, d] = camp(i); return [cx + rr(-w / 2 + pad, w / 2 - pad), cz + rr(-d / 2 + pad, d / 2 - pad)]; };
if (PART === 'v2') {
// --- Thục tại các trại ---
const SPEAR = [150, 90, 105, 90, 135, 60], BOW = [60, 38, 38, 30, 30, 0], CAV = [0, 0, 0, 20, 40, 0];
const DEATH = [0.3, 0.55, 0.5, 0.5, 0.55, 0.5];
const rear = [];
for (let c = 0; c < 6; c++) {
  const mk = (type, n) => { for (let k = 0; k < n; k++) { const [x, z] = inCamp(c), u = new B(0, type, x, z, c); u.x0 = x; u.z0 = z; u.wander(ALARM[c] + rr(0, 3), [camp(c)[2] / 2 - 3, camp(c)[3] / 2 - 3], camp(c)[1][0], camp(c)[1][1], type === 'cav' ? 3 : 1.8);
      const wantRear = type === 'spear' && ((c === 5 && k < 20) || (c === 4 && k < 40));
      if (wantRear) { cut(u, 52 + rr(0, 4)); rear.push(u); continue; }
      if (c === 4 && type === 'cav') { if (k === 0) u.hero = 'liubei'; cut(u, 62 + rr(0, 3)); u.move(A.MAAN[0] + rr(-15, 15), A.MAAN[1] + rr(-12, 12) - 20, 11.5, ST.RUN); u.hold(82, ST.IDLE, 1.57);
        if (k < 25) { u.move(A.EXIT[0] + rr(-6, 6), A.EXIT[1] + rr(-25, 25), 12, ST.RUN); } else u.dead = 86 + rr(0, 10); continue; }
      // hoảng loạn: chạy về phía tây; một phần bị giết/thiêu
      const tp = u.t; u.hold(tp); const dst = c === 5 ? [A.EXIT[0] + rr(-8, 8), A.EXIT[1] + rr(-30, 30)] : inCamp(Math.min(5, c + 1));
      u.move(dst[0], dst[1], type === 'cav' ? 11 : 5.5, ST.RUN); 
      if (R() < DEATH[c]) u.dead = tp + 2.5 + rr(0, 14); else if (c < 5) { u.move(A.EXIT[0] + rr(-10, 10), A.EXIT[1] + rr(-30, 30), 5.5, ST.RUN); u.dead = R() < 0.35 ? u.t + 4 : 1e9; } } };
  if (c === 0) continue;
  mk('spear', SPEAR[c]); mk('bow', BOW[c]); mk('cav', CAV[c]);
}
// --- C1: chống cự xe cỏ và tên lửa ---
{ const [cx, cz] = A.C1, EW = Math.PI / 2;
  for (let k = 0; k < 150; k++) { const u = new B(0, 'spear', cx + rr(-45, 45), cz + rr(-35, 35), 0); u.wander(21.5 + rr(0, 1), [45, 35], cx, cz);
    if (k < 80) { u.move(243 + rr(-7, 7), 15 + rr(-17, 17), 6, ST.RUN); u.hold(u.t + rr(4, 6), ST.ATK, EW); if (R() < 0.3) u.dead = 24 + rr(0, 3); else { u.hold(34 + rr(0, 2), ST.IDLE, EW); u.move(120 + rr(0, 50), 15 + rr(-35, 35), 5.5, ST.RUN); if (R() < 0.5) u.dead = 35 + rr(0, 10); } }
    else { u.hold(33 + rr(0, 2)); u.move(110 + rr(0, 60), 15 + rr(-40, 40), 5.5, ST.RUN); if (R() < 0.5) u.dead = 34 + rr(0, 12); } }
  for (let k = 0; k < 60; k++) { const north = k < 30, u = new B(0, 'bow', cx + rr(-40, 40), cz + rr(-30, 30), 0); u.wander(21.5 + rr(0, 1), [40, 30], cx, cz); u.move(243 + rr(-5, 5), (north ? -9 : 39) + rr(-5, 5), 6, ST.RUN); u.hold(31 + rr(0, 1), ST.IDLE, EW);
    [33.3, 35.8, 38.3, 40.8].forEach(vt => { const j = rr(-0.3, 0.3); u.vols.push(vt + j); u.hold(vt + j, ST.AIM, EW); u.hold(vt + j + 0.7, ST.ATK); ARROWS.push({ t0: vt + j, dur: 1.2 + rr(0, 0.3), x0: u.x, z0: u.z, x1: 288 + rr(-6, 6), z1: 20 + rr(-26, 26), h: 14, fire: false }); });
    u.hold(42.5 + rr(0, 1.5)); u.move(120 + rr(0, 60), 15 + rr(-40, 40), 5.5, ST.RUN); if (R() < 0.55) u.dead = 43 + rr(0, 10); } }
// trại phụ trong rừng: mỗi trại 14 giáo + 4 cung, báo động theo thời điểm lửa tới nơi
for (const [nm, [cx, cz], w, d] of SUB) { const al = Math.max(37, fireT(cx, cz) - 2);
  for (let n = 0; n < 18; n++) { const bow = n >= 14, u = new B(0, bow ? 'bow' : 'spear', cx + rr(-w / 2 + 4, w / 2 - 4), cz + rr(-d / 2 + 4, d / 2 - 4), -1); u.wander(al + rr(0, 3), [w / 2 - 3, d / 2 - 3], cx, cz); const tp = u.t; u.hold(tp);
    u.move(Math.max(-560, cx - rr(40, 120)), 15 + rr(-45, 45), 5.5, ST.RUN); if (R() < 0.55) u.dead = tp + 2.5 + rr(0, 14); else { u.move(A.EXIT[0] + rr(-10, 10), A.EXIT[1] + rr(-30, 30), 5.5, ST.RUN); if (R() < 0.3) u.dead = u.t + 4; } } }
for (const u of rear) { u.hold(u.t); u.move(A.REAR[0] + rr(-6, 6), A.REAR[1] + rr(-16, 16), 6, ST.RUN); }
// --- Ngô (440): 130 cung + 90 kỵ + 220 bộ binh (28 điều xe cỏ, 60 hộ tống chiến xa/trống, 50 truy kích sau 58s, 82 giữ đại doanh/gò) ---
for (let k = 0; k < 28; k++) { const c = L.ox[k >> 1], u = new B(1, 'spear', 366 + rr(-3, 3), c.tr[0][2] + (k & 1 ? 1.6 : -1.6)); u.hold(c.tr[1][0]); const ex = c.tr[2][1] + 0, ez = c.tr[2][2] + (k & 1 ? 2.5 : -2.5), sp = (360 - c.tr[2][1]) / (c.tr[2][0] - c.tr[1][0]);
  u.move(290, ez + (k & 1 ? 12 : -12), sp, ST.RUN); u.hold(38, ST.IDLE, Math.PI * 1.5); u.driver = true; }
for (let k = 0; k < 60; k++) { const u = new B(1, 'spear', 392 + rr(-25, 40), 30 + rr(-50, 50)); u.wander(T_END, [12, 12], u.x, u.z, 1.4); }
for (let k = 0; k < 50; k++) { const u = new B(1, 'spear', 415 + rr(-15, 15), 15 + rr(-40, 40)); u.hold(52 + rr(0, 4)); u.move(160 - rr(0, 130), 25 + rr(-30, 30), 5.5, ST.RUN); u.hold(T_END, ST.IDLE, Math.PI * 1.5); }
for (let k = 0; k < 82; k++) { const hill = k < 30, u = new B(1, 'spear', (hill ? A.LU_HILL[0] : A.WU_HQ[0]) + rr(-16, 16), (hill ? A.LU_HILL[1] : A.WU_HQ[1]) + rr(-16, 16)); u.wander(T_END, [14, 14], u.x, u.z, 1.6); }
// cung thủ Ngô dàn tuyến (t≈24-28), 3 loạt hỏa tiễn 32/36/40; sau đó đi theo lửa
const VOL = [32, 36, 40], TGT = [[238, 12], [178, 8], [150, 20]];
for (let k = 0; k < 130; k++) { const row = k % 3, col = Math.floor(k / 3), z = 20 + (col - 21.5) * 1.6, x = A.WU_LINE[0] + row * 2.6; const u = new B(1, 'bow', 330 + rr(0, 18), 30 + rr(-30, 30)); u.hold(21 + rr(0, 1)); u.move(x, z, 5.5, ST.RUN); u.hold(28, ST.IDLE, Math.PI * 1.5);
  VOL.forEach((vt, vi) => { const j = rr(-0.25, 0.25); u.vols.push(vt + j); u.hold(vt + j, ST.AIM, Math.PI * 1.5); u.hold(vt + j + 0.7, ST.ATK); const tc = TGT[vi]; ARROWS.push({ t0: vt + j, dur: 2.6 + rr(0, 0.5), x0: x - 0.6, z0: z, x1: tc[0] + rr(-34, 34), z1: tc[1] + rr(-30, 30), h: 36 + rr(0, 12), fire: true }); });
  u.hold(44, ST.AIM); u.move(150 + rr(-30, 80) + row * 3, z, 3.4, ST.WALK); }
// kỵ binh Ngô (90): 3 cánh thưa giãn cách 7m xuất kích từ khe núi lúc 44s: A (30, Chu Nhiên) tạt cửa Nam C1, B (30) khe C1-C2 rồi tiến tây, C (20) quét C3→C4→đoạn hậu; 10 thân binh Lục Tốn trên gò
const grid = i => [(i % 5 - 2) * 7, Math.floor(i / 5) * 7];
for (let i = 0; i < 30; i++) { const [ox, oz] = grid(i), u = new B(1, 'cav', A.PASS[0] + ox, A.PASS[1] + oz); if (i === 0) u.hero = 'zhuran'; u.hold(44 + i * 0.05); u.move(165 + ox, 105 + oz * 0.6, 13, ST.RUN); u.move(213 + ox * 0.9, 58 + oz * 0.3, 13, ST.RUN); u.move(205 + ox, 38 + oz * 0.3, 8, ST.ATK); u.hold(70 + rr(0, 4), ST.ATK); u.move(150 + ox, 32 + oz * 0.3, 9, ST.RUN); u.hold(T_END, ST.IDLE, Math.PI * 1.5); if (i > 2 && i < 8) u.dead = 62 + rr(0, 8); }
for (let i = 0; i < 30; i++) { const [ox, oz] = grid(i), u = new B(1, 'cav', A.PASS[0] + 40 + ox, A.PASS[1] + oz); u.hold(46 + i * 0.05); u.move(135 + ox, 80 + oz * 0.6, 13, ST.RUN); u.move(150 + ox * 0.9, 36 + oz * 0.3, 13, ST.ATK); u.hold(66 + rr(0, 4), ST.ATK); u.move(-20 + ox, 45 + oz * 0.3, 12, ST.RUN); u.move(-150 + ox, 40 + oz * 0.3, 12, ST.ATK); u.hold(T_END, ST.IDLE, Math.PI * 1.5); if (i > 4 && i < 9) u.dead = 78 + rr(0, 8); }
for (let i = 0; i < 20; i++) { const [ox, oz] = grid(i), u = new B(1, 'cav', A.PASS[0] - 40 + ox, A.PASS[1] + oz); u.hold(50 + i * 0.05); u.move(60 + ox, 60 + oz * 0.6, 14, ST.RUN); u.move(-20 + ox, 42 + oz * 0.3, 14, ST.ATK); u.move(-150 + ox, 40 + oz * 0.3, 14, ST.ATK); u.move(A.REAR[0] + 10 + ox, A.REAR[1] + oz, 14, ST.RUN); u.hold(96 + rr(0, 2), ST.ATK); u.hold(104, ST.IDLE); if (i < 4) u.dead = 90 + rr(0, 6); }
for (let k = 0; k < 10; k++) { const u = new B(1, 'cav', A.LU_HILL[0] + (k < 1 ? 0 : rr(-14, 14)), A.LU_HILL[1] + (k < 1 ? 0 : rr(-14, 14))); if (k === 0) u.hero = 'luxun'; u.hold(T_END, ST.IDLE, Math.PI * 1.5); }
// phòng tuyến đoạn hậu: ~80% bị tiêu diệt giữa t=84–97
if (rear[0]) rear[0].hero = 'fudong';
for (const u of rear) { u.hold(78 + rr(0, 4), ST.IDLE, 0); u.hold(98, ST.ATK); if (R() < 0.8) u.dead = 84 + rr(0, 13); }
} else if (PART === '2') buildP2();
// Ngô: bộ binh thường trực ở đại doanh (không xung trận), đứng đội hình rồi xuống gò cuối phim
// ====================== PHẦN 2 (kịch bản V3): ĐỘT KÍCH TRẠI CHÍNH — 22 giây ======================
// 0-5s cung thủ Ngô áp sát; 5-12s ba loạt tên lửa (5, 7.5, 10) ; 12-18s xe cỏ cháy ngựa kéo phá cổng; 18-22s lửa lan nửa Đông trại, hiệu lệnh tổng công
function buildP2() {
  const EW = Math.PI / 2, WW = Math.PI * 1.5, [cx, cz] = A.C1;
  L.chariots = L.chariots.filter(o => !(o.side === 0 && Math.abs(o.x - 262) < 22 && Math.abs(o.z - 15) < 22));   // dọn lối vào cổng
  // --- ghi đè thời điểm cháy: chỉ trại C1 bị cháy trong phần này ---
  const inC1 = o => Math.abs(o.x - cx) < 56 && Math.abs(o.z - cz) < 46;
  for (const o of [...L.tents, ...L.carts, ...L.chariots, ...L.trees, ...L.granaries, ...L.walls]) {
    if (!inC1(o)) { o.ign = 999; continue; }
    if (L.granaries.includes(o)) o.ign = 12.8 + rr(0, 2);
    else if (L.walls.includes(o)) o.ign = o.kind === 'gate' ? IMPACT : (o.kind === 'tower' ? 16.5 : 16.2) + Math.abs(o.x - 260) * 0.12 + Math.abs(o.z - 15) * 0.22 + rr(0, 1.2);
    else if (L.carts.includes(o)) o.ign = o.x > 222 ? IMPACT + 0.7 + rr(0, 2) : IMPACT + 3 + rr(0, 2.5);
    else if (L.tents.includes(o)) o.ign = o.x > 205 ? 8.2 + rr(0, 5) : 14.5 + rr(0, 7);
    o.burn = Math.max(o.burn || 0, 40); }
  // --- xe cỏ cháy (hư cấu): 6 xe, 2 ngựa kéo, qua cổng Đông lúc ~13.5-17.5s ---
  L.ox.length = 0; const goals = [[236, 8], [232, 23], [241, 14], [227, 11], [225, 27], [239, 19]];
  for (let k = 0; k < 6; k++) { const x0 = 304 + k * 7.5, z0 = 14.8 + (k % 2 ? 0.7 : -0.7), dep = 8.5, sp = 9, [tx, tz] = goals[k], t1 = dep + (x0 - 257) / sp, t2 = t1 + Math.sqrt((257 - tx) ** 2 + (15 - tz) ** 2) / sp;
    put(L.ox, { x: x0, z: z0, h: 4.5, yaw: -Math.PI / 2, ign: dep + (x0 - 290) / sp, burn: 50, tr: [[0, x0, z0], [dep, x0, z0], [t1, 257, 15], [t2, tx, tz], [T_END, tx, tz]], k }); }
  L.drums.push({ x: 322, z: -12, side: 1 }, { x: 322, z: 42, side: 1 });
  // --- quân Thục trong trại: tuần tra rồi hoảng loạn dồn về khu kho lương phía Tây ---
  for (let k = 0; k < 80; k++) { const u = new B(0, 'spear', cx + rr(-46, 46), cz + rr(-36, 36), 0), east = u.x > 215, tp = (east ? 8 : 13) + rr(0, 3);
    u.wander(tp, [46, 36], cx, cz); u.hold(tp); u.move(178 + rr(-14, 14), cz + rr(-30, 30), 5.5, ST.RUN);
    if (u.x0 === undefined) u.x0 = u.x; if (R() < (east ? 0.3 : 0.15)) u.dead = tp + 2 + rr(0, 9); }
  for (const u of U) if (u.side === 0 && u.tr.length && u.tr[0][1] > 236 && R() < 0.5 && u.dead > 15) u.dead = 15.4 + rr(0, 1.8);   // gần cổng: bị xe cỏ húc
  // --- trại phụ lân cận: quân đứng/đi lại (chưa bị đánh) ---
  for (const [nm, [sx, sz], w, d] of SUB) { if (sx < 110 || sx > 330) continue; for (let n = 0; n < 14; n++) { const u = new B(0, 'spear', sx + rr(-w / 2 + 4, w / 2 - 4), sz + rr(-d / 2 + 4, d / 2 - 4), -1); u.wander(T_END, [w / 2 - 3, d / 2 - 3], sx, sz); } }
  // --- lính canh: 2 lính trên mỗi tháp (sàn cao 9.15m), 6 lính canh cổng; tên lửa bắn chết, ngã khỏi tháp ---
  for (const o of L.walls) if (o.kind === 'tower') for (let k = 0; k < 2; k++) { const u = new B(0, 'bow', o.x + (k ? 0 : 2.2), o.z + (k ? 2.2 : 0), 0); u.elev = 9.75; u.hold(T_END, ST.IDLE, o.x > 235 ? EW : 0);
    if (o.x > 235) u.dead = (o.z === 5 ? 8.2 + k * 0.6 : 8.4 + rr(0, 2.2)); else u.dead = 99; }
  ARROWS.push({ t0: 6.8, dur: 1.4, x0: 291.4, z0: -7.5, x1: 262.2, z1: 5.0, yt: 10.9, h: 12, fire: true }, { t0: 7.4, dur: 1.4, x0: 291.4, z0: -9.2, x1: 262.2, z1: 5.4, yt: 10.9, h: 12, fire: true });
  L.stuck.push({ x: 262.9, z: 4.6, y: 10.8, yaw: -Math.PI / 2, pitch: 0.25, t0: 8.2 }, { x: 262.9, z: 5.4, y: 10.9, yaw: -Math.PI / 2 + 0.1, pitch: 0.2, t0: 8.8 });
  for (let k = 0; k < 6; k++) { const side = k < 3 ? -1 : 1, u = new B(0, 'spear', 255 + rr(-1, 1), 15 + side * (3.2 + (k % 3) * 1.7), 0); u.hold(T_END, ST.IDLE, EW); u.dead = k % 3 === 0 ? 10.3 + rr(0, 0.8) : IMPACT + rr(0.1, 0.9); }
  // --- trống trận Ngô: 2 trống, mỗi trống 2 người đánh hai bên ---
  for (const d of L.drums) if (d.side === 1 && d.x < 340) { const a = new B(1, 'drum', d.x - 1.15, d.z, -1), b = new B(1, 'drum', d.x + 1.15, d.z, -1); a.hold(T_END, ST.ATK, EW); b.hold(T_END, ST.ATK, -EW); }
  // --- kỵ binh Ngô (30) phi theo xe cỏ qua cổng, vừa vào trại vừa đâm giáo ---
  for (let i = 0; i < 30; i++) { const rank = i >> 1, lane = (i % 2 ? 1 : -1) * 3.0, x0 = 306 + rank * 4.2, u = new B(1, 'cav', x0, 15 + lane + rr(-0.4, 0.4)); if (i === 0) u.hero = 'zhuran';
    u.hold(10.5 + rr(0, 0.1), ST.IDLE, WW); u.move(262, 15 + lane * 0.55, 10.5, ST.RUN); u.move(238 + rr(-8, 4), 15 + lane * 2.2 + rr(-3, 3), 9, ST.ATK); u.move(208 + rr(-6, 6), 15 + lane * 3.4 + rr(-5, 5), 8, ST.ATK); u.hold(T_END, ST.ATK, WW); }
  // --- cung thủ Ngô (80): hai nhóm hai bên lối đi của xe cỏ (z -5..25), kéo cung lúc 3.2-5, bắn 5/7.5/10 rồi yểm trợ ---
  const VOL = [5, 7.5, 10, 12.5, 15, 17.5, 20], TGT = [[228, 12], [222, 22], [182, 10], [205, 14], [190, 18], [200, 12], [188, 20]];
  for (let k = 0; k < 80; k++) { const north = k < 40, i = north ? k : k - 40, row = i % 2, col = i >> 1, z = north ? -8 - col * 1.7 : 28 + col * 1.7, x = 292 + row * 2.6;
    const u = new B(1, 'bow', x + 8 + rr(0, 6), z + rr(-3, 3)); u.hold(0.1 + rr(0, 0.4), ST.IDLE, WW); u.move(x, z, 6.5, ST.RUN); u.hold(Math.max(u.t, 3.2), ST.IDLE, WW);
    VOL.forEach((vt, vi) => { const j = rr(-0.25, 0.25); u.vols.push(vt + j); u.hold(vt + j, ST.AIM, WW); u.hold(vt + j + 0.7, ST.ATK); const tc = TGT[vi]; ARROWS.push({ t0: vt + j, dur: 2.5 + rr(0, 0.5), x0: x - 0.6, z0: z, x1: tc[0] + rr(-16, 16), z1: tc[1] + rr(-18, 18), h: 34 + rr(0, 12), fire: true }); }); }
  // --- cảnh theo phim mẫu: lính cầm đuốc đứng sát cung thủ (châm tên), hàng đuốc cong phía sau, đuốc cắm đất giữa các cung thủ ---
  for (let k = 0; k < 26; k++) { const north = k < 13, i = k % 13, z = north ? -9 - i * 2.7 : 29 + i * 2.7, u = new B(1, 'spear', 297.5 + rr(-0.4, 0.4), z + 1.2); u.torchT = [2.8, T_END]; u.hold(T_END, ST.IDLE, WW); }
  for (const z of [-8, -14, -20, -26, -32, -38, 28, 34, 40, 46, 52, 58]) L.torches.push({ x: 289.6, z, y: 0 });
  for (let a = -52; a <= 52; a += 4.5) { const r = 66 * Math.PI / 180 * 0 + 68, an = a * Math.PI / 180; L.torches.push({ x: 258 + r * Math.cos(an) + 8, z: 15 + r * Math.sin(an), y: 0 }); }
  for (let k = 0; k < 34; k++) { const o = L.walls.filter(w => w.kind === 'pal' && w.out[0] === 1)[ri(0, 14)]; if (!o) continue; L.stuck.push({ x: 262 + rr(0.8, 7), z: o.z + rr(-2.4, 2.4), y: 0.15 + rr(0, 0.5), yaw: rr(1.6, 1.55) + rr(-0.5, 0.5) + Math.PI, pitch: rr(0.9, 1.25), t0: 5 + rr(0, 13) }); }
  // --- lính Ngô cầm nắm cỏ tranh cháy theo sau xe cỏ: ném vào lều gần cổng ---
  for (let k = 0; k < 30; k++) { const u = new B(1, 'spear', 298 + rr(-3, 4), 15 + rr(-7, 7)); u.torchT = [2.8, 21]; u.hold(11.2 + rr(0, 0.5), ST.IDLE, WW); u.move(266, 15 + rr(-2.5, 2.5), 7.2, ST.RUN); u.move(253 + rr(-3, 4), 15 + rr(-8, 8), 7.2, ST.RUN); u.hold(u.t + 1.2, ST.ATK, WW);
    ARROWS.push({ t0: u.t - 0.9 + rr(0, 0.6), dur: 0.7, x0: u.x, z0: u.z, x1: 242 + rr(-12, 8), z1: 15 + rr(-14, 14), h: 6, fire: true }); u.hold(T_END, ST.IDLE, WW); }
}
for (const u of U) u.fin();
// mưa tên thường từ thuyền Ngô (t≥60) nhắm bờ nam
for (const b of L.boats) if (b.side === 1) for (let t = 55; t < 100; t += 2.5) { const k = b.tr, j = t < k[2][0] ? 1 : 2, a = k[j], c = k[j + 1] || k[j], u = c[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (c[0] - a[0]))) : 0, bx = a[1] + (c[1] - a[1]) * u, bz = a[2] + (c[2] - a[2]) * u; ARROWS.push({ t0: t + rr(0, 1), dur: 1.4, x0: bx, z0: bz + 4, x1: bx + rr(-40, 40), z1: -150 + rr(-20, 20), h: 14, fire: R() < 0.5 }); }
// Thục: số quân còn sống theo thời gian
export const alive = (t, side) => U.reduce((n, u) => n + (u.side === side && t < u.dead ? 1 : 0), 0);
// phụ đề và camera theo KICH-BAN-gemini-v2.md (3 giai đoạn: tổng quát -> cận cảnh trại C1 -> góc rộng toàn trại cháy)
export const CAPS = [
  [3.8, 6.9, 'Mùa hạ năm 222', 'Lưu Bị dời quân vào rừng, dựng hơn bốn mươi doanh trại nối liền từ Vu Hiệp tới Di Lăng.'],
  [7.2, 15.8, '', 'Lục Tốn án binh bất động suốt nửa năm, nay chờ đúng ngày gió Đông Nam nổi để phát lệnh tổng công.'],
  [16.2, 23.8, '', 'Tiên phong là những cỗ xe chở cỏ khô bốc lửa, lao thẳng vào cửa Đông tiền doanh. (Chi tiết hư cấu, mượn hỏa ngưu trận của Điền Đan)'],
  [24.2, 31.8, '', 'Xe lửa phá vỡ cửa trại, kích nổ dãy xe lương — quân Thục hoảng loạn dàn trận chống cự.'],
  [32.2, 43.8, '', 'Một trăm ba mươi cung thủ Ngô đồng loạt giương cung — mưa tên lửa xé toạc bầu trời Hào Đình. (Gió Đông Nam: theo Tam Quốc diễn nghĩa)'],
  [44.2, 57.8, '', 'Kỵ binh Đông Ngô dàn cánh từ khe núi đánh tạt sườn, chặt đứt liên lạc giữa các doanh trại.'],
  [58.2, 77.8, '', 'Gió thổi bùng ngọn lửa — hơn bốn mươi doanh trại Thục Hán nối đuôi nhau chìm trong biển lửa.'],
  [78.2, 95.8, '', 'Lưu Bị rút lên Mã An Sơn — Phó Đồng cùng chiến xa lập trận đoạn hậu, tử chiến không hàng.'],
  [96.2, 103.8, '', 'Đông Ngô toàn thắng, cục diện Tam Quốc định hình thế chân vạc.'],
  [104.2, 109.5, '', 'Trận Di Lăng (năm 222) — Mồi lửa Hào Đình thiêu rụi giấc mộng đoạt lại Kinh Châu và khôi phục Hán thất.']];
// camera: [t, pos, target]; ".01" = cắt dứt khoát
export const CAM = [
  [0, [320, 185, -240], [-80, 0, -10]], [10, [150, 150, -200], [-150, 0, 10]],
  [10.01, [480, 110, 120], [360, 0, 25]], [16, [420, 45, 75], [340, 0, 30]],
  [16.01, [378, 9, 60], [322, 3, 24]], [21, [316, 9, 50], [256, 3, 18]],
  [21.01, [275, 28, 62], [215, 3, 15]], [28, [262, 22, 52], [215, 3, 15]],
  [28.01, [318, 4.5, -30], [286, 2.5, 12]], [34, [304, 4, -24], [284, 2.5, 8]],
  [34.01, [300, 5, -24], [262, 9, 12]], [40, [285, 6, -26], [240, 14, 14]],
  [40.01, [188, 9, 44], [205, 5, 6]], [44, [188, 9, 44], [205, 6, 4]],
  [44.01, [206, 5, 16], [212, 3, 62]], [58, [208, 6, 22], [210, 3, 58]],
  [58.01, [80, 150, 235], [-120, 5, -40]], [78, [-60, 140, 200], [-250, 5, 0]],
  [78.01, [-378, 47, 172], [-170, 10, 20]], [85, [-378, 47, 172], [-170, 10, 20]], [85.01, [-295, 11, 85], [-265, 6, 40]], [96, [-295, 11, 85], [-265, 6, 40]],
  [96.01, [-50, 220, 280], [-100, 0, -20]], [104, [-30, 200, 250], [-100, 0, -20]],
  [104.01, [486, 10, 90], [448, 8, 70]], [110, [480, 12, 86], [448, 8, 70]]];

if (PART === '2') {
  CAPS.length = 0; CAPS.push(
    [0.3, 4.9, '', 'Đêm xuống, đội cung thủ Ngô áp sát Trại Chính, chuẩn bị đột kích.'],
    [5.2, 10.8, '', 'Lục Tốn lệnh mỗi binh sĩ mang một nắm cỏ tranh; mưa tên lửa khai hỏa, đốt rụi mái lều và xe lương.'],
    [11.2, 17.8, '', '[Hư cấu điện ảnh] Xe chở cỏ cháy, ngựa kéo, lao phá cổng trại, mở đường cho quân Ngô tổng công.'],
    [18.2, 21.8, '', 'Lửa bắt theo chiều gió, hiệu lệnh tổng công nổi lên.']);
  // 9 cú máy theo review đạo diễn: thấp sát đất, cắt nhanh, cầm tay
  CAM.length = 0; CAM.push(
    [0, [310, 0.7, -14], [286, 1.4, -6]], [3.2, [298, 0.8, -11], [275, 1.6, 4]],
    [3.21, [289.2, 1.45, -13.5], [292.2, 1.6, -12]], [4.8, [289.8, 1.5, -11.5], [292.2, 1.6, -12]],
    [4.81, [304, 3.2, -24], [220, 6.5, 14]], [7.8, [298, 3.8, -18], [220, 6.5, 14]],
    [7.81, [276, 11.4, -4.5], [262, 10.9, 5]], [8.6, [274.5, 11.4, -3.2], [262, 10.9, 5]],
    [8.61, [280, 5.5, 13], [264, 7.0, 5]], [9.8, [278, 4.8, 12], [264, 4.8, 5]],
    [9.81, [278, 0.6, -18], [256, 2.2, 6]], [11.2, [273, 0.7, -14], [256, 2.2, 6]],
    [11.21, [288, 1.1, 10.5], [296, 1.8, 15]], [12.6, [274, 1.0, 11.5], [284, 1.8, 15]],
    [12.61, [250, 1.3, 21.5], [259, 2.5, 14.5]], [16.0, [252, 1.6, 20.5], [259, 2.5, 14.5]],
    [16.01, [248, 1.5, 31], [238, 2.0, 14]], [18.4, [240, 1.8, 29], [232, 2.0, 14]],
    [18.41, [274, 18, -44], [222, 3, 14]], [22, [258, 23, -40], [222, 3, 14]]);
}
