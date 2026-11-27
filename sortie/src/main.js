import * as THREE from 'three';
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { simulate, REL as REL_PH, T_END, DT, WZ, ST, GATE_OPEN_T, GATES, WALL_H, NM_H, WING_Z, MOAT_IN, MOAT_OUT, BRIDGE_HW, MOAT_HW, MOAT_LOOP, MOAT_RECTS, BZ } from './sim.js';
import { Q, CAP, PI, V3, clamp, lerp, sm, ease, angDiff, rng, hash, vn, loadEl, say, renderer, scene, camera, controls, sun, G, LIB, loader, b64, shadows, tint, inst, clip, RED, BLUE, SIDE_TINT, GS, place, doors, WH, HB, CW, stoneTex, weather, MB, MBW, MS, MSL, MTOP, MRED, MWD, MDOOR, MGOLD, MDG, tileTex, TILE, panelTex, MLAT, MBAND, MYEL, MGRN, MOCH, MTILE, MLAWN, BATCH, addG, _bm, _bq, _be, TM, boxG, box, plane, uvScale, segFrame, merlons, balustrade, wallRun, hipRoof, pavilion, WALL_UV, gateBlock, doorPair, _a, _b, _p1, _p2, _p3, _p4, _mm, setWorldQuat, basisQuat, ikArm, dirFromYP, spearQuat, shieldQuat, SKEY, SRES, spMix, spearPhase, POSE_BONES, LEG_BONES, bonesOf, armLens, savePose, restorePose, applySpearPose, bowC, GRIP_Y, BOW_BACK, tickFlags, ARROW_L, BOW_S, colBox, ARROW_GEO, ARROW_MAT, QUIVER_L, QUIVER_GEO, bowGeos, BOW_TOP, TIP_X, bendBow, UPV, XN, ZP, qAxis, dirEl, REST_L, TIPL, JAW, bowQuat, archerBase, archerTorso, wp, anchorPt, palmPt, keySpec, poseArcher, lerpV, mixSpec, placeBowOnly, STEP_R, STEP_L, bakeArcherAim, riderLegs, HORSE_S, WHITE, visibleChain, TINT_RE, tintable, bakeGeo, baseMat, Pool, tmpU, BAKE_TINT, poseAt, bakeClip, FR, OLDRUN, TWIST, dampTwist, steadyHead, steadyHorseHead, bakeAll, tintSel, TREBS } from './world.js';
const AIM_BINS = [[-15, 10, 20, 30, 40], [0, 10, 20]];
const BK = [bakeAll(new THREE.Color(...RED), AIM_BINS[0]), bakeAll(new THREE.Color(...BLUE), AIM_BINS[1])];
const SPEAR = BK[0].SPEAR, ARC = BK[0].ARC, HORSE = BK[0].HORSE;
// --- tạo pool ---
const cnt = t => U0.filter(u => u.type === t).length;
say('mô phỏng trận đánh…');
const S = simulate(p => say(`mô phỏng trận đánh ${Math.round(p * 100)}%`));
const { U, rec, N, n: NU, arrows, aimP } = S; const U0 = U;
const mkPools = (set, cap) => { const o = {}; for (const k in set) o[k] = new Pool(set[k].geos, cap); return o; };
const PS = [0, 1].map(sd => { const c = t => U0.filter(u => u.type === t && u.side === sd).length; return { SP: mkPools(BK[sd].SPEAR, c('inf') + c('cav') + 4), AR: mkPools(BK[sd].ARC, c('arc') + 4), RI: mkPools(BK[sd].RIDER, c('cav') + 4), HO: mkPools(BK[sd].HORSE, c('cav') * 2 + 4) }; });
const ALLP = PS.flatMap(p => [...Object.values(p.SP), ...Object.values(p.AR), ...Object.values(p.RI), ...Object.values(p.HO)]);
const HS_CAV = HORSE_S / 0.85;

// --- chiến xa: đối tượng đầy đủ (ít, 20 chiếc) ---
function makeChariot(rgb) {
  const c = { root: new THREE.Group() }; scene.add(c.root);
  const car = SU.clone(LIB.chariot.scene); shadows(car); c.root.add(car); c.wheels = ['wheel-r', 'wheel-l'].map(nm => car.getObjectByName(nm)); for (const w of c.wheels) { w.scale.setScalar(1.5); w.position.y = 0.675; }
  c.horses = [];
  for (const sx of [-1, 1]) { const g = new THREE.Group(), h = inst('horse'); tintSel(h, rgb); h.scale.setScalar(HORSE_S); g.add(h); g.position.set(sx * 0.55, 0, 1.5); c.root.add(g); const mx = new THREE.AnimationMixer(h), act = {}; for (const nm of ['Idle', 'Walk', 'Run']) { act[nm] = mx.clipAction(clip('horse', nm)); act[nm].play(); act[nm].setEffectiveWeight(nm === 'Idle' ? 1 : 0); } c.horses.push({ g, h, mx, act }); }
  c.obj = inst('spear'); tintSel(c.obj, rgb); c.obj.position.set(0, 0.68, -0.15); c.root.add(c.obj); c.bone = bonesOf(c.obj); c.mx = new THREE.AnimationMixer(c.obj); c.mx.clipAction(clip('spear', 'Idle')).play(); c.mx.setTime(0.3); armLens(c);
  // tư thế gốc (chụp 1 lần): mixer three.js không ghi lại xương khi thời điểm không đổi, nên phải tự khôi phục mỗi khung, nếu không độ vặn thân bị cộng dồn
  c.rest = Object.values(c.bone).map(b => [b, b.quaternion.clone(), b.position.clone()]); return c;
}
const CHR = new Map(); for (const su of U) if (su.type === 'chr') CHR.set(su.id, makeChariot(SIDE_TINT[su.side]));
const TEAM_C = [new THREE.Color(...RED), new THREE.Color(...BLUE)];

