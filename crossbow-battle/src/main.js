import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import ASSETS from './assets.gen.js';

const PI = Math.PI;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = u => u * u * (3 - 2 * u);
const HASH = Object.fromEntries(location.hash.slice(1).split('&').filter(Boolean).map(s => s.split('=')).map(([k, v]) => [k, decodeURIComponent(v ?? '1')]));
const num = (k, d) => HASH[k] != null ? parseFloat(HASH[k]) : d;

/* hiệu chỉnh hướng vũ khí so với xương bàn tay (xác định bằng thử nghiệm) */
const CFG = {
  xbowFlip: num('xf', 1),
  xbowTilt: num('tilt', -0.28),   // báng nỏ trong mô hình dốc ~16°, bù lại để ray nỏ nằm ngang        // 0/1: đảo mặt trên của nỏ
  spearTip: num('st', 1),        // +1/-1: đầu mũi giáo nằm ở +z hay -z của mô hình
  spearRoll: num('sr', 0),
};

/* ================= renderer / scene ================= */
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const SKY = new THREE.Color(0xc9d6d8);
scene.background = SKY;
scene.fog = new THREE.Fog(SKY, 80, 260);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.05, 800);
camera.position.set(0, 3, 8);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.maxPolarAngle = PI * 0.49;

scene.add(new THREE.HemisphereLight(0xe6f0ff, 0x6d6a4a, 1.15));
const sun = new THREE.DirectionalLight(0xfff0d8, 2.8);
sun.position.set(-20, 40, 25); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 5, far: 150 });
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04;
scene.add(sun); scene.add(sun.target);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ color: 0x8c9b62, roughness: 1 }));
ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground);

/* ================= tải mô hình nhúng ================= */
const gltfs = {};
async function loadAll() {
  const loader = new GLTFLoader();
  await Promise.all(Object.entries(ASSETS).map(([k, b64]) => new Promise((res, rej) => {
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    loader.parse(bin.buffer, '', g => { gltfs[k] = g; res(); }, rej);
  })));
}
const hasSkin = g => { let s = false; g.scene.traverse(o => { if (o.isSkinnedMesh) s = true; }); return s; };
function instance(key) {
  const g = gltfs[key];
  const o = hasSkin(g) ? SkeletonUtils.clone(g.scene) : g.scene.clone(true);
  o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; } });
  return o;
}
const tintCache = new Map();
function tint(obj, rgb) {
  obj.traverse(o => {
    if (!o.isMesh) return;
    const k = o.material.uuid + rgb.join();
    let m = tintCache.get(k);
    if (!m) { m = o.material.clone(); m.color.setRGB(...rgb); tintCache.set(k, m); }
    o.material = m;
  });
}

/* ================= toán học xương ================= */
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v1 = V3(), _v2 = V3(), _v3 = V3(), _v4 = V3(), _m4 = new THREE.Matrix4();
function setWorldQuat(bone, q) {
  bone.parent.getWorldQuaternion(_q1);
  bone.quaternion.copy(_q1.invert().multiply(q));
  bone.updateMatrixWorld(true);
}
function basisQuat(c1, c2, c3) { _m4.makeBasis(c1, c2, c3); return new THREE.Quaternion().setFromRotationMatrix(_m4); }

/* IK hai xương cho một cánh tay. pole: hướng gợi ý của khuỷu (thế giới). */
function ikArm(upper, lower, hand, target, pole, l1, l2) {
  const S = upper.getWorldPosition(_v1.clone()), E0 = lower.getWorldPosition(_v2.clone());
  const to = target.clone().sub(S); let d = to.length(); const u = to.divideScalar(d || 1);
  d = clamp(d, Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.998);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const pv = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u)));
  if (pv.lengthSq() < 1e-6) pv.set(0, -1, 0); pv.normalize();
  const E = S.clone().addScaledVector(u, a).addScaledVector(pv, h);
  const T = S.clone().addScaledVector(u, d);
  // xương cánh tay trên
  let q = new THREE.Quaternion().setFromUnitVectors(E0.sub(S).normalize(), E.clone().sub(S).normalize());
  upper.getWorldQuaternion(_q2); setWorldQuat(upper, q.multiply(_q2));
  // cẳng tay
  const E1 = lower.getWorldPosition(_v3.clone()), H1 = hand.getWorldPosition(_v4.clone());
  q = new THREE.Quaternion().setFromUnitVectors(H1.sub(E1).normalize(), T.clone().sub(E1).normalize());
  lower.getWorldQuaternion(_q2); setWorldQuat(lower, q.multiply(_q2));
}

/* ================= Rig lính ================= */
class Rig {
  constructor(key, rgb) {
    this.key = key;
    this.obj = new THREE.Group();
    this.body = instance(key); this.obj.add(this.body);
    if (rgb) tint(this.body, rgb);
    scene.add(this.obj);
    this.bone = {};
    this.body.traverse(o => { if (o.isBone) this.bone[o.name] = o; });
    this.mixer = new THREE.AnimationMixer(this.body);
    this.acts = {}; this.wt = { Idle: 1, Walk: 0, Run: 0 };
    for (const n of ['Idle', 'Walk', 'Run']) {
      const c = THREE.AnimationClip.findByName(gltfs[key].animations, n);
      const a = this.mixer.clipAction(c); a.play(); a.setEffectiveWeight(n === 'Idle' ? 1 : 0); this.acts[n] = a;
    }
    this.mixer.update(Math.random() * 2);
    this.obj.updateMatrixWorld(true);
    const b = this.bone, wp = (n) => b[n].getWorldPosition(V3());
    this.lenL = [wp('LeftArm').distanceTo(wp('LeftForeArm')), wp('LeftForeArm').distanceTo(wp('LeftHand'))];
    this.lenR = [wp('RightArm').distanceTo(wp('RightForeArm')), wp('RightForeArm').distanceTo(wp('RightHand'))];
    this.mode = 'Idle'; this.rate = 1;
  }
  /* chuyển động chân/thân bằng animation có sẵn */
  locomote(dt, mode, rate = 1) {
    if (this.clean) for (const n in this.clean) this.bone[n].quaternion.copy(this.clean[n]);   // bỏ lớp ghi đè của khung trước
    for (const k in this.wt) { this.wt[k] += ((k === mode ? 1 : 0) - this.wt[k]) * Math.min(1, dt * 10); this.acts[k].setEffectiveWeight(this.wt[k]); }
    this.mixer.update(dt * rate);
  }
  /* sau khi mixer chạy: ghi đè thân/tay theo tư thế thủ tục */
  applyPose(P) {
    const b = this.bone;
    this.clean = this.clean || {};
    for (const n of ['Spine', 'Spine1', 'Spine2', 'Head', 'RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand']) this.clean[n] = (this.clean[n] || new THREE.Quaternion()).copy(b[n].quaternion);
    // thân
    const tw = P.twist || 0, ln = P.lean || 0;
    for (const n of ['Spine', 'Spine1', 'Spine2']) {
      _q1.setFromEuler(new THREE.Euler(ln / 3, tw / 3, 0, 'YXZ')); b[n].quaternion.multiply(_q1);
    }
    if (P.headYaw || P.headPitch) { _q1.setFromEuler(new THREE.Euler(P.headPitch || 0, P.headYaw || 0, 0, 'YXZ')); b.Head.quaternion.multiply(_q1); }
    this.obj.updateMatrixWorld(true);
    const rq = this.obj.getWorldQuaternion(new THREE.Quaternion());
    const W = (p) => this.obj.localToWorld(p.clone());
    const Wd = (d) => d.clone().applyQuaternion(rq);
    // tay phải
    if (P.R) {
      ikArm(b.RightArm, b.RightForeArm, b.RightHand, W(P.R.pos), W(P.R.pos).addScaledVector(Wd(P.R.pole || V3(-0.6, -1, -0.2)), 1), this.lenR[0], this.lenR[1]);
      if (P.R.q) setWorldQuat(b.RightHand, rq.clone().multiply(P.R.q));
    }
    if (P.L) {
      ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, W(P.L.pos), W(P.L.pos).addScaledVector(Wd(P.L.pole || V3(0.6, -1, -0.2)), 1), this.lenL[0], this.lenL[1]);
      if (P.L.q) setWorldQuat(b.LeftHand, rq.clone().multiply(P.L.q));
    }
    this.obj.updateMatrixWorld(true);
  }
}

