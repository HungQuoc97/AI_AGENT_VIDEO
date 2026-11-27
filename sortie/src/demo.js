// DEMO từng hoạt cảnh "Thủ thành xuất trận – Tử sĩ phá vây" (chưa ghép vào trận chính). Chọn cảnh: demo.html#demo=N (1..6)
// Dùng lại cảnh Hoàng thành + hàm nướng tư thế/IK trong world.js; mọi chuyển động là hàm thuần của thời gian (tua được, tất định).
import './demo-pre.js';
import * as THREE from 'three';
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { makeFlag, tickFlags, SOAI, DRUM, Q, CAP, PI, V3, clamp, lerp, sm, ease, rng, say, renderer, scene, camera, controls, G, LIB, shadows, inst, clip, place, RED, BLUE, tintSel, bonesOf, armLens, poseAt, riderLegs, HORSE_S, ikArm, setWorldQuat, basisQuat, steadyHorseHead, doors, TREBS, bakeAll, bakeClip, setBakeTint, tmpU, Pool, WHITE, ARROW_GEO, ARROW_MAT, ARROW_L, UPV, ZP, FR, steadyHead, dampTwist, boxG, MB, MS, bakeGeo } from './world.js';
import { WZ, WALL_H, NM_H, WING_Z, REL, crenelX, MOAT_RECTS } from './sim.js';
const T_LOAD0 = performance.now();
const DEMO = +(Q.get('demo') ?? 1);
const HS = HORSE_S / 0.85, GACC = 9.8;
const hsh = (a, b = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + 1013904223; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = V3(), _S = V3();
function compose(x, y, z, yaw, rx = 0, rz = 0, s = 1) { _E.set(rx, yaw, rz, 'YXZ'); _Q.setFromEuler(_E); _P.set(x, y, z); _S.set(s, s, s); return _M.compose(_P, _Q, _S); }
const angWrap = a => { a = (a + PI) % (2 * PI); if (a < 0) a += 2 * PI; return a - PI; };
const lerpA = (a, b, u) => a + angWrap(b - a) * u;

// ================= TÊN TƯỚNG (TẠM — chờ duyệt) =================
const NAMES = { redLord: 'Đoàn Kiên', redVan: 'Lăng Liệt', blueLord: 'Hách Liên Bá', blueDuel: 'Đồ Hổ' };

// ================= ĐỊA HÌNH PHỤ: GÒ CAO sau trận xanh =================
const HILL = { x: 0, z: 62, r: 15, h: 4.2 };
const hillY = (x, z) => { const r = Math.hypot(x - HILL.x, z - HILL.z) / HILL.r; return r < 1 ? HILL.h * Math.cos(r * PI / 2) ** 2 : 0; };
const GY = (x, z) => G(x, z) + hillY(x, z);
function addHill() {
  const g = new THREE.PlaneGeometry(HILL.r * 2.2, HILL.r * 2.2, 44, 44); g.rotateX(-PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + HILL.x, z = p.getZ(i) + HILL.z, h = hillY(x, z); p.setY(i, G(x, z) + h - (h > 0 ? 0 : 0.05)); c.set(0x7a9a48).lerp(new THREE.Color(0x8a7a52), clamp(1 - h / 1.2)).offsetHSL(0, 0, (hsh(i, 3) - 0.5) * 0.05); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })); m.position.set(HILL.x, 0.02, HILL.z); m.receiveShadow = true; scene.add(m);
}

// ================= BINH KHÍ DÀI tự dựng (cán theo +y, gốc cán ở y=0) =================
function vcol(g, hex) { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const WMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.35 });
function weaponGeo(kind) {
  const P = [], cyl = (r1, r2, L, y, hex, seg = 8) => { const g = new THREE.CylinderGeometry(r1, r2, L, seg); g.translate(0, y + L / 2, 0); P.push(vcol(g, hex)); };
  if (kind === 'dao') {   // đại đao (yển nguyệt đao): cán 2.45 m, lưỡi cong 0.75 m, tua đỏ
    cyl(0.03, 0.035, 0.12, 0, 0xc8a050); cyl(0.024, 0.027, 2.35, 0.1, 0x5a2416); cyl(0.04, 0.04, 0.1, 2.42, 0xc8a050);
    const s = new THREE.Shape(); s.moveTo(-0.03, 0); s.lineTo(0.05, 0); s.quadraticCurveTo(0.2, 0.35, 0.1, 0.78); s.quadraticCurveTo(0.02, 0.5, -0.04, 0.42); s.lineTo(-0.1, 0.35); s.lineTo(-0.03, 0.22); s.lineTo(-0.03, 0);
    const b = new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: false }); b.translate(0, 2.5, -0.008); b.rotateY(-PI / 2); P.push(vcol(b, 0xd8dcdf));
    const t = new THREE.ConeGeometry(0.07, 0.3, 8); t.rotateX(PI); t.translate(0, 2.38, 0); P.push(vcol(t, 0xb01810));
  } else {   // thương: cán 2.8 m, mũi lá 0.32 m, tua đỏ
    cyl(0.028, 0.03, 0.1, 0, 0x404040); cyl(0.022, 0.026, 2.75, 0.08, 0x3a2a1a); cyl(0.032, 0.025, 0.08, 2.8, 0xc8a050);
    const h = new THREE.ConeGeometry(0.045, 0.34, 4); h.scale(1, 1, 0.35); h.translate(0, 2.88 + 0.17, 0); P.push(vcol(h, 0xd8dcdf));
    const t = new THREE.ConeGeometry(0.09, 0.26, 10); t.rotateX(PI); t.translate(0, 2.76, 0); P.push(vcol(t, 0xb01810));
  }
  return mergeGeometries(P);
}
const WLEN = { dao: 3.28, spear: 3.05 };

// ================= NHÂN VẬT SỐNG (khung xương, tư thế đặt mỗi khung) =================
function tintGeneral(o, side) {
  o.traverse(m => { if (!m.isMesh) return; m.material = m.material.clone(); const n = m.name + ' ' + (m.parent ? m.parent.name : '');
    if (/armour/.test(n)) m.material.color.setRGB(...(side ? [0.55, 0.75, 1.35] : [1.3, 0.55, 0.45]));
    else if (/helmet/.test(n)) m.material.color.setRGB(...(side ? [0.7, 0.85, 1.25] : [1.15, 0.8, 0.7]));
    else if (/cape|scarf/.test(n)) { if (side) { m.material.vertexColors = false; m.material.color.set(/cape/.test(n) ? 0x2c4f9e : 0x3a64b8); } } }); }
function makeActor(key, opts = {}) {
  const a = { key, root: new THREE.Group() }; a.obj = SU.clone(LIB[key].scene); shadows(a.obj);
  if (opts.general !== undefined) tintGeneral(a.obj, opts.general); else if (opts.rgb) tintSel(a.obj, opts.rgb);
  a.root.add(a.obj); scene.add(a.root); a.bone = bonesOf(a.obj); a.mx = new THREE.AnimationMixer(a.obj);
  a.cl = { Idle: clip(key, 'Idle'), Walk: clip(key, 'Walk'), Run: clip(key, 'Run') };
  poseAt(a, a.cl.Idle, 0.3); a.root.updateMatrixWorld(true); armLens(a); a.rider = a.obj; a.rb = a.bone;
  if (opts.hideWeapon) for (const n of ['attach-righthand', 'attach-lefthand']) { const o = a.obj.getObjectByName(n); if (o) o.visible = false; }
  if (opts.weapon) { a.wkind = opts.weapon; a.wpn = new THREE.Mesh(weaponGeo(opts.weapon), WMAT); a.wpn.castShadow = true; scene.add(a.wpn); }
  return a;
}
function makeHorse(rgb) { const h = { root: new THREE.Group() }; h.obj = inst('horse'); tintSel(h.obj, rgb); h.obj.scale.setScalar(HS); h.root.add(h.obj); scene.add(h.root); h.mx = new THREE.AnimationMixer(h.obj); h.cl = { Idle: clip('horse', 'Idle'), Walk: clip('horse', 'Walk'), Run: clip('horse', 'Run') }; h.bone = bonesOf(h.obj);
  poseAt(h, h.cl.Idle, 0); h.root.updateMatrixWorld(true); h.spine0 = h.obj.worldToLocal(h.bone.Spine.getWorldPosition(V3())); return h; }
// đo vận tốc bàn chân lúc chạm đất của clip (để tốc độ phát hoạt ảnh khớp tốc độ di chuyển — không trượt chân)
function stanceSpeed(o, key, name, foot, scale) {
  const u = { obj: o, mx: new THREE.AnimationMixer(o) }, c = clip(key, name), N = 90, b = o.getObjectByName(foot), ys = [], zs = [];
  for (let i = 0; i <= N; i++) { poseAt(u, c, c.duration * i / N); o.updateMatrixWorld(true); const p = o.worldToLocal(b.getWorldPosition(V3())); ys.push(p.y); zs.push(p.z); }
  const ymin = Math.min(...ys), v = []; for (let i = 0; i < N; i++) if (ys[i] < ymin + 0.04 * (scale || 1) && ys[i + 1] < ymin + 0.04) v.push(-(zs[i + 1] - zs[i]) / (c.duration / N));
  v.sort((a, b) => a - b); return { v: (v[v.length >> 1] || 1) * (scale || 1), dur: c.duration };
}
// Nhịp bước (chu kỳ/giây) theo tốc độ. Sải chân trong clip của mô hình ngắn hơn thật (ngựa Run ~2.2 m/s, Walk ~0.4 m/s ở tỉ lệ cảnh)
// nên khớp tuyệt đối sẽ khiến chân quay quá nhanh; dùng tần số bước gần thực tế (phi ~2.2 Hz, đi ~0.9 Hz) — chấp nhận trượt chân nhẹ.
let GAIT = null;
function calibrate() {
  if (GAIT) return GAIT; const h = SU.clone(LIB.horse.scene), s = SU.clone(LIB.spear.scene);
  GAIT = { horse: { Walk: stanceSpeed(h, 'horse', 'Walk', 'LeftFrontFoot', HS), Run: stanceSpeed(h, 'horse', 'Run', 'LeftFrontFoot', HS), fW: v => clamp(0.55 * v, 0.5, 1.25), fR: v => 1.45 + 0.075 * v },
    spear: { Walk: stanceSpeed(s, 'spear', 'Walk', 'LeftFoot', 1), Run: stanceSpeed(s, 'spear', 'Run', 'LeftFoot', 1), fW: v => clamp(0.62 * v, 0.55, 1.3), fR: v => 0.95 + 0.12 * v } };
  return GAIT;
}
// ---- đường đi (spline) + lịch tốc độ -> bảng trạng thái 120 Hz (vị trí, hướng, tốc độ, pha bước) ----
function makeCurve(pts, closed = false) { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], 0, p[1])), closed, 'centripetal'); c.arcLengthDivisions = 3000; c.L = c.getLength(); return c; }
function speedAt(keys, t) { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const u = (t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]); return lerp(keys[i - 1][1], keys[i][1], ease(u)); } return keys[keys.length - 1][1]; }
// mover: {curve, s0, vkeys, T, gait:'horse'|'spear', loop?} -> state(t)
function makeMover(o) {
  const dt = 1 / 120, n = Math.ceil(o.T / dt) + 2, X = new Float32Array(n), Z = new Float32Array(n), Y = new Float32Array(n), V = new Float32Array(n), PH = new Float64Array(n), S = new Float64Array(n);
  const gt = calibrate()[o.gait || 'horse']; let s = o.s0 || 0, ph = o.ph0 || 0, prevY = null, wmax = 0, wat = null;
  for (let i = 0; i < n; i++) { const t = i * dt, v = o.vfn ? o.vfn(t, s) : speedAt(o.vkeys, t); S[i] = s;
    let u = o.curve.closed ? ((s / o.curve.L) % 1 + 1) % 1 : clamp(s / o.curve.L, 0, 1); const p = o.curve.getPointAt(u), tg = o.curve.getTangentAt(u);
    let y = Math.atan2(tg.x, tg.z); if (prevY !== null) { y = prevY + angWrap(y - prevY); const w = Math.abs(y - prevY) / dt; if (w > wmax) { wmax = w; wat = [+t.toFixed(2), +p.x.toFixed(1), +p.z.toFixed(1), +v.toFixed(1)]; } } prevY = y;
    X[i] = p.x; Z[i] = p.z; Y[i] = y; V[i] = v; PH[i] = ph;
    const mode = v < 0.25 ? 'Idle' : v < (o.runAt || 3.4) ? 'Walk' : 'Run'; if (mode !== 'Idle') ph += (mode === 'Walk' ? gt.fW(v) : gt.fR(v)) * dt; else ph += dt / 2.5;
    s += v * dt; }
  const st = t => { const f = clamp(t / dt, 0, n - 1.001), i = Math.floor(f), w = f - i; const v = lerp(V[i], V[i + 1], w);
    return { x: lerp(X[i], X[i + 1], w), z: lerp(Z[i], Z[i + 1], w), yaw: lerp(Y[i], Y[i + 1], w), v, ph: lerp(PH[i], PH[i + 1], w), s: lerp(S[i], S[i + 1], w), mode: v < 0.25 ? 'Idle' : v < (o.runAt || 3.4) ? 'Walk' : 'Run' }; };
  st.wmax = wmax; st.wat = wat; st.S = S; st.dt = dt; return st;
}
function poseHorse(h, mode, ph, gt) { const c = h.cl[mode]; poseAt(h, c, ((ph % 1) + 1) % 1 * c.duration); h.root.updateMatrixWorld(true); steadyHorseHead(h, 0.25); h.obj.updateMatrixWorld(true); }
const _q1 = new THREE.Quaternion(), _v1 = V3(), _v2 = V3();
// đặt kỵ sĩ lên yên theo xương sống ngựa (nhún theo nhịp phi)
const SEAT = V3(0, 0.9, -0.1), RS = 0.92;
function seatRider(a, h, extra) {
  const sp = h.obj.worldToLocal(h.bone.Spine.getWorldPosition(V3())), d = sp.sub(h.spine0).multiplyScalar(HS);   // dịch chuyển xương sống (toạ độ gốc ngựa)
  a.root.position.copy(SEAT).add(V3(0, d.y * 0.85, d.z * 0.5)).applyMatrix4(h.root.matrixWorld); a.root.quaternion.copy(h.root.quaternion); a.root.scale.setScalar(RS);
  if (extra) extra(a); a.root.updateMatrixWorld(true);
}
// tư thế binh khí: R = điểm cầm tay phải, D = hướng cán (toạ độ thân người); tay trái nắm cán nếu với tới
function holdWeapon(a, Rw, Dw, opt = {}) {
  const b = a.bone, rq = a.root.getWorldQuaternion(new THREE.Quaternion()), yR = opt.yR ?? 0.75;
  ikArm(b.RightArm, b.RightForeArm, b.RightHand, Rw, opt.poleR || V3(-0.6, -1, -0.3).applyQuaternion(rq), a.lenR[0] * RS, a.lenR[1] * RS); a.obj.updateMatrixWorld(true);
  const hp = b.RightHand.getWorldPosition(V3()), ep = b.RightForeArm.getWorldPosition(V3()), D = Dw.clone().normalize();
  const c1 = ep.clone().sub(hp); c1.addScaledVector(D, -c1.dot(D)).normalize(); const c3 = new THREE.Vector3().crossVectors(c1, D); setWorldQuat(b.RightHand, basisQuat(c1, D, c3)); a.obj.updateMatrixWorld(true);
  // cán đi qua lòng bàn tay (lệch 4 cm về phía ngón tay)
  const palm = hp.clone().addScaledVector(c1, -0.045 * RS);
  a.wpn.position.copy(palm).addScaledVector(D, -yR);
  { const up = (opt.bladeUp || locD(a, 0, 0.7, 0.7)).clone(); up.addScaledVector(D, -up.dot(D)); if (up.lengthSq() < 1e-4) up.copy(c3); up.normalize(); a.wpn.quaternion.copy(basisQuat(new THREE.Vector3().crossVectors(D, up), D, up)); }
  a.wpn.updateMatrixWorld(true);
  // tay trái
  const SL = b.LeftArm.getWorldPosition(V3()), reach = (a.lenL[0] + a.lenL[1]) * RS; let best = null, bd = 1e9;
  for (let s = 0.3; s <= 0.95; s += 0.05) { const p = palm.clone().addScaledVector(D, s); const dd = p.distanceTo(SL); if (dd < bd) { bd = dd; best = p; } }
  if (opt.left !== false && bd < reach * 0.97) { const lt = best.clone(); ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, lt.addScaledVector(D.clone().cross(UPV).normalize(), 0), opt.poleL || V3(0.6, -1, -0.3).applyQuaternion(rq), a.lenL[0] * RS, a.lenL[1] * RS); a.obj.updateMatrixWorld(true);
    const lh = b.LeftHand.getWorldPosition(V3()), le = b.LeftForeArm.getWorldPosition(V3()), l1 = lh.clone().sub(le); l1.addScaledVector(D, -l1.dot(D)).normalize(); setWorldQuat(b.LeftHand, basisQuat(l1, D, new THREE.Vector3().crossVectors(l1, D))); a.obj.updateMatrixWorld(true); return true; }
  else if (opt.rein !== false) { const lt = V3(0.12, 1.02, 0.42).applyMatrix4(a.root.matrixWorld); ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, lt, V3(0.6, -1, -0.4).applyQuaternion(rq), a.lenL[0] * RS, a.lenL[1] * RS); a.obj.updateMatrixWorld(true); }
  return false;
}
const loc = (a, x, y, z) => V3(x, y, z).applyMatrix4(a.root.matrixWorld);
const locD = (a, x, y, z) => V3(x, y, z).normalize().applyQuaternion(a.root.getWorldQuaternion(new THREE.Quaternion()));
// tư thế binh khí theo tên (toạ độ thân kỵ sĩ, đơn vị trước khi co 0.92)
const WPOSE = {
  carry: { R: [-0.3, 1.02, 0.18], D: [-0.12, 0.82, 0.5] },
  level: { R: [-0.3, 1.08, 0.02], D: [0.06, 0.08, 1] },
  high: { R: [-0.28, 1.5, -0.02], D: [-0.2, 0.45, 1] },
  rest: { R: [-0.27, 0.98, 0.12], D: [-0.05, 1, 0.12] },
};
function wposeMix(a, b, u) { return { R: a.R.map((v, i) => lerp(v, b.R[i], u)), D: a.D.map((v, i) => lerp(v, b.D[i], u)) }; }
function applyWPose(a, P, opt) { return holdWeapon(a, loc(a, ...P.R), locD(a, ...P.D), opt); }

// ================= BẦY (instancing) từ các khung đã nướng =================
const pools = []; const mkPool = (set, cap) => { const p = new Pool(set.geos, cap); pools.push(p); return p; };
const frameOf = (set, mode, t, off, rate = 1) => { const F = set[mode].geos.length, d = set[mode].dur || 1; return Math.floor(((t * rate / d + off) % 1 + 1) % 1 * F) % F; };
function fallXf(id, age, back) { const k = ease(clamp(age / 0.7)), h = hsh(id, 9), fwd = back ? -1 : h < 0.5 ? 1 : -1; return { rx: fwd * k * PI / 2, rz: (hsh(id, 4) - 0.5) * 0.8 * k, dy: (h - 0.5) * 0.8 * k, lift: 0.14 * k }; }

// ================= HẠT: bụi, mảnh vụn, tia lửa (hàm thuần của thời gian) =================
function makeAlphaInst(geo, color, cap, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, depthWrite: false, ...opts }); const al = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1); geo.setAttribute('aA', al);
  mat.onBeforeCompile = sh => { sh.vertexShader = 'attribute float aA; varying float vA;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = aA;'); sh.fragmentShader = 'varying float vA;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a *= vA;'); };
  const m = new THREE.InstancedMesh(geo, mat, cap); m.frustumCulled = false; m.count = 0; scene.add(m); m.al = al; return m;
}

// ================= khung tổng: thời lượng, quay chậm, camera, phụ đề, điều khiển =================
const D = {};   // cảnh hiện tại: {title, sub, dur, slow:[[a,b,f]], shots, caps, views, update(τ)}
const capEl = document.getElementById('cap'), fadeEl = document.getElementById('fade');
function storyT(t) { let tau = 0, cur = 0; for (const [a, b, f] of (D.slow || [])) { const pa = a - tau + cur; if (t < pa) return tau + (t - cur); tau = a; cur = pa; const pb = cur + (b - a) / f; if (t < pb) return a + (t - cur) * f; tau = b; cur = pb; } return tau + (t - cur); }
function playLen() { let L = D.dur; for (const [a, b, f] of (D.slow || [])) L += (b - a) * (1 / f - 1); return L; }
const cr = (a, b, c, d, u) => 0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
function keyed(keys, t) { const n = keys.length; if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let k = 0; while (keys[k + 1][0] < t) k++; const u = (t - keys[k][0]) / (keys[k + 1][0] - keys[k][0]), P0 = keys[Math.max(0, k - 1)], P1 = keys[k], P2 = keys[k + 1], P3 = keys[Math.min(n - 1, k + 2)];
  return P1.slice(1).map((_, j) => cr(P0[j + 1], P1[j + 1], P2[j + 1], P3[j + 1], u)); }
const kf = (a, b, A, B) => t => keyed([[a, ...A], [b, ...B]], t);
let camMode = 'script', shake = 0;
function setCamera(tau) { if (camMode !== 'script') return; const sh = D.shots.find(s => tau >= s.a && tau < s.b) || D.shots[D.shots.length - 1], k = sh.f(tau);
  camera.position.set(k[0], k[1], k[2]); camera.lookAt(k[3], k[4], k[5]); if (shake > 0) { camera.position.x += Math.sin(tau * 91) * shake; camera.position.y += Math.sin(tau * 77 + 1) * shake; }
  if (camera.fov !== k[6]) { camera.fov = k[6]; camera.updateProjectionMatrix(); } }
function overlays(tau, t) {
  const c = D.caps.find(c => tau >= c[0] && tau < c[1]); capEl.innerHTML = c ? `<b>${c[2]}</b>${c[3]}${c[4] ? '<i>' + c[4] + '</i>' : ''}` : ''; capEl.style.opacity = c ? Math.min(1, (tau - c[0]) / 0.4, (c[1] - tau) / 0.4).toFixed(2) : 0;
  const L = playLen(), FO = D.fadeOut || 0.6; let f = 0; if (t < 0.5) f = 1 - t / 0.5; if (t > L - FO) f = Math.max(f, (t - (L - FO)) / FO); fadeEl.style.opacity = clamp(f).toFixed(2);
}
function frame(t) { const tau = storyT(t); shake = 0; D.update(tau); tickFlags(tau); for (const p of pools) p.end && 0; setCamera(tau); overlays(tau, t); renderer.render(scene, camera); return tau; }