// ---------- phát lại ----------
function sample(id, t) {
  const f = clamp(t / DT, 0, N - 1.001), i = Math.floor(f), w = f - i, o0 = (i * NU + id) * 5, o1 = o0 + NU * 5;
  const x0 = rec[o0], z0 = rec[o0 + 1], x1 = rec[o1], z1 = rec[o1 + 1], st = rec[o0 + 3], st1 = rec[o1 + 3];
  return { x: lerp(x0, x1, w), z: lerp(z0, z1, w), yaw: rec[o0 + 2] + angDiff(rec[o1 + 2], rec[o0 + 2]) * w, st, aux: st === st1 && Math.abs(rec[o1 + 4] - rec[o0 + 4]) < 0.5 ? lerp(rec[o0 + 4], rec[o1 + 4], w) : rec[o0 + 4], v: Math.hypot(x1 - x0, z1 - z0) / DT };
}
const hash01 = id => ((id * 2654435761) >>> 0) % 1000 / 1000;
const _M = new THREE.Matrix4(), _M2 = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = V3(), _S = V3();
function compose(x, y, z, yaw, rx, rz, s) { _E.set(rx, yaw, rz, 'YXZ'); _Q.setFromEuler(_E); _P.set(x, y, z); _S.set(s, s, s); return _M.compose(_P, _Q, _S); }
// đứng yên mà bị đẩy > 1 m/s -> bước chân (không trượt)
const modeOf = s => s.st === ST.RUN ? 'Run' : s.st === ST.WALK || (s.st === ST.IDLE && s.v > 1) ? 'Walk' : 'Idle';
const rideAtk = s => s.st === ST.RUN && s.aux >= 1 && s.aux < 2;   // đâm giáo khi đang phi (truy kích)
const frameOf = (set, mode, t, off, rate = 1) => { const F = set[mode].geos.length, d = set[mode].dur || 1; return Math.floor(((t * rate / d + off) % 1 + 1) % 1 * F) % F; };
function fallRot(id, age) { const k = ease(clamp(age / 0.7)), h = hash01(id), fwd = h < 0.45 ? 1 : -1; return { rx: fwd * k * PI / 2, rz: (h * 7 % 1 - 0.5) * 0.9 * k, dy: (h - 0.5) * 0.8 * k, lift: 0.14 * k }; }
// ---- cung thủ: bin góc ngẩng, biến thể cá nhân, chọn khung theo pha, khung tháo cung ----
const AIMSET = [BK[0].ARC.Aim, BK[1].ARC.Aim];
const binIdx = (side, th) => { const B = AIMSET[side].bins; let k = 0; for (let i = 1; i < B.length; i++) if (Math.abs(B[i] - th) < Math.abs(B[k] - th)) k = i; return k; };
const hash02 = id => ((id * 2246822519 + 3266489917) >>> 0) % 1000 / 1000;
function arcVar(su, t) { const i = Math.round(clamp(t / DT, 0, N - 1)), th = aimP[i * NU + su.id], B = AIMSET[su.side].bins, h = hash01(su.id), h2 = hash02(su.id);
  let k = binIdx(su.side, th); if (h < 0.2) k = clamp(k + (h < 0.1 ? -1 : 1), 0, B.length - 1);
  return { bin: B[k], dyaw: h2 < 0.2 ? (h2 / 0.2 * 2 - 1) * 3 * PI / 180 : 0, th }; }
// thời điểm nhả của từng cung thủ (từ mô phỏng) -> khoá pha quanh lúc nhả để tên trên dây và tên bay khớp nhau
const RELS = new Map(); for (const a of arrows) { let r = RELS.get(a.src); if (!r) RELS.set(a.src, r = []); r.push(a.t0); } for (const r of RELS.values()) r.sort((a, b) => a - b);
function arcFrame(su, t, ph, bin) {
  const r = RELS.get(su.id); if (r) { let lo = 0, hi = r.length; while (lo < hi) { const m = (lo + hi) >> 1; if (r[m] <= t) lo = m + 1; else hi = m; } const prev = lo > 0 ? r[lo - 1] : -9, next = lo < r.length ? r[lo] : 1e9;
    if (ph >= REL_PH && next - t < 0.25 && t - prev > 0.3) ph = REL_PH - 0.005; else if (ph < REL_PH && t - prev < 0.12) ph = REL_PH + 0.002; }
  const L = AIMSET[su.side].sel[bin]; let k = 0; while (k + 1 < L.length && L[k + 1][0] <= ph) k++; return L[k][1]; }