/* ================= TƯ THẾ LÍNH NỎ ================= */
const dirFromYP = (yaw, pitch) => V3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
/* hướng nỏ -> quaternion bàn tay phải (cục bộ theo gốc lính): trục -x mô hình = hướng bắn */
function xbowQuat(F, rollRad = 0) {
  const up = V3(0, 1, 0);
  let S = new THREE.Vector3().crossVectors(up, F).normalize();            // trục ngang
  if (CFG.xbowFlip) S.negate();
  S.applyAxisAngle(F, rollRad);
  const c1 = F.clone().negate(), c2 = S, c3 = new THREE.Vector3().crossVectors(c1, c2);
  const q = basisQuat(c1, c2, c3);
  return q.multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), CFG.xbowTilt));
}
const KEY = {
  carry: { R: [-0.20, 1.08, 0.18], yaw: 0.35, pit: -0.55, Ls: 0.20, twist: 0.1, lean: 0.0 },
  aim: { R: [-0.07, 1.32, 0.27], yaw: 0.0, pit: 0.0, Ls: 0.19, twist: 0.2, lean: 0.03, headYaw: -0.12 },
  recoil: { R: [-0.07, 1.34, 0.20], yaw: 0.0, pit: 0.16, Ls: 0.19, twist: 0.22, lean: -0.06, headYaw: -0.12 },
  hip: { R: [-0.19, 0.98, 0.20], yaw: 0.10, pit: -1.0, Ls: 0.20, twist: 0.1, lean: 0.14 },
  cockA: { R: [-0.19, 0.98, 0.20], yaw: 0.10, pit: -1.0, Ls: 0.24, twist: 0.1, lean: 0.34 },
  cockB: { R: [-0.19, 0.96, 0.22], yaw: 0.10, pit: -1.0, Ls: 0.05, twist: 0.1, lean: 0.22 },
  quiver: { R: [-0.19, 0.98, 0.20], yaw: 0.10, pit: -1.0, L: [0.23, 0.93, -0.07], twist: 0.0, lean: 0.12 },
  nock: { R: [-0.19, 1.00, 0.22], yaw: 0.10, pit: -0.75, Ls: 0.17, Lup: 0.07, twist: 0.1, lean: 0.12 },
};
function resolveKey(k, aimYaw = 0, aimPitch = 0, extra = {}) {
  const key = { ...KEY[k], ...extra };
  const yaw = key.yaw + (k === 'aim' || k === 'recoil' ? aimYaw : 0), pit = key.pit + (k === 'aim' || k === 'recoil' ? aimPitch : 0);
  const F = dirFromYP(yaw, pit), R = V3(...key.R);
  const q = xbowQuat(F);
  let L;
  if (key.L) L = V3(...key.L);
  else {
    L = R.clone().addScaledVector(F, key.Ls).add(V3(0, -0.03 + (key.Lup || 0), 0));
  }
  return { R, F, q, L, twist: key.twist || 0, lean: key.lean || 0, headYaw: key.headYaw || 0 };
}
const mix = (a, b, u) => ({
  R: a.R.clone().lerp(b.R, u), F: a.F.clone().lerp(b.F, u).normalize(), q: a.q.clone().slerp(b.q, u), L: a.L.clone().lerp(b.L, u),
  twist: lerp(a.twist, b.twist, u), lean: lerp(a.lean, b.lean, u), headYaw: lerp(a.headYaw, b.headYaw, u),
});

/* chu trình bắn nỏ: [tên pha, thời lượng, từ khóa A, từ khóa B] */
const XB_CYCLE = [
  ['raise', 0.55, 'hip', 'aim'],
  ['aim', 0.90, 'aim', 'aim'],
  ['fire', 0.10, 'aim', 'aim'],
  ['recoil', 0.30, 'recoil', 'aim'],
  ['lower', 0.50, 'aim', 'hip'],
  ['cock', 1.00, 'cockA', 'cockB'],
  ['quiver', 0.50, 'hip', 'quiver'],
  ['nock', 0.50, 'quiver', 'nock'],
  ['settle', 0.35, 'nock', 'hip'],
];
const XB_T = XB_CYCLE.reduce((s, p) => s + p[1], 0);
const PHASE_VN = { raise: 'Giương nỏ', aim: 'Nhắm', fire: 'Bóp cò – bắn!', recoil: 'Giật nỏ', lower: 'Hạ nỏ', cock: 'Kéo dây', quiver: 'Rút tên từ ống', nock: 'Đặt tên vào rãnh', settle: 'Sẵn sàng' };