// ======================================================================================
// D1. CÔNG THÀNH MỞ ĐẦU — 11 cảnh theo kịch bản đạo diễn:
// vây thành → cờ lệnh 令 → tiền quân áp hào (khiên, ván cầu, thang, cung) → xe bắn đá → đá vỡ châu mai → mưa tên →
// bắc ván cầu, dựng thang → leo thành, ném đá lăn → giáp lá cà trên mặt thành → đẩy đổ thang → đợt công bị đẩy lui
// ======================================================================================
function demo1() {
  const DUR = 44.3; Object.assign(D, { title: 'D1 · Công thành mở đầu', sub: 'Quân vây bắc ván cầu qua hào, dựng bảy thang tay và hai xe thang mây ở hai đoạn tường bên; quân thủ ném đá lăn, chém kẻ leo lên, đẩy đổ thang — đợt công đầu bị đẩy lui.', dur: DUR, fadeOut: 1.6 });
  D.slow = [[13.0, 14.6, 0.5], [31.8, 34.4, 0.5]];
  calibrate();
  // ---------- hằng số địa hình (đoạn tường tây của mặt nam) ----------
  const YW = -0.6, WALK_Y = WALL_H + 0.06, PAR_Y = WALL_H + 0.55, XS = crenelX(-52.5), XP = crenelX(-62.7);
  const MER_X = -96 + 2.56 * 11.5, MER_Z = WZ - 0.35;                 // lỗ châu mai bị đá phá (bỏ khỏi khối tường chung — xem demo-pre.js)
  const FOOT_Z = -70.7, FOOT_Y = 0.3, LAD_L = 7, RUNG = 0.3, LEAN = -Math.asin((FOOT_Z - (WZ - 0.05)) / LAD_L);
  const PL_F = -71.0, PL_B = -61.0, PL_Y = 0.2, PL_HW = 0.8;          // ván cầu đã bắc: đầu trong / đầu ngoài, cao độ, nửa bề rộng
  const TGO = 5.6, VADV = 2.1, TR = 37.6;                               // lệnh tiến, tốc độ tiến, lệnh lui
  // mực nước hào nâng lên (chỉ trong demo) cho rõ mặt nước
  { const MW = new THREE.MeshStandardMaterial({ color: 0x3a6966, roughness: 0.78, metalness: 0.0 });
    for (const q of MOAT_RECTS) { const m = new THREE.Mesh(new THREE.PlaneGeometry(q[2] - q[0], q[3] - q[1]), MW); m.rotation.x = -PI / 2; m.position.set((q[0] + q[2]) / 2, YW, (q[1] + q[3]) / 2); m.receiveShadow = true; scene.add(m); } }
  // dọn tiền cảnh: cột phướn trước hai cánh Ngọ Môn
  for (const o of scene.children) if (Math.abs(Math.abs(o.position.x) - 34) < 0.05 && Math.abs(o.position.z - (WING_Z - 1.5)) < 0.05) o.visible = false;

  // ---------- nướng tư thế ----------
  const bR = bakeAll(new THREE.Color(...RED), [0], ['ARC', 'AIM', 'SPEAR']), bB = bakeAll(new THREE.Color(...BLUE), [20], ['ARC', 'AIM', 'SPEAR']);
  setBakeTint(new THREE.Color(...BLUE)); const CARRY = {};
  { const u = tmpU('spear'); for (const n of ['attach-righthand', 'attach-lefthand']) u.obj.getObjectByName(n).visible = false;
    const hold = () => { const b = u.bone, W = p => u.obj.localToWorld(p); u.obj.updateMatrixWorld(true);
      ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, W(V3(0.1, 1.86, 0.22)), V3(0.8, -0.2, -0.3), u.lenL[0], u.lenL[1]); ikArm(b.RightArm, b.RightForeArm, b.RightHand, W(V3(-0.1, 1.86, -0.12)), V3(-0.8, -0.2, -0.3), u.lenR[0], u.lenR[1]); u.obj.updateMatrixWorld(true); };
    CARRY.Walk = bakeClip(u, 'spear', 'Walk', 16, [], () => { dampTwist(u, 0.5); hold(); }); CARRY.Idle = bakeClip(u, 'spear', 'Idle', 4, [], hold); CARRY.Run = bakeClip(u, 'spear', 'Run', 16, [], () => { dampTwist(u, 0.25); hold(); }); scene.remove(u.root); }
  const PB = { si: mkPool(bB.SPEAR.Idle, 700), sw: mkPool(bB.SPEAR.Walk, 220), sr: mkPool(bB.SPEAR.Run, 60), cw: mkPool(CARRY.Walk, 80), ci: mkPool(CARRY.Idle, 80), cr: mkPool(CARRY.Run, 40), aw: mkPool(bB.ARC.Walk, 130), ar: mkPool(bB.ARC.Aim, 130), ai: mkPool(bB.ARC.Idle, 130) };
  const PR = { ar: mkPool(bR.ARC.Aim, 48), ai: mkPool(bR.ARC.Idle, 24), si: mkPool(bR.SPEAR.Idle, 30), sa: mkPool(bR.SPEAR.Atk, 30) };
  const AR = [bR.ARC.Aim, bB.ARC.Aim], AIM_T = 3.2;
  // nhịp bước không trượt chân (giới hạn tần số cho tự nhiên)
  const GW = GAIT.spear.Walk, GRn = GAIT.spear.Run;
  const fWalk = v => clamp(v / (GW.v * GW.dur), 0.5, 2.1), fRun = v => clamp(v / (GRn.v * GRn.dur), 1.1, 2.4);
  const walkF = (set, t, v, off) => frameOf(set, 'Walk', t, off, fWalk(v) * set.Walk.dur), runF = (set, t, v, off) => frameOf(set, 'Run', t, off, fRun(v) * set.Run.dur);
  const adv = (z0, zs, tgo, v) => t => { const T = (z0 - zs) / v, u = clamp(t - tgo, 0, T); return { z: z0 - v * u, moving: t > tgo && t - tgo < T, t: u }; };
  const onPlank = (x, z) => (Math.abs(x - XS) < PL_HW || Math.abs(x - XP) < PL_HW) && z < PL_B + 0.2 && z > PL_F - 0.2;
  const groundY = (x, z) => onPlank(x, z) ? PL_Y + 0.08 : 0;

  // ---------- quỹ đạo đi (đoạn thẳng) -> trạng thái theo thời gian, bảng 60 Hz ----------
  function makeTrack(keys, yawIdle = PI) {
    const dt = 1 / 60, T1 = keys[keys.length - 1][0] + 0.05, n = Math.ceil(T1 / dt) + 2, X = new Float32Array(n), Z = new Float32Array(n), YA = new Float32Array(n), VV = new Float32Array(n), PH = new Float64Array(n);
    let ph = 0, yaw = keys[0][3] ?? yawIdle;
    for (let i = 0; i < n; i++) { const t = i * dt; let x, z, v = 0, ty = null; let k = 0; while (k + 1 < keys.length && keys[k + 1][0] <= t) k++;
      if (t < keys[0][0] || k === keys.length - 1) { const K = t < keys[0][0] ? keys[0] : keys[k]; x = K[1]; z = K[2]; ty = K[3] ?? null; }
      else { const A = keys[k], B = keys[k + 1], u = (t - A[0]) / (B[0] - A[0]), L = Math.hypot(B[1] - A[1], B[2] - A[2]); x = lerp(A[1], B[1], u); z = lerp(A[2], B[2], u); v = L / (B[0] - A[0]); if (v > 0.2) ty = B[4] ?? Math.atan2(B[1] - A[1], B[2] - A[2]); else ty = A[3] ?? null; }
      if (ty === null) ty = yaw; yaw += angWrap(ty - yaw) * Math.min(1, dt * 7); X[i] = x; Z[i] = z; YA[i] = yaw; VV[i] = v; PH[i] = ph; ph += (v < 0.2 ? 0 : v < 3.0 ? fWalk(v) : fRun(v)) * dt; }
    return t => { const f = clamp(t / dt, 0, n - 1.001), i = Math.floor(f), w = f - i; return { x: lerp(X[i], X[i + 1], w), z: lerp(Z[i], Z[i + 1], w), yaw: lerpA(YA[i], YA[i + 1], w), v: VV[w < 0.5 ? i : i + 1], ph: lerp(PH[i], PH[i + 1], w) }; };
  }

  // ======================= QUÂN XANH =======================
  // khiên lớn (khiên đứng) — hàng đầu và hàng hai, chừa lối cho đội ván cầu / đội thang
  // bảy thang tay (S: có người lên tới mặt thành; P: bị đẩy đổ quay chậm; còn lại đứng nguyên với người leo) + hai xe thang mây
  const LADS = [{ x: XS, vP: VADV, d: 3.5, role: 'S', push: 33.5, yawF: -0.5 }, { x: XP, vP: 1.75, d: 3.5, role: 'P', push: 31.9, yawF: 0.5 }, { x: crenelX(-78), vP: 2.1, d: 0 }, { x: crenelX(-88.3), vP: 1.9, d: 0.8 }, { x: crenelX(52.5), vP: 2.0, d: 0.3 }, { x: crenelX(62.7), vP: 1.8, d: 0.6 }, { x: crenelX(83.2), vP: 1.7, d: 0.2 }];
  const CLX = [crenelX(-70.4), crenelX(73)];
  const lanesBlock = x => LADS.some(l => l.role ? x > l.x - 2.9 && x < l.x + 4.4 : x > l.x - 2.6 && x < l.x + 3.2) || CLX.some(c => Math.abs(x - c) < 2.8);
  const shields = []; for (const sg of [-1, 1]) for (let r = 0; r < 2; r++) for (let x = 44.5; x < 94; x += 1.7) { const xx = sg * (x + (r % 2) * 0.85); if (!lanesBlock(xx)) shields.push({ id: 100 + shields.length, x: xx, r, mv: adv(-40 + r * 1.4, -59.0 + r * 1.4, TGO, VADV) }); }
  const pavG = new THREE.BoxGeometry(0.95, 1.55, 0.07), pavM = new THREE.MeshStandardMaterial({ color: 0x6b5236, roughness: 0.9 }), pav = new THREE.InstancedMesh(pavG, pavM, shields.length);
  const plateM = new THREE.MeshStandardMaterial({ color: 0x2c4f9e, roughness: 0.8 }), plate = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 0.95, 0.02), plateM, shields.length);
  for (const m of [pav, plate]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); }
  const LIFT0 = 4.15, LIFT1 = 4.75;   // hàng khiên đồng loạt nâng (theo nhịp cờ thứ nhất)
  function shieldState(s, tau) { const m = s.mv(tau), back = tau > TR ? Math.min(tau - TR, 3.4) * 1.1 : 0; return { x: s.x, z: m.z + back, moving: m.moving || (tau > TR && tau < TR + 3.4), back: tau > TR, t: m.t }; }
  const pavLocal = (tau, s) => { const k = ease(clamp((tau - LIFT0 - (s.r ? 0.12 : 0) - hsh(s.id, 3) * 0.12) / (LIFT1 - LIFT0))); return { y: lerp(0.78, 1.02, k), dz: lerp(-0.7, -0.52, k), rx: lerp(0.2, -0.06, k), ry: lerp(0.35 * (hsh(s.id, 5) - 0.5), 0, k) }; };
  // cung thủ — 4 hàng, dừng cách hào ~11 m; loạt tên đồng loạt lúc 15.6 s (lệch ±0.3 s)
  const archers = [];
  { const skip = [...LADS.map(l => l.x), ...CLX, XS + 2.56]; for (const sg of [-1, 1]) for (let i = 1; i < 25; i++) { const x = sg < 0 ? -96 + i * 2.56 : 32 + i * 2.56; if (Math.abs(x) < 36 || skip.some(q => Math.abs(q - x) < 1)) continue; const k = archers.length;
    archers.push({ id: k, side: 0, x, y: WALL_H + 0.12, z: WZ - 1.1, yaw: 0, bin: 0, t0: 1.0 + hsh(k, 1) * 2.4 }); } }
  const VOLLEY = 15.6, REL_T = REL * AIM_T;
  for (const sg of [-1, 1]) for (let r = 0; r < 4; r++) for (let x = 44; x < 95; x += 1.8) { const xx = sg * (x + (r % 2) * 0.9); if (lanesBlock(xx)) continue; const zs = -50.5 + r * 1.9 + (hsh(r, xx * 10 | 0) - 0.5) * 0.3, id = archers.length;
    archers.push({ id, side: 1, x: xx, y: 0, z: zs, yaw: PI + (hsh(id, 3) - 0.5) * 0.08, bin: 20, t0: VOLLEY - REL_T + (hsh(id, 5) - 0.5) * 0.6, mv: adv(zs + 16.4, zs, TGO, VADV), last: TR - 0.6 }); }
  const reds = archers.filter(a => a.side === 0), blues = archers.filter(a => a.side === 1);
  // ván cầu: đội 6 người khiêng trên đầu, tới mép hào thì đẩy trượt qua hào rồi hạ xuống
  const plankMat = new THREE.MeshStandardMaterial({ color: 0x8a6a40, roughness: 0.9, flatShading: true });
  function plankMesh() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.12, 10), plankMat); b.position.x = -0.6 + i * 0.4; g.add(b); } for (const z of [-4.2, 0, 4.2]) { const c = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.16), plankMat); c.position.set(0, -0.09, z); g.add(c); } g.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); scene.add(g); return g; }
  const planks = LADS.map((Ld, i) => { const P = { x: Ld.x, v: Ld.vP }; P.mesh = plankMesh(); P.mv = adv(-40, PL_F + 9.6, TGO, P.v); P.tA = TGO + (-40 - (PL_F + 9.6)) / P.v; P.tS = P.tA + 0.12; P.tD = P.tS + 1.4; P.tSide = P.tD; P.men = []; for (let k = 0; k < 6; k++) P.men.push({ id: 300 + i * 10 + k, s: [1.4, 5.0, 8.6][k >> 1], dx: k & 1 ? 0.55 : -0.55, side: [-1.45, -2.35][k & 1] }); return P; });
  function plankPose(P, tau) {   // -> {F: đầu trong, B: đầu ngoài} (toạ độ thế giới)
    const m = P.mv(tau), k = clamp((tau - P.tS) / 1.4), sl = 9.6 * ease(clamp(k / 0.72)), zf = m.z - sl;
    const yf = lerp(1.9, PL_Y, ease(clamp((k - 0.55) / 0.3))), yb = lerp(1.9, PL_Y, ease(clamp((k - 0.7) / 0.3)));
    return { F: V3(P.x, yf, zf), B: V3(P.x, yb, zf + 10) }; }
  // thang: 4 người vác trên vai (chạy khom) — chờ cạnh lối ván, chạy qua ván, cắm chân thang trên gờ đất, dựng vào tường
  const ladMat = new THREE.MeshStandardMaterial({ color: 0x7a5a34, flatShading: true, roughness: 0.85 });
  function ladderMesh() { const g = new THREE.Group(); for (const sx of [-0.25, 0.25]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, LAD_L, 0.1), ladMat); b.position.set(sx, LAD_L / 2, 0); g.add(b); }
    for (let k = 1; k <= 23; k++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.52, 6), ladMat); r.rotation.z = PI / 2; r.position.y = k * RUNG; g.add(r); } g.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(g); return g; }
  // đường đi của chân thang: dọc lối chờ (x = lane+2.2) -> chéo vào đầu ván -> qua ván tới gờ đất
  const ladders = LADS.map((Ld, i) => ({ x: Ld.x, tGo: planks[i].tD + 0.3 + Ld.d, push: Ld.push ?? Infinity, yawF: Ld.yawF ?? 0, pk: planks[i], role: Ld.role })).map((L, i) => {
    L.mesh = ladderMesh(); L.Q = [[L.x + 2.2, -20], [L.x + 2.2, -59.0], [L.x, -61.6], [L.x, FOOT_Z]]; L.cum = [0]; for (let k = 1; k < L.Q.length; k++) L.cum.push(L.cum[k - 1] + Math.hypot(L.Q[k][0] - L.Q[k - 1][0], L.Q[k][1] - L.Q[k - 1][1]));
    L.s0 = 20; L.sW = L.cum[1]; L.sE = L.cum[3]; L.vRun = 3.7; L.tArr = TGO + (L.sW - L.s0) / VADV; L.tP = L.tGo + (L.sE - L.sW) / L.vRun; L.tR = L.tP + 0.3; L.tUp = L.tR + 0.9;
    L.men = []; for (let k = 0; k < 4; k++) L.men.push({ id: 400 + i * 10 + k, s: k < 2 ? 1.2 : 5.2, dx: k & 1 ? 0.45 : -0.45, brace: V3(L.x + (k & 1 ? 0.85 : -0.85), 0, k < 2 ? -71.0 : -70.25) });
    return L; });
  function pathAt(L, s) { if (s <= 0) return V3(L.Q[0][0], 0, L.Q[0][1] - s); for (let k = 1; k < L.Q.length; k++) if (s <= L.cum[k] || k === L.Q.length - 1) { const u = (s - L.cum[k - 1]) / (L.cum[k] - L.cum[k - 1]); return V3(lerp(L.Q[k - 1][0], L.Q[k][0], u), 0, lerp(L.Q[k - 1][1], L.Q[k][1], u)); } }
  const footS = (L, t) => t < L.tGo ? L.s0 + clamp(t - TGO, 0, (L.sW - L.s0) / VADV) * VADV : L.s0 + (L.sW - L.s0) + clamp(t - L.tGo, 0, L.tP - L.tGo) * L.vRun;
  // góc thang (quanh trục x tại chân; π/2 = nằm ngang ra ngoài, LEAN = tựa tường) — đẩy đổ: đẩy qua thẳng đứng rồi đổ tự do (thanh cứng quay quanh chân)
  for (const L of ladders) { const tq = L.push, tq1 = tq + 0.8, a1 = 0.1, w1 = (a1 - LEAN) * 1.6 / 0.8, K = 2.1, AEND = 1.66, dt = 1 / 240, T = [], A = []; let a = a1, w = w1, t = tq1;
    while (a < AEND && t < tq1 + 4) { T.push(t); A.push(a); w += K * Math.sin(a) * dt; a += w * dt; t += dt; } T.push(t); A.push(AEND); L.fallT = T; L.fallA = A; L.tLand = t;
    L.ang = tt => { if (tt < L.tR) return PI / 2; if (tt < L.tUp) return lerp(PI / 2 - 0.23, LEAN, ease((tt - L.tR) / 0.9)); if (tt < tq) return LEAN; if (tt < tq1) return LEAN + (a1 - LEAN) * ((tt - tq) / 0.8) ** 1.6; if (tt >= L.tLand) return AEND + 0.025 * Math.sin((tt - L.tLand) * 9) * Math.exp(-(tt - L.tLand) * 4);
      const f = (tt - tq1) / dt, i = Math.min(T.length - 2, Math.floor(f)); return lerp(A[i], A[i + 1], f - i); };
    L.yaw = tt => tt < tq1 ? 0 : L.yawF * sm(0.3, AEND, L.ang(Math.min(tt, L.tLand))); }
  // khung thang tại thời điểm t: gốc (chân thang), quaternion, d (dọc thang), n (pháp tuyến phía ngoài), e (ngang)
  const _qx = new THREE.Quaternion(), _qy = new THREE.Quaternion();
  function ladderFrame(L, t) {
    if (t < L.tP) { const s = footS(L, t), F = pathAt(L, s), B = pathAt(L, s - LAD_L), ax = B.clone().sub(F).normalize(), yaw = Math.atan2(ax.x, ax.z); F.y = 1.86; _qy.setFromAxisAngle(UPV, yaw); _qx.setFromAxisAngle(V3(1, 0, 0), PI / 2); const q = _qy.clone().multiply(_qx); return fr(F, q); }
    const k = clamp((t - L.tP) / 0.3), a = t < L.tR ? lerp(PI / 2, PI / 2 - 0.23, ease(k)) : L.ang(t), o = V3(L.x, lerp(1.86, FOOT_Y, ease(k)), FOOT_Z);
    _qy.setFromAxisAngle(UPV, L.yaw(t)); _qx.setFromAxisAngle(V3(1, 0, 0), a); return fr(o, _qy.clone().multiply(_qx)); }
  const fr = (o, q) => ({ o, q, d: V3(0, 1, 0).applyQuaternion(q), n: V3(0, 0, 1).applyQuaternion(q), e: V3(1, 0, 0).applyQuaternion(q) });
  const LP = (F, lx, h, lz) => F.o.clone().addScaledVector(F.e, lx).addScaledVector(F.d, h).addScaledVector(F.n, lz);

  // ---------- nhân vật sống: lính leo thang ----------
  function legLens(a) { const wp = n => a.bone[n].getWorldPosition(V3()); a.obj.updateMatrixWorld(true); a.legL = {}; a.footRest = {}; const rq0 = a.root.getWorldQuaternion(new THREE.Quaternion()).invert();
    for (const sd of ['Left', 'Right']) { a.legL[sd] = [wp(sd + 'UpLeg').distanceTo(wp(sd + 'Leg')), wp(sd + 'Leg').distanceTo(wp(sd + 'Foot'))]; a.footRest[sd] = rq0.clone().multiply(a.bone[sd + 'Foot'].getWorldQuaternion(new THREE.Quaternion())); } }
  const Q_PI = new THREE.Quaternion().setFromAxisAngle(UPV, PI);
  // lịch tay/chân: mỗi chi giữ một bậc rồi chuyển lên bậc kế (2 bậc mỗi chu kỳ), tay phải đi cùng chân trái
  function limbH(base, o, s) { const C = 2 * RUNG, p = s / C + o, k = Math.floor(p), u = p - k; if (u < 0.62) return [base + (k - o) * C, 0]; const w = ease((u - 0.62) / 0.38); return [base + (k - o + w) * C, Math.sin(PI * w)]; }
  function climbPose(a, F, s, tau, blend = 1, from = null) {
    poseAt(a, a.cl.Idle, 0.3); const p = LP(F, 0, s, 0.34), q = F.q.clone().multiply(Q_PI);
    if (blend < 1 && from) { p.lerp(V3(...from.p), 1 - blend); q.slerp(from.q, 1 - blend); }
    a.root.position.copy(p); a.root.quaternion.copy(q); a.root.updateMatrixWorld(true); if (blend <= 0) return;
    const b = a.bone, rq = q, sw = Math.sin(tau * 2.1 + a.seed) * 0.01;
    const lim = (up, lo, end, tgt, pole, l) => { const cur = end.getWorldPosition(V3()); ikArm(up, lo, end, cur.lerp(tgt, blend), pole, l[0], l[1]); a.obj.updateMatrixWorld(true); };
    const [hR, lR] = limbH(1.8, 0, s), [hL, lL] = limbH(1.8, 0.5, s), [fL, lfL] = limbH(0.6, 0, s), [fR, lfR] = limbH(0.6, 0.5, s);
    lim(b.RightArm, b.RightForeArm, b.RightHand, LP(F, 0.2, hR - 0.03, 0.08 + 0.12 * lR + sw), F.d.clone().negate().addScaledVector(F.e, 0.9).addScaledVector(F.n, 0.5), a.lenR);
    lim(b.LeftArm, b.LeftForeArm, b.LeftHand, LP(F, -0.2, hL - 0.03, 0.08 + 0.12 * lL - sw), F.d.clone().negate().addScaledVector(F.e, -0.9).addScaledVector(F.n, 0.5), a.lenL);
    lim(b.RightUpLeg, b.RightLeg, b.RightFoot, LP(F, 0.13, fR + 0.09, 0.11 + 0.14 * lfR), F.n.clone().negate().addScaledVector(F.d, 0.5), a.legL.Right);
    lim(b.LeftUpLeg, b.LeftLeg, b.LeftFoot, LP(F, -0.13, fL + 0.09, 0.11 + 0.14 * lfL), F.n.clone().negate().addScaledVector(F.d, 0.5), a.legL.Left);
    for (const sd of ['Left', 'Right']) setWorldQuat(b[sd + 'Foot'], rq.clone().multiply(a.footRest[sd]));
    // đầu ngước nhìn lên thang
    { const h = b.Head, hq = h.getWorldQuaternion(new THREE.Quaternion()); setWorldQuat(h, new THREE.Quaternion().setFromAxisAngle(F.e, 0.3).multiply(hq)); }
    a.obj.updateMatrixWorld(true); }
  function groundPose(a, st, tau, y = null) { const mode = st.v < 0.2 ? 'Idle' : st.v < 3.0 ? 'Walk' : 'Run', c = a.cl[mode];
    poseAt(a, c, mode === 'Idle' ? (tau * 0.9 + a.seed) % c.duration : (((st.ph % 1) + 1) % 1) * c.duration);
    a.root.position.set(st.x, y ?? groundY(st.x, st.z), st.z); a.root.quaternion.setFromAxisAngle(UPV, st.yaw); a.root.updateMatrixWorld(true); if (mode !== 'Idle') dampTwist(a, mode === 'Run' ? 0.3 : 0.6); a.obj.updateMatrixWorld(true); }
  // rơi tự do: tâm thân bay theo đạn đạo, thân lộn theo trục ngang; chạm nước -> chìm dần rồi ẩn
  function makeFall(t0, pC, qC, v, spin, axis) { const f = { t0, p: pC.clone(), q: qC.clone(), v: v.clone(), spin, axis: axis.clone().normalize() };
    const y0 = pC.y - (YW + 0.25), A = 0.5 * GACC, tl = (v.y + Math.sqrt(v.y * v.y + 4 * A * y0)) / (2 * A); f.tl = t0 + tl; f.land = V3(pC.x + v.x * tl, YW, pC.z + v.z * tl); return f; }
  function fallState(f, t) { const dt = Math.min(t, f.tl) - f.t0, p = f.p.clone().addScaledVector(f.v, dt); p.y -= 0.5 * GACC * dt * dt; const sink = Math.max(0, t - f.tl); p.y -= sink * 0.9;
    const q = new THREE.Quaternion().setFromAxisAngle(f.axis, f.spin * Math.min(dt + sink * 0.3, 1.6)).multiply(f.q); return { p, q, gone: sink > 1.7 }; }
  function fallPose(a, f, tau) { const st = fallState(f, tau); a.root.visible = !st.gone; if (st.gone) return; poseAt(a, a.cl.Idle, 0.3);
    const up = V3(0, 1, 0).applyQuaternion(st.q); a.root.position.copy(st.p).addScaledVector(up, -0.95); a.root.quaternion.copy(st.q); a.root.updateMatrixWorld(true);
    const b = a.bone, w = Math.sin((tau - f.t0) * 11 + a.seed);   // tay chới với
    ikArm(b.RightArm, b.RightForeArm, b.RightHand, a.root.localToWorld(V3(-0.5, 1.75 + 0.15 * w, 0.25)), V3(-1, -0.3, 0).applyQuaternion(st.q), a.lenR[0], a.lenR[1]);
    ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, a.root.localToWorld(V3(0.5, 1.7 - 0.15 * w, 0.3)), V3(1, -0.3, 0).applyQuaternion(st.q), a.lenL[0], a.lenL[1]); a.obj.updateMatrixWorld(true); }
  const climbers = [];
  function addClimber(L, tc, v, sMax, qPos, wait, opt = {}) { const a = makeActor('spear', { rgb: BLUE, hideWeapon: true }); legLens(a); a.seed = climbers.length * 1.7;
    const xw = L.x + 3.6, zw = wait, zq = FOOT_Z + 0.75 + qPos * 1.05, d1 = Math.hypot(3.6, -61.8 - zw), d2 = -61.8 - zq, tc0 = tc - 0.35, tQ = tc0 - qPos * 1.05 / 1.6;
    let tRun = L.tGo + 0.4 + qPos * 0.45; const t2 = Math.min(tRun + (d1 + d2) / 3.5, tQ - 0.05); tRun = Math.min(tRun, t2 - (d1 + d2) / 3.5);
    const keys = [[0, xw, zw + 16.4], [TGO, xw, zw + 16.4], [TGO + 16.4 / VADV, xw, zw], [tRun, xw, zw], [tRun + d1 / 3.5, L.x, -61.8], [t2, L.x, zq, PI], [tQ, L.x, zq, PI], [tc0, L.x, FOOT_Z + 0.75, PI]];
    const c = { a, L, tc, v, sMax, track: makeTrack(keys), ...opt }; climbers.push(c); return c; }
  const sL = ladders[0], pL = ladders[1];
  const cS1 = addClimber(sL, sL.tUp + 0.12, 1.7, 5.0, 0, -55.6, { hitT: sL.tUp + 0.12 + 2.2 }), cS2 = addClimber(sL, sL.tUp + 1.3, 1.8, 5.0, 1, -54.2, { top: true });
  const cP = [0, 1, 2].map(k => addClimber(pL, pL.tUp + 0.12 + k * 1.25, 1.4, [4.8, 3.6, 2.1][k], k, -55.6 + k * 1.4, { detachA: [0.42, 0.55, 0.7][k], dvx: [-1.7, 1.6, -4.6][k] }));
  const sOf = (c, t) => clamp((t - c.tc) * c.v, 0, c.sMax);
  // vị trí đầu người leo (để giải quỹ đạo đá lăn)
  const headAt = (c, t) => LP(ladderFrame(c.L, t), 0, sOf(c, t) + 1.62, 0.42);

  // ======================= QUÂN ĐỎ trên mặt thành (nhân vật sống) =======================
  const redA = (x, z, yaw, opt = {}) => { const a = makeActor('spear', { rgb: RED, hideWeapon: true, ...opt }); a.seed = x; a.x = x; a.z = z; a.yaw = yaw; return a; };
  const thrower = redA(XS + 2.56, WZ - 0.95, 0), sword = redA(XS + 2.5, WZ - 2.1, Math.atan2(-2.5, 0.8), { weapon: 'dao' }); sword.root.scale.setScalar(RS);
  const pushP = [redA(XP - 0.38, WZ - 1.45, 0.06), redA(XP + 0.38, WZ - 1.45, -0.06)], pushS = redA(XS - 1.3, WZ - 4.3, PI / 2);
  const forkMat = new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.85 });
  function forkMesh() { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 3.4, 6), forkMat); m.position.y = 1.7; g.add(m);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.42, 5), forkMat); p.position.set(s * 0.1, 3.52, 0); p.rotation.z = -s * 0.5; g.add(p); } g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g; }
  for (const a of [...pushP, pushS]) a.fork = forkMesh();
  const pushSTrack = makeTrack([[0, XS - 1.3, WZ - 4.3, PI / 2], [31.6, XS - 1.3, WZ - 4.3, PI / 2], [32.7, XS + 0.2, WZ - 1.5, 0]], PI / 2);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8a8378, roughness: 0.9, flatShading: true });
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), stoneMat); rock.castShadow = true; scene.add(rock);
  // đá lăn: ném lúc tRel từ tay người ném, trúng đầu người leo thứ nhất lúc hitT
  const tRel = cS1.hitT - 0.7, RP1 = headAt(cS1, cS1.hitT), RT = cS1.hitT - tRel;
  const RP0 = (() => { standRed(thrower, tRel - 1e-3, thrower.x, thrower.z + 0.15, 0, 0.12 * clamp(0.3 / 0.3)); return holdRock(thrower, tRel - 1e-3); })();
  const RV = V3((RP1.x - RP0.x) / RT, (RP1.y - RP0.y + 0.5 * GACC * RT * RT) / RT, (RP1.z - RP0.z) / RT);
  const RV2 = V3(-0.6, 1.2, 1.8), rockFall = makeFall(cS1.hitT, RP1, new THREE.Quaternion(), RV2, 0, UPV);
  function holdRock(a, tau) { const b = a.bone; let hp; // trả về tâm đá trong tay
    const L0 = V3(0, 0.95, 0.38), L1 = V3(0, 1.98, 0.12), L2 = V3(0, 1.72, 0.55); const k1 = ease(clamp((tau - (tRel - 0.9)) / 0.6)), k2 = ease(clamp((tau - (tRel - 0.3)) / 0.3));
    hp = L0.clone().lerp(L1, k1).lerp(L2, k2); const c = a.root.localToWorld(hp.clone());
    ikArm(b.RightArm, b.RightForeArm, b.RightHand, a.root.localToWorld(hp.clone().add(V3(-0.2, 0, 0))), V3(-1, -0.6, -0.2).applyQuaternion(a.root.quaternion), a.lenR[0], a.lenR[1]);
    ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, a.root.localToWorld(hp.clone().add(V3(0.2, 0, 0))), V3(1, -0.6, -0.2).applyQuaternion(a.root.quaternion), a.lenL[0], a.lenL[1]); a.obj.updateMatrixWorld(true); return c; }
  function standRed(a, tau, x = a.x, z = a.z, yaw = a.yaw, lean = 0) { poseAt(a, a.cl.Idle, (tau * 0.85 + a.seed) % a.cl.Idle.duration); a.root.position.set(x, WALK_Y, z); a.root.rotation.set(lean, yaw, 0, 'YXZ'); a.root.updateMatrixWorld(true); }
  // đẩy thang bằng chạc gỗ: mũi chạc tì vào gióng thang gần đỉnh, người đẩy bước tới, thang qua thẳng đứng rồi đổ
  function pushPoseFix(a, L, tau, side, pos = null) { const t0 = L.push - 0.75, px = pos ? pos.x : a.x, pz = pos ? pos.z : a.z;
    if (pos && pos.v > 0.2) { groundPose(a, pos, tau, WALK_Y); a.fork.position.copy(a.root.localToWorld(V3(-0.3, 0.25, 0.3))); a.fork.quaternion.setFromUnitVectors(UPV, V3(0, 1, 0.12).applyQuaternion(a.root.quaternion).normalize()); return; }
    const F = ladderFrame(L, Math.min(tau, L.push + 0.95)), C = LP(F, side * 0.18, 6.75, -0.08);
    const aim = ease(clamp((tau - t0) / 0.5)), done = sm(L.push + 0.95, L.push + 1.7, tau), rest = V3(px + side * 0.1, WALK_Y + 3.7, pz + 0.35);
    const reachZ = clamp(C.z - pz - 2.35, 0, 0.75) * aim * (1 - done); standRed(a, tau, px, pz + reachZ, pos ? pos.yaw : a.yaw, 0.2 * aim * (1 - done));
    const sh = a.root.localToWorld(V3(0, 1.2, 0.1)); let tip = rest.clone().lerp(C, aim * (1 - done)); if (done > 0) tip = tip.lerp(rest, done);
    const dir = tip.clone().sub(sh).normalize(), h1 = sh.clone().addScaledVector(dir, 0.48), base = tip.clone().addScaledVector(dir, -3.55); a.fork.position.copy(base); a.fork.quaternion.setFromUnitVectors(UPV, dir);
    const b = a.bone, h2 = h1.clone().addScaledVector(dir, -0.55), perp = V3(0, 1, 0).cross(dir).normalize();
    ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, h1.clone().addScaledVector(perp, 0.04), V3(1, -0.8, 0).applyQuaternion(a.root.quaternion), a.lenL[0], a.lenL[1]);
    ikArm(b.RightArm, b.RightForeArm, b.RightHand, h2.addScaledVector(perp, -0.06), V3(-1, -0.8, 0).applyQuaternion(a.root.quaternion), a.lenR[0], a.lenR[1]); a.obj.updateMatrixWorld(true); }
  // đao: thủ thế -> giương -> chém
  let tTop = 0, tKill = 0;
  const DP = { rest: { R: [-0.27, 0.98, 0.12], D: [-0.05, 1, 0.12] }, guard: { R: [-0.25, 1.1, 0.3], D: [0.0, 0.75, 0.66] }, wind: { R: [-0.22, 1.5, -0.05], D: [0.15, 0.45, -0.88] }, cut: { R: [-0.12, 1.0, 0.5], D: [0.25, -0.45, 1] } };
  function swordPose(tau) { const a = sword; standRed(a, tau); let P;
    const g = sm(tTop - 0.2, tTop + 0.4, tau), w = clamp((tau - (tKill - 0.45)) / 0.3), c = clamp((tau - (tKill - 0.12)) / 0.14), back = sm(tKill + 0.4, tKill + 1.2, tau);
    P = wposeMix(DP.rest, DP.guard, g); if (w > 0) P = wposeMix(P, DP.wind, ease(w)); if (c > 0) P = wposeMix(P, DP.cut, c); if (back > 0) P = wposeMix(P, DP.guard, back);
    applyWPose(a, P, { left: true }); }
  // lính cờ lệnh xanh
  const bearer = makeActor('spear', { rgb: BLUE, hideWeapon: true }); bearer.seed = 0.4; const BX = -42.6, BZ0 = -40.6, BYAW = -PI / 2 + 0.25;
  const cmd = makeFlag({ w: 0.95, h: 0.68, poleH: 2.5, ch: '令', nx: 14, ny: 8, tri: true, bg: '#1f3f8a', border: '#f0c24a', fg: '#f2ead0', poleR: 0.03, seed: 5 }); scene.add(cmd.root);
  const WB = [3.85, 4.95], BEAT = 0.95;
  function waveAng(t) { let roll = 0, pitch = 0.08; const raise = sm(WB[0] - 0.9, WB[0] - 0.25, t) * (1 - sm(WB[1] + BEAT + 0.3, WB[1] + BEAT + 1.2, t));
    for (const b of WB) { const u = (t - b) / BEAT; if (u >= 0 && u <= 1) { roll = -1.05 * Math.sin(u * 2 * PI) * Math.sin(u * PI) ** 0.4; pitch = 0.08 + 0.35 * Math.sin(u * PI); } }
    return [roll * raise, pitch * raise + 0.06 * (1 - raise), raise]; }
  // soái kỳ xanh + hậu quân
  const sflag = makeFlag({ w: 5.6, h: 4.0, poleH: 11.5, ch: '帥', poleR: 0.11, bg: '#1f3f8a', border: '#d8c070', fg: '#f2ead0', seed: 7 }); sflag.root.position.set(-47.5, 0, -6.5); sflag.root.rotation.y = PI + 0.3; scene.add(sflag.root);
  const reserve = []; for (let r = 0; r < 13; r++) { for (let c = 0; c < 16; c++) reserve.push([-87 + c * 1.7 + (r % 2) * 0.4, -19.5 + r * 1.75, hsh(r * 31 + c, 4)]); for (let c = 0; c < 14; c++) reserve.push([58 + c * 1.7 + (r % 2) * 0.4, -19.5 + r * 1.75, hsh(r * 37 + c, 5)]); }
  for (const [x, z] of [[-48.8, -5.6], [-46.2, -5.6], [-49.5, -7.6], [-45.5, -7.6]]) reserve.push([x, z, hsh(x * 7, z)]);
  for (let i = 0; i < 4; i++) { place('banner', -85 + i * 8.5, -21.2, PI, 0.9, [0.55, 0.75, 1.3]); place('banner', 60 + i * 7.5, -21.2, PI, 0.9, [0.55, 0.75, 1.3]); }

  // ======================= TÊN =======================
  const deaths = new Map(), stuck = [];
  const anchorW = a => { const an = AR[a.side].anchor[a.bin]; return V3(...an.N).applyAxisAngle(UPV, a.yaw).add(V3(a.x, a.y, a.z)); };
  function solve(P0, P1, th0) { const dx = P1.x - P0.x, dz = P1.z - P0.z, Dh = Math.hypot(dx, dz), h = P1.y - P0.y; let th = th0 * PI / 180; while (Dh * Math.tan(th) - h < 0.6) th += 0.05;
    const v = Math.sqrt(GACC * Dh * Dh / (2 * Math.cos(th) ** 2 * (Dh * Math.tan(th) - h))), T = Dh / (v * Math.cos(th)); return { P0, H: V3(dx, 0, dz), vy: v * Math.sin(th), T }; }
  const shotTimes = a => { const L = []; for (let k = 0; ; k++) { const t = a.t0 + (k + REL) * AIM_T; if (t > (a.last ?? DUR)) break; L.push(t); } return L; };
  const arrows = [], used = new Set();
  // tên trúng định trước: 2 cung thủ đỏ trúng loạt tên yểm hộ (ngã trong khung cảnh 6)
  for (const [vic, td] of [[reds.find(r => Math.abs(r.x - crenelX(-54)) < 0.1), 16.75], [reds.find(r => Math.abs(r.x - crenelX(-60)) < 0.1), 17.55]]) { let best = null;
    for (const s of blues) for (const tr of shotTimes(s)) { const key = s.id + ':' + tr; if (used.has(key)) continue; const r = solve(anchorW(s), V3(vic.x, vic.y + 1.3, vic.z), s.bin), err = Math.abs(tr + r.T - td); if (!best || err < best.err) best = { err, s, tr, r, key }; }
    used.add(best.key); arrows.push({ t0: best.tr, ...best.r, hit: true, big: true }); deaths.set(vic.id, { t: best.tr + best.r.T, back: true }); }
  // lính đỏ cạnh lỗ châu mai bị đá phá
  const merVictim = reds.find(r => Math.abs(r.x - crenelX(-66)) < 0.1);
  // tên đỏ: cắm vào khiên đứng (khiên đang tiến), còn lại cắm đất quanh quân xanh
  const shL = shields.filter(q => q.x < 0), shR = shields.filter(q => q.x > 0), blL = blues.filter(q => q.x < 0), blR = blues.filter(q => q.x > 0), rdL = reds.filter(q => q.x < 0), rdR = reds.filter(q => q.x > 0);
  const shieldPos = (s, t) => { const st = shieldState(s, t), L = pavLocal(t, s); return V3(s.x, L.y, st.z + L.dz); };
  for (const s of archers) for (const tr of shotTimes(s)) { const key = s.id + ':' + tr; if (used.has(key)) continue; const dd = deaths.get(s.id); if (dd && dd.t < tr) continue; if (s === merVictim && tr > 13.2) continue;
    const h1 = hsh(s.id * 31 + Math.round(tr * 10), 7), h2 = hsh(s.id * 17 + Math.round(tr * 10), 8), P0 = anchorW(s);
    if (s.side === 0) { const SH = s.x < 0 ? shL : shR, BL = s.x < 0 ? blL : blR;
      if (tr > 6.0 && tr < 20 && h2 < 0.8) { const sh = SH[Math.floor(h1 * SH.length)], off = V3((h2 - 0.4) * 0.7, (hsh(s.id, tr * 7 | 0) - 0.5) * 1.1, -0.04); let r = solve(P0, shieldPos(sh, tr + 1.3).add(off), s.bin); r = solve(P0, shieldPos(sh, tr + r.T).add(off), s.bin);
        if (r.T + tr < TR) { arrows.push({ t0: tr, ...r, hit: false, sh, tHit: tr + r.T }); continue; } }
      const v = BL[Math.floor(h1 * BL.length)], st = v.mv(tr + 1.4); arrows.push({ t0: tr, ...solve(P0, V3(v.x + (h2 - 0.5) * 5, 0, st.z - 3 - h1 * 4), s.bin), hit: false }); }
    else { const RS2 = s.x < 0 ? rdL : rdR, v = RS2[Math.floor(h1 * RS2.length)]; let tgt = h2 < 0.45 ? V3(v.x + (h1 - 0.5) * 3, 3 + h2 * 6, WZ + 0.02) : h2 < 0.8 ? V3(v.x + (h2 - 0.5) * 4, WALL_H + 0.12, WZ - 2 - h1 * 3.5) : V3(v.x + (h1 - 0.5) * 6, PAR_Y + 0.3, WZ - 0.2);
      if (Math.abs(tgt.x - XS) < 1.2 || Math.abs(tgt.x - XP) < 1.2) tgt.x += 2.4;
      arrows.push({ t0: tr, ...solve(P0, tgt, s.bin), hit: false, big: tr < 19 }); } }
  const ARS = 1.45, arrM = new THREE.InstancedMesh(ARROW_GEO, ARROW_MAT, arrows.length + 4); arrM.frustumCulled = false; scene.add(arrM);
  const trailM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.03, 1, 5).translate(0, -0.5, 0).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.4, depthWrite: false }), arrows.length + 4); trailM.frustumCulled = false; scene.add(trailM);
  const _d = V3(), _p = V3(), _sc = V3(ARS, ARS, ARS);
  function arrowAt(a, ta, shift = null) { const u = ta / a.T; _p.set(a.P0.x + a.H.x * u, a.P0.y + a.vy * ta - 0.5 * GACC * ta * ta, a.P0.z + a.H.z * u); _d.set(a.H.x / a.T, a.vy - GACC * ta, a.H.z / a.T).normalize(); _Q.setFromUnitVectors(ZP, _d); _p.addScaledVector(_d, -ARROW_L * ARS * (a.hit ? 0.7 : 0.82)); if (shift) _p.add(shift); return _M.compose(_p, _Q, _sc); }

  // ======================= MÁY BẮN ĐÁ (xe bắn đá) =======================
  for (const o of TREBS) o.visible = false;
  const TS = 0.85, trebs = [], ARM_A = 2.55, SW = 0.85, REL_U = 0.62;
  [-70, -30, 30, 70].forEach((x, i) => { const o = inst('trebuchet', [0.85, 0.95, 1.1]); o.scale.setScalar(TS); o.position.set(x, G(x, 76), 76); scene.add(o);
    trebs.push({ o, arm: o.getObjectByName('arm'), sling: o.getObjectByName('sling'), stone: o.getObjectByName('stone'), x, fires: [], crew: [] }); for (let k = 0; k < 6; k++) trebs[i].crew.push({ dx: (k % 3 - 1) * 0.8, dz: -4.4 - Math.floor(k / 3) * 1.0 }); });
  const armAng = u => u < 0 ? 0 : u < 1 ? -ARM_A * (u * u * (3 - 2 * u)) ** 1.25 : u < 2.5 ? -ARM_A - 0.12 * Math.sin((u - 1) * 5) * Math.exp(-(u - 1) * 2) : u < 6.5 ? -ARM_A * (1 - sm(3.2, 6.5, u)) : 0;
  function trebPose(tb, tau) { let last = -1e9; for (const f of tb.fires) if (tau >= f - 0.01) last = f; const u = (tau - last) / SW; const a = last < -1e8 ? 0 : armAng(u);
    tb.arm.rotation.x = a; const hang = -a, ext = -0.946, w = last < -1e8 ? 0 : u < 0.3 ? 0 : u < REL_U ? sm(0.3, REL_U, u) : u < REL_U + 1.2 ? 1 - sm(REL_U, REL_U + 1.2, u) : 0; tb.sling.rotation.x = lerp(hang, ext, w);
    tb.stone.visible = last < -1e8 || u < REL_U || tau > last + 7.6; return { last, u }; }
  // lịch bắn: [máy, thời điểm chạm đích (hoặc bắn), đích]; viên phá châu mai bắn sớm (bay ~6 s) để chạm lúc 13.5 s
  const MER_HIT = 13.5, shotsT = [[1, MER_HIT, [MER_X - 0.3, PAR_Y + 0.5, MER_Z + 0.36], 'mer'], [0, -10.6, [-82, 3.6, WZ + 0.05]], [2, -2.6, [44, 3.2, WZ + 0.05]], [3, -6.0, [70, 5.0, WZ + 0.05]], [2, -16.4, [58, 0, -59.5]], [3, -19.8, [-30, 0, -40]], [0, -24.0, [-86, 4.2, WZ + 0.05]], [1, -27.4, [-74, 3.0, WZ + 0.05]]];
  const stones = [];
  for (const [i, tt, tg, tag] of shotsT) { const tb = trebs[i]; trebPose({ ...tb, fires: [0] }, REL_U * SW - 1e-4); tb.o.updateMatrixWorld(true); const P0 = tb.stone.getWorldPosition(V3()), P1 = V3(...tg);
    const Dh = Math.hypot(P1.x - P0.x, P1.z - P0.z), T = Math.sqrt(2 * Dh * Math.tan(0.9) / GACC) * 0.98, f = tt > 0 ? tt - T - REL_U * SW : -tt; tb.fires.push(f);
    const v = V3((P1.x - P0.x) / T, (P1.y - P0.y + 0.5 * GACC * T * T) / T, (P1.z - P0.z) / T); stones.push({ t0: f + REL_U * SW, P0, v, T, P1, wall: tag !== 'mer' && Math.abs(P1.z - (WZ + 0.05)) < 0.2, top: tag === 'mer', mer: tag === 'mer', seed: stones.length * 10 + 3, tb: i }); }
  for (const tb of trebs) tb.fires.sort((a, b) => a - b);
  const SCAM = stones[1];   // viên đá máy quay bám theo ở cảnh 4
  const stoneGeo = new THREE.IcosahedronGeometry(0.34, 1), stM = new THREE.InstancedMesh(stoneGeo, stoneMat, 16); stM.castShadow = true; stM.frustumCulled = false; scene.add(stM);
  const stonePos = (s, ta) => { const t2 = Math.min(ta, s.T), p = s.P0.clone().addScaledVector(s.v, t2); p.y -= 0.5 * GACC * t2 * t2; return p; };
  // lỗ châu mai nguyên vẹn (thay khối đã bỏ khỏi tường chung) + các mảnh vỡ
  const merlon = new THREE.Group(); { const m1 = new THREE.Mesh(boxG(2.56 - 0.65, 0.85, 0.7), MB); m1.position.set(MER_X, WALL_H + 0.975, MER_Z); const m2 = new THREE.Mesh(boxG(2.06, 0.1, 0.78), MS); m2.position.set(MER_X, WALL_H + 1.45, MER_Z); merlon.add(m1, m2); merlon.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(merlon); }
  const chunks = []; { const NX = 4, NY = 2; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const k = chunks.length, r1 = hsh(k, 21), r2 = hsh(k, 22), r3 = hsh(k, 23);
      const p0 = V3(MER_X - 0.72 + i * 0.48, WALL_H + 0.76 + j * 0.42, MER_Z), v0 = V3((i - 1.5) * 1.3 + (r1 - 0.5), 2.2 + r2 * 3, -(2.5 + r3 * 4.5) * (j ? 1 : 0.7) + (i === 3 && j === 0 ? 7 : 0)); const sz = V3(0.42 + r1 * 0.12, 0.38 + r2 * 0.08, 0.5 + r3 * 0.25);
      const land = (x, z) => z < WZ - 6 ? 0.05 : z < WZ - 0.7 ? WALK_Y : z < -70 ? 0.05 : YW - 0.3; let tl = 0, gy = 0; for (let it = 0; it < 3; it++) { gy = land(p0.x + v0.x * tl, p0.z + v0.z * tl) + sz.y / 2; tl = (v0.y + Math.sqrt(Math.max(0, v0.y * v0.y + 2 * GACC * (p0.y - gy)))) / GACC; }
      chunks.push({ p0, v0, sz, tl, spin: 4 + r1 * 8, ax: V3(r1 - 0.5, r2 - 0.5, r3 - 0.5).normalize(), water: gy < 0 }); } }
  const chM = new THREE.InstancedMesh(boxG(1, 1, 1), MB, chunks.length); chM.castShadow = true; chM.frustumCulled = false; scene.add(chM);
  // bụi + vụn khi đá chạm (dùng lại)
  const NDU = 34, NDB = 22, dust = makeAlphaInst(new THREE.IcosahedronGeometry(1, 1), 0xc9bda2, stones.length * NDU, { roughness: 1, emissive: 0x2a251c }), deb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.16, 0), stoneMat, stones.length * NDB); deb.castShadow = true; deb.frustumCulled = false; scene.add(deb);
  function impacts(tau) { let nd = 0, nb = 0;
    for (const s of stones) { const tI = s.t0 + s.T, age = tau - tI; if (age < 0 || age > 9) continue; const nrm = s.wall || s.mer ? V3(0, 0.25, 1).normalize() : V3(0, 1, 0), K = s.mer ? 1.5 : 1;
      for (let k = 0; k < NDU; k++) { const r1 = hsh(s.seed * 100 + k, 1), r2 = hsh(s.seed * 100 + k, 2), r3 = hsh(s.seed * 100 + k, 3), sp = (2 + 5 * r1) * K, dir = V3(r2 - 0.5, 0.6 + r3, r1 - 0.5).normalize().add(nrm).normalize();
        const a = Math.max(0, age - r3 * 0.15), drag = (1 - Math.exp(-a * 2.2)) / 2.2, p = s.P1.clone().addScaledVector(dir, sp * drag); p.y += a * 0.6 + 0.2; if (!s.wall && !s.top) p.y = Math.max(p.y, 0.3);
        const sc = (0.22 + 0.55 * r2) * (0.4 + 1.3 * (1 - Math.exp(-a * 1.5))) * K, al = (1 - sm(0.2, 1.3 + r1 * 1.5, a)) * 0.26 * sm(0, 0.06, a); dust.setMatrixAt(nd, compose(p.x, p.y, p.z, r1 * 6, 0, 0, sc)); dust.al.setX(nd++, al); }
      for (let k = 0; k < NDB; k++) { const r1 = hsh(s.seed * 77 + k, 4), r2 = hsh(s.seed * 77 + k, 5), r3 = hsh(s.seed * 77 + k, 6);
        const v0 = V3((r1 - 0.5) * 6, 2 + r2 * 5, (r3 - 0.5) * 6).add(nrm.clone().multiplyScalar((3 + 4 * r1) * (s.mer ? -0.6 : 1))); const y0 = s.P1.y;
        const land = (x, z) => (s.top && z < WZ - 0.7 && z > WZ - 6) ? WALK_Y : (z > -70 && z < -62 && Math.abs(x) > 38) || (z > -52 && z < -44 && Math.abs(x) < 38) ? YW - 0.2 : 0.05;
        const gy = land(s.P1.x + v0.x * 0.8, s.P1.z + v0.z * 0.8), t1 = (v0.y + Math.sqrt(Math.max(0, v0.y * v0.y + 2 * GACC * (y0 - gy)))) / GACC;
        const tt = Math.min(age, t1), p = V3(s.P1.x + v0.x * tt, y0 + v0.y * tt - 0.5 * GACC * tt * tt, s.P1.z + v0.z * tt); if (gy < 0 && age > t1) continue;
        const rot = Math.min(age, t1) * (3 + r1 * 8); deb.setMatrixAt(nb++, compose(p.x, p.y, p.z, rot, rot * 0.7, 0, 0.6 + r2 * 1.1)); } }
    dust.count = nd; dust.instanceMatrix.needsUpdate = true; dust.al.needsUpdate = true; deb.count = nb; deb.instanceMatrix.needsUpdate = true; }

  // ======================= THANG THƯỜNG KHÁC (người leo vẽ instanced từ khung "leo" đã nướng) =======================
  const CLIMB = (() => { setBakeTint(new THREE.Color(...BLUE)); const u = tmpU('spear'); for (const n of ['attach-righthand', 'attach-lefthand']) u.obj.getObjectByName(n).visible = false;
    u.cl = { Idle: clip('spear', 'Idle') }; u.seed = 0; legLens(u); const F0 = fr(V3(0, 0, 0), new THREE.Quaternion()), geos = [];
    for (let f = 0; f < 8; f++) { climbPose(u, F0, 4 * RUNG + f / 8 * 2 * RUNG, 0); geos.push(bakeGeo([u.root], new THREE.Color(...BLUE))); } scene.remove(u.root); return { geos }; })(); PB.cl = mkPool(CLIMB, 40);
  const extraFalls = [], gClimb = [];
  for (const L of ladders) if (!L.role) for (let k = 0; k < 3; k++) { const tc = L.tUp + 0.25 + k * 1.4, xw = L.x + 2.2, zw = -50.6 + k * 1.2, zq = FOOT_Z + 0.33 + k * 1.05;
    const d1 = Math.hypot(2.2, -61.8 - zw), d2 = -61.8 - zq, tQ = tc - k * 1.05 / 1.6 - 0.05; let tRun = L.tP - 0.4 + k * 0.4; const t2 = Math.min(tRun + (d1 + d2) / 3.4, tQ - 0.05); tRun = Math.min(tRun, t2 - (d1 + d2) / 3.4);
    const keys = [[0, xw, zw + 16.4], [TGO, xw, zw + 16.4], [TGO + 16.4 / VADV, xw, zw], [tRun, xw, zw], [tRun + d1 / 3.4, L.x, -61.8], [t2, L.x, zq, PI], [tQ, L.x, zq, PI], [tc, L.x, FOOT_Z + 0.33, PI]];
    gClimb.push({ L, k, tc, v: 1.1 - k * 0.1, sMax: [4.6, 3.0, 1.5][k], tD: TR + 0.35 + k * 0.1, track: makeTrack(keys), id: 900 + gClimb.length }); }
  const gS = (c, t) => { const up = clamp((Math.min(t, c.tD) - c.tc) * c.v, 0, c.sMax); return t < c.tD ? up : Math.max(0, up - (t - c.tD) * 1.3); };
  const gDownEnd = c => c.tD + gS(c, c.tD) / 1.3;
  // đá thả từ mặt thành trúng người leo cao nhất trên thang phải gần Ngọ Môn
  const R1 = gClimb.find(c => c.L.x > 50 && c.L.x < 55 && c.k === 0), rock2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), stoneMat); rock2.castShadow = true; scene.add(rock2);
  R1.hitT = R1.tc + R1.sMax / R1.v + 1.2; { const F = ladderFrame(R1.L, R1.hitT), s = gS(R1, R1.hitT), head = LP(F, 0, s + 1.62, 0.42); R1.rockY0 = WALK_Y + 1.9; R1.rockT0 = R1.hitT - Math.sqrt(2 * (R1.rockY0 - head.y) / GACC); R1.head = head;
    R1.fall = makeFall(R1.hitT, LP(F, 0, s + 0.95, 0.34), F.q.clone().multiply(Q_PI), V3(1.4, 0.6, 1.9), 2.2, F.e); extraFalls.push(R1.fall); R1.rockFall = makeFall(R1.hitT, head, new THREE.Quaternion(), V3(0.5, 1, 1.6), 0, UPV); extraFalls.push(R1.rockFall); }

  // ======================= THANG MÂY (雲梯): xe bánh gỗ, mái che người đẩy, thang gấp 2 đoạn quay quanh chốt =======================
  const clMat = new THREE.MeshStandardMaterial({ color: 0x7a5834, roughness: 0.85, flatShading: true }), clDark = new THREE.MeshStandardMaterial({ color: 0x4a3420, roughness: 0.9, flatShading: true }), clHide = new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 1, flatShading: true });
  const CZF = -61.3, CPY = 3.2, CPZ = 0.5, CTIP = WZ - 0.15, CTIPY = PAR_Y + 0.95 + 0.06;   // đầu thang gác lên hai đầu châu mai hai bên khe
  const CL_D = Math.hypot(CTIP - (CZF + CPZ), CTIPY - CPY), CL_L = CL_D / 2, CL_A = Math.atan2(CTIPY - CPY, (CZF + CPZ) - CTIP);
  function clSeg() { const g = new THREE.Group(); for (const sx of [-0.45, 0.45]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, CL_L, 0.16), clMat); b.position.set(sx, CL_L / 2, 0); g.add(b); }
    for (let k = 1; k * 0.38 < CL_L - 0.1; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.12), clMat); r.position.set(0, k * 0.38, 0.03); g.add(r); } g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); scene.add(g); return g; }
  function cartMesh() { const g = new THREE.Group(), B = (w, h, d, x, y, z, m = clMat, rx = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); return o; };
    B(2.6, 0.28, 5.6, 0, 1.0, 2.8); for (const sx of [-1.1, 1.1]) B(0.22, 0.3, 6.0, sx, 0.78, 2.9, clDark);
    for (const sx of [-1.15, 1.15]) { B(0.2, CPY - 1.0, 0.2, sx, (CPY + 1.0) / 2, CPZ, clDark); B(0.18, 2.0, 0.18, sx, 2.1, 5.3, clDark); B(0.16, 2.2, 0.16, sx * 1.25, 1.25, 8.2, clDark); }
    B(2.6, 0.2, 0.2, 0, CPY, CPZ, clDark); B(2.6, 0.16, 0.16, 0, 3.05, 5.3, clDark);
    B(3.1, 2.1, 0.12, 0, 2.05, -0.15, clHide, -0.1); for (const sx of [-1.5, 1.5]) B(0.1, 2.1, 1.0, sx, 2.05, 0.3, clHide);   // tấm chắn trước bọc da
    B(3.4, 0.1, 3.4, 0, 2.45, 6.9, clHide, 0.06);   // mái che phía sau cho người đẩy
    const wheels = []; for (const sx of [-1.5, 1.5]) for (const z of [1.0, 4.6]) { const p = new THREE.Group(), w = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.24, 14), clDark); w.rotation.z = PI / 2; p.add(w); const sp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.2, 0.12), clMat); p.add(sp); p.position.set(sx, 0.65, z); g.add(p); wheels.push(p); }
    g.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); scene.add(g); g.wheels = wheels; return g; }
  const clouds = [{ x: CLX[0], tD0: 22.9, brk: 36.7, w0: 27.0, side: -1 }, { x: CLX[1], tD0: 23.6, brk: null, w0: 26.2, side: 1 }].map((C, ci) => {
    C.cart = cartMesh(); C.s1 = clSeg(); C.s2 = clSeg(); C.mv = adv(-42, CZF, TGO, 1.4); C.piv = V3(C.x, CPY, CZF + CPZ);
    C.push = []; for (const [dx, dz] of [[-1.2, 6.0], [-0.4, 6.0], [0.4, 6.0], [1.2, 6.0], [-1.2, 7.2], [-0.4, 7.2], [0.4, 7.2], [1.2, 7.2], [-1.85, 3.0], [1.85, 3.2]]) C.push.push({ dx, dz, id: 700 + ci * 20 + C.push.length });
    C.walk = []; for (let k = 0; k < 6; k++) C.walk.push({ k, id: 760 + ci * 10 + k, q: V3(C.x + (k % 2 ? 0.45 : -0.45), 0, 9.2 + (k >> 1) * 1.1), t0: C.w0 + k * 1.0 });
    return C; });
  const clAng = (C, t) => { const a1 = lerp(PI, CL_A, ease(clamp((t - C.tD0) / 1.6))), u = ease(clamp((t - C.tD0 - 0.9) / 1.4)); let a2 = a1 + PI * (1 - u), yaw = 0;
    if (C.brk) { yaw = 0.07 * sm(C.brk - 0.8, C.brk, t); const b = clamp((t - C.brk) / 0.85); if (b > 0) a2 = CL_A - (CL_A + 1.42) * b * b + (t > C.brk + 0.85 ? 0.05 * Math.sin((t - C.brk - 0.85) * 10) * Math.exp(-(t - C.brk - 0.85) * 4) : 0); }
    return { a1, a2, yaw, fold: 1 - u }; };
  const clDir = a => V3(0, Math.sin(a), -Math.cos(a));
  function clGeom(C, t) { const z = C.mv(t).z, piv = V3(C.x, CPY, z + CPZ), A = clAng(C, t), qy = new THREE.Quaternion().setFromAxisAngle(UPV, A.yaw), d1 = clDir(A.a1).applyQuaternion(qy), d2 = clDir(A.a2).applyQuaternion(qy);
    const hinge = piv.clone().addScaledVector(d1, CL_L); hinge.y += 0.16 * A.fold; return { z, piv, d1, d2, hinge, A }; }
  // đường đi của người lên thang mây: sau xe -> bậc lên sàn xe -> lên chốt -> dọc 2 đoạn thang -> (thang phải) xuống mặt thành
  function clPath(C, w) { const zF = CZF, P = [V3(w.q.x, 0, zF + w.q.z), V3(C.x, 1.15, zF + 5.4), V3(C.x, 1.15, zF + 1.5), V3(C.x, CPY + 0.1, zF + CPZ)];
    const tip = P[3].clone().addScaledVector(clDir(CL_A), CL_D); P.push(P[3].clone().addScaledVector(clDir(CL_A), CL_L), tip); if (C.side > 0 && w.k < 2) P.push(V3(C.x + (w.k ? 0.7 : -0.2), PAR_Y + 0.02, WZ - 0.4), V3(C.x + (w.k ? 1.0 : -0.3), WALK_Y, WZ - 1.35 - w.k * 0.4));
    const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); return { P, cum, Lad0: cum[3], Lseg2: cum[4], Ltip: cum[5] }; }
  const pathPt = (pp, s) => { for (let i = 1; i < pp.P.length; i++) if (s <= pp.cum[i] || i === pp.P.length - 1) { const u = clamp((s - pp.cum[i - 1]) / (pp.cum[i] - pp.cum[i - 1])); return pp.P[i - 1].clone().lerp(pp.P[i], u); } };
  for (const C of clouds) for (const w of C.walk) { w.pp = clPath(C, w); const end = w.pp.cum[w.pp.cum.length - 1];
    w.sStop = C.side > 0 ? (w.k < 2 ? end : w.pp.Ltip - 1.1 * (w.k - 1)) : w.pp.Ltip - 1.1 * w.k; w.v = 2.6;
    if (C.side > 0 && w.k < 2) { w.tKill = w.t0 + end / w.v + 0.6 + w.k * 0.15; }
    if (C.side < 0 && w.k === 0) { w.tKill = w.t0 + w.sStop / w.v + 0.2; const p = pathPt(w.pp, w.sStop); w.fall = makeFall(w.tKill, p.clone().add(V3(0, 0.95, 0)), new THREE.Quaternion().setFromAxisAngle(UPV, PI), V3(-0.4, 0.9, 2.7), 2.4, V3(1, 0, 0)); extraFalls.push(w.fall); } }
  const wS = (w, t) => { const up = clamp((Math.min(t, TR) - w.t0) * w.v, 0, w.sStop); return t < TR ? up : Math.max(0, up - (t - TR) * 2.0); };
  // thang mây trái gãy khớp: những người đang ở đoạn ngoài rơi xuống hào
  for (const C of clouds) if (C.brk) for (const w of C.walk) { if (w.fall) continue; const s = wS(w, C.brk); if (s > w.pp.Lseg2 + 0.2) { const G = clGeom(C, C.brk), p = G.hinge.clone().addScaledVector(G.d2, s - w.pp.Lseg2);
      w.fall = makeFall(C.brk + 0.15 + (s - w.pp.Lseg2) * 0.03, p.add(V3(0, 0.95, 0)), new THREE.Quaternion().setFromAxisAngle(UPV, PI), V3((w.k % 2 ? 1 : -1) * 0.8, -0.8, 0.6), -2.0, V3(1, 0, 0)); extraFalls.push(w.fall); } }
  // lính giáo đỏ giữ các khe thang / khe thang mây (instanced)
  const redSp = []; for (const L of ladders) if (!L.role) for (const dx of [-1.35, 1.35]) redSp.push({ x: L.x + dx, z: WZ - 2.3, yaw: 0, t0: L.tUp + 2.5, t1: TR + 1.5, id: redSp.length });
  for (const C of clouds) for (const [dx, dz] of [[-1.15, -1.6], [1.15, -1.7], [0.1, -2.6]]) redSp.push({ x: C.x + dx, z: WZ + dz, yaw: -Math.sign(dx) * 0.5, t0: C.w0 + 7.6, t1: TR + 1.0, id: redSp.length });
  const instFall = f => { const st = fallState(f, tauNow); if (st.gone) return null; const up = V3(0, 1, 0).applyQuaternion(st.q); return _M.compose(st.p.addScaledVector(up, -0.95), st.q, V3(1, 1, 1)); };
  let tauNow = 0;
  // ======================= KẾ HOẠCH CÁI CHẾT trên thang + bắn nước =======================
  const splashes = []; for (const f of extraFalls) splashes.push({ t: f.tl, p: f.land, k: 1.0 });
  { // người leo 1: trúng đá lăn
    const F = ladderFrame(sL, cS1.hitT), s = sOf(cS1, cS1.hitT), pc = LP(F, 0, s + 0.95, 0.34), q = F.q.clone().multiply(Q_PI);
    cS1.fall = makeFall(cS1.hitT, pc, q, V3(-1.35, 0.7, 1.9), 2.2, F.e); splashes.push({ t: cS1.fall.tl, p: cS1.fall.land, k: 1.1 }); splashes.push({ t: rockFall.tl, p: rockFall.land, k: 0.6 }); }
  for (const c of cP) {   // ba người trên thang bị đẩy đổ: rời thang khi góc đổ vượt detachA (vận tốc = vận tốc điểm trên thang đang quay)
    const L = c.L; let td = L.push + 0.8; for (let t = L.push + 0.8; t < L.tLand; t += 0.005) if (L.ang(t) >= c.detachA) { td = t; break; }
    const s = sOf(c, td), P = t => LP(ladderFrame(L, t), 0, s + 0.95, 0.34), pc = P(td), v = P(td + 0.01).sub(P(td - 0.01)).multiplyScalar(50); v.x += c.dvx; v.y += 0.6;
    c.fall = makeFall(td, pc, ladderFrame(L, td).q.clone().multiply(Q_PI), v, 2.6, ladderFrame(L, td).e); splashes.push({ t: c.fall.tl, p: c.fall.land, k: 1.2 }); }
  for (const L of ladders) if (isFinite(L.tLand)) { const F = ladderFrame(L, L.tLand + 0.01), top = LP(F, 0, LAD_L - 0.4, 0); splashes.push({ t: L.tLand, p: V3(top.x, YW, top.z), k: 0.9 }); }
  for (const ch of chunks) if (ch.water) splashes.push({ t: MER_HIT + ch.tl, p: V3(ch.p0.x + ch.v0.x * ch.tl, YW, ch.p0.z + ch.v0.z * ch.tl), k: 0.45 });
  const NSP = 40, drops = makeAlphaInst(new THREE.IcosahedronGeometry(0.07, 0), 0xe6f2f4, splashes.length * NSP, { roughness: 0.3, emissive: 0x30383a });
  const rings = makeAlphaInst(new THREE.RingGeometry(0.75, 1, 24).rotateX(-PI / 2), 0xe8f4f4, splashes.length * 2, { roughness: 0.3, side: THREE.DoubleSide, emissive: 0x30383a });
  function splashTick(tau) { let n = 0, nr = 0;
    for (const [si, S] of splashes.entries()) { const age = tau - S.t; if (age < 0 || age > 2.4) continue;
      for (let k = 0; k < NSP; k++) { const r1 = hsh(si * 131 + k, 1), r2 = hsh(si * 131 + k, 2), r3 = hsh(si * 131 + k, 3), a = age - r3 * 0.12; if (a < 0) continue;
        const vu = (2.5 + 4.5 * r1 * r1) * S.k, vr = (0.4 + 1.8 * r2) * Math.sqrt(S.k), th = r3 * 2 * PI + k, y = YW + vu * a - 0.5 * GACC * a * a; if (y < YW - 0.05) continue;
        drops.setMatrixAt(n, compose(S.p.x + Math.cos(th) * vr * a, y, S.p.z + Math.sin(th) * vr * a, 0, 0, 0, (0.7 + r2) * S.k)); drops.al.setX(n++, 0.85 * (1 - sm(0.6, 1.4, a))); }
      for (let k = 0; k < 2; k++) { const a = age - k * 0.25; if (a < 0) continue; rings.setMatrixAt(nr, compose(S.p.x, YW + 0.02, S.p.z, 0, 0, 0, (0.3 + 2.4 * (1 - Math.exp(-a * 1.6))) * S.k)); rings.al.setX(nr++, 0.6 * (1 - sm(0.2, 2.2, a))); } }
    drops.count = n; drops.instanceMatrix.needsUpdate = true; drops.al.needsUpdate = true; rings.count = nr; rings.instanceMatrix.needsUpdate = true; rings.al.needsUpdate = true; }
  // người leo 2: lên tới đỉnh thang -> trèo qua khe châu mai -> xuống mặt thành -> bị chém
  tTop = cS2.tc + cS2.sMax / cS2.v; tKill = tTop + 0.95;

  // ======================= ỐNG KÍNH =======================
  const stoneCam = t => { const p = stonePos(SCAM, Math.max(0, t - SCAM.t0)); return p; };
  let camSm = null;
  D.shots = [
    { a: 0, b: 3.5, f: kf(0, 3.5, [-50, 19, 14, -78, 2, -60, 46], [-53, 16.5, 7, -78, 2, -62, 44]) },                                   // 1 toàn cảnh cao sau lưng đại quân
    { a: 3.5, b: 6, f: kf(3.5, 6, [-37.6, 1.3, -47.8, -47.0, 2.0, -40.0, 44], [-37.9, 1.35, -47.3, -47.6, 1.9, -40.2, 44]) },          // 2 lính cờ lệnh + hàng khiên
    { a: 6, b: 10, f: t => { const z = shields[0].mv(t).z; return [-40.5, 1.55, z - 2.6, -60, 1.6, z + 5.5, 50]; } },                  // 3 chạy ngang song song tiền quân
    { a: 10, b: 12.5, f: t => { const tb = trebs[0], base = [tb.x + 13, 4.5, 89]; if (t < SCAM.t0 + 0.15) return [...base, tb.x - 1, 6, 74, 48];
        const p = stoneCam(t), u = sm(SCAM.t0 + 0.15, SCAM.t0 + 0.9, t), L = V3(tb.x - 1, 6, 74).lerp(p, u); return [base[0] - 2 * u, base[1] + 2 * u, base[2], L.x, L.y, L.z, 48 - 22 * u]; } },  // 4 xe bắn đá -> theo viên đá
    { a: 12.5, b: 15, f: kf(12.5, 15, [-60.0, 6.0, -62.6, MER_X + 0.6, 6.9, MER_Z, 44], [-59.7, 5.9, -63.2, MER_X + 0.5, 6.9, MER_Z, 44]) },  // 5 đá vỡ châu mai (quay chậm)
    { a: 15, b: 16.5, f: kf(15, 16.5, [-45.6, 0.9, -60.6, -55, 6.0, -72, 56], [-46.0, 1.0, -61.0, -55.5, 6.6, -72, 56]) },               // 6a từ mép hào nhìn lên
    { a: 16.5, b: 18.5, f: kf(16.5, 18.5, [-57.6, 8.4, -77.4, -57.6, 5.2, -62, 62], [-57.8, 8.5, -77.7, -57.7, 4.8, -60, 62]) },          // 6b ngược từ mặt thành
    { a: 18.5, b: 22.5, f: kf(18.5, 22.5, [-84.5, 3.4, -57.0, -78.5, 2.4, -69.5, 52], [-85.2, 3.8, -57.8, -78.0, 3.0, -70.0, 52]) },          // 7 mép hào 3/4: ván cầu, dựng thang
    { a: 22.5, b: 26.0, f: kf(22.5, 26.0, [CLX[0] - 9.6, 1.3, -63.2, CLX[0], 4.2, -64.8, 62], [CLX[0] - 10.2, 1.5, -63.6, CLX[0], 4.6, -66.0, 62]) },  // 7b thang mây duỗi vắt qua hào (góc thấp)
    { a: 26.0, b: 29.3, f: kf(26.0, 29.3, [XS + 2.3, 0.55, -66.6, XS - 0.1, 4.6, -71.4, 56], [XS + 2.6, 0.6, -66.3, XS - 0.2, 5.0, -71.4, 56]) },  // 8 góc thấp từ chân thang
    { a: 29.3, b: 31.4, f: kf(29.3, 31.4, [XS + 0.9, 7.9, -77.0, XS + 0.9, 6.9, -72.6, 50], [XS + 0.8, 7.85, -77.2, XS + 0.8, 6.8, -72.8, 50]) },  // 8b cận mặt thành
    { a: 31.4, b: 35.1, f: kf(31.4, 35.1, [XP + 7.0, 9.6, -71.8, XP - 0.4, 4.6, -69.4, 56], [XP + 7.4, 10.0, -71.4, XP - 0.8, 2.0, -66.5, 56]) },  // 9 nghiêng từ mặt thành: đẩy đổ thang (quay chậm)
    { a: 35.1, b: 38.1, f: kf(35.1, 38.1, [CLX[0] + 9.5, 8.6, -60.5, CLX[0] - 0.5, 4.2, -68.0, 52], [CLX[0] + 10.5, 8.2, -59.5, CLX[0] - 0.8, 3.4, -68.0, 52]) },  // 9b thang mây gãy
    { a: 38.1, b: 41.1, f: kf(38.1, 41.1, [XS - 4.5, 11.6, -73.6, -62, 0, -60, 58], [XS - 6.0, 12.4, -73.8, -63, 0, -55, 56]) },        // 10 từ mặt thành nhìn ra: quân xanh lùi
    { a: 41.1, b: DUR + 1, f: t => keyed([[41.1, -62, 10.5, -63.5, -44, 8.5, -73, 46], [42.5, -47, 24, -44, -16, 12, -73, 44], [DUR, -14, 19, -32, 0, 15, -73, 42]], t) },                   // 11 dolly theo dãy cờ 守 về Ngọ Môn
  ];
  D.caps = [
    [0.4, 3.45, 'Quân vây áp thành', 'Hoàng thành bị vây mặt nam — đại quân xanh dàn thế dưới soái kỳ.'],
    [3.6, 6.1, 'Lệnh công thành', 'Cờ lệnh 令 phất hai nhịp — hàng khiên đồng loạt nâng lên.'],
    [6.2, 9.95, 'Tiền quân áp sát hào', 'Khiên che trước, ván cầu và thang theo sau — tên quân thủ cắm phập vào khiên.'],
    [10.05, 12.55, 'Xe bắn đá yểm trợ', 'Phu giật dây, cần vung — đá tảng bay vồng về phía mặt thành.'],
    [15.1, 18.45, 'Mưa tên yểm hộ', 'Cung thủ quân vây bắn đồng loạt, ép quân thủ nấp sau châu mai.'],
    [18.6, 22.45, 'Bắc cầu vượt hào — dựng thang', 'Ván cầu bắc qua hào dọc hai đoạn tường; đội thang chạy qua ván, dựng thang vào chân tường.'],
    [22.6, 25.9, 'Thang mây áp thành', 'Xe thang mây đẩy sát mép hào; cần thang gấp hai đoạn duỗi ra, vắt qua hào gác lên châu mai.'],
    [26.1, 29.2, 'Leo thành · Quân thủ ném đá lăn', 'Lính xanh bám thang leo lên — đá tảng từ mặt thành giáng xuống.'],
    [29.35, 31.9, 'Giáp lá cà trên mặt thành', 'Kẻ đầu tiên vượt châu mai bị quân thủ chém ngã.'],
    [32.0, 35.0, 'Đẩy đổ thang!', 'Quân thủ dùng chạc gỗ đẩy đầu thang — thang ngả ra sau, người rơi xuống hào.'],
    [35.2, 38.0, 'Thang mây gãy khớp', 'Lính đầu tiên bị giáo đẩy rơi; quân thủ hất lệch đầu thang — đoạn ngoài gãy, người rơi xuống hào.'],
    [38.2, 41.0, 'Đợt công đầu bị đẩy lui', 'Quân vây lùi về sau hàng khiên; thang đổ dưới hào, cờ 守 vẫn đứng.'],
    [41.2, DUR - 0.4, 'Quân vây lùi bước', 'Trên mặt đế Ngọ Môn, dưới soái kỳ — chủ tướng sắp ra lệnh.'],
  ];
  D.views = { 'Toàn cảnh': [[-36, 22, 10], [-60, 2, -60]], 'Thang mây': [[CLX[0] + 6, 2, -57], [CLX[0], 4, -68]], 'Mép hào': [[-46, 3, -57], [-57, 2, -69]], 'Mặt thành': [[XP + 6, 9.5, -77], [XP, 3, -66]], 'Xe bắn đá': [[-57, 5, 89], [-70, 5, 76]] };

  // ======================= CẬP NHẬT MỖI KHUNG =======================
  const _sh = V3();
  D.update = tau => {
    for (const p of pools) p.begin();
    // hậu quân + vệ binh soái kỳ
    for (const [x, z, h] of reserve) PB.si.add(frameOf(bB.SPEAR, 'Idle', tau, h), compose(x, 0, z, PI), WHITE);
    sflag.update(tau * 1.1, 1, 0);
    // cung thủ
    for (const a of archers) { const d = deaths.get(a.id), P = a.side ? PB : PR, set = a.side ? bB.ARC : bR.ARC;
      if (a === merVictim && tau >= MER_HIT) { const f = fallXf(a.id, (tau - MER_HIT) * 1.4, true); P.ai.add(0, compose(a.x, a.y + f.lift, a.z, a.yaw + f.dy, f.rx, f.rz, 1), WHITE); continue; }
      if (d && tau >= d.t) { const f = fallXf(a.id, tau - d.t, d.back); P.ai.add(0, compose(a.x, a.y + f.lift, a.z, a.yaw + f.dy, f.rx, f.rz, 1), WHITE); continue; }
      if (a.side) { const m = a.mv(tau); if (tau > TR) { const u = tau - TR, z = a.z + u * 1.9; PB.aw.add(walkF(set, u, 1.9, hsh(a.id, 2)), compose(a.x, 0, z, 0), WHITE); continue; }
        if (m.moving) { PB.aw.add(walkF(set, m.t, VADV, hsh(a.id, 2)), compose(a.x, 0, m.z, PI), WHITE); continue; } if (tau < TGO) { P.ai.add(frameOf(set, 'Idle', tau, hsh(a.id, 2)), compose(a.x, 0, m.z, a.yaw), WHITE); continue; } }
      if (tau < a.t0 || (a.last && tau > a.last + AIM_T * (1 - REL) - 0.05 && tau > a.t0 + AIM_T)) { P.ai.add(frameOf(set, 'Idle', tau, hsh(a.id, 2)), compose(a.x, a.y, a.z, a.yaw), WHITE); continue; }
      const ph = ((tau - a.t0) / AIM_T) % 1, L = AR[a.side].sel[a.bin]; let k = 0; while (k + 1 < L.length && L[k + 1][0] <= ph) k++;
      P.ar.add(L[k][1], compose(a.x, a.y, a.z, a.yaw), WHITE); }
    // hàng khiên
    shields.forEach((s, i) => { const st = shieldState(s, tau), L = pavLocal(tau, s), yaw = PI;
      if (st.moving) PB.sw.add(walkF(bB.SPEAR, st.back ? -(tau - TR) : st.t, st.back ? 1.1 : VADV, hsh(s.id, 2)), compose(s.x, 0, st.z, yaw), WHITE); else PB.si.add(frameOf(bB.SPEAR, 'Idle', tau, hsh(s.id, 2)), compose(s.x, 0, st.z, yaw), WHITE);
      const M = compose(s.x, L.y, st.z + L.dz, L.ry, L.rx, 0, 1); pav.setMatrixAt(i, M); _sh.set(0, 0.12, -0.045).applyQuaternion(_Q); plate.setMatrixAt(i, compose(s.x + _sh.x, L.y + _sh.y, st.z + L.dz + _sh.z, L.ry, L.rx, 0, 1)); });
    pav.instanceMatrix.needsUpdate = true; plate.instanceMatrix.needsUpdate = true;
    // ván cầu + đội khiêng
    for (const P of planks) { const { F, B } = plankPose(P, tau), m = P.mv(tau); P.mesh.position.copy(F).add(B).multiplyScalar(0.5); P.mesh.quaternion.setFromUnitVectors(ZP, B.clone().sub(F).normalize());
      for (const [k, man] of P.men.entries()) { let x = P.x + man.dx, z = m.z + man.s, yaw = PI; const under = B.z > z + 0.25 && F.z < z;
        if (tau > TR) { const u = tau - TR; x = P.x + man.side; z = z + Math.min(u, 4) * 2.3; PB.sw.add(walkF(bB.SPEAR, u, 2.3, hsh(man.id, 1)), compose(x, 0, z, 0), WHITE); continue; }
        if (tau > P.tSide) { const u = clamp((tau - P.tSide) / 1.0); x = lerp(x, P.x + man.side, ease(u)); if (u < 1) { PB.sw.add(walkF(bB.SPEAR, tau, 1.3, hsh(man.id, 1)), compose(x, 0, z, lerpA(-PI / 2, PI, sm(0.7, 1, u))), WHITE); continue; } PB.si.add(frameOf(bB.SPEAR, 'Idle', tau, hsh(man.id, 3)), compose(x, 0, z, PI), WHITE); continue; }
        if (m.moving) PB.cw.add(walkF(CARRY, m.t, P.v, (k >> 1) * 0.33 + (k & 1) * 0.5), compose(x, 0, z, yaw, 0.05), WHITE);
        else if (under || tau < P.tS) PB.ci.add(frameOf(CARRY, 'Idle', tau, hsh(man.id, 1)), compose(x, 0, z, yaw), WHITE);
        else PB.si.add(frameOf(bB.SPEAR, 'Idle', tau, hsh(man.id, 3)), compose(x, 0, z, yaw, 0.12), WHITE); } }
    // thang + đội vác thang
    for (const L of ladders) { const F = ladderFrame(L, tau); L.mesh.position.copy(F.o); L.mesh.quaternion.copy(F.q);
      const sF = footS(L, tau), running = tau > L.tGo && tau < L.tP, walking = tau > TGO && tau < L.tArr;
      for (const [k, man] of L.men.entries()) { let p, yaw = PI;
        if (tau < L.tP) { const q = pathAt(L, sF - man.s), q2 = pathAt(L, sF - man.s - 0.3), tg = q.clone().sub(q2); const side = V3(tg.z, 0, -tg.x).normalize(); p = q.addScaledVector(side, man.dx); yaw = Math.atan2(-tg.x, -tg.z) + PI;
          if (running) PB.cr.add(runF(CARRY, tau - L.tGo, L.vRun, k * 0.25 + (k & 1) * 0.5), compose(p.x, groundY(p.x, p.z), p.z, yaw, 0.22), WHITE);
          else if (walking) PB.cw.add(walkF(CARRY, tau - TGO, VADV, k * 0.25 + (k & 1) * 0.5), compose(p.x, 0, p.z, yaw, 0.05), WHITE);
          else PB.ci.add(frameOf(CARRY, 'Idle', tau, hsh(man.id, 1)), compose(p.x, 0, p.z, yaw), WHITE); continue; }
        const p0 = pathAt(L, L.sE - man.s); p0.x += man.dx; const u = clamp((tau - L.tR) / 0.9);
        if (tau > TR + 0.4) { const v = tau - TR - 0.4, path = [[man.brace.x, man.brace.z], [L.x + man.dx, -69.4], [L.x + man.dx, -50]]; const d1 = Math.hypot(path[1][0] - path[0][0], path[1][1] - path[0][1]), s = Math.min(v * 2.8, d1 + 19.4);
          p = s < d1 ? V3(lerp(path[0][0], path[1][0], s / d1), 0, lerp(path[0][1], path[1][1], s / d1)) : V3(path[1][0], 0, path[1][1] + (s - d1)); PB.sw.add(walkF(bB.SPEAR, v, 2.6, hsh(man.id, 4)), compose(p.x, groundY(p.x, p.z), p.z, 0), WHITE); continue; }
        p = p0.clone().lerp(man.brace, ease(u)); const y = groundY(p.x, p.z);
        if (tau < L.tUp + 0.1) { if (u > 0 && u < 1) PB.cw.add(walkF(CARRY, tau, 2.5, k * 0.3), compose(p.x, y, p.z, PI, 0.1), WHITE); else PB.ci.add(frameOf(CARRY, 'Idle', tau, hsh(man.id, 1)), compose(p.x, y, p.z, PI), WHITE); }
        else PB.si.add(frameOf(bB.SPEAR, 'Idle', tau, hsh(man.id, 3)), compose(p.x, y, p.z, PI, 0.18), WHITE); } }
    // phu xe bắn đá
    for (const tb of trebs) { const { last, u } = trebPose(tb, tau); const pull = last > -1e8 && u > -0.2 && u < 1.6 ? Math.sin(clamp(u / 1.4) * PI) : 0;
      for (const [k, c] of tb.crew.entries()) { const x = tb.x + c.dx * TS * 1.2, z = 76 + c.dz * TS; PB.si.add(frameOf(bB.SPEAR, 'Idle', tau, hsh(k + tb.x, 1)), compose(x, G(x, z) - 0.12 * pull, z, 0, -0.35 * pull), WHITE); } }
    // ---- thang thường khác: người leo (instanced), đá thả, lính giáo đỏ, thang mây ----
    tauNow = tau;
    const addTrackMan = (st, id) => { const y = groundY(st.x, st.z); if (st.v < 0.2) PB.si.add(frameOf(bB.SPEAR, 'Idle', tau, hsh(id, 3)), compose(st.x, y, st.z, st.yaw), WHITE);
      else { const run = st.v >= 3.0, P = run ? PB.sr : PB.sw, n = (run ? bB.SPEAR.Run : bB.SPEAR.Walk).geos.length; P.add(Math.floor((((st.ph % 1) + 1) % 1) * n) % n, compose(st.x, y, st.z, st.yaw), WHITE); } };
    for (const c of gClimb) { if (c.fall && tau >= c.fall.t0) { const M = instFall(c.fall); if (M) PB.si.add(0, M, WHITE); continue; }
      if (tau < c.tc) { addTrackMan(c.track(tau), c.id); continue; }
      const s = gS(c, tau); if (tau > c.tD && s <= 0) { const u = tau - gDownEnd(c), z = FOOT_Z + 0.33 + u * 2.6; PB.sw.add(walkF(bB.SPEAR, u, 2.6, hsh(c.id, 1)), compose(c.L.x, groundY(c.L.x, z), z, 0), WHITE); continue; }
      const F = ladderFrame(c.L, tau), C2 = 2 * RUNG, kk = Math.floor(s / C2), f = Math.min(7, Math.floor((s / C2 - kk) * 8)); PB.cl.add(f, _M.compose(F.o.clone().addScaledVector(F.d, (kk - 2) * C2), F.q, V3(1, 1, 1)), WHITE); }
    { const c = R1; if (tau >= c.rockT0 && tau < c.hitT) { const dt = tau - c.rockT0; rock2.position.set(c.head.x, c.rockY0 - 0.5 * GACC * dt * dt, c.head.z); rock2.visible = true; } else if (tau >= c.hitT) { const st = fallState(c.rockFall, tau); rock2.position.copy(st.p); rock2.visible = !st.gone; } else rock2.visible = false; rock2.rotation.set(tau * 3, tau * 2, 0); }
    for (const r of redSp) { const atk = tau > r.t0 && tau < r.t1; if (atk) PR.sa.add(frameOf(bR.SPEAR, 'Atk', tau, hsh(r.id, 4), 1.3), compose(r.x, WALK_Y, r.z, r.yaw), WHITE); else PR.si.add(frameOf(bR.SPEAR, 'Idle', tau, hsh(r.id, 3)), compose(r.x, WALK_Y, r.z, r.yaw), WHITE); }
    for (const C of clouds) { const G = clGeom(C, tau), m = C.mv(tau); C.cart.position.set(C.x, 0, G.z); for (const w of C.cart.wheels) w.rotation.x = (G.z + 42) / 0.65;
      C.s1.position.copy(G.piv); C.s1.quaternion.setFromUnitVectors(UPV, G.d1); C.s2.position.copy(G.hinge); C.s2.quaternion.setFromUnitVectors(UPV, G.d2);
      for (const p of C.push) { const x = C.x + p.dx; let z = G.z + p.dz;
        if (tau > TR + 0.5) { const u = tau - TR - 0.5; z += Math.min(u, 5) * 2.2; PB.sw.add(walkF(bB.SPEAR, u, 2.2, hsh(p.id, 1)), compose(x, 0, z, 0), WHITE); }
        else if (m.moving) PB.sw.add(walkF(bB.SPEAR, m.t, 1.4, hsh(p.id, 1)), compose(x, 0, z, PI, 0.28), WHITE);
        else PB.si.add(frameOf(bB.SPEAR, 'Idle', tau, hsh(p.id, 2)), compose(x, 0, z, PI), WHITE); }
      for (const w of C.walk) { if (w.fall && tau >= w.fall.t0) { const M = instFall(w.fall); if (M) PB.si.add(0, M, WHITE); continue; }
        if (tau < w.t0) { const x = w.q.x, z = G.z + w.q.z; if (m.moving) PB.sw.add(walkF(bB.SPEAR, m.t, 1.4, hsh(w.id, 1)), compose(x, 0, z, PI), WHITE); else PB.si.add(frameOf(bB.SPEAR, 'Idle', tau, hsh(w.id, 2)), compose(x, 0, z, PI), WHITE); continue; }
        if (w.tKill && tau >= w.tKill) { const p = pathPt(w.pp, w.sStop), f = fallXf(w.id, tau - w.tKill, true); PB.si.add(0, compose(p.x, p.y + f.lift, p.z, (w.k ? -1 : 1) * PI / 2 + f.dy, f.rx, f.rz, 1), WHITE); continue; }
        const s = wS(w, tau), back = tau > TR; let p = pathPt(w.pp, s);
        if (s > w.pp.Lad0 && s <= w.pp.Ltip + 0.01) { p = s <= w.pp.Lseg2 ? G.piv.clone().addScaledVector(G.d1, s - w.pp.Lad0) : G.hinge.clone().addScaledVector(G.d2, s - w.pp.Lseg2); p.y += 0.1; }
        if (back && s <= 0) { const u = tau - (TR + wS(w, TR) / 2.0), z = p.z + u * 2.2; PB.sw.add(walkF(bB.SPEAR, u, 2.2, hsh(w.id, 1)), compose(p.x, 0, z, 0), WHITE); continue; }
        const mv = Math.abs(wS(w, tau + 0.02) - s) > 1e-4, yaw = back ? 0 : PI;
        if (mv) PB.sw.add(Math.floor((((s / 1.0) % 1 + 1) % 1) * 16) % 16, compose(p.x, p.y, p.z, yaw), WHITE); else PB.si.add(frameOf(bB.SPEAR, 'Idle', tau, hsh(w.id, 2)), compose(p.x, p.y, p.z, yaw), WHITE); } }
    for (const p of pools) p.end();
    // tên (to hơn, có vệt sáng khi bay)
    let n = 0, nt = 0; for (const a of arrows) { const ta = tau - a.t0; if (ta < 0) continue;
      if (ta < a.T) { arrM.setMatrixAt(n++, arrowAt(a, ta)); if (a.big && ta > 0.05) { _M.decompose(_p, _Q, _sc); const L = Math.min(ta * 14, 1.8); trailM.setMatrixAt(nt++, _M.compose(_p, _Q, V3(1.2, 1.2, L))); _sc.set(ARS, ARS, ARS); } }
      else if (!a.hit) { const sh = a.sh ? shieldPos(a.sh, tau).sub(shieldPos(a.sh, a.tHit)) : null; arrM.setMatrixAt(n++, arrowAt(a, a.T - 0.012, sh)); } }
    arrM.count = n; arrM.instanceMatrix.needsUpdate = true; trailM.count = nt; trailM.instanceMatrix.needsUpdate = true;
    // đá bay + châu mai vỡ
    let ns = 0; for (const s of stones) { const ta = tau - s.t0; if (ta < 0 || ta > s.T + 0.02) continue; const p = stonePos(s, ta); stM.setMatrixAt(ns++, compose(p.x, p.y, p.z, ta * 3, ta * 2, 0, 1.25)); }
    stM.count = ns; stM.instanceMatrix.needsUpdate = true; impacts(tau);
    merlon.visible = tau < MER_HIT; let nc = 0;
    if (tau >= MER_HIT) for (const ch of chunks) { const a = tau - MER_HIT, tt = Math.min(a, ch.tl), y = ch.p0.y + ch.v0.y * tt - 0.5 * GACC * tt * tt - (ch.water ? Math.max(0, a - ch.tl) * 1.5 : 0); if (ch.water && a > ch.tl + 1) continue;
      _Q.setFromAxisAngle(ch.ax, tt * ch.spin); _p.set(ch.p0.x + ch.v0.x * tt, y, ch.p0.z + ch.v0.z * tt); chM.setMatrixAt(nc++, _M.compose(_p, _Q, ch.sz)); }
    chM.count = nc; chM.instanceMatrix.needsUpdate = true;
    for (const s of stones) { const age = tau - s.t0 - s.T; if (age > 0 && age < 0.5) shake = Math.max(shake, (s.mer ? 0.12 : 0.06) * (1 - age / 0.5) * (camera.position.distanceTo(s.P1) < 45 ? 1 : 0)); }
    // lính cờ lệnh xanh
    { const a = bearer; poseAt(a, a.cl.Idle, (tau * 0.9) % a.cl.Idle.duration); a.root.position.set(BX, 0, BZ0); a.root.rotation.set(0, BYAW, 0); a.root.updateMatrixWorld(true);
      const [roll, pitch, raise] = waveAng(tau), piv = a.root.localToWorld(V3(-0.12, lerp(1.0, 1.12, raise), lerp(0.28, 0.36, raise))), rq = a.root.quaternion.clone(), dir = V3(0, 1, 0).applyEuler(new THREE.Euler(pitch, 0, roll, 'XYZ')).applyQuaternion(rq);
      cmd.root.position.copy(piv).addScaledVector(dir, -0.4); cmd.root.quaternion.setFromUnitVectors(UPV, dir); cmd.root.rotateY(-PI / 2 + roll * 0.25); cmd.update(tau * 1.3, 0.8, 0);
      const b = a.bone; ikArm(b.RightArm, b.RightForeArm, b.RightHand, piv, V3(-0.7, -1, 0).applyQuaternion(rq), a.lenR[0], a.lenR[1]); ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, piv.clone().addScaledVector(dir, 0.5), V3(0.7, -0.6, 0).applyQuaternion(rq), a.lenL[0], a.lenL[1]); a.obj.updateMatrixWorld(true); }
    // người leo thang
    for (const c of climbers) { const a = c.a; a.root.visible = true;
      if (c.fall && tau >= c.fall.t0) { fallPose(a, c.fall, tau); continue; }
      if (tau < c.tc - 0.35) { groundPose(a, c.track(tau), tau); continue; }
      if (c.top && tau >= tTop) {   // qua khe châu mai -> xuống mặt thành -> bị chém ngã
        const F = ladderFrame(c.L, tTop), p0 = LP(F, 0, c.sMax, 0.34), q0 = F.q.clone().multiply(Q_PI), u1 = clamp((tau - tTop) / 0.45), u2 = clamp((tau - tTop - 0.45) / 0.4);
        const p1 = V3(c.L.x, PAR_Y - 0.02, WZ - 0.35), p2 = V3(c.L.x, WALK_Y, WZ - 1.25), q1 = new THREE.Quaternion().setFromAxisAngle(UPV, PI), q2 = new THREE.Quaternion().setFromAxisAngle(UPV, PI / 2 + 0.3);
        const p = p0.clone().lerp(p1, ease(u1)); p.y += Math.sin(PI * u1) * 0.25; p.lerp(p2, ease(u2)); p.y += Math.sin(PI * u2) * 0.18; const q = q0.clone().slerp(q1, ease(u1)).slerp(q2, ease(u2));
        poseAt(a, a.cl.Idle, 0.3 + (tau - tTop) * 0.5); a.root.position.copy(p); a.root.quaternion.copy(q);
        if (tau > tKill) { const f = fallXf(77, (tau - tKill) * 1.2, true); a.root.position.y += f.lift; a.root.rotateX(f.rx * 0.98); a.root.rotateZ(f.rz * 0.5); }
        a.root.updateMatrixWorld(true); const b = a.bone, g = u1 < 1 ? 0.3 : 1 - sm(tKill + 0.1, tKill + 0.5, tau);   // giơ tay đỡ
        if (u1 < 1) { const hp = V3(c.L.x, PAR_Y + 0.05, WZ - 0.5); ikArm(b.RightArm, b.RightForeArm, b.RightHand, hp.clone().add(V3(0.32, 0, 0)), V3(1, -1, 0), a.lenR[0], a.lenR[1]); ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, hp.clone().add(V3(-0.32, 0, 0)), V3(-1, -1, 0), a.lenL[0], a.lenL[1]); }
        else if (g > 0) { ikArm(b.RightArm, b.RightForeArm, b.RightHand, a.root.localToWorld(V3(-0.22, 1.55, 0.42)), V3(-1, -0.5, 0).applyQuaternion(a.root.quaternion), a.lenR[0], a.lenR[1]); ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, a.root.localToWorld(V3(0.2, 1.45, 0.4)), V3(1, -0.5, 0).applyQuaternion(a.root.quaternion), a.lenL[0], a.lenL[1]); }
        a.obj.updateMatrixWorld(true); continue; }
      const F = ladderFrame(c.L, tau), s = sOf(c, tau), w = clamp((tau - (c.tc - 0.35)) / 0.35);
      let from = null; if (w < 1) { const st = c.track(c.tc - 0.35); from = { p: [st.x, groundY(st.x, st.z), st.z], q: new THREE.Quaternion().setFromAxisAngle(UPV, PI) }; }
      climbPose(a, F, s, tau, ease(w), from); }
    // quân đỏ: người ném đá lăn
    { const a = thrower, k = ease(clamp((tau - (tRel - 1.2)) / 0.4)) * (1 - sm(tRel + 0.6, tRel + 1.4, tau)); standRed(a, tau, a.x, a.z + 0.15 * k, 0, 0.12 * k * clamp((tau - tRel + 0.3) / 0.3));
      if (tau < tRel) { const c = holdRock(a, tau); rock.position.copy(c); rock.visible = tau > tRel - 1.4; }
      else if (tau < cS1.hitT) { const dt = tau - tRel; rock.position.copy(RP0).addScaledVector(RV, dt); rock.position.y -= 0.5 * GACC * dt * dt; rock.visible = true; }
      else { const st = fallState(rockFall, tau); rock.position.copy(st.p); rock.visible = !st.gone; }
      rock.rotation.set(tau * 3, tau * 2, 0); }
    swordPose(tau);
    pushPoseFix(pushP[0], pL, tau, -1); pushPoseFix(pushP[1], pL, tau, 1); pushPoseFix(pushS, sL, tau, 0, pushSTrack(tau));
    splashTick(tau);
  };
  window.__d1 = { stones: stones.map(s => ({ t0: +s.t0.toFixed(2), hit: +(s.t0 + s.T).toFixed(2), P1: s.P1.toArray().map(v => +v.toFixed(1)) })), deaths: [...deaths.entries()].map(([k, v]) => [k, +v.t.toFixed(2)]), arrows: arrows.length,
    ladders: ladders.map(L => ({ x: L.x, tArr: +L.tArr.toFixed(2), tGo: +L.tGo.toFixed(2), tP: +L.tP.toFixed(2), tUp: +L.tUp.toFixed(2), push: L.push, tLand: +L.tLand.toFixed(2) })), planks: planks.map(P => [+P.tA.toFixed(2), +P.tS.toFixed(2), +P.tD.toFixed(2)]),
    climbers: climbers.map(c => ({ tc: +c.tc.toFixed(2), fall: c.fall ? [+c.fall.t0.toFixed(2), +c.fall.tl.toFixed(2), c.fall.land.toArray().map(v => +v.toFixed(2))] : null })), tTop: +tTop.toFixed(2), tKill: +tKill.toFixed(2), tRel: +tRel.toFixed(2),
    count: { reserve: reserve.length, shields: shields.length, archersB: blues.length, plankMen: planks.length * 6, ladderMen: ladders.length * 4, climbers: climbers.length + gClimb.length, cloudPush: 20, cloudWalk: 12, crews: 24, bearer: 1, redArch: reds.length, redSp: redSp.length, redLive: 5 }, gait: [GW.v, GW.dur, GRn.v, GRn.dur], lean: LEAN };
}