// đoạn AIM của từng cung thủ: 0.4 s đầu / 0.4 s sau khi thôi giương phát 2 khung tháo/đeo cung
const AIMSEG = new Map(); for (const su of U) { if (su.type !== 'arc') continue; const L = []; let st = -1; for (let i = 0; i < N; i++) { const a = rec[(i * NU + su.id) * 5 + 3] === ST.AIM; if (a && st < 0) st = i; if (!a && st >= 0) { L.push([st * DT, i * DT]); st = -1; } } if (st >= 0) L.push([st * DT, 1e9]); AIMSEG.set(su.id, L); }
function arcTrans(id, t, st) { if (st === ST.DEAD) return -1; const L = AIMSEG.get(id), A = AIMSET[U[id].side];
  for (const [a, b] of L) { if (t >= a && t < a + 0.4 && st === ST.AIM) return t < a + 0.2 ? A.T1 : A.T2; if (t >= b && t < b + 0.4 && st !== ST.AIM) return t < b + 0.2 ? A.T2 : A.T1; } return -1; }
function renderUnits(t, dt) {
  for (const p of ALLP) p.begin();
  for (const su of U) {
    const s = sample(su.id, t), col = WHITE, PP = PS[su.side], P_SP = PP.SP, P_AR = PP.AR, P_RI = PP.RI, P_HO = PP.HO, dead = s.st === ST.DEAD, off = hash01(su.id), gy = su.y0 !== undefined ? su.y0 : G(s.x, s.z);
    if (su.type === 'inf' || su.type === 'arc') {
      const SET = su.type === 'inf' ? SPEAR : ARC, P = su.type === 'inf' ? P_SP : P_AR;
      if (dead) { const f = fallRot(su.id, s.aux); P.Idle.add(0, compose(s.x, gy + f.lift, s.z, s.yaw + f.dy, f.rx, f.rz, 1), col); continue; }
      if (su.type === 'inf' && s.st === ST.ATK) { P.Atk.add(Math.min(7, Math.floor(s.aux * 8)), compose(s.x, gy, s.z, s.yaw, 0, 0, 1), col); continue; }
      if (su.type === 'arc') { const tf = arcTrans(su.id, t, s.st); if (tf >= 0) { P.Aim.add(tf, compose(s.x, gy, s.z, s.yaw, 0, 0, 1), col); continue; }
        if (s.st === ST.AIM) { const v = arcVar(su, t), f = arcFrame(su, t, s.aux, v.bin); P.Aim.add(f, compose(s.x, gy, s.z, s.yaw + v.dyaw, 0, 0, 1), col); continue; } }
      const m = modeOf(s); P[m].add(frameOf(SET, m, t, off, m === 'Run' ? 1.15 : 1), compose(s.x, gy, s.z, s.yaw, 0, 0, 1), col);
    } else if (su.type === 'cav') {
      if (!dead) {
        const m = modeOf(s), hf = frameOf(HORSE, m, t, off, m === 'Run' ? 1.2 : 1); P_HO[m].add(hf, compose(s.x, gy, s.z, s.yaw, 0, 0, HS_CAV), col);
        const bob = m === 'Run' ? Math.sin((hf / FR.Run) * PI * 4) * 0.06 : m === 'Walk' ? Math.sin((hf / FR.Walk) * PI * 4) * 0.03 : 0;
        const RN = P_RI.Sit.meshes.length - 1, rf = s.st === ST.ATK ? 1 + Math.min(RN - 1, Math.floor(s.aux * RN)) : rideAtk(s) ? 1 + Math.min(RN - 1, Math.floor((s.aux - 1) * RN)) : 0;
        _M2.copy(compose(s.x, gy, s.z, s.yaw, 0, 0, 1)).multiply(new THREE.Matrix4().compose(V3(0, 0.9 + bob, -0.1), new THREE.Quaternion(), V3(0.92, 0.92, 0.92)));
        P_RI.Sit.add(rf, _M2, col);
      } else {
        const age = s.aux, run = Math.max(0, age - 0.4), dz = su.side === 0 ? -1 : 1, dx = (su.id % 3 - 1) * 0.35, L = Math.hypot(dx, dz), d = Math.min(run, 9) * 7.5;
        if (su.horseDown) {   // ngựa trúng tên: khuỵu chân trước, đổ nghiêng sang một bên theo đà; kỵ sĩ văng về phía trước
          const k = ease(clamp(age / 0.9)), sd = su.id % 2 ? 1 : -1, fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), slide = 1.4 * k, hx = s.x + fx * slide, hz = s.z + fz * slide;
          const pitch = Math.sin(clamp(age / 0.9) * PI) * 0.35;   // chúi đầu xuống lúc ngã
          P_HO.Idle.add(0, compose(hx, G(hx, hz) + 0.36 * k, hz, s.yaw, pitch, sd * k * PI * 0.47, HS_CAV), col);
          const kr = ease(clamp((age - 0.15) / 0.7)), rx = s.x + fx * (1.2 + 2.2 * kr) - fz * sd * 0.6, rz = s.z + fz * (1.2 + 2.2 * kr) + fx * sd * 0.6, f = fallRot(su.id, age);
          P_SP.Idle.add(0, compose(rx, G(rx, rz) + 0.9 * (1 - kr) + f.lift, rz, s.yaw + f.dy, kr * PI / 2, f.rz, 0.92), col);
        } else {
        if (run < 9) { const wx = s.x + dx / L * d, wz = s.z + dz / L * d, m = run > 0 ? 'Run' : 'Idle'; P_HO[m].add(frameOf(HORSE, m, t, off, 1.2), compose(wx, G(wx, wz), wz, Math.atan2(dx, dz), 0, 0, HS_CAV), col); }
        const f = fallRot(su.id, age), side = su.id % 2 ? 1 : -1, lx = s.x + Math.cos(s.yaw) * side * 1.1, lz = s.z - Math.sin(s.yaw) * side * 1.1;
        P_SP.Idle.add(0, compose(lx, G(lx, lz) + f.lift, lz, s.yaw + f.dy, f.rx, f.rz, 0.92), col); }
      }
    } else {
      const c = CHR.get(su.id), m = dead ? 'Idle' : modeOf(s);
      c.root.position.set(s.x, gy, s.z); c.root.rotation.set(0, s.yaw, 0); c.root.updateMatrixWorld(true);
      const ht = t * (m === 'Run' ? 1.2 : 1) + off * 3;
      const hk = dead && su.horseDown ? ease(clamp(s.aux / 0.9)) : 0;   // ngựa kéo xe trúng tên: cả cặp ngựa quỵ xuống, xe chúi về trước
      c.horses.forEach((h, j) => { for (const k in h.act) h.act[k].setEffectiveWeight(k === m ? 1 : 0); h.mx.setTime(hk > 0 ? 0 : ht); h.h.updateMatrixWorld(true); steadyHorseHead({ obj: h.h }, 0.25);
        const sd = j ? 1 : -1; h.g.rotation.set(Math.sin(clamp(s.aux / 0.9) * PI) * 0.3 * (hk > 0 ? 1 : 0), 0, sd * hk * PI * 0.46); h.g.position.y = 0.36 * hk; h.g.position.x = sd * (0.55 + 0.35 * hk); });
      if (hk > 0) { c.root.rotation.set(hk * 0.12, s.yaw, 0); c.root.updateMatrixWorld(true); }
      if (!dead) for (const w of c.wheels) w.rotation.x += s.v * dt / 0.675;
      for (const [b, q, p] of c.rest) { b.quaternion.copy(q); b.position.copy(p); }
      if (!dead) { c.obj.position.set(0, 0.68, -0.15); c.obj.rotation.set(0, 0, 0); c.root.updateMatrixWorld(true); applySpearPose(c, s.st === ST.ATK ? spearPhase(s.aux) : rideAtk(s) ? spearPhase(s.aux - 1) : SRES.guard); steadyHead(c, 0.3); }
      else { const k = ease(clamp(s.aux / 0.7)), sd = su.id % 2 ? 1 : -1; c.obj.position.set(sd * 1.3 * k, 0.68 * (1 - k) + 0.15 * k, -0.4); c.obj.rotation.set(-k * PI / 2, 0, sd * k * 0.3); }
    }
  }
  for (const p of ALLP) p.end();
}
// ---- tên bay: đạn đạo g = 9.8 từ khấc tên trên dây (điểm neo của khung giữ ngắm) tới điểm rơi; tên trượt cắm đất tới hết phim ----
const G_ACC = 9.8, AR_CAP = 900, STUCK_CAP = 3000;
const arrowMesh = new THREE.InstancedMesh(ARROW_GEO, ARROW_MAT, AR_CAP); arrowMesh.frustumCulled = false; arrowMesh.count = 0; scene.add(arrowMesh);
const stuckMesh = new THREE.InstancedMesh(ARROW_GEO, ARROW_MAT, STUCK_CAP); stuckMesh.frustumCulled = false; stuckMesh.count = 0; scene.add(stuckMesh);
arrows.sort((a, b) => a.t0 - b.t0);
const _d = V3(), _p0 = V3(), _s1 = V3(1, 1, 1), _hv = V3();
const hashA = (i, k) => hash(i * 7 + 3, k * 13 + 1);
function nockWorld(a) { const su = U[a.src], s = sample(a.src, a.t0), v = arcVar(su, a.t0), an = AIMSET[su.side].anchor[v.bin], gy = su.y0 !== undefined ? su.y0 : G(s.x, s.z);
  return V3(...an.N).applyAxisAngle(UPV, s.yaw + v.dyaw).add(V3(s.x, gy, s.z)); }