function xbowEval(tc, aimYaw, aimPitch) {
  // trả về { pose, phase, bolt: 'none'|'hand'|'loaded', fired }
  let t = ((tc % XB_T) + XB_T) % XB_T, name = 'aim', u = 0, a, b, idx = 0;
  for (let i = 0; i < XB_CYCLE.length; i++) { const [n, d, ka, kb] = XB_CYCLE[i]; if (t < d) { name = n; u = t / d; a = ka; b = kb; idx = i; break; } t -= d; }
  const A = resolveKey(a, aimYaw, aimPitch), B = resolveKey(b, aimYaw, aimPitch);
  let e = ease(u);
  if (name === 'cock') {            // hai nhịp kéo dây
    const w = Math.abs(Math.sin(u * PI * 2.0)); const P0 = resolveKey('cockA'), P1 = resolveKey('cockB'); const m = mix(P0, P1, w); return { pose: m, phase: name, bolt: 'none', u };
  }
  if (name === 'recoil') e = 1 - Math.pow(1 - u, 2);
  if (name === 'fire') e = 0;
  const pose = mix(A, B, name === 'recoil' ? u : e);
  let bolt = 'none';
  if (name === 'quiver') bolt = u > 0.6 ? 'hand' : 'none';
  else if (name === 'nock') bolt = u < 0.7 ? 'hand' : 'loaded';
  else if (['settle', 'raise', 'aim', 'fire'].includes(name)) bolt = name === 'fire' && u > 0.0 ? 'loaded' : 'loaded';
  if (name === 'recoil' || name === 'lower') bolt = 'none';
  return { pose, phase: name, bolt, u };
}

/* ================= TƯ THẾ LÍNH GIÁO ================= */
function spearQuat(F, roll = 0) {
  const up = V3(0, 1, 0);
  const side = new THREE.Vector3().crossVectors(up, F).normalize().multiplyScalar(-1);   // x_b -> bên phải lính
  const c3 = F.clone().multiplyScalar(CFG.spearTip);
  const c1 = side, c2 = new THREE.Vector3().crossVectors(c3, c1);
  return basisQuat(c1, c2, c3).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), roll + CFG.spearRoll));
}
function shieldQuat(N) {
  const up = V3(0, 1, 0);
  const c2 = N.clone().normalize(), c3 = up.clone().addScaledVector(c2, -up.dot(c2)).normalize(), c1 = new THREE.Vector3().crossVectors(c2, c3);
  return basisQuat(c1, c2, c3).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), PI * (CFG.shieldFlip || 0)));
}
CFG.shieldFlip = num('sf', 0);
const SKEY = {
  guard: { R: [-0.16, 1.04, 0.22], yaw: 0.10, pit: 0.14, L: [0.22, 1.16, 0.34], N: [0.15, 0.1, 1], twist: -0.35, lean: 0.05, lunge: 0 },
  windup: { R: [-0.14, 1.12, -0.02], yaw: 0.05, pit: 0.10, L: [0.20, 1.20, 0.40], N: [0.1, 0.1, 1], twist: -0.55, lean: -0.06, lunge: -0.12 },
  thrust: { R: [-0.10, 1.22, 0.50], yaw: 0.0, pit: 0.0, L: [0.22, 1.12, 0.28], N: [0.3, 0.1, 1], twist: 0.10, lean: 0.28, lunge: 0.45 },
  carry: { R: [-0.16, 1.00, 0.14], yaw: 0.10, pit: 0.62, L: [0.22, 1.08, 0.26], N: [0.2, 0.2, 1], twist: -0.2, lean: 0.12, lunge: 0 },
  hit: { R: [-0.26, 1.02, -0.02], yaw: 0.3, pit: 0.9, L: [0.30, 1.05, 0.10], N: [0.3, 0.6, 1], twist: 0.3, lean: -0.42, lunge: -0.25 },
  parry: { R: [-0.16, 1.14, 0.30], yaw: -0.4, pit: 0.2, L: [0.14, 1.22, 0.46], N: [0.0, 0.1, 1], twist: -0.45, lean: 0.12, lunge: 0.05 },
};
function spResolve(k) {
  const K = SKEY[k], F = dirFromYP(K.yaw, K.pit), N = V3(...K.N).normalize();
  return { R: V3(...K.R), F, q: spearQuat(F), L: V3(...K.L), Lq: shieldQuat(N), twist: K.twist, lean: K.lean, lunge: K.lunge, headYaw: 0 };
}
const spMix = (a, b, u) => ({
  R: a.R.clone().lerp(b.R, u), F: a.F, q: a.q.clone().slerp(b.q, u), L: a.L.clone().lerp(b.L, u), Lq: a.Lq.clone().slerp(b.Lq, u),
  twist: lerp(a.twist, b.twist, u), lean: lerp(a.lean, b.lean, u), lunge: lerp(a.lunge, b.lunge, u), headYaw: 0,
});

/* ================= TƯ THẾ CUNG THỦ (kéo dây) ================= */
const AKEY = {
  rest:   { R: [-0.16, 1.00, 0.16], L: [0.20, 1.05, 0.26], twist: 0.0, lean: 0.05 },
  nock:   { R: [-0.02, 1.20, 0.30], L: [0.16, 1.30, 0.46], twist: -0.30, lean: 0.03 },
  draw:   { R: [-0.14, 1.40, 0.08], L: [0.17, 1.40, 0.52], twist: -0.62, lean: -0.04, headYaw: 0.30 },
  hold:   { R: [-0.15, 1.42, 0.07], L: [0.17, 1.41, 0.53], twist: -0.66, lean: -0.05, headYaw: 0.33 },
  release:{ R: [-0.32, 1.40, -0.04], L: [0.17, 1.41, 0.54], twist: -0.60, lean: -0.03, headYaw: 0.30 },
  follow: { R: [-0.40, 1.30, -0.10], L: [0.20, 1.34, 0.50], twist: -0.52, lean: 0.0, headYaw: 0.2 },
  quiver: { R: [0.18, 0.96, -0.10], L: [0.20, 1.10, 0.40], twist: -0.20, lean: 0.16 },
};
const AR_CYCLE = [['nock', 0.55, 'rest', 'nock'], ['draw', 0.85, 'nock', 'draw'], ['hold', 0.55, 'hold', 'hold'], ['release', 0.07, 'hold', 'release'], ['follow', 0.30, 'release', 'follow'], ['quiver', 0.60, 'follow', 'quiver'], ['reach', 0.45, 'quiver', 'rest']];
const AR_T = AR_CYCLE.reduce((s, p) => s + p[1], 0);
const PHASE_AR = { nock: 'Đặt tên lên dây', draw: 'Kéo cung', hold: 'Giữ – ngắm', release: 'Nhả dây!', follow: 'Dư chấn', quiver: 'Rút tên', reach: 'Đưa tên' };
function arResolve(k, aimYaw, aimPitch) {
  const K = AKEY[k]; const F = dirFromYP(aimYaw, aimPitch);
  return { R: V3(...K.R), L: V3(...K.L), twist: K.twist, lean: K.lean, headYaw: K.headYaw || 0, F };
}
function archerEval(tc, aimYaw, aimPitch) {
  let t = ((tc % AR_T) + AR_T) % AR_T, name = 'hold', u = 0, a, b;
  for (const [n, d, ka, kb] of AR_CYCLE) { if (t < d) { name = n; u = t / d; a = ka; b = kb; break; } t -= d; }
  const A = arResolve(a, aimYaw, aimPitch), B = arResolve(b, aimYaw, aimPitch), e = ease(u);
  const pose = { R: A.R.clone().lerp(B.R, e), L: A.L.clone().lerp(B.L, e), twist: lerp(A.twist, B.twist, e), lean: lerp(A.lean, B.lean, e), headYaw: lerp(A.headYaw, B.headYaw, e), F: B.F };
  const draw = name === 'draw' ? e : name === 'hold' ? 1 : name === 'release' ? 1 - u : 0;
  const hasArrow = ['nock', 'draw', 'hold'].includes(name) || (name === 'reach' && u > 0.55);
  return { pose, phase: name, u, draw, hasArrow };
}