// ======================================================================================
// D2. CHỦ TƯỚNG HẠ LỆNH trên mặt đế Ngọ Môn, cạnh soái kỳ; lính cờ lệnh vẫy 3 nhịp
// ======================================================================================
function demo2() {
  const DUR = 17; Object.assign(D, { title: 'D2 · Chủ tướng hạ lệnh', sub: 'Chủ tướng đỏ trên mặt đế Ngọ Môn cạnh soái kỳ; trống lệnh dồn, cờ lệnh vẫy ba nhịp.', dur: DUR });
  const Y0 = NM_H + 0.06, GX = -2.0, GZ = WZ - 1.0;
  const gen = makeActor('general', { general: 0 }); gen.root.position.set(GX, Y0, GZ); gen.root.rotation.y = 0.1;   // đứng cạnh soái kỳ (giữa mặt đế, x=0)
  // lính cờ lệnh (lính giáo bỏ giáo/khiên) cầm cờ lệnh tam giác
  const sig = makeActor('spear', { rgb: RED, hideWeapon: true }); sig.root.position.set(GX - 1.7, Y0, GZ + 0.1); sig.root.rotation.y = 0.15;
  const cmd = makeFlag({ w: 0.8, h: 0.58, poleH: 2.2, ch: '令', nx: 14, ny: 8, tri: true, bg: '#c2241a', border: '#f0c24a', fg: '#fff0c0', poleR: 0.028, seed: 5 }); scene.add(cmd.root);
  // người đánh trống lệnh: đứng phía +x của trống, quay mặt về -x; dùi trống gắn theo bàn tay
  const drm = makeActor('spear', { rgb: RED, hideWeapon: true }); const DFx = DRUM.x + DRUM.half; drm.root.position.set(DFx + 0.78, Y0, DRUM.z); drm.root.rotation.y = -PI / 2;
  const stickG = new THREE.CylinderGeometry(0.016, 0.02, 0.46, 6); stickG.translate(0, 0.23, 0); const stickM = new THREE.MeshStandardMaterial({ color: 0x6a3a1e, roughness: 0.7 });
  const sticks = [0, 1].map(() => { const m = new THREE.Mesh(stickG, stickM), k = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshStandardMaterial({ color: 0xb01810 })); k.position.y = 0.46; m.add(k); m.castShadow = true; scene.add(m); return m; });
  // vệ binh
  const guards = [[-7.2, GZ - 0.1], [7.2, GZ - 0.1]].map(([x, z]) => { const g = makeActor('spear', { rgb: RED }); g.root.position.set(x, Y0, z); return g; });
  // nhịp trống: hồi trống dồn trước hiệu lệnh (2 tay luân phiên), rồi mỗi nhịp cờ một tiếng trống lớn (2 tay cùng đánh)
  const HITS = [[], []]; for (let t = 4.6, i = 0; t < 6.05; t += 0.13, i++) HITS[i % 2].push(t);
  // 3 nhịp vẫy: mỗi nhịp 1.15 s (quét phải -> trái qua đỉnh đầu), nghỉ 0.35 s
  const WAVE0 = 6.2, BEAT = 1.15, GAP = 0.35, beats = [0, 1, 2].map(k => WAVE0 + k * (BEAT + GAP));
  for (const b of beats) { HITS[0].push(b + 0.02); HITS[1].push(b + 0.02); } for (const H of HITS) H.sort((a, b) => a - b);
  const lastHit = t => Math.max(-9, ...HITS[0].filter(x => x <= t), ...HITS[1].filter(x => x <= t));
  function stickF(hand, t) {   // trả về [mức sẵn sàng 0..1, độ giơ dùi f: 0 = chạm mặt trống, 1 = giơ cao]
    const H = HITS[hand], tp = Math.max(-9, ...H.filter(x => x <= t)), tn = Math.min(99, ...H.filter(x => x > t)), gap = tn - tp;
    const act = Math.max(tn < 99 ? sm(tn - 0.75, tn - 0.35, t) : 0, tp > -9 ? 1 - sm(tp + 0.3, tp + 0.8, t) : 0);
    let f; if (gap < 0.9) f = clamp(gap / 0.5, 0.35, 1) * Math.sin(PI * clamp((t - tp) / gap));
    else if (tn - t < t - tp) f = t < tn - 0.14 ? sm(tn - 0.6, tn - 0.14, t) : (tn - t) / 0.14;   // vung lên rồi giáng xuống
    else f = 0.55 * Math.sin(PI * clamp((t - tp) / 0.4));   // dội lên sau cú đánh
    return [act, f]; }
  function waveAng(t) { // trả về [nghiêng ngang (roll), chúi trước (pitch)] của cán cờ
    let roll = 0, pitch = 0.08; const raise = sm(WAVE0 - 1.1, WAVE0 - 0.3, t) * (1 - sm(beats[2] + BEAT + 0.4, beats[2] + BEAT + 1.3, t));
    for (const b of beats) { const u = (t - b) / BEAT; if (u >= 0 && u <= 1) { roll = -1.05 * Math.sin(u * 2 * PI) * Math.sin(u * PI) ** 0.4; pitch = 0.08 + 0.35 * Math.sin(u * PI); } }
    return [roll * raise, pitch * raise + 0.06 * (1 - raise)]; }
  const BASE = new THREE.Color(1, 1, 1);
  D.shots = [
    { a: 0, b: 3.6, f: kf(0, 3.6, [-6, 9, -40, 0, 11, -74, 46], [-4, 9.5, -44, 0, 11.5, -74, 42]) },                     // Ngọ Môn, soái kỳ trên mặt đế
    { a: 3.6, b: 4.9, f: kf(3.6, 4.9, [GX + 1.2, Y0 + 0.75, GZ + 3.6, GX - 0.2, Y0 + 1.75, GZ, 42], [GX + 1.0, Y0 + 0.7, GZ + 3.2, GX - 0.2, Y0 + 1.8, GZ, 40]) },
    { a: 4.9, b: 6.0, f: kf(4.9, 6.0, [DRUM.x + 2.6, Y0 + 1.5, GZ + 2.6, DRUM.x + 0.6, Y0 + 1.15, GZ, 46], [DRUM.x + 2.4, Y0 + 1.4, GZ + 2.3, DRUM.x + 0.6, Y0 + 1.15, GZ, 44]) },   // trống dồn   // cận góc thấp chủ tướng
    { a: 6.0, b: 10.9, f: kf(6.0, 10.9, [0.2, Y0 + 2.6, GZ + 7.2, 0.2, Y0 + 1.6, GZ, 50], [0.2, Y0 + 2.5, GZ + 6.6, 0.2, Y0 + 1.6, GZ, 50]) },   // cờ lệnh + chủ tướng + trống cùng khung   // cắt sang cờ lệnh
    { a: 10.9, b: 13.8, f: kf(10.9, 13.8, [GX + 0.5, Y0 + 2.2, GZ - 0.5, GX - 6, 1, 20, 50], [GX + 0.6, Y0 + 2.3, GZ - 0.6, GX - 8, 1, 30, 50]) },   // sau vai chủ tướng nhìn ra trận địch
    { a: 13.8, b: DUR + 1, f: kf(13.8, DUR, [GX - 10, 9, -52, GX, Y0 + 4, GZ, 42], [GX - 16, 12, -44, GX - 4, Y0 + 3, GZ, 46]) },
  ];
  D.caps = [
    [0.5, 3.5, 'Mặt đế Ngọ Môn', 'Soái kỳ đỏ tung bay — quân vây ngoài thành vừa ngớt đợt công.'],
    [3.8, 4.8, `Chủ tướng ${NAMES.redLord} (tên tạm)`, 'Đứng dưới soái kỳ, giơ tay hạ lệnh.'],
    [5.0, 5.95, 'Trống lệnh dồn', ''],
    [6.2, 10.8, 'Hiệu lệnh: MỞ CỔNG — XUẤT TRẬN!', 'Trống lệnh dồn, cờ lệnh vẫy ba nhịp — các cửa nhận lệnh.', 'nhịp 1 · nhịp 2 · nhịp 3'],
    [11.1, 13.7, 'Trận địch ngoài hào', 'Quân vây đông gấp bội — tiên phong sẽ xung trận phá vây.'],
    [14, DUR - 0.6, 'Lệnh đã truyền', 'Phía sau cổng giữa, tướng tiên phong lên ngựa.'],
  ];
  D.views = { 'Chủ tướng': [[GX + 1.2, Y0 + 0.8, GZ + 3.6], [GX, Y0 + 1.6, GZ]], 'Cờ lệnh': [[0.2, Y0 + 1.6, GZ + 8], [0.2, Y0 + 2, GZ]], 'Trống lệnh': [[DRUM.x + 2.6, Y0 + 1.5, GZ + 2.6], [DRUM.x + 0.6, Y0 + 1.15, GZ]], 'Ngọ Môn': [[0, 16, -28], [0, 7, -72]] };
  // nền: quân xanh phía xa (để cảnh nhìn qua vai có địch)
  const bB = bakeAll(new THREE.Color(...BLUE), [], ['SPEAR']); const PBs = mkPool(bB.SPEAR.Idle, 420), crowd = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 46; c++) crowd.push([(c - 22.5) * 1.6 + (r % 2) * 0.5, 22 + r * 1.8, hsh(r * 99 + c, 1)]);
  const bf = []; for (let i = 0; i < 7; i++) bf.push(place('banner', -40 + i * 13, 20, PI, 0.9, [0.55, 0.75, 1.3]));
  D.update = tau => {
    PBs.begin(); for (const [x, z, h] of crowd) PBs.add(frameOf(bB.SPEAR, 'Idle', tau, h), compose(x, 0, z, PI), WHITE); PBs.end();
    cmd.update(tau * 1.3, 0.8, 0);
    // chủ tướng: đứng Idle cầm kích; giơ tay trái chỉ ra trận lúc hạ lệnh
    poseAt(gen, gen.cl.Idle, (tau * 0.8) % gen.cl.Idle.duration); gen.root.updateMatrixWorld(true);
    const pt = sm(4.0, 4.7, tau) * (1 - sm(9.8, 10.6, tau)); if (pt > 0) { const b = gen.bone, h0 = b.LeftHand.getWorldPosition(V3()), tg = gen.root.localToWorld(V3(0.42, 1.78, 0.62)); ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, h0.lerp(tg, pt), gen.root.localToWorld(V3(1.5, 0, -0.5)).sub(gen.root.position).normalize(), gen.lenL[0], gen.lenL[1]); gen.obj.updateMatrixWorld(true); }
    for (const [i, g] of guards.entries()) { poseAt(g, g.cl.Idle, (tau + i * 0.7) % g.cl.Idle.duration); }
    // lính cờ lệnh: hai tay nắm cán, cán xoay quanh điểm tay dưới
    poseAt(sig, sig.cl.Idle, (tau * 0.9) % sig.cl.Idle.duration); sig.root.updateMatrixWorld(true);
    const [roll, pitch] = waveAng(tau), raise = sm(WAVE0 - 1.1, WAVE0 - 0.3, tau) * (1 - sm(beats[2] + BEAT + 0.4, beats[2] + BEAT + 1.3, tau));
    const piv = sig.root.localToWorld(V3(-0.12, lerp(1.0, 1.12, raise), lerp(0.28, 0.36, raise))), rq = sig.root.quaternion.clone(), dirL = V3(0, 1, 0).applyEuler(new THREE.Euler(pitch, 0, roll, 'XYZ')), dir = dirL.clone().applyQuaternion(rq);
    cmd.root.position.copy(piv).addScaledVector(dir, -0.4); cmd.root.quaternion.setFromUnitVectors(UPV, dir); cmd.root.rotateY(-PI / 2 + roll * 0.25);   // vải hướng sang trái-sau người cầm
    const b = sig.bone, hiP = piv.clone().addScaledVector(dir, 0.5);
    ikArm(b.RightArm, b.RightForeArm, b.RightHand, piv, V3(-0.7, -1, 0).applyQuaternion(rq), sig.lenR[0], sig.lenR[1]); ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, hiP, V3(0.7, -0.6, 0).applyQuaternion(rq), sig.lenL[0], sig.lenL[1]); sig.obj.updateMatrixWorld(true);
    // người đánh trống
    poseAt(drm, drm.cl.Idle, (tau * 0.9) % drm.cl.Idle.duration); drm.root.updateMatrixWorld(true);
    const lh = lastHit(tau), pulse = Math.exp(-(tau - lh) * 18) * (tau >= lh ? 1 : 0); for (const sk of DRUM.skins) sk.scale.setScalar(1 - 0.03 * pulse); DRUM.g.position.y = Y0 - 0.06 - 0.012 * pulse;
    const db = drm.bone;
    for (const hand of [0, 1]) { const sz = hand === 0 ? -0.2 : 0.2, [act, f] = stickF(hand, tau);   // tay phải ở phía -z (người quay mặt -x)
      const face = V3(DFx + 0.01, Y0 + DRUM.y + 0.05, DRUM.z + sz);
      const hA = face.clone().add(V3(0.42 + 0.06 * f, 0.02 + 0.34 * f, sz * 0.4)), dA = V3(-1, 0, 0).lerp(V3(-0.25, 1, 0), f).normalize();
      const hR = V3(DFx + 0.5, Y0 + 0.98, DRUM.z + sz * 1.3), dR = V3(-0.75, -0.45, 0).normalize();
      const hp = hR.lerp(hA, act), dir = dR.lerp(dA, act).normalize();
      const st = sticks[hand]; st.position.copy(hp); st.quaternion.setFromUnitVectors(UPV, dir);
      if (hand === 0) ikArm(db.RightArm, db.RightForeArm, db.RightHand, hp, V3(0.3, -1, -0.8), drm.lenR[0], drm.lenR[1]); else ikArm(db.LeftArm, db.LeftForeArm, db.LeftHand, hp, V3(0.3, -1, 0.8), drm.lenL[0], drm.lenL[1]); }
    drm.obj.updateMatrixWorld(true);
    for (const f of bf) f.visible = true;
  };
}