for (const [i, a] of arrows.entries()) {
  const P0 = nockWorld(a), hit = a.hit >= 0, th = a.th * PI / 180, tanT = Math.tan(th);
  let P1, T;
  if (hit) { let d = sample(a.hit, a.t1); T = a.T; for (let it = 0; it < 3; it++) { const Dh = Math.hypot(d.x - P0.x, d.z - P0.z), q = Dh * tanT - (G(d.x, d.z) + 1.2 - P0.y); if (q > 0) T = Math.sqrt(2 * q / G_ACC); d = sample(a.hit, a.t0 + T); } const vx = Math.hypot(d.x - P0.x, d.z - P0.z) / T, vy = (G(d.x, d.z) + 1.2 - P0.y + 0.5 * G_ACC * T * T) / T - G_ACC * T, L = Math.hypot(vx, vy);
    P1 = V3(d.x, G(d.x, d.z) + 1.2, d.z); _hv.set(d.x - P0.x, 0, d.z - P0.z).normalize(); P1.addScaledVector(_hv, -ARROW_L * vx / L).y -= ARROW_L * vy / L; }
  else { const gx = a.px, gz = a.pz, gyy = G(gx, gz); let dir = V3(0, -1, 0); P1 = V3(gx, gyy, gz); T = a.T;
    for (let it = 0; it < 3; it++) { const tail = V3(gx, gyy, gz).addScaledVector(dir, -(ARROW_L - 0.25)), Dh = Math.hypot(tail.x - P0.x, tail.z - P0.z), q = Dh * tanT - (tail.y - P0.y); T = q > 0 ? Math.sqrt(2 * q / G_ACC) : a.T;
      const vx = Dh / T, vy = Dh * tanT / T - G_ACC * T; _hv.set(tail.x - P0.x, 0, tail.z - P0.z).normalize(); dir = _hv.clone().multiplyScalar(vx).add(V3(0, vy, 0)).normalize(); P1 = tail; } }
  const H = V3(P1.x - P0.x, 0, P1.z - P0.z), vy0 = (P1.y - P0.y + 0.5 * G_ACC * T * T) / T;
  a.r = { P0, H, vy0, T, hit };
}
function arrowAt(a, tau, M) { const r = a.r, u = tau / r.T; _p0.set(r.P0.x + r.H.x * u, r.P0.y + r.vy0 * tau - 0.5 * G_ACC * tau * tau, r.P0.z + r.H.z * u); _d.set(r.H.x / r.T, r.vy0 - G_ACC * tau, r.H.z / r.T).normalize(); _Q.setFromUnitVectors(ZP, _d); return M.compose(_p0, _Q, _s1); }
function renderArrows(t) {
  let k = 0, ks = 0;
  for (const a of arrows) {
    if (a.t0 > t) break; const tau = t - a.t0;
    if (tau < a.r.T) { if (k < AR_CAP) arrowMesh.setMatrixAt(k++, arrowAt(a, tau, _M)); }
    else if (!a.r.hit && ks < STUCK_CAP) stuckMesh.setMatrixAt(ks++, arrowAt(a, a.r.T, _M));
  }
  arrowMesh.count = k; arrowMesh.instanceMatrix.needsUpdate = true; stuckMesh.count = ks; stuckMesh.instanceMatrix.needsUpdate = true;
}
// kiểm tra: g ngầm định (sai phân bậc 2), góc tiếp tuyến tại u=0 so với θ, khoảng cách đuôi tên tới điểm neo
window.__arrowCheck = () => { let gmax = 0, amax = 0, n = 0; const M = new THREE.Matrix4(), p = V3(), y = []; for (const a of arrows) { const r = a.r, h = r.T / 8; y.length = 0;
    for (const tau of [r.T * 0.25, r.T * 0.25 + h, r.T * 0.25 + 2 * h]) { arrowAt(a, tau, M); p.setFromMatrixPosition(M); y.push(p.y); } gmax = Math.max(gmax, Math.abs(-(y[2] - 2 * y[1] + y[0]) / (h * h) - G_ACC));
    const ang = Math.atan2(r.vy0, Math.hypot(r.H.x, r.H.z) / r.T) * 180 / PI; amax = Math.max(amax, Math.abs(ang - a.th)); n++; }
  return { n, gmax, angMaxDeg: amax, hits: arrows.filter(a => a.r.hit).length }; };