/* ================= ĐỐI TƯỢNG LÍNH ================= */
class Soldier extends Rig {
  constructor(key, rgb, variant = key) {
    super(key, rgb);
    this.variant = variant;
    if (variant === 'archer') {
      this.body.traverse(o => { if (o.isSkinnedMesh && /attach/.test(o.name + o.parent.name)) o.visible = false; });
      this.bow = makeBow(); scene.add(this.bow.group);
    }
    if (variant === 'crossbow' || variant === 'archer') {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.46, 5), new THREE.MeshStandardMaterial({ color: 0x4a3420 }));
      m.rotation.z = PI / 2; this.boltHand = new THREE.Group(); this.boltHand.add(m); this.boltHand.position.set(0.0, 0.0, 0.05);
      this.bone.LeftHand.add(this.boltHand); this.boltHand.visible = false;
    }
  }
}
function makeBow() {
  const group = new THREE.Group();
  const curve = new THREE.QuadraticBezierCurve3(V3(0, 0.46, 0.12), V3(0, 0, -0.10), V3(0, -0.46, 0.12));
  const limb = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.016, 5), new THREE.MeshStandardMaterial({ color: 0x5a3a1c, roughness: 0.8 }));
  limb.castShadow = true; group.add(limb);
  const sg = new THREE.BufferGeometry().setFromPoints([V3(0, 0.46, 0.12), V3(0, 0, 0.1), V3(0, -0.46, 0.12)]);
  const string = new THREE.Line(sg, new THREE.LineBasicMaterial({ color: 0xe8e0c8 })); string.frustumCulled = false;
  scene.add(string);
  const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.70, 4), new THREE.MeshStandardMaterial({ color: 0xcfc3a0 })); arrow.rotation.x = PI / 2; arrow.castShadow = true;
  const arrowG = new THREE.Group(); arrowG.add(arrow); scene.add(arrowG);
  return { group, string, arrowG };
}

/* cập nhật cung thủ: cung ở tay trái, dây theo tay phải */
const _bq = new THREE.Quaternion();
function updateBow(s, ev, F) {
  const lh = s.bone.LeftHand.getWorldPosition(V3()), rh = s.bone.RightHand.getWorldPosition(V3());
  const fw = F.clone().applyQuaternion(s.obj.getWorldQuaternion(_bq)).normalize();
  const up = V3(0, 1, 0), side = new THREE.Vector3().crossVectors(up, fw).normalize(), top = new THREE.Vector3().crossVectors(fw, side).normalize();
  const b = s.bow;
  // trục cục bộ của cung: y = top (dọc), z = hướng về người bắn (phía dây), x = y × z
  const c2 = top, c3 = fw.clone().negate(), c1 = new THREE.Vector3().crossVectors(c2, c3);
  b.group.position.copy(lh);
  b.group.quaternion.copy(basisQuat(c1, c2, c3));
  const back = fw.clone().negate();
  const tipA = lh.clone().addScaledVector(top, 0.46).addScaledVector(back, 0.12), tipB = lh.clone().addScaledVector(top, -0.46).addScaledVector(back, 0.12);
  const rest = lh.clone().addScaledVector(back, 0.10);
  const nockPt = ev.draw > 0.02 ? rest.clone().lerp(rh, ev.draw) : rest;
  b.string.geometry.setFromPoints([tipA, nockPt, tipB]);
  b.arrowG.visible = ev.hasArrow;
  if (ev.hasArrow) {
    b.arrowG.position.copy(nockPt).addScaledVector(fw, 0.33);
    b.arrowG.quaternion.setFromUnitVectors(V3(0, 0, 1), fw);
  }
  s.nockWorld = nockPt;
}
/* ================= LAB (hiệu chỉnh tư thế) ================= */
await loadAll();
document.getElementById('load').remove();

function applyCrossbow(s, tc, aimY, aimP) {
  const r = xbowEval(tc, aimY, aimP);
  s.boltHand.visible = r.bolt === 'hand';
  s.applyPose({ R: { pos: r.pose.R, q: r.pose.q }, L: { pos: r.pose.L }, twist: r.pose.twist, lean: r.pose.lean, headYaw: r.pose.headYaw });
  return r;
}
function applySpear(s, ev) {
  const P = ev.pose;
  s.body.position.z = P.lunge || 0;
  s.applyPose({ R: { pos: P.R, q: P.q }, L: { pos: P.L, q: P.Lq }, twist: P.twist, lean: P.lean });
}
function applyArcher(s, tc, aimY, aimP) {
  const r = archerEval(tc, aimY, aimP);
  const P = r.pose;
  s.boltHand.visible = r.phase === 'quiver' && r.u > 0.5 || r.phase === 'reach' && r.u < 0.55;
  s.applyPose({ R: { pos: P.R }, L: { pos: P.L }, twist: P.twist, lean: P.lean, headYaw: P.headYaw });
  updateBow(s, r, P.F);
  return r;
}

const LAB = HASH.lab != null;
if (LAB) {
  const kind = HASH.kind || 'crossbow';
  const s = new Soldier(kind === 'archer' ? 'crossbow' : kind, [0.7, 0.85, 1], kind);
  let tcur = num('t', 0);
  if (HASH.wo) s.body.traverse(o => { if (o.isSkinnedMesh && !/attach/.test(o.name + o.parent.name)) o.visible = false; });
  const cam = (HASH.cam || '2.2,1.6,2.4,0,1.15,0.3').split(',').map(parseFloat);
  camera.position.set(cam[0], cam[1], cam[2]); controls.target.set(cam[3], cam[4], cam[5]);
  if (HASH.fov) { camera.fov = num('fov', 45); camera.updateProjectionMatrix(); }
  controls.update();
  let last = performance.now(), n = 0;
  const loop = () => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (HASH.freeze == null) tcur += dt;
    s.locomote(n++ < 2 ? 0.0001 : (HASH.freeze != null ? 0 : dt), 'Idle', 1);
    let label = '';
    if (kind === 'crossbow') { const r = applyCrossbow(s, tcur, num('ay', 0), num('ap', 0)); label = PHASE_VN[r.phase]; }
    else if (kind === 'archer') { const r = applyArcher(s, tcur, 0, num('ap', 0)); label = PHASE_AR[r.phase]; }
    else { const k = HASH.pose || 'guard'; applySpear(s, { pose: spResolve(k) }); label = k; }
    document.getElementById('hud').textContent = `${label}  t=${tcur.toFixed(2)}`;
    controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop);
  };
  loop();
}

