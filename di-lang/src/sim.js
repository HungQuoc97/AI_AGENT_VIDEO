// Trận Di Lăng (Hào Đình, 222) — dựng theo KICH-BAN-gemini.md. Mô phỏng tất định bằng kịch bản có seed:
// mỗi quân có một "đường đi" (keyframe [t,x,z,trạng thái]) sinh từ RNG cố định; lửa lan theo hàm thời điểm cháy fireT(x,z).
export const T_END = 110, SEED = 22206;
export const ST = { IDLE: 0, WALK: 1, RUN: 2, ATK: 3, AIM: 4, DEAD: 5 };
export const WIND = [-0.82, -0.57];
export const A = { C1: [210, 15], C2: [100, 20], C3: [-20, 10], C4: [-150, 0], C5: [-280, -30], C6: [-410, -60], WU_HQ: [440, 30], LU_HILL: [460, 70], WU_LINE: [285, 20], PASS: [140, 195], MAAN: [-340, 160], REAR: [-270, 45], SHU_NAVY: [-220, -275], WU_NAVY0: [380, -200], WU_NAVY1: [-120, -195], EXIT: [-590, -40], EPI: [40, 80] };
const CAMPS = [ // [tên, tâm, rộng, sâu, lều lính, xe lương]
  ['C1', A.C1, 70, 60, 8, 0], ['C2', A.C2, 75, 65, 9, 5], ['C3', A.C3, 80, 70, 10, 6], ['C4', A.C4, 80, 65, 9, 7], ['C5', A.C5, 90, 75, 8, 0], ['C6', A.C6, 75, 60, 6, 4]];
export const ALARM = [39, 45, 56, 62, 66, 86];
const FIRE_PTS = [[260, 34], [210, 36.5], [100, 44], [-20, 56], [-150, 62], [-280, 68], [-410, 88], [-600, 98]];
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(SEED), rr = (a, b) => a + (b - a) * R(), ri = (a, b) => Math.floor(rr(a, b + 1));
// thời điểm một vật tại (x,z) bắt lửa: lửa tiến về phía tây theo gió Đông Nam; phía nam (đầu gió) cháy trước chút
export function fireT(x, z) { let i = 0; while (i < FIRE_PTS.length - 2 && x < FIRE_PTS[i + 1][0]) i++; const [x0, t0] = FIRE_PTS[i], [x1, t1] = FIRE_PTS[i + 1], u = Math.min(1, Math.max(0, (x0 - x) / (x0 - x1))); return t0 + (t1 - t0) * u - 0.03 * (z - 15); }
const inRect = (x, z, c, pad = 0) => Math.abs(x - c[1][0]) < c[2] / 2 + pad && Math.abs(z - c[1][1]) < c[3] / 2 + pad;
const dist = (a, b, c, d) => Math.sqrt((a - c) * (a - c) + (b - d) * (b - d));

// ---------- bố cục tĩnh ----------
export const L = { tents: [], carts: [], chariots: [], drums: [], banners: [], trees: [], peaks: [], boats: [] };
const put = (arr, o) => (arr.push(o), o);
for (const c of CAMPS) { const [nm, [cx, cz], w, d, nt, nc] = c, placed = [];
  put(L.tents, { x: cx, z: cz, rot: 0, big: true, camp: nm, side: 0 });
  for (let k = 0, tries = 0; k < Math.round(nt * 1.7) && tries < 900; tries++) { const x = cx + rr(-w / 2 + 3, w / 2 - 3), z = cz + rr(-d / 2 + 3, d / 2 - 3); if (dist(x, z, cx, cz) < 9 || placed.some(p => dist(x, z, p[0], p[1]) < 7)) continue; placed.push([x, z]); put(L.tents, { x, z, rot: rr(0, 6.28), camp: nm, side: 0 }); k++; }
  for (let k = 0; k < nc; k++) put(L.carts, { x: cx + rr(-w / 2, w / 2), z: cz + (k % 2 ? 1 : -1) * rr(d / 2 - 4, d / 2 + 6), rot: rr(0, 6.28), side: 0 });
  for (let k = 0; k < 1; k++) put(L.drums, { x: cx + rr(-8, 8), z: cz + rr(-8, 8), side: 0 });
  for (let k = 0; k < 4; k++) put(L.banners, { x: cx + (k < 2 ? -1 : 1) * w / 2, z: cz + (k % 2 ? 1 : -1) * d / 2, side: 0, ph: R() * 6 }); }