function renderGates(t) { const k = sm(GATE_OPEN_T - 1, GATE_OPEN_T + 5, t); for (const d of doors) { d.l.rotation.y = k * 1.5; d.r.rotation.y = -k * 1.5; } }

// ---------- camera, phụ đề ----------
const cr = (a, b, c, d, u) => 0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
function keyed(keys, t) { const n = keys.length; if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let k = 0; while (keys[k + 1][0] < t) k++; const u = (t - keys[k][0]) / (keys[k + 1][0] - keys[k][0]), P0 = keys[Math.max(0, k - 1)], P1 = keys[k], P2 = keys[k + 1], P3 = keys[Math.min(n - 1, k + 2)];
  return P1.slice(1).map((_, j) => cr(P0[j + 1], P1[j + 1], P2[j + 1], P3[j + 1], u)); }
const cenCache = new Map();
const cen0 = (name, pred, k) => { const key = name + k; if (cenCache.has(key)) return cenCache.get(key); let sx = 0, sz = 0, c = 0; for (const u of U) { if (!pred(u)) continue; const s = sample(u.id, k / 2); if (s.st === ST.DEAD) continue; sx += s.x; sz += s.z; c++; } const r = c ? [sx / c, sz / c] : [0, 0]; cenCache.set(key, r); return r; };
// tâm nhóm quân, nội suy mượt giữa các mốc 0.5 s (camera không giật bậc thang)
const cen = (name, pred, t) => { const k = Math.floor(t * 2), w = t * 2 - k, P = [-1, 0, 1, 2].map(j => cen0(name, pred, k + j)); return [0, 1].map(i => cr(P[0][i], P[1][i], P[2][i], P[3][i], w)); };
const defInf = u => u.side === 0 && u.type === 'inf', besInf = u => u.side === 1 && u.type === 'inf';
const RT = S.routT;
// ===== kịch bản camera (cắt thẳng giữa các shot; chỉ fade-in đầu phim, fade-out cuối phim) =====
const kf = (a, b, A, B) => t => keyed([[a, ...A], [b, ...B]], t);
const defArc = u => u.side === 0 && u.type === 'arc' && !u.fixed, defChr = u => u.side === 0 && u.type === 'chr';
const defCavL = u => u.side === 0 && u.type === 'cav' && u.gate === 0, defMnt = u => u.side === 0 && (u.type === 'cav' || u.type === 'chr');
const E = T_END;
const SHOTS = [
  // HỒI I — xuất thành
  { a: 0, b: 6.5, f: kf(0, 6.5, [0, 60, 150, 0, 4, -60, 48], [0, 40, 112, 0, 4, -62, 48]) },
  { a: 6.5, b: 12, f: kf(6.5, 12, [9, 2.2, -37, 0, 9, -72, 50], [4, 2.4, -40, 0, 9, -72, 50]) },
  { a: 12, b: 19, f: kf(12, 19, [16, 6, -112, 0, 2, -74, 50], [10, 5, -104, 0, 2, -74, 50]) },
  { a: 19, b: 26, f: kf(19, 26, [-18, 2.8, -38, 0, 2, -62, 48], [10, 4, -34, 0, 2, -62, 48]) },
  { a: 26, b: 33, f: kf(26, 33, [0, 19, -64, 0, 1, -20, 46], [0, 17, -58, 0, 1, 10, 46]) },
  { a: 33, b: 41, f: kf(33, 41, [30, 3, -40, 0, 2, -50, 45], [22, 3, -36, -5, 2, -46, 45]) },
  { a: 41, b: 49, f: kf(41, 49, [-85, 9, -24, 0, 2, -22, 40], [-70, 10, -14, 0, 2, -22, 40]) },
  // HỒI II — đối trận
  { a: 49, b: 54, f: kf(49, 54, [0, 70, -95, 0, 0, -4, 46], [0, 62, -80, 0, 0, 6, 46]) },
  { a: 54, b: 58, f: t => { const c = cen('arc', defArc, t); return keyed([[54, c[0] - 14, 2.4, c[1] + 2, c[0] + 6, 1.8, c[1] + 8, 50], [58, c[0] - 12, 2.2, c[1] + 4, c[0] + 7, 1.8, c[1] + 10, 50]], t); } },
  { a: 58, b: 62, f: kf(58, 62, [0, 7, 58, 0, 4, -40, 45], [0, 6, 52, 0, 4, -40, 45]) },
  { a: 62, b: 66, f: t => { const c = cen('rch', defChr, t); return keyed([[62, 40, 2.6, c[1] - 6, c[0], 1.4, c[1] + 6, 50], [66, 38, 3.2, c[1] - 2, c[0] - 4, 1.4, c[1] + 6, 50]], t); } },
  { a: 66, b: 73, f: t => { const c = cen('di', defInf, t); return keyed([[66, c[0] + 7, 4.5, c[1] - 16, c[0], 1.5, c[1] + 22, 50], [73, c[0] + 5, 5, c[1] - 13, c[0], 1.5, c[1] + 18, 50]], t); } },
  { a: 73, b: 80, f: t => { const c = cen('dcL', defCavL, t); return keyed([[73, c[0] - 20, 3.2, c[1] - 12, c[0] + 4, 1.6, c[1] + 6, 42], [80, c[0] - 15, 3.4, c[1] - 6, c[0] + 4, 1.6, c[1] + 6, 42]], t); } },
  // HỒI III — giáp lá cà, tan vỡ, truy kích, khải hoàn
  { a: 80, b: RT + 1, f: t => { const c = cen('bi', besInf, t); return keyed([[80, c[0] + 30, 7, c[1] - 22, c[0], 1, c[1], 40], [RT + 1, c[0] + 24, 6, c[1] - 16, c[0], 1, c[1], 40]], t); } },
  { a: RT + 1, b: RT + 5, f: t => { const c = cen('di', defInf, t); return keyed([[RT + 1, c[0] + 8, 9, c[1] - 18, c[0], 1, c[1] + 30, 46], [RT + 5, c[0] + 10, 11, c[1] - 20, c[0], 1, c[1] + 34, 46]], t); } },
  { a: RT + 5, b: RT + 12, f: t => { const c = cen('dm', defMnt, t); return keyed([[RT + 5, c[0] + 30, 6, c[1] - 14, c[0], 1, c[1] + 8, 46], [RT + 12, c[0] + 26, 7, c[1] - 6, c[0], 1, c[1] + 4, 46]], t); } },
  { a: RT + 12, b: E - 8, f: kf(RT + 12, E - 8, [-46, 16, 34, 0, 2, -24, 46], [-26, 18, 26, 0, 2, -30, 46]) },
  { a: E - 8, b: E + 1, f: kf(E - 8, E, [0, 7, 28, 0, 6, -60, 46], [0, 30, 30, 0, 4, -70, 46]) },
];
const CAPS = [
  [6.8, 11.8, 'Ngọ Môn mở cửa', 'Cửa giữa và hai cửa Dịch Môn đồng loạt mở.'],
  [12.3, 25.5, 'Xuất thành', 'Chiến xa đi đầu, kỵ binh ra hai cửa bên, bộ binh theo sau.'],
  [26.3, 40.5, 'Vượt hào', 'Ba cầu đá là lối duy nhất qua hào nước.'],
  [41.3, 53.5, 'Dàn trận', 'Quân thủ thành bày trận trước tường, đối mặt quân vây.'],
  [54.3, 61.5, 'Mưa tên', 'Cung thủ trên thành và dưới trận bắn áp chế.'],
  [62.3, 65.6, 'Chiến xa xung phong', 'Mười chiến xa lao qua khoảng trống, đâm thẳng vào hàng địch.'],
  [66.3, 72.5, 'Tiến quân', 'Bộ binh giáo tiến lên, giữ vững hàng lối.'],
  [73.3, 79.5, 'Kỵ binh thọc sườn', 'Kỵ binh hai cánh đánh vào sườn đội hình địch.'],
  [80.3, Math.max(82.3, RT + 0.6), 'Giáp lá cà', 'Hai bên giáp chiến ngay trước cổng thành.'],
  [RT + 1.3, RT + 4.6, 'Quân vây thành tan vỡ', 'Quân giáp xanh bỏ trận, tháo chạy về phía nam.'],
  [RT + 5.3, RT + 11.6, 'Truy kích', 'Kỵ binh và chiến xa đuổi theo, truy sát quân tháo chạy.'],
  [RT + 12.3, E - 8.5, 'Thu quân', 'Quân thủ thành rút về, chỉnh đốn hàng ngũ.'],
];
const capEl = document.getElementById('cap'), titleEl = document.getElementById('title'), fadeEl = document.getElementById('fade');
const T_TITLE_END = E - 8;
function overlays(t) {
  const c = CAPS.find(c => t >= c[0] && t < c[1]); capEl.innerHTML = c ? `<b>${c[2]}</b>${c[3]}` : ''; capEl.style.opacity = c ? Math.min(1, (t - c[0]) / 0.5, (c[1] - t) / 0.5).toFixed(2) : 0;
  if (t >= 0.3 && t < 5.5) { titleEl.innerHTML = '<h1>THỦ THÀNH XUẤT TRẬN</h1><h2>500 quân thủ thành · giáp đỏ — 500 quân vây thành · giáp xanh</h2>'; titleEl.style.opacity = Math.min(1, (t - 0.3) / 0.7, (5.5 - t) / 0.8).toFixed(2); }
  else if (t >= T_TITLE_END) { titleEl.innerHTML = '<h1>GIẢI VÂY HOÀNG THÀNH</h1><h2>Mở cổng xuất trận · phá tan vòng vây</h2>'; titleEl.style.opacity = Math.min(1, (t - T_TITLE_END) / 1.5).toFixed(2); }
  else titleEl.style.opacity = 0;
  let f = 0; if (t < 0.5) f = 1 - t / 0.5; if (t > T_END - 1) f = Math.max(f, Math.min(1, t - (T_END - 1)));
  fadeEl.style.opacity = f.toFixed(2);
}
let camMode = CAP || !Q.has('free') ? 'script' : 'free';
function setCamera(t) { if (camMode !== 'script') return; const sh = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1], k = sh.f(t); camera.position.set(k[0], k[1], k[2]); camera.lookAt(k[3], k[4], k[5]); if (camera.fov !== k[6]) { camera.fov = k[6]; camera.updateProjectionMatrix(); } }
const cdEl = document.getElementById('cd'), cbEl = document.getElementById('cb');
function counts(t) { const i = Math.round(clamp(t / DT, 0, N - 1)); const d = [0, 0], tt = [0, 0]; for (const u of U) { tt[u.side]++; if (rec[(i * NU + u.id) * 5 + 3] === ST.DEAD) d[u.side]++; } if (cdEl) { cdEl.textContent = `${tt[0] - d[0]}/${tt[0]}`; cbEl.textContent = `${tt[1] - d[1]}/${tt[1]}`; } }
let curT = -1;
function update(t) { const dt = curT < 0 ? DT : clamp(Math.abs(t - curT), 0, 0.1) || DT; curT = t; renderGates(t); renderUnits(t, dt); renderArrows(t); tickFlags(t); setCamera(t); overlays(t); counts(t); renderer.render(scene, camera); }
window.__setTime = t => { update(t); return t; }; window.__sample = (id, t) => sample(id, t); window.__view = (t, p, l, fov = 45) => { camMode = 'fixed'; update(t); camera.position.set(...p); camera.lookAt(...l); camera.fov = fov; camera.updateProjectionMatrix(); renderer.render(scene, camera); return t; }; window.__arcAt = (id, t) => { const su = U[id], s = sample(id, t), gy = su.y0 !== undefined ? su.y0 : G(s.x, s.z), tf = arcTrans(id, t, s.st); if (tf >= 0) return { f: tf, x: s.x, y: gy, z: s.z, yaw: s.yaw, st: s.st }; if (s.st !== ST.AIM) return { f: -1, st: s.st, x: s.x, y: gy, z: s.z, yaw: s.yaw }; const v = arcVar(su, t); return { f: arcFrame(su, t, s.aux, v.bin), bin: v.bin, x: s.x, y: gy, z: s.z, yaw: s.yaw + v.dyaw, st: s.st, ph: s.aux }; }; window.__T = T_END; window.__stats = S.stats; window.__routT = S.routT;