// ======================================================================================
// cảnh chung cho D3–D6: quân đỏ dàn trận trước hào, quân xanh dàn trận phía nam, gò cao + chủ soái xanh
// ======================================================================================
function armies(opt = {}) {
  const sets = { r: bakeAll(new THREE.Color(...RED), [], opt.redSets || ['SPEAR', 'RIDER', 'HORSE']), b: bakeAll(new THREE.Color(...BLUE), [], opt.blueSets || ['SPEAR', 'RIDER', 'HORSE']) };
  const P = { rs: mkPool(sets.r.SPEAR.Idle, 700), bs: mkPool(sets.b.SPEAR.Idle, 900), rh: sets.r.HORSE ? mkPool(sets.r.HORSE.Idle, 60) : null, rr: sets.r.RIDER ? mkPool(sets.r.RIDER.Sit, 60) : null, bh: sets.b.HORSE ? mkPool(sets.b.HORSE.Idle, 60) : null, br: sets.b.RIDER ? mkPool(sets.b.RIDER.Sit, 60) : null };
  const red = [], blue = [], rcav = [], bcav = [];
  if (opt.red !== false) for (let r = 0; r < 7; r++) for (let c = 0; c < 44; c++) { const x = (c - 21.5) * 1.6; if (Math.abs(x) < (opt.redGap || 7)) continue; red.push([x + (hsh(r, c) - 0.5) * 0.3, (opt.redZ ?? -30) - r * 1.8, hsh(r * 7 + c, 2)]); }
  if (opt.red !== false) for (let k = 0; k < 24; k++) { const sd = k < 12 ? -1 : 1, c = k % 4, r = Math.floor((k % 12) / 4); rcav.push([sd * (42 + c * 3.2), (opt.redZ ?? -30) - r * 4.2, hsh(k, 6)]); }
  if (opt.blue !== false) for (let r = 0; r < 9; r++) for (let c = 0; c < 46; c++) blue.push([(c - 22.5) * 1.6 + (hsh(r, c + 50) - 0.5) * 0.3, (opt.blueZ ?? 24) + r * 1.8, hsh(r * 11 + c, 3)]);
  if (opt.blue !== false) for (let k = 0; k < 24; k++) { const sd = k < 12 ? -1 : 1, c = k % 4, r = Math.floor((k % 12) / 4); bcav.push([sd * (44 + c * 3.2), (opt.blueZ ?? 24) + r * 4.2, hsh(k, 8)]); }
  for (let i = 0; i < 6; i++) place('banner', -50 + i * 20, (opt.redZ ?? -30) + 1.4, 0, 0.9, [1.4, 0.55, 0.42]);
  for (let i = 0; i < 7; i++) place('banner', -54 + i * 18, (opt.blueZ ?? 24) - 1.4, PI, 0.9, [0.55, 0.75, 1.3]);
  const skip = opt.skip || (() => false);
  const draw = tau => {
    P.rs.begin(); P.bs.begin(); for (const p of [P.rh, P.rr, P.bh, P.br]) p && p.begin();
    for (const [x, z, h] of red) if (!skip(x, z, 0, tau)) P.rs.add(frameOf(sets.r.SPEAR, 'Idle', tau, h), compose(x, GY(x, z), z, 0), WHITE);
    for (const [x, z, h] of blue) if (!skip(x, z, 1, tau)) P.bs.add(frameOf(sets.b.SPEAR, 'Idle', tau, h), compose(x, GY(x, z), z, PI), WHITE);
    const cav = (L, ph, pr, yaw, set) => { if (!ph) return; for (const [x, z, h] of L) { ph.add(frameOf(set.HORSE, 'Idle', tau, h), compose(x, 0, z, yaw, 0, 0, HS), WHITE); _P.set(0, 0, 0); const M = compose(x, 0, z, yaw, 0, 0, 1).clone().multiply(new THREE.Matrix4().compose(SEAT, new THREE.Quaternion(), V3(RS, RS, RS))); pr.add(0, M, WHITE); } };
    cav(rcav, P.rh, P.rr, 0, sets.r); cav(bcav, P.bh, P.br, PI, sets.b);
    P.rs.end(); P.bs.end(); for (const p of [P.rh, P.rr, P.bh, P.br]) p && p.end(); };
  return { sets, P, draw, red, blue };
}
// chủ soái xanh trên gò + soái kỳ xanh
function blueLordOnHill() {
  const top = V3(HILL.x, hillY(HILL.x, HILL.z), HILL.z);
  const h = makeHorse(BLUE), a = makeActor('general', { general: 1, hideWeapon: false });
  const flag = makeFlag({ w: 5.6, h: 4.0, poleH: 11.5, ch: '帥', poleR: 0.11, bg: '#1f3f8a', border: '#d8c070', fg: '#f2ead0', seed: 7 });
  flag.root.position.set(top.x + 3.2, top.y - 0.15, top.z + 0.8); flag.root.rotation.y = PI + 0.25; scene.add(flag.root);
  const bearer = makeActor('spear', { rgb: BLUE, hideWeapon: true }); bearer.root.position.set(top.x + 3.6, top.y - 0.12, top.z + 1.3); bearer.root.rotation.y = PI + 0.4;
  return { h, a, flag, top, bearer };
}
function poseBearer(be, pp, tau) { poseAt(be, be.cl.Idle, tau % be.cl.Idle.duration); be.root.updateMatrixWorld(true); const b = be.bone;
  const R = V3(pp.x, pp.y + 1.05, pp.z), L = V3(pp.x, pp.y + 1.5, pp.z); const rq = be.root.quaternion;
  ikArm(b.RightArm, b.RightForeArm, b.RightHand, R, V3(-0.7, -1, 0).applyQuaternion(rq), be.lenR[0], be.lenR[1]); ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, L, V3(0.7, -1, 0).applyQuaternion(rq), be.lenL[0], be.lenL[1]); be.obj.updateMatrixWorld(true); }