/* =====================================================================
 *  TRẬN ĐÁNH
 * ===================================================================== */
if (!LAB) {
  const TEAM = [
    { name: 'Xanh', rgb: [0.66, 0.82, 1.12], sx: -1 },
    { name: 'Đỏ', rgb: [1.1, 0.55, 0.44], sx: 1 },
  ];
  const wrap = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
  const rnd = (() => { let a = 1337; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();
  const units = [];
  const stat = { kills: [0, 0], t: 0 };
  let uid = 0;

  /* ---------- cảnh trí ---------- */
  const dirt = new THREE.Mesh(new THREE.CircleGeometry(48, 48), new THREE.MeshStandardMaterial({ color: 0x9a8a62, roughness: 1 }));
  dirt.rotation.x = -PI / 2; dirt.position.y = 0.01; dirt.receiveShadow = true; scene.add(dirt);
  const place = (key, x, z, ry = 0, sc = 1) => { const o = instance(key); o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(sc); scene.add(o); return o; };
  for (const T of TEAM) {
    for (let z = -16; z <= 16; z += 4) { const p = place('palisade', T.sx * 23.5, z, T.sx < 0 ? -PI / 2 : PI / 2); p.scale.set(1, 0.5, 1); }
    place('banner', T.sx * 33, -6, 0); place('banner', T.sx * 33, 6, 0);
    for (const z of [-20, -11, 11, 20]) place('tent', T.sx * 42, z, T.sx < 0 ? PI / 2 : -PI / 2);
    place('rack', T.sx * 30, -16, T.sx < 0 ? PI / 2 : -PI / 2); place('drum', T.sx * 34, 12, 0);
  }
  { const r = mulberry(5); for (let i = 0; i < 70; i++) { const a = r() * PI * 2, d = 62 + r() * 90; place(r() < 0.6 ? 'tree1' : 'tree2', Math.cos(a) * d, Math.sin(a) * d * 0.8, r() * 6, 0.9 + r() * 0.5); }
    for (const [x, z, s] of [[-130, -90, 1.7], [-40, -150, 2.1], [60, -140, 1.8], [140, -70, 1.6], [150, 60, 1.9], [-150, 40, 1.5], [10, 150, 1.8]]) place('peak', x, z, r() * 6, s); }
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- hiệu ứng bụi ---------- */
  const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const puffs = [];
  function puff(x, y, z, size = 1.2, col = 0xb8a888, life = 0.7) {
    let p = puffs.find(q => !q.on);
    if (!p) { const m = new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, color: col }); const sp = new THREE.Sprite(m); scene.add(sp); p = { sp, on: false }; puffs.push(p); }
    p.on = true; p.t = 0; p.life = life; p.size = size; p.sp.material.color.setHex(col); p.sp.position.set(x, y, z); p.sp.visible = true;
  }
  function updatePuffs(dt) { for (const p of puffs) { if (!p.on) continue; p.t += dt; const u = p.t / p.life; if (u >= 1) { p.on = false; p.sp.visible = false; continue; } p.sp.scale.setScalar(p.size * (0.5 + u * 1.5)); p.sp.material.opacity = 0.55 * (1 - u); p.sp.position.y += dt * 0.6; } }

  /* ---------- tên bắn ---------- */
  const BOLT_MAX = 500;
  const boltGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.55, 4); boltGeo.rotateX(PI / 2);
  const boltMesh = new THREE.InstancedMesh(boltGeo, new THREE.MeshStandardMaterial({ color: 0x3a2a1a }), BOLT_MAX);
  boltMesh.castShadow = true; boltMesh.frustumCulled = false; scene.add(boltMesh);
  const bolts = []; const _bm = new THREE.Matrix4(), _bqq = new THREE.Quaternion(), _bs = V3(1, 1, 1), _z = new THREE.Matrix4().makeScale(0, 0, 0);
  function fireBolt(pos, dir, speed, team, dmg) {
    bolts.push({ p: pos.clone(), v: dir.clone().multiplyScalar(speed), team, dmg, age: 0, stuck: false, life: 7 });
    if (bolts.length > BOLT_MAX) bolts.shift();
  }
  function updateBolts(dt) {
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i]; b.age += dt;
      if (b.stuck) { b.life -= dt; if (b.life <= 0) bolts.splice(i, 1); continue; }
      const steps = Math.max(1, Math.ceil(b.v.length() * dt / 0.5)), h = dt / steps;
      for (let s = 0; s < steps && !b.stuck; s++) {
        b.v.y -= 9.8 * h; b.p.addScaledVector(b.v, h);
        if (b.p.y <= 0.03) { b.stuck = true; b.p.y = 0.03; b.life = 6; puff(b.p.x, 0.1, b.p.z, 0.5, 0xa89a78, 0.4); break; }
        for (const u of units) {
          if (!u.alive || u.team === b.team) continue;
          const dx = u.x - b.p.x, dz = u.z - b.p.z;
          if (dx * dx + dz * dz < 0.28 && b.p.y > 0.05 && b.p.y < 1.8) {
            puff(b.p.x, b.p.y, b.p.z, 0.9, 0xc9b890, 0.5);
            damage(u, b.dmg, b.v.x, b.v.z, b.team); b.stuck = true; b.life = 0; break;   // ghim vào người rồi biến mất
          }
        }
      }
    }
    bolts.forEach((b, i) => {
      const d = b.v.lengthSq() > 1e-4 ? b.v.clone().normalize() : V3(0, -1, 0);
      _bqq.setFromUnitVectors(V3(0, 0, 1), d); _bm.compose(b.p, _bqq, _bs); boltMesh.setMatrixAt(i, _bm);
    });
    for (let i = bolts.length; i < BOLT_MAX; i++) boltMesh.setMatrixAt(i, _z);
    boltMesh.instanceMatrix.needsUpdate = true;
  }

  /* ---------- đơn vị ---------- */
  const SPEC = {
    spear: { hp: 4, key: 'spear' }, xbow: { hp: 3, key: 'crossbow' }, archer: { hp: 3, key: 'crossbow' },
  };
  function spawn(team, kind, x, z, opt = {}) {
    const T = TEAM[team];
    const rig = new Soldier(SPEC[kind].key, T.rgb, kind === 'archer' ? 'archer' : kind === 'xbow' ? 'crossbow' : 'spear');
    const u = {
      id: uid++, team, kind, rig, x, z, h: wrapH(T.sx < 0 ? PI / 2 : -PI / 2), hp: SPEC[kind].hp, alive: true, st: 'idle', stT: 0,
      target: null, retarget: rnd() * 0.5, tc: rnd() * 6, lastPhase: '', cd: 0.2 + rnd() * 1.5, fl: 0, flDir: { x: 0, z: 0 }, hit: false,
      post: opt.post || { x, z }, walkIn: !!opt.walkIn, hero: !!opt.hero, startDelay: opt.delay || 0, deadT: 0, speed: 0, aimP: 0, aimY: 0,
    };
    if (opt.hero) u.hp = 9999;
    units.push(u); return u;
  }
  function wrapH(a) { return wrap(a); }
  const enemiesOf = u => units.filter(e => e.alive && e.team !== u.team);
  const nearest = (u, list, filt) => { let best = null, bd = 1e9; for (const e of list) { if (filt && !filt(e)) continue; const d = (e.x - u.x) ** 2 + (e.z - u.z) ** 2; if (d < bd) { bd = d; best = e; } } return best ? [best, Math.sqrt(bd)] : [null, 0]; };

  function damage(u, dmg, vx, vz, byTeam) {
    if (!u.alive) return;
    u.hp -= dmg; u.fl = 0.5; const l = Math.hypot(vx, vz) || 1; u.flDir = { x: vx / l, z: vz / l };
    if (u.hp <= 0) { u.alive = false; u.deadT = 0; stat.kills[byTeam]++; u.rig.boltHand && (u.rig.boltHand.visible = false);
      if (u.rig.bow) { u.rig.bow.group.visible = false; u.rig.bow.string.visible = false; u.rig.bow.arrowG.visible = false; }
      u.fallDir = rnd() < 0.5 ? 1 : -1; puff(u.x, 0.4, u.z, 1.8, 0xb8a888, 0.9); }
  }

  /* hàng quân ban đầu */
  let hero, heroArcher;
  function spawnArmy(team) {
    const T = TEAM[team], sx = T.sx;
    for (let i = 0; i < 7; i++) { const u = spawn(team, 'xbow', sx * 26.5, -12 + i * 4, { hero: team === 0 && i === 3 }); if (u.hero) hero = u; }
    for (let i = 0; i < 4; i++) { const u = spawn(team, 'archer', sx * 29.5, -9 + i * 6, { hero: team === 0 && i === 1 }); if (u.hero) heroArcher = u; }
    for (let i = 0; i < 9; i++) spawn(team, 'spear', sx * (19 + (i % 2)), -16 + i * 4, { delay: rnd() * 1.5 });
  }
  spawnArmy(0); spawnArmy(1);

  /* ---------- AI ---------- */
  const SPEAR_T = { windup: 0.28, thrust: 0.14, recover: 0.40 };
  function faceTo(u, ang, dt, rate = 7) { u.h = wrap(u.h + clamp(wrap(ang - u.h), -rate * dt, rate * dt)); }
  function moveTo(u, tx, tz, speed, dt) {
    const dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz) || 1;
    faceTo(u, Math.atan2(dx, dz), dt, 9);
    u.x += dx / d * speed * dt; u.z += dz / d * speed * dt; u.speed = speed;
  }

  function stepUnit(u, dt) {
    const rig = u.rig;
    if (!u.alive) { u.deadT += dt; return; }
    u.stT += dt; u.speed = 0;
    if (u.fl > 0) { u.fl -= dt; u.x += u.flDir.x * 1.6 * dt * (u.fl / 0.5); u.z += u.flDir.z * 1.6 * dt * (u.fl / 0.5); }
    if (u.startDelay > 0) { u.startDelay -= dt; return; }
    u.retarget -= dt;
    const foes = enemiesOf(u);
    if (u.kind === 'spear') {
      if (u.retarget <= 0 || !u.target || !u.target.alive) { u.retarget = 0.4; [u.target] = nearest(u, foes, e => e.kind === 'spear'); if (!u.target || (u.target.x - u.x) ** 2 + (u.target.z - u.z) ** 2 > 900) [u.target] = nearest(u, foes); }
      const t = u.target; if (!t) { u.st = 'idle'; return; }
      const dx = t.x - u.x, dz = t.z - u.z, d = Math.hypot(dx, dz);
      if (u.st === 'windup' || u.st === 'thrust' || u.st === 'recover' || u.st === 'guard') {
        faceTo(u, Math.atan2(dx, dz), dt, 6);
        if (d > 3.6 && u.st === 'guard') u.st = 'advance';
      }
      if (u.st === 'advance' || u.st === 'idle') {
        if (d > 2.7) { moveTo(u, t.x - dx / d * 2.0, t.z - dz / d * 2.0, d > 9 ? 3.8 : 2.3, dt); u.st = 'advance'; }
        else { u.st = 'guard'; u.stT = 0; u.cd = 0.15 + rnd() * 0.45; }
        return;
      }
      if (u.fl > 0.25) return;
      if (u.st === 'guard') { if (d < 1.5) { u.x -= dx / d * 1.4 * dt; u.z -= dz / d * 1.4 * dt; } if (u.stT > u.cd) { u.st = 'windup'; u.stT = 0; u.hit = false; } }
      else if (u.st === 'windup' && u.stT > SPEAR_T.windup) { u.st = 'thrust'; u.stT = 0; }
      else if (u.st === 'thrust') {
        if (!u.hit && u.stT > SPEAR_T.thrust * 0.5) { u.hit = true; if (d < 3.3 && t.alive) { const parry = t.kind === 'spear' && (t.st === 'guard' || t.st === 'windup'); if (rnd() < (parry ? 0.15 : 0.38)) damage(t, 1, dx, dz, u.team); else if (parry) puff(u.x + dx / d * 1.6, 1.2, u.z + dz / d * 1.6, 0.5, 0xffe8b0, 0.25); } }
        if (u.stT > SPEAR_T.thrust) { u.st = 'recover'; u.stT = 0; }
      } else if (u.st === 'recover' && u.stT > SPEAR_T.recover) { u.st = 'guard'; u.stT = 0; u.cd = 0.2 + rnd() * 0.5; }
      return;
    }
    // cung nỏ: đứng ở vị trí, xoay về địch, chạy chu trình bắn
    const range = u.kind === 'archer' ? 85 : 80;
    if (u.walkIn) { const dd = Math.hypot(u.post.x - u.x, u.post.z - u.z); if (dd > 0.4) { moveTo(u, u.post.x, u.post.z, 3.2, dt); u.st = 'walk'; return; } u.walkIn = false; }
    if (u.retarget <= 0 || !u.target || !u.target.alive) {
      u.retarget = 0.8;
      const near = foes.map(e => [(e.x - u.x) ** 2 + (e.z - u.z) ** 2, e]).filter(a => a[0] < range * range).sort((a, b) => a[0] - b[0]).slice(0, 4);
      u.target = near.length ? near[(rnd() * near.length) | 0][1] : null;
    }
    const t = u.target;
    if (t) {
      const dx = t.x - u.x, dz = t.z - u.z, d = Math.hypot(dx, dz);
      faceTo(u, Math.atan2(dx, dz), dt, 3.5);
      // góc ngắm: bù lệch hướng và rơi đạn
      u.aimY = clamp(wrap(Math.atan2(dx, dz) - u.h), -0.5, 0.5);
      const spd = u.kind === 'archer' ? 45 : 70, tf = d / spd, drop = 0.5 * 9.8 * tf * tf;
      u.aimP = Math.atan2(1.0 - 1.35 + drop, d);
      u.tc += dt; u.st = 'fire';
    } else { u.st = 'hold'; }
  }

  /* ---------- hiển thị đơn vị ---------- */
  function renderUnit(u, dt) {
    const rig = u.rig, o = rig.obj;
    o.position.set(u.x, 0, u.z); o.rotation.set(0, u.h, 0);
    if (!u.alive) {
      const q = clamp(u.deadT / 0.6, 0, 1), e = 1 - (1 - q) * (1 - q);
      rig.body.position.z = 0; rig.body.rotation.set(-e * 1.5, 0, e * 0.35 * u.fallDir, 'YXZ');
      o.position.y = e * 0.15 - (u.deadT > 14 ? (u.deadT - 14) * 0.8 : 0);
      if (u.deadT > 16) { o.visible = false; }
      return;
    }
    rig.body.rotation.set(0, 0, 0); o.visible = true;
    let mode = 'Idle', rate = 1;
    if (u.speed > 0.1) { mode = u.speed > 3 ? 'Run' : 'Walk'; rate = mode === 'Run' ? u.speed / 4.0 : u.speed / 1.6; }
    rig.locomote(dt, mode, rate);
    if (u.kind === 'spear') {
      let pose; const S = spResolve;
      switch (u.st) {
        case 'windup': pose = spMix(S('guard'), S('windup'), ease(clamp(u.stT / SPEAR_T.windup, 0, 1))); break;
        case 'thrust': pose = spMix(S('windup'), S('thrust'), 1 - Math.pow(1 - clamp(u.stT / SPEAR_T.thrust, 0, 1), 3)); break;
        case 'recover': pose = spMix(S('thrust'), S('guard'), ease(clamp(u.stT / SPEAR_T.recover, 0, 1))); break;
        case 'advance': pose = u.speed > 3 ? S('carry') : S('guard'); break;
        default: pose = S('guard');
      }
      if (u.fl > 0.2) pose = spMix(pose, S('hit'), ease(clamp((0.5 - u.fl) / 0.12, 0, 1)));
      applySpear(rig, { pose });
      return;
    }
    if (u.fl > 0.3 && u.kind === 'xbow') { /* giật mình khi trúng tên: lệch người */ }
    if (u.kind === 'xbow') {
      const ready = u.st === 'fire';
      const tc = ready ? u.tc : (u.st === 'walk' ? 0 : u.tc);
      const r = u.st === 'walk' ? (() => { rig.boltHand.visible = false; const P = resolveKey('carry'); rig.applyPose({ R: { pos: P.R, q: P.q }, L: { pos: P.L }, twist: P.twist, lean: P.lean }); return { phase: 'walk' }; })() : applyCrossbow(rig, tc, u.aimY, u.aimP);
      u.phase = r.phase;
      if (r.phase === 'fire' && u.lastPhase !== 'fire' && u.target && ready) {
        const hand = rig.bone.RightHand, mz = hand.localToWorld(V3(-0.55, 0.01, 0.05));
        const dir = dirFromYP(u.aimY + (rnd() - 0.5) * 0.022, u.aimP + (rnd() - 0.5) * 0.02).applyQuaternion(o.getWorldQuaternion(_q2));
        fireBolt(mz, dir, 70, u.team, 1.6); puff(mz.x + dir.x * 0.3, mz.y, mz.z + dir.z * 0.3, 0.7, 0xdddddd, 0.35);
      }
      u.lastPhase = r.phase; return;
    }
    // cung thủ
    const r = applyArcher(rig, u.tc, u.aimY, u.aimP + 0.12);
    u.phase = r.phase;
    if (r.phase === 'release' && u.lastPhase !== 'release' && u.target && u.st === 'fire') {
      const fw = r.pose.F.clone().applyQuaternion(o.getWorldQuaternion(_q2)).normalize();
      fw.x += (rnd() - 0.5) * 0.03; fw.y += (rnd() - 0.5) * 0.03; fw.normalize();
      fireBolt(rig.nockWorld.clone().addScaledVector(fw, 0.5), fw, 45, u.team, 1.1);
    }
    u.lastPhase = r.phase;
  }

  /* ---------- tiếp viện & giãn cách ---------- */
  const spawnTimer = [0, 0];
  function reinforce(dt) {
    for (const team of [0, 1]) {
      spawnTimer[team] -= dt; if (spawnTimer[team] > 0) continue; spawnTimer[team] = 3.2;
      const T = TEAM[team], alive = units.filter(u => u.alive && u.team === team);
      const sp = alive.filter(u => u.kind === 'spear').length, xb = alive.filter(u => u.kind === 'xbow').length, ar = alive.filter(u => u.kind === 'archer').length;
      if (sp < 9) spawn(team, 'spear', T.sx * 42, -16 + rnd() * 32);
      else if (xb < 6) { const slots = [...Array(7)].map((_, i) => -12 + i * 4).filter(z => !alive.some(u => u.kind === 'xbow' && Math.abs(u.post.z - z) < 1)); const z = slots[0] ?? 0; spawn(team, 'xbow', T.sx * 44, z, { post: { x: T.sx * 26.5, z }, walkIn: true }); }
      else if (ar < 3) { const slots = [-9, -3, 3, 9].filter(z => !alive.some(u => u.kind === 'archer' && Math.abs(u.post.z - z) < 1)); const z = slots[0] ?? 0; spawn(team, 'archer', T.sx * 44, z, { post: { x: T.sx * 29.5, z }, walkIn: true }); }
    }
    // dọn xác cũ khỏi danh sách (sau khi chìm)
    for (let i = units.length - 1; i >= 0; i--) if (!units[i].alive && units[i].deadT > 17 && !units[i].hero) { scene.remove(units[i].rig.obj); units.splice(i, 1); }
  }
  function separate() {
    for (let i = 0; i < units.length; i++) { const a = units[i]; if (!a.alive) continue;
      for (let j = i + 1; j < units.length; j++) { const b = units[j]; if (!b.alive) continue;
        const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz;
        if (d2 < 0.64 && d2 > 1e-6) { const d = Math.sqrt(d2), p = (0.8 - d) * 0.5; a.x -= dx / d * p; a.z -= dz / d * p; b.x += dx / d * p; b.z += dz / d * p; } } }
  }

  /* ---------- camera ---------- */
  const VIEWS = {
    'Toàn cảnh': { pos: [0, 48, 78], tgt: [0, 0, 0] },
    'Chiến tuyến (thấp)': { pos: [-12, 3.2, 26], tgt: [4, 1.4, 0] },
    'Giáp lá cà': { pos: [-4, 2.2, 7], tgt: [0, 1.3, 0] },
    'Hàng nỏ xanh': { pos: [-12, 3, -14], tgt: [-26, 1.4, 0] },
  };
  let follow = null, tween = null;
  const FOLLOW = {
    'Theo vai lính nỏ': { u: () => hero, mode: 'shoulder', phases: PHASE_VN, title: 'Lính nỏ' },
    'Cận cảnh lính nỏ': { u: () => hero, mode: 'side', phases: PHASE_VN, title: 'Lính nỏ' },
    'Theo vai cung thủ': { u: () => heroArcher, mode: 'shoulder', phases: PHASE_AR, title: 'Cung thủ' },
    'Cận cảnh cung thủ': { u: () => heroArcher, mode: 'side', phases: PHASE_AR, title: 'Cung thủ' },
  };
  const ui = document.getElementById('ui');
  const btns = {};
  function addBtn(label, fn) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => fn(b); ui.appendChild(b); btns[label] = b; return b; }
  const sub = (t) => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = 'font-size:11px;opacity:.65;margin-top:4px'; ui.appendChild(d); };
  sub('Góc nhìn');
  for (const n in VIEWS) addBtn(n, () => { follow = null; setPhasePanel(null); tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: V3(...VIEWS[n].pos), t1: V3(...VIEWS[n].tgt) }; });
  sub('Bám theo xạ thủ');
  for (const n in FOLLOW) addBtn(n, () => { follow = FOLLOW[n]; follow.smooth = null; setPhasePanel(follow); });
  sub('Thời gian');
  let speed = 1, paused = false;
  addBtn('Chậm x0.25', () => speed = 0.25); addBtn('Chậm x0.5', () => speed = 0.5); addBtn('Bình thường x1', () => speed = 1); addBtn('Nhanh x2', () => speed = 2);
  addBtn('⏸ Tạm dừng', b => { paused = !paused; b.textContent = paused ? '▶ Tiếp tục' : '⏸ Tạm dừng'; });

  const panel = document.getElementById('phase');
  function setPhasePanel(f) {
    if (!f) { panel.style.display = 'none'; return; }
    panel.style.display = 'block';
    panel.innerHTML = `<b>${f.title} – chu trình bắn</b>` + Object.entries(f.phases).map(([k, v]) => `<div class="row" data-k="${k}"><i></i>${v}</div>`).join('');
  }
  const _f = V3(), _r = V3();
  function updateCamera(dt) {
    if (tween) { tween.t = Math.min(1, tween.t + dt / 2.0); const e = ease(tween.t); camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.t0, tween.t1, e); if (tween.t >= 1) tween = null; }
    if (!follow) return;
    const u = follow.u(); if (!u) return;
    _f.set(Math.sin(u.h), 0, Math.cos(u.h)); _r.set(_f.z, 0, -_f.x);        // phải của lính = f × up
    let p, t;
    if (follow.mode === 'shoulder') { p = V3(u.x, 0, u.z).addScaledVector(_f, -2.3).addScaledVector(_r, 0.95).add(V3(0, 1.85, 0)); t = V3(u.x, 1.25, u.z).addScaledVector(_f, 9); }
    else { p = V3(u.x, 0, u.z).addScaledVector(_r, -2.3).addScaledVector(_f, 1.2).add(V3(0, 1.55, 0)); t = V3(u.x, 1.2, u.z).addScaledVector(_f, 0.5); }
    if (!follow.smooth) follow.smooth = { p: p.clone(), t: t.clone() };
    follow.smooth.p.lerp(p, Math.min(1, dt * 5)); follow.smooth.t.lerp(t, Math.min(1, dt * 5));
    camera.position.copy(follow.smooth.p); controls.target.copy(follow.smooth.t);
    const ph = u.phase; panel.querySelectorAll('.row').forEach(r => r.classList.toggle('on', r.dataset.k === ph));
  }
  camera.position.set(0, 48, 78); controls.target.set(0, 0, 0);

  /* ---------- vòng lặp ---------- */
  const hud = document.getElementById('hud');
  let last = performance.now();
  function simStep(dt) {
    stat.t += dt;
    for (const u of units) stepUnit(u, dt);
    separate(); reinforce(dt); updateBolts(dt); updatePuffs(dt);
    for (const u of units) renderUnit(u, dt);
  }
  const FF = num('ff', 0);
  for (let t = 0; t < FF; t += 1 / 30) simStep(1 / 30);
  if (FF) {
    const c = (HASH.cam || '').split(',').map(parseFloat); if (c.length >= 6) { camera.position.set(c[0], c[1], c[2]); controls.target.set(c[3], c[4], c[5]); }
    if (HASH.fov) { camera.fov = num('fov', 45); camera.updateProjectionMatrix(); }
    if (HASH.follow) { follow = FOLLOW[HASH.follow]; setPhasePanel(follow); }
  }
  const loop = () => {
    const now = performance.now(), rdt = Math.min(0.05, (now - last) / 1000); last = now;
    const dt = paused ? 0 : rdt * speed;
    if (dt > 0) { let rem = dt; while (rem > 1e-6) { const h = Math.min(rem, 1 / 30); simStep(h); rem -= h; } }
    updateCamera(rdt);
    controls.update(); renderer.render(scene, camera);
    hud.textContent = `Xanh ${stat.kills[0]}  ⚔  Đỏ ${stat.kills[1]}   (hạ gục)   ${Math.floor(stat.t)}s`;
    requestAnimationFrame(loop);
  };
  window.__battle = { units, stat, hero, camera, controls };
  loop();
}