// ---------- điều khiển ----------
document.getElementById('seek').max = T_END;
if (!CAP) {
  let t = Q.has('t') ? +Q.get('t') : 0, playing = true, speed = 1, last = performance.now();
  const play = document.getElementById('play'), seek = document.getElementById('seek'), clock = document.getElementById('clock'), camB = document.getElementById('cam'), spd = document.getElementById('spd');
  play.onclick = () => { playing = !playing; play.textContent = playing ? '⏸' : '▶'; }; document.getElementById('rst').onclick = () => { t = 0; };
  seek.oninput = () => { t = +seek.value; };
  spd.onclick = () => { speed = speed === 1 ? 0.4 : speed === 0.4 ? 2 : 1; spd.textContent = '×' + speed; };
  const FREEVIEWS = { 'Toàn cảnh': [[0, 90, 140], [0, 0, -20]], 'Ngọ Môn': [[0, 16, -22], [0, 7, -72]], 'Từ trên cao': [[0, 190, 10], [0, 0, -20]], 'Cánh trái': [[-110, 14, -10], [0, 2, -10]] };
  for (const [k, v] of Object.entries(FREEVIEWS)) { const b = document.createElement('button'); b.textContent = k; b.onclick = () => { camMode = 'free'; controls.enabled = true; camB.textContent = 'Camera: tự do'; camera.position.set(...v[0]); controls.target.set(...v[1]); camera.fov = 45; camera.updateProjectionMatrix(); }; document.getElementById('viewrow').appendChild(b); }
  camB.onclick = () => { camMode = camMode === 'script' ? 'free' : 'script'; controls.enabled = camMode === 'free'; camB.textContent = camMode === 'free' ? 'Camera: tự do' : 'Camera: kịch bản'; if (camMode === 'free') controls.target.copy(camera.getWorldDirection(V3()).multiplyScalar(30).add(camera.position)); };
  if (Q.has('cam')) { const c = Q.get('cam').split(',').map(Number); camMode = 'free'; controls.enabled = true; camera.position.set(c[0], c[1], c[2]); controls.target.set(c[3], c[4], c[5]); camB.textContent = 'Camera: tự do'; }
  if (Q.get('ui') === '0') document.getElementById('ui').style.display = 'none';
  document.getElementById('load').remove(); window.__ready = true;
  (function loop(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; if (playing) { t += dt * speed; if (t > T_END) t = 0; } update(t); if (camMode === 'free') controls.update(); seek.value = t; clock.textContent = t.toFixed(1) + ' s'; requestAnimationFrame(loop); })(performance.now());
} else { document.getElementById('load').remove(); window.__ready = true; update(0); }