// đặt ngựa + kỵ sĩ theo trạng thái mover; nghiêng theo dốc gò
function placeHorse(h, s, opts = {}) {
  const y = GY(s.x, s.z), fx = Math.sin(s.yaw), fz = Math.cos(s.yaw), slope = Math.atan2(GY(s.x + fx * 1.2, s.z + fz * 1.2) - GY(s.x - fx * 1.2, s.z - fz * 1.2), 2.4);
  h.root.position.set(s.x, y + (opts.dy || 0), s.z); h.root.rotation.set(-slope * 0.85 + (opts.rx || 0), s.yaw, opts.rz || 0, 'YXZ'); h.root.updateMatrixWorld(true);
  poseHorse(h, s.mode, s.mode === 'Idle' ? s.ph * 0.4 : s.ph);
}
function riderTick(a, h, tau) { poseAt(a, a.cl.Idle, 0.25 + 0.15 * Math.sin(tau * 0.8)); seatRider(a, h); riderLegs(a); a.obj.updateMatrixWorld(true); }

// ======================================================================================
// D3. TƯỚNG TIÊN PHONG xuất trận; countershot chủ soái xanh trên gò
// ======================================================================================
function demo3() {
  const DUR = 25; Object.assign(D, { title: 'D3 · Tướng tiên phong xuất trận', sub: 'Chờ sau cổng giữa → cổng mở → dẫn đầu qua cầu → phi ngang trước trận; countershot chủ soái xanh trên gò.', dur: DUR });
  addHill(); const A = armies({ redZ: -26, blueZ: 26 });
  const h = makeHorse(RED), a = makeActor('general', { general: 0, hideWeapon: true, weapon: 'dao' });
  const BL = blueLordOnHill();
  // đường đi: sau cổng (0,-96) -> qua cổng -> sân -> cầu -> ra trước trận -> rẽ phải (đông) phi dọc mặt trận z=-14
  const curve = makeCurve([[0, -97], [0, -88], [0, -72], [0, -58], [0, -48], [0, -38], [0.4, -26], [2.6, -18.5], [9, -13.6], [20, -12.4], [40, -12.6], [58, -13.5], [70, -15]]);
  const mv = makeMover({ curve, T: DUR, vkeys: [[0, 0], [3.6, 0], [4.6, 2], [6, 4], [7.5, 7], [9, 10], [17.5, 10], [19.2, 4], [20.4, 0]], runAt: 4.5 });
  const BLmv = { x: BL.top.x - 0.6, z: BL.top.z + 0.6, yaw: PI, v: 0, ph: 0, mode: 'Idle', s: 0 };
  D.shots = [
    { a: 0, b: 4.6, f: kf(0, 4.6, [5.5, 3.0, -104.5, 0, 2.4, -84, 46], [4.6, 2.8, -103.5, 0, 2.4, -84, 46]) },     // sau lưng tướng, cổng từ từ mở
    { a: 4.6, b: 10.4, f: t => { const s = mv(t); return [4.2, 3.0, -40.5, s.x, 2.2, s.z, 44]; } },                // góc thấp đầu cầu: tướng ra khỏi cổng, qua cầu
    { a: 10.4, b: 14.2, f: t => { const s = mv(t); return [s.x + 8, 5.5, s.z + 10, s.x, 2, s.z - 3, 46]; } },      // bám theo khi ra khỏi trận đỏ
    { a: 14.2, b: 19.8, f: t => { const s = mv(t); return [s.x + 2, 2.6, s.z + 13, s.x + 1, 2.0, s.z, 42]; } },   // phi ngang trước trận (nền: quân đỏ)
    { a: 19.8, b: DUR + 1, f: kf(19.8, DUR, [BL.top.x - 4, BL.top.y + 0.2, BL.top.z - 13, BL.top.x + 1.5, BL.top.y + 4.2, BL.top.z, 42], [BL.top.x - 3, BL.top.y + 0.4, BL.top.z - 11, BL.top.x + 1.5, BL.top.y + 4.4, BL.top.z, 42]) },  // countershot chủ soái xanh
  ];
  D.caps = [
    [0.6, 4.5, `Tướng tiên phong ${NAMES.redVan} (tên tạm)`, 'Chờ sau cửa giữa Ngọ Môn — đại đao trong tay.'],
    [4.8, 10.2, 'Cổng mở — xuất trận!', 'Một ngựa một đao dẫn đầu qua cầu.'],
    [14.4, 19.6, 'Phi ngang trước trận', 'Quân thủ thành dàn trận phía sau, khí thế dâng cao.'],
    [20.0, DUR - 0.6, `Chủ soái quân vây — ${NAMES.blueLord} (tên tạm)`, 'Trên gò cao sau trận, cạnh soái kỳ xanh.'],
  ];
  D.views = { 'Cổng giữa': [[6, 3, -40], [0, 2, -72]], 'Mặt trận': [[20, 8, 4], [20, 1, -20]], 'Gò cao': [[-8, 6, 48], [0, 6, 62]] };
  D.update = tau => {
    A.draw(tau); const k = sm(1.2, 4.8, tau); for (const d of doors) { d.l.rotation.y = k * 1.5; d.r.rotation.y = -k * 1.5; }
    const s = mv(tau); placeHorse(h, s); riderTick(a, h, tau);
    // binh khí: dựng đứng khi chờ/qua cổng -> giương ra trước khi phi
    const gal = sm(11, 13, tau) * (1 - sm(18.6, 20, tau)), P = gal > 0 ? wposeMix(WPOSE.carry, WPOSE.level, gal * 0.75) : WPOSE.carry;
    applyWPose(a, P);
    // cờ hiệu sau lưng: cắm vào giáp lưng (theo xương Spine2)
    placeHorse(BL.h, { ...BLmv, ph: tau / 2.5 }); riderTick(BL.a, BL.h, tau); BL.flag.update(tau, 1, 0); poseBearer(BL.bearer, BL.flag.root.position, tau);
  };
  window.__d3 = { wmax: mv.wmax };
}