// vùng quang (không có cây) để camera/hành động nhìn thấy được: lối kỵ binh Ngô, Mã An Sơn, đoạn hậu, gò Lục Tốn cuối phim
const segDist = (x, z, [ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return dist(x, z, ax + u * dx, az + u * dz); };
const CLEAR = [[A.MAAN[0], A.MAAN[1], 75], [-280, 65, 65], [50, 90, 42]], LANE = [[140, 195], [60, 55], [-20, 40], [-150, 40]];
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
for (const [x, z, n] of [[A.C1[0] + 38, A.C1[1], 3], [A.C5[0], A.C5[1] + 45, 4], [A.C6[0] + 30, A.C6[1] + 45, 3], [A.REAR[0], A.REAR[1], 4]]) for (let k = 0; k < n; k++) put(L.chariots, { x: x + (k - (n - 1) / 2) * 7, z: z + rr(-2, 2), rot: 1.57, side: 0 });
// Ngô: đại doanh Hào Đình
{ const [cx, cz] = A.WU_HQ; put(L.tents, { x: A.LU_HILL[0], z: A.LU_HILL[1], rot: 0, big: true, camp: 'HQ', side: 1 }); put(L.tents, { x: cx, z: cz, rot: 0, big: true, camp: 'HQ', side: 1 });
  for (let k = 0; k < 10; k++) put(L.tents, { x: cx + rr(-55, 55), z: cz + rr(-45, 45), rot: rr(0, 6.28), camp: 'HQ', side: 1 });
  for (let k = 0; k < 6; k++) put(L.carts, { x: cx + rr(-50, 50), z: cz + rr(-45, 45), rot: rr(0, 6.28), side: 1 });
  for (let k = 0; k < 4; k++) put(L.drums, { x: cx + rr(-20, 20), z: cz + rr(-20, 20), side: 1 });
  for (let k = 0; k < 8; k++) put(L.chariots, { x: cx - 70 + rr(-5, 5), z: cz - 40 + k * 11, rot: -1.57, side: 1 });
  for (let k = 0; k < 16; k++) put(L.banners, { x: cx + rr(-60, 60), z: cz + rr(-50, 50), side: 1, ph: R() * 6 }); }
// rừng thông/du/tre quanh các trại (vật dẫn lửa)
for (let k = 0, tries = 0; k < 1900 && tries < 20000; tries++) { const x = rr(-480, 280), z = rr(-150, 175); if (CAMPS.some(c => inRect(x, z, c, 2)) || SUB.some(c => inRect(x, z, c, 2)) || inClear(x, z)) continue; put(L.trees, { x, z, kind: R() < 0.22 ? 0 : 1, s: rr(0.8, 1.3), rot: rr(0, 6.28) }); k++; }
for (let k = 0; k < 110; k++) put(L.trees, { x: rr(-480, 280), z: rr(-165, -100), kind: 2, s: rr(0.8, 1.3), rot: rr(0, 6.28) });
for (let k = 0; k < 10; k++) put(L.peaks, { x: -560 + k * 125 + rr(-30, 30), z: rr(235, 330), s: rr(0.8, 1.5), rot: rr(0, 6.28) });
for (let k = 0; k < 8; k++) put(L.peaks, { x: -500 + k * 150 + rr(-30, 30), z: rr(-340, -300), s: rr(0.8, 1.3), rot: rr(0, 6.28) });
put(L.peaks, { x: A.MAAN[0] - 30, z: A.MAAN[1] + 70, s: 1.4, rot: 1 });
for (const o of [...L.tents, ...L.carts, ...L.chariots, ...L.trees]) { o.ign = Math.max(34.8 + rr(0, 1.5), fireT(o.x, o.z) + rr(-1.5, 2.5)) + (o.side === 1 ? 999 : 0) + (o.kind === 2 ? 2 : 0); o.burn = rr(20, 38); }
for (const o of L.chariots) if (o.side === 0 && Math.abs(o.x - A.REAR[0]) < 20) o.ign = 82 + rr(0, 4); // chiến xa đoạn hậu bốc cháy khi giao chiến
// thuyền: Thục neo bờ bắc (cố định), Ngô chèo ngược dòng dọc z=-195 (t=30→100)
for (let k = 0; k < 8; k++) put(L.boats, { side: 0, tr: [[0, A.SHU_NAVY[0] + (k - 3.5) * 14, A.SHU_NAVY[1] + (k % 2) * 8, 0], [T_END, A.SHU_NAVY[0] + (k - 3.5) * 14, A.SHU_NAVY[1] + (k % 2) * 8, 0]], yaw: 0 });
for (let k = 0; k < 10; k++) { const z = A.WU_NAVY0[1] + (k % 3) * 9 - 9, x0 = A.WU_NAVY0[0] + k * 10; put(L.boats, { side: 1, tr: [[0, x0, z, 0], [30 + k * 1.5, x0, z, 1], [100, A.WU_NAVY1[0] + k * 14, z, 0], [T_END, A.WU_NAVY1[0] + k * 14, z, 0]], yaw: -1.57 }); }

// hỏa ngưu: 14 xe bò chở cỏ khô, châm lửa ở t≈33, lao qua tuyến cung vào C1/C2 (t=34→41), cháy tại chỗ
L.ox = []; for (let k = 0; k < 14; k++) { const z0 = 25 + (k - 6.5) * 6, tx = k < 9 ? 205 + rr(-22, 20) : 125 + rr(-18, 18), tz = (k < 9 ? 15 : 20) + rr(-24, 24), tg = 33 + k * 0.25, sp = 14 + rr(0, 3), x0 = 305, dd = Math.sqrt((x0 - tx) ** 2 + (z0 - tz) ** 2);
  put(L.ox, { x: x0, z: z0, h: 4.5, yaw: Math.atan2(tx - x0, tz - z0), ign: 33.2, burn: 48, tr: [[0, x0, z0], [tg, x0, z0], [tg + dd / sp, tx, tz], [T_END, tx, tz]] }); }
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
// --- Thục tại các trại ---
const SPEAR = [90, 90, 105, 90, 135, 60], BOW = [45, 38, 38, 30, 30, 0], CAV = [0, 0, 0, 20, 40, 0];
const DEATH = [0.3, 0.55, 0.5, 0.5, 0.55, 0.5];
const rear = [];
for (let c = 0; c < 6; c++) {
  const mk = (type, n) => { for (let k = 0; k < n; k++) { const [x, z] = inCamp(c), u = new B(0, type, x, z, c); u.x0 = x; u.z0 = z; u.wander(ALARM[c] + rr(0, 3), [camp(c)[2] / 2 - 3, camp(c)[3] / 2 - 3], camp(c)[1][0], camp(c)[1][1], type === 'cav' ? 3 : 1.8);
      const wantRear = type === 'spear' && ((c === 5 && k < 20) || (c === 4 && k < 40));
      if (wantRear) { cut(u, 52 + rr(0, 4)); rear.push(u); continue; }
      if (c === 4 && type === 'cav') { cut(u, 62 + rr(0, 3)); u.move(A.MAAN[0] + rr(-15, 15), A.MAAN[1] + rr(-12, 12) - 20, 11.5, ST.RUN); u.hold(82, ST.IDLE, 1.57);
        if (k < 25) { u.move(A.EXIT[0] + rr(-6, 6), A.EXIT[1] + rr(-25, 25), 12, ST.RUN); } else u.dead = 86 + rr(0, 10); continue; }
      // hoảng loạn: chạy về phía tây; một phần bị giết/thiêu
      const tp = u.t; u.hold(tp); const dst = c === 5 ? [A.EXIT[0] + rr(-8, 8), A.EXIT[1] + rr(-30, 30)] : inCamp(Math.min(5, c + 1));
      u.move(dst[0], dst[1], type === 'cav' ? 11 : 5.5, ST.RUN); 
      if (R() < DEATH[c]) u.dead = tp + 2.5 + rr(0, 14); else if (c < 5) { u.move(A.EXIT[0] + rr(-10, 10), A.EXIT[1] + rr(-30, 30), 5.5, ST.RUN); u.dead = R() < 0.35 ? u.t + 4 : 1e9; } } };
  mk('spear', SPEAR[c]); mk('bow', BOW[c]); mk('cav', CAV[c]);
}
// trại phụ trong rừng: mỗi trại 14 giáo + 4 cung, báo động theo thời điểm lửa tới nơi
for (const [nm, [cx, cz], w, d] of SUB) { const al = Math.max(37, fireT(cx, cz) - 2);
  for (let n = 0; n < 18; n++) { const bow = n >= 14, u = new B(0, bow ? 'bow' : 'spear', cx + rr(-w / 2 + 4, w / 2 - 4), cz + rr(-d / 2 + 4, d / 2 - 4), -1); u.wander(al + rr(0, 3), [w / 2 - 3, d / 2 - 3], cx, cz); const tp = u.t; u.hold(tp);
    u.move(Math.max(-560, cx - rr(40, 120)), 15 + rr(-45, 45), 5.5, ST.RUN); if (R() < 0.55) u.dead = tp + 2.5 + rr(0, 14); else { u.move(A.EXIT[0] + rr(-10, 10), A.EXIT[1] + rr(-30, 30), 5.5, ST.RUN); if (R() < 0.3) u.dead = u.t + 4; } } }
// toán thăm dò của Ngô bị cung thủ C1 bắn lúc t=21
for (const u of rear) { u.hold(u.t); u.move(A.REAR[0] + rr(-6, 6), A.REAR[1] + rr(-16, 16), 6, ST.RUN); }
// --- Ngô ---
const probe = []; for (let k = 0; k < 50; k++) { const u = new B(1, 'spear', 278 + rr(-8, 8), 25 + rr(-14, 14)); u.hold(14 + rr(0, 1.5)); u.move(236 + rr(-3, 6), 15 + rr(-20, 20), 5.5, ST.RUN); u.hold(u.t + rr(2, 3), ST.ATK); u.move(300 + rr(-10, 10), 25 + rr(-14, 14), 5.5, ST.RUN); if (k < 8) u.dead = 22 + rr(0, 2); u.hold(38.5, ST.IDLE); probe.push(u); }
for (let k = 0; k < 150; k++) { const u = new B(1, 'spear', 315 + rr(-12, 12), 25 + rr(-30, 30)); u.torch = true; u.hold(28 + rr(0, 2)); u.move(268 + rr(-8, 8), 25 + (k % 2 ? 1 : -1) * (62 + rr(0, 45)), 5.5, ST.WALK); u.hold(39 + rr(0, 2)); u.move(212 + rr(-18, 14), 15 + rr(-30, 30), 7.5, ST.RUN); u.hold(u.t + rr(6, 9), ST.ATK); if (k < 14) u.dead = 46 + rr(0, 8);
  u.move(-10 - rr(0, 140), 25 + rr(-35, 35), 3.2, ST.WALK); }
for (const u of probe) { u.hold(60); u.move(130 + rr(-30, 30), 25 + rr(-25, 25), 2.5, ST.WALK); }
for (let k = 0; k < 20; k++) { const hill = k < 8, u = new B(1, 'spear', (hill ? A.LU_HILL[0] : A.WU_HQ[0]) + rr(-14, 14), (hill ? A.LU_HILL[1] : A.WU_HQ[1]) + rr(-14, 14)); u.wander(T_END, [14, 14], u.x, u.z, 1.6); }
// cung thủ Ngô: dàn tuyến lúc 28–33, hỏa tiễn 34 & 37 (+các loạt tiếp theo), sau đó theo lửa tiến về tây
const VOL = [34, 36.5, 39, 41.5];
for (let k = 0; k < 130; k++) { const row = k % 3, col = Math.floor(k / 3), z = 20 + (col - 21.5) * 1.6, x = A.WU_LINE[0] + row * 2.6; const u = new B(1, 'bow', 330 + rr(0, 18), 30 + rr(-30, 30)); u.hold(22.5 + rr(0, 1)); u.move(x, z, 5.5, ST.RUN); u.hold(32.5, ST.IDLE, Math.PI * 1.5);
  VOL.forEach((vt, vi) => { const j = rr(-0.25, 0.25); u.vols.push(vt + j); u.hold(vt + j, ST.AIM, Math.PI * 1.5); u.hold(vt + j + 0.7, ST.ATK); const tc = vi % 2 ? A.C2 : A.C1; ARROWS.push({ t0: vt + j, dur: 2.6 + rr(0, 0.5), x0: x - 0.6, z0: z, x1: tc[0] + rr(-34, 34), z1: tc[1] + rr(-30, 30), h: 36 + rr(0, 12), fire: true }); });
  u.hold(44, ST.AIM); u.move(120 + rr(-30, 80) + row * 3, z, 3.4, ST.WALK); }
// Thục C1 bắn trả toán thăm dò (t≈20.5, 22.5)
for (let k = 0; k < 30; k++) { const u = U.find(q => q.side === 0 && q.camp === 0 && q.type === 'bow' && !q._s && (q._s = 1)); if (!u) break; [20.5, 22.4].forEach(vt => ARROWS.push({ t0: vt + rr(0, 0.5), dur: 0.9 + rr(0, 0.3), x0: u.x0, z0: u.z0, x1: 238 + rr(-10, 20), z1: 15 + rr(-20, 20), h: 7, fire: false })); }
// kỵ binh Ngô: ẩn ở khe núi, xuất kích t=54; 50 quét C3→C4→đoạn hậu, 30 vòng phía nam; 10 tướng/thân binh lên gò ăn mừng
for (let k = 0; k < 80; k++) { const u = new B(1, 'cav', A.PASS[0] + rr(-22, 22), A.PASS[1] + rr(-8, 8)); u.hold(54 + rr(0, 2.5));
  if (k < 50) { u.move(60 + rr(-25, 25), 55 + rr(-25, 25), 14, ST.RUN); u.move(-20 + rr(-30, 30), 40 + rr(-25, 20), 14, ST.ATK); u.move(-150 + rr(-30, 30), 40 + rr(-25, 20), 14, ST.ATK); u.move(A.REAR[0] + rr(10, 35), A.REAR[1] + rr(-20, 20), 14, ST.RUN); u.hold(96 + rr(0, 2), ST.ATK); u.hold(104, ST.IDLE); if (k < 6) u.dead = 90 + rr(0, 6); }
  else { u.move(100 + rr(-25, 25), 115 + rr(-15, 15), 12, ST.RUN); u.move(-80 + rr(-60, 60), 120 + rr(-15, 15), 12, ST.RUN); u.hold(100, ST.IDLE, Math.PI); } }
for (let k = 0; k < 10; k++) { const u = new B(1, 'cav', A.WU_HQ[0] + rr(-15, 15), A.WU_HQ[1] + rr(-15, 15)); u.hold(58 + rr(0, 4)); u.move(A.EPI[0] + rr(-14, 14), A.EPI[1] + rr(-14, 14), 11.5, ST.RUN); u.hold(T_END, ST.IDLE, Math.PI * 1.5); }
// phòng tuyến đoạn hậu: ~80% bị tiêu diệt giữa t=84–97
for (const u of rear) { u.hold(78 + rr(0, 4), ST.IDLE, 0); u.hold(98, ST.ATK); if (R() < 0.8) u.dead = 84 + rr(0, 13); }
// Ngô: bộ binh thường trực ở đại doanh (không xung trận), đứng đội hình rồi xuống gò cuối phim
for (const u of U) u.fin();
// mưa tên thường từ thuyền Ngô (t≥60) nhắm bờ nam
for (const b of L.boats) if (b.side === 1) for (let t = 55; t < 100; t += 2.5) { const k = b.tr, j = t < k[2][0] ? 1 : 2, a = k[j], c = k[j + 1] || k[j], u = c[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (c[0] - a[0]))) : 0, bx = a[1] + (c[1] - a[1]) * u, bz = a[2] + (c[2] - a[2]) * u; ARROWS.push({ t0: t + rr(0, 1), dur: 1.4, x0: bx, z0: bz + 4, x1: bx + rr(-40, 40), z1: -150 + rr(-20, 20), h: 14, fire: R() < 0.5 }); }
// Thục: số quân còn sống theo thời gian
export const alive = (t, side) => U.reduce((n, u) => n + (u.side === side && t < u.dead ? 1 : 0), 0);
// dựa theo đối chiếu kịch bản: lời thoại/phụ đề
export const CAPS = [
  [3.8, 6.9, 'Mùa hạ năm 222', 'Lưu Bị dời quân vào rừng, dựng hơn bốn mươi doanh trại nối liền từ Vu Hiệp tới Di Lăng.'],
  [7, 17.5, '', 'Giữa rừng rậm khô nóng, Lục Tốn cố thủ suốt nửa năm, chờ một cơn gió đổi chiều.'],
  [18, 26, '', 'Lục Tốn lệnh cho quân đánh thăm dò tiền doanh, dò thấu điểm yếu của liên doanh. (Lục Tốn truyện)'],
  [27, 33, '', 'Gió Đông Nam đã nổi — Tổng lực Hỏa công! (theo Tam Quốc diễn nghĩa)'],
  [34, 43, '', 'Mưa tên lửa xé toạc bầu trời Hào Đình — Trại tiền duyên chìm trong biển lửa. (Xe chở cỏ cháy: chi tiết hư cấu, mượn hỏa ngưu trận của Điền Đan)'],
  [44, 53, '', 'Gió Đông Nam thổi bùng ngọn lửa, thiêu rụi rừng cây và lều trại nối đuôi nhau.'],
  [54, 64, '', 'Kỵ binh Đông Ngô từ khe núi đánh tạt sườn, chặt đứt liên lạc giữa các doanh trại.'],
  [65, 75, '', 'Lửa bén xe lương, rừng cây đổ rạp — hơn bốn mươi doanh trại Thục Hán vỡ trận.'],
  [76, 86, '', 'Lưu Bị rút lên Mã An Sơn — Phó Đồng cùng chiến xa Thục lập trận đoạn hậu.'],
  [87, 95, '', 'Vòng vây khép chặt, tàn quân phá trại trong đêm lửa chạy về Bạch Đế thành.'],
  [96, 103, '', 'Đoàn tàn binh lùi về Bạch Đế thành — Đông Ngô toàn thắng, cục diện Tam Quốc định hình thế chân vạc.'],
  [104, 109.5, '', 'Trận Di Lăng (năm 222) — Mồi lửa Hào Đình thiêu rụi giấc mộng đoạt lại Kinh Châu và khôi phục Hán thất.']];