// ======================================================================================
// D4. TƯỚNG ĐẤU TƯỚNG: hai tướng phi ngược chiều trên cùng một vòng "xương chó", gặp nhau ở eo mỗi nửa vòng
// ======================================================================================
function duelTrack() { const R = 5.6, Xc = 12, A = R - 1.2, P = [];
  const S = x => -(1.2 + A * (1 - Math.cos(PI * x / Xc)) / 2);   // eo -> thùy: đường cong sin (độ cong ≤ 0.12/m), nối tiếp nửa vòng tròn R = 6.6 m
  for (const sg of [1, -1]) { for (let x = 0; x < Xc; x += 0.75) P.push([sg * x, sg * S(x)]); for (let a = -90; a < 90; a += 6) P.push([sg * (Xc + R * Math.cos(a * PI / 180)), sg * R * Math.sin(a * PI / 180)]); for (let x = Xc; x > 0.01; x -= 0.75) P.push([sg * x, -sg * S(x)]); }
  return makeCurve(P, true); }
// đường dày điểm: nối các đoạn thẳng/cung (tránh nút gấp của spline thưa)
function lineTo(P, x, z, step = 0.6) { const [x0, z0] = P[P.length - 1], n = Math.max(1, Math.ceil(Math.hypot(x - x0, z - z0) / step)); for (let i = 1; i <= n; i++) P.push([lerp(x0, x, i / n), lerp(z0, z, i / n)]); return P; }
function demo4() {
  const DUR = 16.6; addHill(); const A = armies({ redZ: -22, blueZ: 22, redGap: 0 });
  const curve = duelTrack(), half = curve.L / 2;
  const hA = makeHorse(RED), aA = makeActor('general', { general: 0, hideWeapon: true, weapon: 'dao' });
  const hB = makeHorse(BLUE), aB = makeActor('general', { general: 1, hideWeapon: true, weapon: 'spear' });
  // lịch tốc độ: xuất phát đứng yên, phi 9 m/s trên đường thẳng, chậm 7.2 m/s ở vòng cua (≤ 1.4 rad/s)
  // tốc độ theo vị trí: 9 m/s trên đường thẳng, 7.5 m/s ở thùy (bán kính 5.6 m -> 1.34 rad/s); khởi đầu 6 m/s tăng tốc
  const L4 = curve.L / 4, lobe = s => { const q = ((s % (2 * L4)) + 2 * L4) % (2 * L4); return 1 - sm(9, 15, Math.abs(q - L4)); };
  const vA = (t, s) => lerp(6, 9, ease(clamp(t / 1.6))) - 1.8 * lobe(s);
  const T1 = 2.6, pre = makeMover({ curve, T: T1, vfn: vA, s0: 0 }); const s0 = -pre.S[Math.round(T1 / pre.dt)];
  const PROBE = makeMover({ curve, T: DUR, vfn: vA, s0 }); const meets = []; for (let k = 0; k < 4; k++) { const sk = k * half; let i = 0; while (i < PROBE.S.length - 1 && PROBE.S[i] < sk) i++; if (i < PROBE.S.length - 1) meets.push(i * PROBE.dt); }
  const tHit = meets[2];   // hiệp 3: tướng xanh trúng đòn
  // sau đòn quyết định: đỏ giảm tốc, xanh (ngựa không người) lao thẳng bỏ chạy
  const vA2 = (t, s) => t < tHit + 0.6 ? vA(t, s) : Math.max(0, lerp(vA(t, s), 0, ease(clamp((t - tHit - 0.6) / 3.0))));
  const mA = makeMover({ curve, T: DUR, vfn: vA2, s0 }), mBloop = makeMover({ curve, T: DUR, vfn: vA, s0: s0 + half });
  const sBh = mBloop(tHit); const fx = Math.sin(sBh.yaw), fz = Math.cos(sBh.yaw);
  const mB = t => { if (t <= tHit) return mBloop(t); const d = t - tHit, v0 = sBh.v, v = v0 + 1.5 * clamp(d / 1.5), dist = v0 * d + 0.75 * Math.min(d, 1.5) ** 2 / 1.5 + Math.max(0, d - 1.5) * 1.5, turn = -0.3 * sm(0, 2.2, d);   // ngựa hoảng chạy thẳng, lệch dần ra xa (0.14 rad/s)
    const yaw = sBh.yaw + turn; return { x: sBh.x + Math.sin(sBh.yaw + turn * 0.5) * dist, z: sBh.z + Math.cos(sBh.yaw + turn * 0.5) * dist, yaw, v, ph: sBh.ph + d * GAIT.horse.fR(v), mode: 'Run' }; };
  Object.assign(D, { title: 'D4 · Tướng đấu tướng', sub: `Hai tướng phi ngược chiều, ba hiệp giao binh khí; hiệp cuối ${NAMES.blueDuel} trúng đòn ngã ngựa (quay chậm 0.5×).`, dur: DUR, slow: [[tHit - 0.55, tHit + 0.75, 0.5]] });
  // ---- đòn: mỗi lần gặp ở eo, đòn đánh/đỡ quanh thời điểm gặp ----
  const bouts = [{ t: meets[0], atk: 'A' }, { t: meets[1], atk: 'B' }, { t: meets[2], atk: 'A', kill: true }];
  const chest = a => a.bone.Spine2.getWorldPosition(V3());
  function fightPose(me, opp, tau, mine, tipOf) {
    let P = WPOSE.level, best = null; for (const b of bouts) { const d = tau - b.t; if (d > -1.2 && d < 1.0) best = b; } if (!best) { const far = Math.min(...bouts.map(b => Math.abs(tau - b.t))); return applyWPose(me, far > 2.2 ? WPOSE.carry : wposeMix(WPOSE.carry, WPOSE.level, 1 - sm(1.4, 2.2, far))); }
    const d = tau - best.t, isAtk = (best.atk === mine);
    if (best.kill && !isAtk && d > 0.02) return null;   // người trúng đòn: buông binh khí
    if (isAtk) {   // giương cao -> đâm/chém tới ngực đối thủ lúc gặp -> thu về
      const tgt = chest(opp).add(V3(0, 0.05, 0)); if (!best.kill) tgt.add(V3(0, 0.55, 0));   // bị gạt: mũi trượt lên trên vai
      const sh = me.bone.RightArm.getWorldPosition(V3()), Dt = tgt.clone().sub(sh).normalize(), up = sm(-1.2, -0.45, d) * (1 - sm(-0.45, -0.08, d)), hit = sm(-0.3, -0.02, d) * (1 - sm(0.25, 0.9, d));
      const Pr = wposeMix(WPOSE.level, WPOSE.high, up); const R = loc(me, ...Pr.R), Dl = locD(me, ...Pr.D); const Rt = sh.clone().addScaledVector(Dt, 0.42);
      return holdWeapon(me, R.lerp(Rt, hit), Dl.lerp(Dt, hit).normalize());
    } else {   // đỡ: dựng cán chéo trước người, cắt ngang cán đối thủ
      const g = sm(-0.9, -0.3, d) * (1 - sm(0.2, 0.8, d)); const oppTip = tipOf(), sh = me.bone.RightArm.getWorldPosition(V3());
      const R = loc(me, -0.34, 1.25, 0.22), Dd = oppTip.clone().sub(R).normalize().add(V3(0, 0.9, 0)).normalize(); const P0 = WPOSE.level;
      return holdWeapon(me, loc(me, ...P0.R).lerp(R, g), locD(me, ...P0.D).lerp(Dd, g).normalize());
    }
  }
  const tip = a => V3(0, WLEN[a.wkind] * 0.97, 0).applyMatrix4(a.wpn.matrixWorld);
  // điểm hai cán gần nhau nhất (tia lửa); tính một lần tại thời điểm chạm
  function shaftMeet(a, b) { const seg = o => [V3(0, 0.9, 0).applyMatrix4(o.wpn.matrixWorld), V3(0, WLEN[o.wkind], 0).applyMatrix4(o.wpn.matrixWorld)], [p1, q1] = seg(a), [p2, q2] = seg(b);
    let best = null, bd = 1e9; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const x = p1.clone().lerp(q1, i / 20), y = p2.clone().lerp(q2, j / 20), d = x.distanceTo(y); if (d < bd) { bd = d; best = x.add(y).multiplyScalar(0.5); } } return best; }
  // tia lửa khi binh khí chạm nhau
  const spk = makeAlphaInst(new THREE.BoxGeometry(0.03, 0.03, 0.22), 0xffd070, 120, { emissive: 0xffa020, emissiveIntensity: 2 });
  const clash = []; for (const b of bouts) if (!b.kill) clash.push({ t: b.t - 0.02 });
  // ---- tướng xanh ngã ngựa ----
  const fall = { t: tHit + 0.03 };
  D.shots = [
    { a: 0, b: meets[0] - 1.3, f: kf(0, meets[0] - 1.3, [-3, 11, -31, 0, 1, 0, 50], [2, 8, -26, 0, 1.2, 0, 46]) },                      // toàn cảnh hai trận, hai tướng xáp lại
    { a: meets[0] - 1.3, b: meets[0] + 1.4, f: t => { const s = mA(t); return [s.x - 1, 2.0, -10.5, s.x * 0.5, 2.0, 0, 38]; } },            // hiệp 1: ngang tầm, giao đao
    { a: meets[0] + 1.4, b: meets[1] - 1.4, f: t => { const s = mA(t); return [s.x * 0.7 - 6, 6, s.z * 0.7 - 16, s.x * 0.8, 1.4, s.z * 0.8, 46]; } },   // vòng cua
    { a: meets[1] - 1.4, b: meets[1] + 1.4, f: t => { const s = mB(t); return [s.x * 0.4 + 1, 2.2, 10.5, s.x * 0.4, 2.0, 0, 38]; } },        // hiệp 2 từ phía quân xanh
    { a: meets[1] + 1.4, b: tHit - 1.6, f: t => { const s = mA(t); return [s.x + 6, 3.5, s.z - 9, s.x, 1.8, s.z, 44]; } },
    { a: tHit - 1.6, b: tHit + 1.9, f: kf(tHit - 1.6, tHit + 1.9, [8, 2.3, 7.5, -0.5, 1.9, 0, 38], [5.5, 1.9, 8.5, -2.5, 1.4, 1.5, 38]) },     // hiệp 3: đòn quyết định (quay chậm)
    { a: tHit + 1.9, b: DUR + 1, f: t => { const s = mA(t); return [s.x * 0.5 + 3, 5, -17, s.x * 0.5 - 1, 1.2, -1, 54]; } },
  ];
  D.caps = [
    [0.5, meets[0] - 1.4, 'Tướng đấu tướng', `${NAMES.redVan} (đỏ) — ${NAMES.blueDuel} (xanh) · tên tạm`],
    [meets[0] - 1.2, meets[0] + 1.3, 'Hiệp một', 'Lướt qua nhau — đao đỏ bị gạt lên.'],
    [meets[1] - 1.2, meets[1] + 1.3, 'Hiệp hai', `${NAMES.blueDuel} đâm thương, ${NAMES.redVan} dựng đao đỡ.`],
    [tHit - 1.2, tHit + 0.9, 'Hiệp ba', 'Đòn quyết định!'],
    [tHit + 0.9, DUR - 0.6, `${NAMES.blueDuel} trúng đao, ngã ngựa!`, 'Ngựa xanh hoảng chạy — quân đỏ reo hò.'],
  ];
  D.views = { 'Ngang trận': [[0, 6, -18], [0, 1, 0]], 'Từ trên cao': [[0, 45, 0.1], [0, 0, 0]], 'Phía xanh': [[0, 5, 16], [0, 1, 0]] };
  // tư thế hai tướng tại thời điểm τ (dùng cả để tính trước điểm chạm binh khí và trạng thái lúc ngã)
  let fallC = null; const W0 = V3(), WQ = new THREE.Quaternion();
  function poseAll(tau) {
    const sA = mA(tau), sB = mB(tau);
    placeHorse(hA, sA); riderTick(aA, hA, tau); placeHorse(hB, sB);
    if (tau < fall.t) riderTick(aB, hB, tau);
    else {   // kỵ sĩ xanh văng khỏi yên sang trái (xa đối thủ), ngã ngửa; tiếp nối liền mạch từ tư thế lúc trúng đòn
      if (!fallC) { poseAll(fall.t - 1e-3); fallC = { p: aB.root.position.clone(), q: aB.root.quaternion.clone(), wp: aB.wpn.position.clone(), wq: aB.wpn.quaternion.clone(), s: mB(fall.t) }; }
      const d = tau - fall.t, sH = fallC.s, fy = Math.sin(sH.yaw), fzz = Math.cos(sH.yaw), side = V3(fzz, 0, -fy);   // bên trái kỵ sĩ xanh
      const k = clamp(d / 0.8), dist = sH.v * (1 - Math.exp(-d * 2.0)) / 2.0, lat = 1.6 * (1 - Math.exp(-d * 2.5)), y = Math.max(0.12, fallC.p.y + 1.1 * d - 0.5 * GACC * d * d);
      aB.root.position.set(fallC.p.x + fy * dist + side.x * lat, y, fallC.p.z + fzz * dist + side.z * lat);
      _E.set(-PI / 2 * 0.97, sH.yaw + 0.6, 0.25, 'YXZ'); aB.root.quaternion.copy(fallC.q).slerp(_Q.setFromEuler(_E), ease(k)); aB.root.scale.setScalar(RS); aB.root.updateMatrixWorld(true);
      poseAt(aB, aB.cl.Idle, 0.3); aB.root.updateMatrixWorld(true); riderLegs(aB); const b = aB.bone, rq = aB.root.quaternion, fl = Math.sin(d * 9) * 0.08 * (1 - k);   // hai tay vung lên
      ikArm(b.RightArm, b.RightForeArm, b.RightHand, aB.root.localToWorld(V3(-0.45, 1.75 + fl, -0.15)), V3(-1, 0, -0.3).applyQuaternion(rq), aB.lenR[0] * RS, aB.lenR[1] * RS);
      ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, aB.root.localToWorld(V3(0.5, 1.7 - fl, -0.1)), V3(1, 0, -0.3).applyQuaternion(rq), aB.lenL[0] * RS, aB.lenL[1] * RS); aB.obj.updateMatrixWorld(true);
      // thương văng ra, rơi nằm trên đất
      const kw = clamp(d / 0.75), wy = Math.max(0.05, fallC.wp.y + 0.8 * d - 0.5 * GACC * d * d), flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, sH.yaw + 0.9, 0, 'YXZ'));
      aB.wpn.position.set(fallC.wp.x + fy * dist * 0.8 + side.x * lat * 1.4, wy, fallC.wp.z + fzz * dist * 0.8 + side.z * lat * 1.4); aB.wpn.quaternion.copy(fallC.wq).slerp(flat, ease(kw)); aB.wpn.updateMatrixWorld(true); }
    fightPose(aA, aB, tau, 'A', () => tip(aB));
    if (tau < fall.t) fightPose(aB, aA, tau, 'B', () => tip(aA));
  }
  for (const c of clash) { poseAll(c.t); c.p = shaftMeet(aA, aB); }
  poseAll(fall.t + 0.01);   // khởi tạo trước trạng thái lúc ngã (tránh khung đầu tiên sau khi ngã bị đặt sai vị trí ngựa)
  D.update = tau => {
    A.draw(tau); poseAll(tau);
    // tia lửa
    let n = 0; for (const c of clash) { const d = tau - c.t; if (d < 0 || d > 0.5) continue; const p0 = c.p;
      for (let k = 0; k < 40; k++) { const r1 = hsh(k, 1), r2 = hsh(k, 2), r3 = hsh(k, 3), v = V3(r1 - 0.5, r2 * 0.9 + 0.1, r3 - 0.5).normalize().multiplyScalar(4 + 4 * r2), p = p0.clone().addScaledVector(v, d); p.y -= 4.9 * d * d; _Q.setFromUnitVectors(ZP, v.clone().normalize()); _M.compose(p, _Q, V3(1, 1, 1)); spk.setMatrixAt(n, _M); spk.al.setX(n++, 1 - d / 0.5); } }
    spk.count = n; spk.instanceMatrix.needsUpdate = true; spk.al.needsUpdate = true;
  };
  window.__pos = t => [mA(t), mB(t)].map(s => [+s.x.toFixed(1), +s.z.toFixed(1), +s.yaw.toFixed(2), +s.v.toFixed(1)]);
  window.__d4 = { meets, tHit, wmaxA: mA.wmax, wat: mA.wat, L: curve.L, s0 };
}

// ======================================================================================
// D5. CỜ SOÁI XANH ĐỔ
// ======================================================================================
function demo5() {
  const DUR = 16; addHill(); const FLEE = new Set(), xPath = z => -34 + (z - 22) * 0.82; const A = armies({ red: false, blueZ: 30, skip: (x, z, sd) => sd === 1 && FLEE.has(x + ',' + z) });
  const BL = blueLordOnHill(); const h = makeHorse(RED), a = makeActor('general', { general: 0, hideWeapon: true, weapon: 'dao' });
  // cờ soái: tách phần trên (gãy) để đổ; gốc gãy ở 2.6 m
  const F = BL.flag, BRK = 2.6; const fp = F.root.position.clone(), fry = F.root.rotation.y;
  const lower = new THREE.Mesh(new THREE.CylinderGeometry(F.poleR * 0.95, F.poleR, BRK, 8), F.pole.material); lower.position.set(fp.x, fp.y + BRK / 2, fp.z); lower.castShadow = true; scene.add(lower);
  F.pole.geometry = new THREE.CylinderGeometry(F.poleR * 0.8, F.poleR * 0.95, F.poleH - BRK, 8); F.pole.position.y = (F.poleH + BRK) / 2;
  const upper = new THREE.Group(); upper.position.set(fp.x, fp.y + BRK, fp.z); scene.add(upper); scene.remove(F.root); upper.add(F.root); F.root.position.set(0, -BRK, 0); F.root.rotation.y = fry;
  // đường phi: từ trái-trước (tây bắc) vòng tới chân gò rồi leo lên đỉnh, tới cạnh cột cờ
  const top = BL.top, curve = makeCurve([[-44, 8], [-34, 22], [-24, 36], [-14, 48], [-6, 56], [0.2, 60.6], [fp.x - 1.35, fp.z - 1.2]]);
  const tStrike = 8.0;
  const vk = [[0, 9.5], [5.6, 9.5], [6.9, 6], [7.6, 3], [8.0, 0.8], [8.3, 0]]; let dsum = 0; for (let t = 0; t < 8.3; t += 0.01) dsum += speedAt(vk, t) * 0.01;
  const mv = makeMover({ curve, T: DUR, vkeys: vk, s0: curve.L - dsum, runAt: 4 });   // tới đúng cạnh cột cờ lúc dừng
  // chủ soái xanh: thấy giặc tới thì quay ngựa (vòng cung, ≤1.4 rad/s) bỏ chạy về nam
  const RR = 2.4, C = [top.x - 0.6 - RR, top.z - 0.4], BP = [[top.x - 0.6, top.z + 0.6]]; lineTo(BP, C[0] + RR, C[1], 0.3);   // quay đầu ngựa theo vòng cung bán kính 2.4 m
  for (let a = 8; a <= 180; a += 8) BP.push([C[0] + RR * Math.cos(a * PI / 180), C[1] - RR * Math.sin(a * PI / 180)]);
  lineTo(BP, C[0] - RR, top.z + 3); BP.push([C[0] - RR + 0.25, top.z + 9], [top.x - 2, top.z + 20], [top.x + 2.5, top.z + 40], [top.x + 7, top.z + 70]);
  const bc = makeCurve(BP);
  const bmv = makeMover({ curve: bc, T: DUR, vkeys: [[0, 0], [5.0, 0], [5.9, 2.1], [10.2, 2.1], [11.4, 7.5], [12.8, 9.5]], runAt: 4 });
  const fallT = tStrike + 0.12, FT = 1.35;   // thời gian đổ ~1.35 s (quay chậm 0.5× -> 2.7 s)
  Object.assign(D, { title: 'D5 · Cờ soái xanh đổ', sub: 'Tướng đỏ phi lên gò, chém gãy cán soái kỳ (quay chậm); chủ soái xanh quay ngựa bỏ chạy.', dur: DUR, slow: [[tStrike - 0.35, fallT + FT, 0.5]] });
  // quân xanh quanh gò hoảng loạn: một số chạy tán loạn khi tướng đỏ phi qua
  // quân xanh nằm trên đường phi: hoảng loạn chạy dạt sang hai bên trước khi tướng đỏ tới
  const flee = []; for (const [x, z, hh] of A.blue) { const dx = x - xPath(z); if (Math.abs(dx) > 7.5) continue; FLEE.add(x + ',' + z); const id = flee.length, sg = dx >= 0 ? 1 : -1;
    flee.push({ x, z, t0: 0.6 + (z - 22) / 13 + hsh(id, 2) * 0.5, a: sg * (1.25 + hsh(id, 3) * 0.5) + 0.0, v: 3.8 + hsh(id, 4) * 1.4, id }); }
  const PR = mkPool(A.sets.b.SPEAR.Run, flee.length + 4);
  D.shots = [
    { a: 0, b: 4.2, f: t => { const s = mv(t); return [s.x - 10, 3, s.z - 8, s.x + 4, 2, s.z + 6, 44]; } },
    { a: 4.2, b: 7.4, f: kf(4.2, 7.4, [top.x + 1, top.y + 1.6, top.z - 14, top.x + 0.5, top.y + 4, top.z, 48], [top.x + 1.5, top.y + 1.8, top.z - 12.5, top.x + 0.8, top.y + 4.2, top.z + 1, 48]) },
    { a: 7.4, b: fallT + FT + 0.4, f: kf(7.4, fallT + FT + 0.4, [fp.x - 1.5, top.y + 3.0, fp.z - 15.5, fp.x - 2.2, top.y + 5.4, fp.z, 54], [fp.x - 1.0, top.y + 2.8, fp.z - 14.5, fp.x - 0.6, top.y + 2.2, fp.z + 1.0, 54]) },   // cột cờ đổ (quay chậm)
    { a: fallT + FT + 0.4, b: DUR + 1, f: kf(fallT + FT + 0.4, DUR, [top.x - 4, top.y + 2.2, top.z - 9, top.x + 3, top.y + 1, top.z + 14, 46], [top.x - 5, top.y + 3, top.z - 11, top.x + 6, top.y, top.z + 28, 46]) },
  ];
  D.caps = [
    [0.5, 4.1, 'Thẳng tới soái kỳ', `${NAMES.redVan} xuyên qua hàng ngũ rối loạn, phi lên gò cao.`],
    [4.4, 7.3, `${NAMES.blueLord} kinh hãi`, 'Chủ soái quân vây quay ngựa.'],
    [tStrike + 0.2, fallT + FT + 0.3, 'Cờ soái đã đổ!', ''],
    [fallT + FT + 0.6, DUR - 0.6, 'Quân vây mất chỗ dựa', `${NAMES.blueLord} bỏ chạy về trại — hàng ngũ xanh bắt đầu tan.`],
  ];
  D.views = { 'Gò cao': [[-10, 8, 46], [0, 4, 62]], 'Toàn cảnh': [[-40, 30, 0], [0, 0, 50]] };
  D.update = tau => {
    A.draw(tau); PR.begin(); for (const f of flee) { const d = tau - f.t0; if (d > 0) { const x = f.x + Math.sin(f.a) * f.v * d, z = f.z + Math.cos(f.a) * f.v * d; PR.add(frameOf(A.sets.b.SPEAR, 'Run', d, hsh(f.id, 5), 1.15), compose(x, GY(x, z), z, lerpA(PI, f.a, ease(clamp(d / 0.45)))), WHITE); } else A.P.bs.add(frameOf(A.sets.b.SPEAR, 'Idle', tau, hsh(f.id, 6)), compose(f.x, GY(f.x, f.z), f.z, PI), WHITE); } PR.end(); A.P.bs.end();
    const s = mv(tau); placeHorse(h, s); riderTick(a, h, tau);
    // chém: giương cao -> bổ ngang vào cán cờ ở độ cao gãy
    const d = tau - tStrike, up = sm(-1.4, -0.5, d), sw = sm(-0.35, 0.05, d) * (1 - sm(0.8, 2.0, d));
    const brkP = V3(fp.x, fp.y + BRK, fp.z), sh = a.bone.RightArm.getWorldPosition(V3()), Dt = brkP.clone().sub(sh).normalize();
    const P0 = wposeMix(WPOSE.level, WPOSE.high, up * (1 - sw)); holdWeapon(a, loc(a, ...P0.R).lerp(sh.clone().addScaledVector(Dt, 0.42), sw), locD(a, ...P0.D).lerp(Dt, sw).normalize());
    // cờ đổ: phần trên quay quanh điểm gãy, gia tốc như vật rơi, đổ ra xa người chém
    const fd = clamp((tau - fallT) / FT), ang = fd * fd * (PI / 2 - 0.08), away = Math.atan2(fp.x - s.x, fp.z - s.z);
    upper.position.set(fp.x, fp.y + BRK - (BRK - 0.25) * fd * fd, fp.z); upper.rotation.set(0, 0, 0); upper.rotateY(away); upper.rotateX(ang); upper.updateMatrixWorld(true);   // chân đoạn gãy trượt khỏi gốc, rơi xuống đất
    F.update(tau, 1 - 0.7 * fd, fd * 0.9);
    // chủ soái xanh + người cầm cờ (buông cờ, lùi lại)
    const bs = bmv(tau); placeHorse(BL.h, bs); riderTick(BL.a, BL.h, tau);
    if (tau < fallT) poseBearer(BL.bearer, fp, tau); else { poseAt(BL.bearer, BL.bearer.cl.Run, (tau - fallT) * 1.1 % BL.bearer.cl.Run.duration); const dd = tau - fallT; BL.bearer.root.position.set(fp.x + 0.4 + dd * 0.6, GY(fp.x + 0.4, fp.z + 0.5 + dd * 3.5), fp.z + 0.5 + dd * 3.5); BL.bearer.root.rotation.y = 0.2; }
  };
  window.__d5 = { L: curve.L, dsum, end: [mv(9).x, mv(9).z], wmax: mv.wmax, bwmax: bmv.wmax, bwat: bmv.wat };
}