// camera theo cảnh: [t, pos, target]
export const CAM = [
  [0, [-420, 65, -90], [180, 10, 10]], [9, [-120, 50, -60], [260, 10, 20]], [9.01, [510, 28, 115], [455, 12, 65]], [18, [485, 18, 85], [455, 12, 65]],
  [18.01, [275, 24, 85], [220, 6, 15]], [26, [275, 24, 85], [220, 6, 15]], [26.01, [318, 4.5, -30], [286, 2.5, 12]], [33.5, [304, 4, -24], [284, 2.5, 8]],
  [34, [304, 4, -24], [284, 2.5, 8]], [37.5, [300, 5, -24], [262, 9, 12]], [41, [250, 22, 40], [180, 12, 15]], [41.01, [240, 55, 135], [130, 10, 10]], [54, [140, 75, 145], [130, 10, 10]],
  [54.01, [162, 7, 214], [118, 3, 150]], [60, [112, 9, 148], [62, 3, 72]], [64, [74, 10, 98], [18, 3, 44]], [64.01, [-90, 95, -260], [-80, 10, 0]], [76, [-90, 95, -260], [-80, 10, 0]],
  [76.01, [-378, 47, 172], [-170, 10, 20]], [85, [-378, 47, 172], [-170, 10, 20]], [85.01, [-295, 11, 85], [-265, 6, 40]], [96, [-295, 11, 85], [-265, 6, 40]],
  [96.01, [65, 16, 105], [-150, 15, 0]], [103, [65, 16, 105], [-150, 15, 0]], [110, [280, 160, 240], [-120, 10, -20]]];