// ======================================================================================
// D6. THU QUÂN: tướng đỏ về sau cùng qua cầu, cổng Ngọ Môn khép lại, cờ đỏ bay trên mặt thành
// ======================================================================================
function demo6() {
  const DUR = 23; Object.assign(D, { title: 'D6 · Thu quân', sub: 'Quân đỏ rút vào thành, tướng tiên phong về sau cùng qua cầu; cổng khép lại, cờ đỏ tung bay trên mặt thành.', dur: DUR });
  const sR = bakeAll(new THREE.Color(...RED), [], ['SPEAR']); const PW = mkPool(sR.SPEAR.Run, 40);
  const h = makeHorse(RED), a = makeActor('general', { general: 0, hideWeapon: true, weapon: 'dao' });
  // cờ đỏ trên mặt thành + soái kỳ trên mặt đế Ngọ Môn
  const flags = [];
  // đội hậu vệ chạy bước nhỏ vào cổng giữa (4 hàng dọc), tướng tiên phong đi sau cùng
  const col = makeCurve([[0, -10], [0, -30], [0, -46], [0, -60], [0, -76], [0, -92], [0, -112]]); const VW = 4.0;
  const men = []; for (let k = 0; k < 32; k++) men.push({ lane: (k % 4 - 1.5) * 0.95, s0: 26 - Math.floor(k / 4) * 1.5, id: k });
  const curve = makeCurve([[1.2, -16], [0.6, -26], [0, -36], [0, -46], [0, -60], [0, -74], [0, -86], [0, -96]]);
  const mv = makeMover({ curve, T: DUR, vkeys: [[0, 4.3], [15.0, 4.3], [16.2, 1.5], [17.0, 0]], runAt: 3.6 });
  const close = [15.2, 18.6];
  D.shots = [
    { a: 0, b: 4.5, f: kf(0, 4.5, [-13, 3, -30, 0, 1.6, -46, 44], [-11, 3.4, -33, 0, 1.8, -52, 44]) },             // hậu vệ rút qua cầu
    { a: 4.5, b: 9.5, f: t => { const s = mv(t); return [s.x + 5.5, 2.4, s.z + 7, s.x, 2.3, s.z - 3, 42]; } },     // tướng về sau cùng
    { a: 9.5, b: 15, f: t => { const s = mv(t); return [6.5, 3.2, -41, s.x, 2.3, Math.max(s.z, -76), 40]; } },                  // qua cầu vào cổng
    { a: 15, b: DUR + 1, f: kf(15, DUR, [8, 3.5, -42, 0, 3, -72, 40], [0, 16, -16, 0, 7, -72, 56]) },             // cổng khép, cờ bay trên thành
  ];
  D.caps = [
    [0.5, 4.4, 'Thu quân', 'Đội hậu vệ rút qua cầu, lần lượt vào cửa giữa.'],
    [4.7, 9.3, `${NAMES.redVan} về sau cùng`, 'Tướng tiên phong chặn hậu, qua cầu cuối cùng.'],
    [9.7, 14.8, 'Qua cầu, vào cổng', 'Tướng tiên phong là người cuối cùng vào thành.'],
    [15.3, 18.6, 'Cổng Ngọ Môn khép lại', ''],
    [18.9, DUR - 0.5, 'Thành vẫn vững', 'Cờ đỏ tung bay trên mặt thành.'],
  ];
  D.views = { 'Cầu giữa': [[8, 3, -38], [0, 1, -50]], 'Ngọ Môn': [[0, 16, -28], [0, 7, -72]] };
  D.update = tau => {
    PW.begin(); for (const m of men) { const sd = m.s0 + VW * tau; if (sd > col.L - 1) continue; const p = col.getPointAt(sd / col.L); PW.add(frameOf(sR.SPEAR, 'Run', tau, hsh(m.id, 2), GAIT.spear.fR(VW) * sR.SPEAR.Run.dur), compose(p.x + m.lane, 0, p.z, PI), WHITE); } PW.end();
    const k = 1 - sm(close[0], close[1], tau); for (const d of doors) { d.l.rotation.y = k * 1.5; d.r.rotation.y = -k * 1.5; }
    const s = mv(tau); placeHorse(h, s); riderTick(a, h, tau); applyWPose(a, WPOSE.carry);
    for (const f of flags) f.update(tau + f.root.position.x * 0.1, 1, 0);
  };
}

// ================= khởi động =================
calibrate();
say('dựng hoạt cảnh…');
const BUILD = { 1: demo1, 2: demo2, 3: demo3, 4: demo4, 5: demo5, 6: demo6 }[DEMO] || demo1; BUILD();
const PL = playLen();
document.title = D.title; document.getElementById('dtitle').textContent = D.title; document.getElementById('dsub').textContent = D.sub;
{ const nav = document.getElementById('nav'); for (let i = 1; i <= 6; i++) { const e = document.createElement('a'); e.className = 'bt' + (i === DEMO ? ' on' : ''); e.href = '#demo=' + i; e.textContent = 'D' + i; e.onclick = () => setTimeout(() => location.reload(), 10); nav.appendChild(e); } }
window.__loadMs = Math.round(performance.now() - T_LOAD0);
window.__foot = (key, cn, foot) => { const o = SU.clone(LIB[key].scene), u = { obj: o, mx: new THREE.AnimationMixer(o) }, c = clip(key, cn), b = o.getObjectByName(foot), r = []; for (let i = 0; i <= 24; i++) { poseAt(u, c, c.duration * i / 24); o.updateMatrixWorld(true); const p = b.getWorldPosition(V3()); r.push([+p.y.toFixed(3), +p.z.toFixed(3)]); } return r; }; window.__gait = GAIT; window.__len = PL;
window.__setTime = t => frame(t);
window.__view = (t, p, l, fov = 45) => { camMode = 'fixed'; frame(t); camera.position.set(...p); camera.lookAt(...l); camera.fov = fov; camera.updateProjectionMatrix(); renderer.render(scene, camera); return t; };
window.__story = t => storyT(t);
window.__setStory = tau => { let t = 0, last = 0; for (const [a, b, f] of (D.slow || [])) { if (tau <= a) break; t += a - last; if (tau <= b) { t += (tau - a) / f; last = tau; break; } t += (b - a) / f; last = b; } return frame(t + Math.max(0, tau - last)); };
const seek = document.getElementById('seek'); seek.max = PL.toFixed(2);
if (!CAP) {
  let t = Q.has('t') ? +Q.get('t') : 0, playing = true, speed = 1, last = performance.now();
  const play = document.getElementById('play'), clock = document.getElementById('clock'), camB = document.getElementById('cam'), spd = document.getElementById('spd');
  play.onclick = () => { playing = !playing; play.textContent = playing ? '⏸' : '▶'; }; document.getElementById('rst').onclick = () => { t = 0; };
  seek.oninput = () => { t = +seek.value; };
  spd.onclick = () => { speed = speed === 1 ? 0.5 : speed === 0.5 ? 0.25 : speed === 0.25 ? 2 : 1; spd.textContent = '×' + speed; };
  const setFree = () => { camMode = 'free'; controls.enabled = true; camB.textContent = 'Camera: tự do'; };
  for (const [k, v] of Object.entries(D.views || {})) { const b = document.createElement('button'); b.textContent = k; b.onclick = () => { setFree(); camera.position.set(...v[0]); controls.target.set(...v[1]); camera.fov = 45; camera.updateProjectionMatrix(); }; document.getElementById('viewrow').appendChild(b); }
  camB.onclick = () => { if (camMode === 'script') { setFree(); controls.target.copy(camera.getWorldDirection(V3()).multiplyScalar(20).add(camera.position)); } else { camMode = 'script'; controls.enabled = false; camB.textContent = 'Camera: kịch bản'; } };
  document.getElementById('load').remove(); window.__ready = true;
  (function loop(now) { const dt = Math.min(0.1, (now - last) / 1000); last = now; if (playing) { t += dt * speed; if (t > PL) t = 0; } frame(t); if (camMode === 'free') controls.update(); seek.value = t; clock.textContent = ' ' + t.toFixed(1) + ' / ' + PL.toFixed(1) + ' s'; requestAnimationFrame(loop); })(performance.now());
} else { document.getElementById('load').remove(); window.__ready = true; frame(0); }
