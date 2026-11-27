import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js';
import A from './assets.gen.js';

const Q = new URLSearchParams(location.hash.slice(1));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (i, j) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function vn(x, y) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); }

// ---------- cảnh ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xdfd6c0, 160, 620);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.3, 2500);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.495; controls.maxDistance = 400;
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
{
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x5f8fc0) }, hor: { value: new THREE.Color(0xeadfc4) } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,hor;varying vec3 v;void main(){float h=clamp(v.y,0.,1.);gl_FragColor=vec4(mix(hor,top,pow(h,.5)),1.);}' });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1600, 24, 16), m));
}
scene.add(new THREE.HemisphereLight(0xd8e6ff, 0x6a5a3a, 1.4));
const sun = new THREE.DirectionalLight(0xfff0d0, 2.8); sun.position.set(-70, 90, 60); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -100, right: 100, top: 90, bottom: -90, near: 10, far: 300 }); sun.shadow.bias = -0.0004;
scene.add(sun, sun.target);

const G = (x, z) => { const r = Math.hypot(x, z * 0.8); return sm(110, 320, r) * (14 + 24 * vn(x * 0.01 + 4, z * 0.01)) + 0.25 * (vn(x * 0.2, z * 0.2) - 0.5) * (1 - sm(80, 140, r)); };
{
  const g = new THREE.PlaneGeometry(1400, 1400, 200, 200); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = G(x, z); p.setY(i, h);
    const r = Math.hypot(x * 0.8, z * 0.8), n = vn(x * 0.15, z * 0.15);
    c.set(0x8a7a52).lerp(new THREE.Color(0x6f9040), sm(55, 100, r)).lerp(new THREE.Color(0x44683a), sm(150, 300, r)).offsetHSL(0, 0, (n - 0.5) * 0.07); col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })); m.receiveShadow = true; scene.add(m);
}

// ---------- tải mô hình ----------
const LIB = {}; const loader = new GLTFLoader();
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
await Promise.all(Object.entries(A).map(([k, s]) => new Promise(r => loader.parse(b64(s), '', g => { LIB[k] = g; r(); }))));
function tint(o, rgb) { o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setRGB(...rgb); } }); }
function shadows(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; } }); }
function inst(k, rgb) { const o = SU.clone(LIB[k].scene); if (rgb) tint(o, rgb); shadows(o); return o; }
const clip = (k, n) => LIB[k].animations.find(a => a.name === n);

const army = new THREE.Group(); scene.add(army);
const units = [], R = rng(2026);
const COL = { spear: [1.2, 0.58, 0.46], guard: [1.35, 1.1, 0.45], xbow: [0.62, 0.82, 1.2], archer: [0.62, 1.1, 0.55], cav: [0.85, 0.75, 1.25] };
const CNT = { spear: 0, guard: 0, xbow: 0, archer: 0, cav: 0 };

class Unit {
  constructor(kind, model, x, z, o = {}) {
    this.kind = kind; this.obj = inst(model, COL[kind]); this.root = new THREE.Group(); this.root.add(this.obj);
    this.root.position.set(x, 0, z); this.home = new THREE.Vector3(x, 0, z); army.add(this.root);
    this.mixer = new THREE.AnimationMixer(this.obj); this.act = {};
    for (const n of ['Idle', 'Walk', 'Run']) { const c = clip(model, n); if (c) { this.act[n] = this.mixer.clipAction(c); } }
    this.off = R() * 4; this.act.Idle.play(); this.cur = 'Idle'; CNT[kind]++; units.push(this);
    this.bone = {}; this.obj.traverse(b => { if (b.isBone) this.bone[b.name] = b; });
  }
  play(n) { if (this.cur === n || !this.act[n]) return; const a = this.act[n], p = this.act[this.cur]; a.reset().play(); a.time = (this.off + R()) % (a._clip.duration); p.crossFadeTo(a, 0.4, false); this.cur = n; }
}
const mk = (kind, model, x, z, ry = 0, o) => { const u = new Unit(kind, model, x, z, o); u.root.rotation.y = ry; return u; };

// ---------- đội hình ----------
const SP = { x: 2.3, z: 2.5 };
// bộ binh giáo 80 (4 hàng × 20)
for (let r = 0; r < 4; r++) for (let c = 0; c < 20; c++) mk('spear', 'spear', (c - 9.5) * SP.x, -r * SP.z);
// nỏ thủ 40 (2 × 20)
for (let r = 0; r < 2; r++) for (let c = 0; c < 20; c++) mk('xbow', 'crossbow', (c - 9.5) * SP.x, -12 - r * SP.z);
// cung thủ 30 (2 × 15)
const archers = [];
for (let r = 0; r < 2; r++) for (let c = 0; c < 15; c++) { const u = mk('archer', 'crossbow', (c - 7) * 2.6, -19 - r * 2.6); archers.push(u); }
// kỵ binh 40 (2 cánh × 4 hàng × 5)
const cavs = [];
for (const side of [-1, 1]) for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) cavs.push({ x: side * (36 + c * 4.2), z: 2 - r * 5.2 });
// đội chỉ huy
const general = mk('guard', 'general', 0, 16); general.obj.scale.setScalar(1.15);
const strat = mk('guard', 'strategist', -4, 14.5); const strat2 = mk('guard', 'strategist', 4, 14.5);
for (let i = 0; i < 7; i++) mk('guard', 'spear', (i - 3) * 3.2, 11.6);
CNT.guard = CNT.guard; // 10 người (tướng + 2 quân sư + 7 vệ binh)

// bộ kỵ binh: ngựa + kỵ sĩ ngồi yên (chân kỵ sĩ thu nhỏ vào thân ngựa)
const horseBox = new THREE.Box3().setFromObject(LIB.horse.scene), hs = horseBox.getSize(new THREE.Vector3());
const HS = 2.6 / Math.max(hs.x, hs.z);
class Cav {
  constructor(x, z) {
    this.horse = SU.clone(LIB.horse.scene); shadows(this.horse); this.horse.scale.setScalar(HS);
    this.root = new THREE.Group(); this.root.add(this.horse); this.root.position.set(x, 0, z); this.home = this.root.position.clone(); army.add(this.root);
    this.hm = new THREE.AnimationMixer(this.horse); this.ha = {};
    for (const n of ['Idle', 'Walk', 'Run']) { const c = clip('horse', n); if (c) this.ha[n] = this.hm.clipAction(c); }
    this.off = R() * 3; this.ha.Idle.play(); this.cur = 'Idle'; this.kind = 'cav';
    this.rider = inst('spear', COL.cav); this.rider.scale.setScalar(0.92);
    this.rm = new THREE.AnimationMixer(this.rider); this.rm.clipAction(clip('spear', 'Idle')).play(); this.rm.setTime(R() * 3);
    this.sad = this.horse.getObjectByName('attach-saddle') || this.horse;
    this.root.add(this.rider); this.rider.position.set(0, RIDER.y, RIDER.z); this.hipB = this.horse.getObjectByName('Hips'); this.hipRest = null; this.rider.rotation.set(RIDER.rx, RIDER.ry, 0);
    this.rb = {}; this.rider.traverse(b => { if (b.isBone) this.rb[b.name] = b; });
    CNT.cav++; units.push(this);
  }
  play(n) { if (this.cur === n || !this.ha[n]) return; const a = this.ha[n], p = this.ha[this.cur]; a.reset().play(); a.time = this.off % a._clip.duration; p.crossFadeTo(a, 0.4, false); this.cur = n; }
}
const RIDER = { y: Q.has('ry') ? +Q.get('ry') : 0.9, z: Q.has('rz') ? +Q.get('rz') : -0.1, rx: Q.has('rx') ? +Q.get('rx') : 0, ry: Q.has('rry') ? +Q.get('rry') : 0 };
const cavUnits = cavs.map(c => new Cav(c.x, c.z));

// bỏ dây cung tĩnh khỏi mô hình (dây sẽ vẽ động theo tay khi giương cung)
LIB.bow.scene.traverse(m => {
  if (!m.isMesh) return; const g = m.geometry, pos = g.attributes.position; if (!g.index) return;
  const ix = g.index.array, keep = [];
  for (let i = 0; i < ix.length; i += 3) {
    let str = true, lo = true, hi = true; const col = g.attributes.color; for (let k = 0; k < 3; k++) { const v = ix[i + k], y = pos.getY(v); if (!col || col.getZ(v) <= col.getX(v)) str = false; if (y >= 0.2) lo = false; if (y <= 1.25) hi = false; }
    if (lo || hi) str = false;
    if (!str) keep.push(ix[i], ix[i + 1], ix[i + 2]);
  }
  console.log('bow tris', ix.length / 3, '->', keep.length / 3); g.setIndex(keep);
});
// cung: ngoài lúc chiến đấu vác sau lưng (xiên chéo), sẵn sàng chiến đấu thì cầm tay trái
const P = k => Q.has(k) ? +Q.get(k) : null;
const BOW_HAND = { p: [0, 0, 0.05], r: [P('brx') ?? Math.PI / 2, P('bry') ?? 0, P('brz') ?? 0] };
const BOW_BACK = { p: [P('bpx') ?? 0, P('bpy') ?? -0.3, P('bpz') ?? -0.2], r: [P('bqx') ?? 0, P('bqy') ?? Math.PI, P('bqz') ?? 0.9] };
for (const u of archers) {
  const xb = u.obj.getObjectByName('attach-righthand'); if (xb) xb.visible = false;
  u.bowIn = SU.clone(LIB.bow.scene); shadows(u.bowIn); u.bow = new THREE.Group(); u.bow.add(u.bowIn);
}
const bowBB = new THREE.Box3().setFromObject(LIB.bow.scene), bowC = bowBB.getCenter(new THREE.Vector3());
console.log('bow center', bowC.toArray(), bowBB.getSize(new THREE.Vector3()).toArray());
let combat = Q.get('combat') === '1';
function placeBows() {
  for (const u of archers) {
    const aim = combat && mode === 'idle';
    if (aim) { scene.add(u.bow); scene.add(u.string); scene.add(u.arrow); }
    else { u.bone.Spine2.add(u.bow); const cfg = BOW_BACK; u.bow.position.set(...cfg.p); u.bow.rotation.set(...cfg.r); u.bow.scale.setScalar(0.92); u.bowIn.position.copy(bowC).negate(); }
    if (u.string) u.string.visible = u.arrow.visible = aim;
  }
  const b = document.getElementById('bowbtn'); if (b) b.textContent = combat ? 'Cung: giương (chiến đấu, khi đứng yên)' : 'Cung: vác lưng';
}
// ---------- khí giới & hậu cần ----------
const props = [];
function prop(k, x, z, s, ry, rgb, anim) {
  const o = inst(k, rgb); o.scale.setScalar(s); o.position.set(x, G(x, z), z); o.rotation.y = ry; scene.add(o); o.userData.home = o.position.clone();
  if (anim && clip(k, anim)) { const m = new THREE.AnimationMixer(o); m.clipAction(clip(k, anim)).play(); o.userData.mx = m; }
  props.push(o); return o;
}
const WZ = -34;
for (const x of [-24, 24]) prop('trebuchet', x, WZ - 2, 0.6, 0, [1, 0.9, 0.8], 'tick');
for (let i = 0; i < 4; i++) prop('bedxbow', (i - 1.5) * 9, WZ + 6, 1.05, 0, [1, 0.95, 0.85]);
for (let i = 0; i < 4; i++) prop('cart', (i - 1.5) * 8 - 2, WZ - 12, 0.8, 0.15 * (i - 1.5), null);
for (const x of [-70, -78, 70, 78]) prop('rack', x, 2, 1.1, 0, null);
for (const x of [-9, 9]) prop('drum', x, -27, 1.0, 0, null);
// cờ hiệu dọc mặt trận
const banners = [-64, -72, -80, -88, 64, 72, 80, 88];
banners.forEach((x, i) => prop('banner', x, 6, 0.75, 0, i % 2 ? [1.3, 1.1, 0.5] : [1.3, 0.55, 0.4]));
// đài chỉ huy + lều
prop('ctent', 0, -52, 1.0, 0, null);
for (let i = 0; i < 6; i++) prop('tent', (i - 2.5) * 14, -62 - (i % 2) * 5, 1.2, 0, null);
// kích (ji) cắm thành cụm sau đội cung
for (let i = 0; i < 10; i++) prop('ji', -26 + i * 5.8, -28, 1.2, 0, null);

// cây, núi
{
  const keys = ['tree1', 'tree2', 'bamboo'];
  for (let i = 0; i < 160; i++) {
    const a = R() * 6.283, r = 100 + R() * 220, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.85; const o = inst(keys[i % 3]); const s = 1.8 + R() * 2.2;
    o.scale.setScalar(s); o.position.set(x, G(x, z) - 0.2, z); o.rotation.y = R() * 6.28; scene.add(o);
  }
  for (let i = 0; i < 14; i++) { const a = R() * 6.283, r = 300 + R() * 80, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.9;
    const o = inst('peak'); o.scale.set(6 + R() * 6, 6 + R() * 8, 6 + R() * 6); o.position.set(x, G(x, z) - 1, z); o.rotation.y = R() * 6.28; scene.add(o); }
}

// ---------- giương cung (IK tay) ----------
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _a = new THREE.Quaternion(), _b = new THREE.Quaternion(), _p1 = V3(), _p2 = V3(), _p3 = V3(), _p4 = V3(), _mm = new THREE.Matrix4();
function setWorldQuat(bone, q) { bone.parent.getWorldQuaternion(_a); bone.quaternion.copy(_a.invert().multiply(q)); bone.updateMatrixWorld(true); }
const basisQuat = (c1, c2, c3) => { _mm.makeBasis(c1, c2, c3); return new THREE.Quaternion().setFromRotationMatrix(_mm); };
function ikArm(upper, lower, hand, target, pole, l1, l2) {
  const S = upper.getWorldPosition(_p1.clone()), E0 = lower.getWorldPosition(_p2.clone());
  const to = target.clone().sub(S); let d = to.length(); const u = to.divideScalar(d || 1);
  d = clamp(d, Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.998);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const pv = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u)));  // pole = hướng gợi ý của khuỷu/gối if (pv.lengthSq() < 1e-6) pv.set(0, -1, 0); pv.normalize();
  const E = S.clone().addScaledVector(u, a).addScaledVector(pv, h), T = S.clone().addScaledVector(u, d);
  let q = new THREE.Quaternion().setFromUnitVectors(E0.sub(S).normalize(), E.clone().sub(S).normalize());
  upper.getWorldQuaternion(_b); setWorldQuat(upper, q.multiply(_b));
  const E1 = lower.getWorldPosition(_p3.clone()), H1 = hand.getWorldPosition(_p4.clone());
  q = new THREE.Quaternion().setFromUnitVectors(H1.sub(E1).normalize(), T.clone().sub(E1).normalize());
  lower.getWorldQuaternion(_b); setWorldQuat(lower, q.multiply(_b));
}
const AIM = { R: [-0.15, 1.42, 0.07], L: [0.17, 1.41, 0.53], twist: -0.66, lean: -0.05, headYaw: 0.33 };   // tư thế "hold" của cung thủ
const ARM_BONES = ['Spine', 'Spine1', 'Spine2', 'Head', 'RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand'];
for (const u of archers) {
  u.obj.updateMatrixWorld(true); const wp = n => u.bone[n].getWorldPosition(V3());
  u.lenL = [wp('LeftArm').distanceTo(wp('LeftForeArm')), wp('LeftForeArm').distanceTo(wp('LeftHand'))];
  u.lenR = [wp('RightArm').distanceTo(wp('RightForeArm')), wp('RightForeArm').distanceTo(wp('RightHand'))];
  u.legL = {}; u.footRest = {}; const rq0 = u.root.getWorldQuaternion(new THREE.Quaternion()).invert();
  for (const sd of ['Left', 'Right']) { u.legL[sd] = [wp(sd + 'UpLeg').distanceTo(wp(sd + 'Leg')), wp(sd + 'Leg').distanceTo(wp(sd + 'Foot'))]; u.footRest[sd] = rq0.clone().multiply(u.bone[sd + 'Foot'].getWorldQuaternion(new THREE.Quaternion())); }
  u.ankleH = wp('LeftFoot').y - u.root.getWorldPosition(V3()).y;
  u.clean = {}; u.arch = true;
  const sm0 = new THREE.LineBasicMaterial({ color: 0xeee6cc }); u.string = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(), V3(), V3()]), sm0); u.string.frustumCulled = false; u.root.add(u.string);
  u.arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 4), new THREE.MeshStandardMaterial({ color: 0xcfc3a0 })); u.arrow.geometry.rotateX(Math.PI / 2); u.root.add(u.arrow);
  u.string.visible = u.arrow.visible = false;
}
const LEG_BONES = ['LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];
function archerSave(u) { for (const n of ARM_BONES.concat(LEG_BONES)) (u.clean[n] = u.clean[n] || new THREE.Quaternion()).copy(u.bone[n].quaternion); (u.hipPos = u.hipPos || V3()).copy(u.bone.Hips.position); }
function archerRestore(u) { for (const n in u.clean) u.bone[n].quaternion.copy(u.clean[n]); if (u.hipPos) u.bone.Hips.position.copy(u.hipPos); }
const AIM_YAW = -Math.PI / 2;   // đứng ngang đường bắn: vai trái hướng về mục tiêu (+z)
const GRIP_Y = 0.68;            // độ cao tay cầm trên mô hình cung
function archerAim(u, t) {
  const b = u.bone, pitch = 0.08 + 0.02 * Math.sin(t * 0.9 + u.off);
  archerSave(u);
  const F = V3(0, Math.sin(pitch), Math.cos(pitch)), up = V3(0, 1, 0), Fh = V3(0, 0, 1);
  // thân: mở ngực về mục tiêu, nghiêng nhẹ; đầu quay nhìn dọc mũi tên
  for (const n of ['Spine', 'Spine1', 'Spine2']) { _a.setFromEuler(new THREE.Euler(0.03, 0.12, 0, 'YXZ')); b[n].quaternion.multiply(_a); }
  _a.setFromEuler(new THREE.Euler(-pitch * 0.5, 1.3, 0, 'YXZ')); b.Head.quaternion.multiply(_a);
  // chân: đứng rộng dọc đường bắn, hạ hông, gối gập
  b.Hips.position.y -= 0.12; u.obj.updateMatrixWorld(true);
  const rootW = u.root.getWorldPosition(V3()), rq = u.root.getWorldQuaternion(new THREE.Quaternion()), fwd = V3(0, 0, 1).applyQuaternion(rq);
  for (const [sd, dir] of [['Left', 1], ['Right', -1]]) {
    const T = rootW.clone().addScaledVector(Fh, dir * 0.4); T.y = rootW.y + u.ankleH;
    ikArm(b[sd + 'UpLeg'], b[sd + 'Leg'], b[sd + 'Foot'], T, fwd.clone().addScaledVector(Fh, dir * 0.25), u.legL[sd][0], u.legL[sd][1]);
    setWorldQuat(b[sd + 'Foot'], rq.clone().multiply(u.footRest[sd]));
  }
  u.obj.updateMatrixWorld(true);
  const wpos = n => b[n].getWorldPosition(V3());
  // tay trái duỗi thẳng ngang vai theo hướng bắn, giữ ở tay cầm cung
  const SL = wpos('LeftArm'), armL = u.lenL[0] + u.lenL[1];
  const PB = SL.clone().addScaledVector(F, armL * 0.985).addScaledVector(up, 0.07);
  ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, PB, V3(0, -1, 0), u.lenL[0], u.lenL[1]);
  // tay phải kéo dây về điểm neo ở má/cằm trên đường mũi tên, khuỷu cao nằm sau
  const chin = wpos('Head').add(V3(0, 0.05, 0));
  const A = PB.clone().addScaledVector(F, chin.clone().sub(PB).dot(F) - 0.03);
  ikArm(b.RightArm, b.RightForeArm, b.RightHand, A, V3(0, 0.9, 0).addScaledVector(F, -0.35), u.lenR[0], u.lenR[1]);
  u.obj.updateMatrixWorld(true);
  const lh = wpos('LeftHand'), rh = wpos('RightHand');
  // cung dựng đứng, bụng hướng về mục tiêu, dây hướng về người bắn
  const top = up.clone().addScaledVector(F, -up.dot(F)).normalize(), c1 = F.clone().negate(), c3 = new THREE.Vector3().crossVectors(c1, top);
  const q = basisQuat(c1, top, c3), bp = lh.clone().addScaledVector(F, 0.03);
  u.bow.position.copy(bp); u.bow.quaternion.copy(q); u.bow.scale.setScalar(1.1); u.bowIn.position.set(0, -GRIP_Y, 0);
  const back = F.clone().negate();
  const tipA = bp.clone().addScaledVector(top, (1.454 - GRIP_Y) * 1.1).addScaledVector(back, 0.13), tipB = bp.clone().addScaledVector(top, -GRIP_Y * 1.1).addScaledVector(back, 0.13);
  u.string.geometry.setFromPoints([tipA, rh, tipB]);
  u.arrow.position.copy(rh).addScaledVector(F, 0.36); u.arrow.quaternion.setFromUnitVectors(V3(0, 0, 1), F);
}

// kỵ sĩ ngồi yên: IK hai chân, đùi dạng ra hai bên thân ngựa, cẳng chân thả xuống
const LEGS = { x: Q.has('lx') ? +Q.get('lx') : 0.5, y: Q.has('ly') ? +Q.get('ly') : -0.72, z: Q.has('lz') ? +Q.get('lz') : 0.1 };
function riderLegs(u) {
  const b = u.rb; u.rider.updateMatrixWorld(true);
  if (!u.legLen) { const wp = n => b[n].getWorldPosition(V3()); u.legLen = {}; for (const sd of ['Left', 'Right']) u.legLen[sd] = [wp(sd + 'UpLeg').distanceTo(wp(sd + 'Leg')), wp(sd + 'Leg').distanceTo(wp(sd + 'Foot'))]; }
  const H = u.rider.worldToLocal(b.Hips.getWorldPosition(V3()));
  for (const [sd, sx] of [['Left', 1], ['Right', -1]]) {
    const T = u.rider.localToWorld(H.clone().add(V3(sx * LEGS.x, LEGS.y, LEGS.z)));
    ikArm(b[sd + 'UpLeg'], b[sd + 'Leg'], b[sd + 'Foot'], T, V3(sx * 0.35, 0.1, 1), u.legLen[sd][0], u.legLen[sd][1]);
  }
}

// ---------- chế độ & camera ----------
let mode = 'idle', offset = 0, speed = 1;
const MODES = { idle: 'Dàn trận', march: 'Hành quân', gallop: 'Phi ngựa' };
function setMode(m) {
  mode = m;
  for (const u of units) u.play(m === 'idle' ? 'Idle' : (u.kind === 'cav' ? (m === 'gallop' ? 'Run' : 'Walk') : (m === 'gallop' ? 'Run' : 'Walk')));
  document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  if (typeof placeBows === 'function' && archers[0] && archers[0].string) placeBows();
}
const VIEWS = {
  toan: ['Toàn cảnh', [0, 36, 104], [0, 2, 0]], tren: ['Từ trên cao', [0, 120, 22], [0, 0, -8]],
  bo: ['Bộ binh', [-8, 2.4, 18], [0, 1.8, -2]], ky: ['Kỵ binh', [-70, 5, 22], [-40, 2.2, -4]],
  cung: ['Cung & nỏ', [34, 5.5, -2], [0, 2, -17]], khi: ['Khí giới', [40, 10, -14], [0, 3, -36]], chi: ['Chỉ huy', [10, 4.5, 30], [0, 3, 14]],
};
let tween = null, orbit = false;
function setView(k) {
  const v = VIEWS[k]; tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...v[1]), t1: new THREE.Vector3(...v[2]) };
  orbit = false; controls.autoRotate = false; document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.dataset.v === k));
}
function setOrbit() { tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(60, 28, 78), t1: new THREE.Vector3(0, 3, -10) }; controls.autoRotate = true; controls.autoRotateSpeed = 0.9;
  document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.dataset.v === 'quanh')); }
const mEl = document.getElementById('modes'), vEl = document.getElementById('views');
for (const [k, n] of Object.entries(MODES)) { const b = document.createElement('button'); b.textContent = n; b.dataset.m = k; b.onclick = () => setMode(k); mEl.appendChild(b); }
for (const [k, v] of Object.entries(VIEWS)) { const b = document.createElement('button'); b.textContent = v[0]; b.dataset.v = k; b.onclick = () => setView(k); vEl.appendChild(b); }
{ const b = document.createElement('button'); b.textContent = 'Bay quanh'; b.dataset.v = 'quanh'; b.onclick = setOrbit; vEl.appendChild(b); }
document.getElementById('home').onclick = () => { offset = 0; army.position.z = 0; setMode('idle'); };
document.getElementById('bowbtn').onclick = () => { combat = !combat; placeBows(); };
document.getElementById('spd').onclick = e => { speed = speed === 1 ? 0.4 : speed === 0.4 ? 2 : 1; e.target.textContent = 'Tốc độ ×' + speed; };

// chú giải + nhãn
const total = units.length;
const LEG = [['spear', 'Bộ binh giáo', CNT.spear], ['xbow', 'Nỏ thủ', CNT.xbow], ['archer', 'Cung thủ', CNT.archer], ['cav', 'Kỵ binh', CNT.cav], ['guard', 'Chỉ huy & vệ binh', CNT.guard]];
document.getElementById('legend').innerHTML = LEG.map(l => { const c = COL[l[0]]; return `<div class="lg"><i style="background:rgb(${c.map(v => Math.min(255, Math.round(v * 200))).join(',')})"></i>${l[1]}: <b>${l[2]}</b></div>`; }).join('') +
  `<div class="lg" style="margin-top:4px"><b>Tổng: ${total} người</b> · 2 máy ném đá · 4 nỏ giường · 4 xe lương</div>`;
const LABELS = [['Bộ binh giáo ×80', 0, 2.8, -4], ['Nỏ thủ ×40', 0, 2.6, -14], ['Cung thủ ×30', 0, 2.6, -21], ['Kỵ binh ×20', -46, 4.2, -6], ['Kỵ binh ×20', 46, 4.2, -6], ['Đại tướng', 0, 3.5, 16],
  ['Máy ném đá', -24, 7, WZ - 2], ['Máy ném đá', 24, 7, WZ - 2], ['Nỏ giường ×4', 0, 3.4, WZ + 6], ['Xe lương ×4', 0, 4.2, WZ - 12]];
const lbEl = document.getElementById('labels'); const lbs = LABELS.map(l => { const d = document.createElement('div'); d.className = 'lb'; d.textContent = l[0]; lbEl.appendChild(d); return { d, p: new THREE.Vector3(l[1], l[2], l[3]), mv: l[4] }; });
for (const l of LABELS) l.push(l[2] > 0 && ['Máy ném đá', 'Nỏ giường ×4', 'Xe lương ×4'].includes(l[0]) ? 0 : 1);
let showLabels = true; document.getElementById('lab').onclick = e => { showLabels = !showLabels; e.target.classList.toggle('on', showLabels); lbEl.style.display = showLabels ? '' : 'none'; };

// ---------- vòng lặp ----------
let simT = 0;
function step(dt) {
  if (mode !== 'idle') {
    const v = (mode === 'gallop' ? 7 : 2.2) * speed; offset += v * dt; army.position.z = offset;
    if (offset > 48) setMode('idle');
  }
  simT += dt * speed;
  for (const u of units) {
    if (u.arch) archerRestore(u);
    if (u.mixer) { u.mixer.update(dt * speed); if (u.arch) { const aim = combat && mode === 'idle'; u.root.rotation.y += ((aim ? AIM_YAW : 0) - u.root.rotation.y) * Math.min(1, dt * 7); if (aim) archerAim(u, simT); } } else { u.hm.update(dt * speed); u.rm.update(dt * speed); u.horse.updateMatrixWorld(true); const hy = u.hipB.getWorldPosition(_v).y - u.root.getWorldPosition(_w).y; if (u.hipRest === null) u.hipRest = hy; u.rider.position.y = RIDER.y + (hy - u.hipRest); riderLegs(u); }
  }
  for (const p of props) if (p.userData.mx) p.userData.mx.update(dt * speed);
}
const clock = new THREE.Clock(); const _v = new THREE.Vector3(), _w = new THREE.Vector3();
function frame() {
  const dt = Math.min(0.05, clock.getDelta()); step(dt);
  if (tween) { tween.t += dt / 1.6; const u = sm(0, 1, tween.t); camera.position.lerpVectors(tween.p0, tween.p1, u); controls.target.lerpVectors(tween.t0, tween.t1, u); if (tween.t >= 1) tween = null; }
  controls.update(); renderer.render(scene, camera);
  if (showLabels) for (const l of lbs) { const v = l.p.clone(); v.z += l.mv ? army.position.z : 0; v.project(camera); const ok = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; l.d.style.display = ok ? '' : 'none'; if (ok) { l.d.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; l.d.style.top = ((1 - v.y) / 2 * innerHeight) + 'px'; } }
  requestAnimationFrame(frame);
}
camera.position.set(...VIEWS.toan[1]); controls.target.set(...VIEWS.toan[2]);
if (Q.has('view')) { const v = VIEWS[Q.get('view')]; camera.position.set(...v[1]); controls.target.set(...v[2]); }
if (Q.has('cam')) { const c = Q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); controls.target.set(c[3], c[4], c[5]); }
setMode(Q.get('mode') || 'idle'); document.querySelector('#views button[data-v="toan"]').classList.add('on');
if (Q.get('ui') === '0') document.getElementById('ui').style.display = 'none';
if (Q.get('labels') === '0') document.getElementById('lab').click();
for (let i = 0; i < +(Q.get('ff') || 0); i++) step(0.05);
document.getElementById('load').remove(); window.__dbg = () => { const c = cavUnits[0]; c.root.updateMatrixWorld(true); const w = o => o.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)); const hips = c.rider.getObjectByName('Hips'); const bb = new THREE.Box3().setFromObject(c.horse); return JSON.stringify({ HS, sad: w(c.sad), sadParent: c.sad.parent && c.sad.parent.name, riderRoot: w(c.rider), hips: w(hips), horseBox: [bb.min.toArray(), bb.max.toArray()].map(a => a.map(v => +v.toFixed(2))) }); };
window.__ready = true; window.__units = total;
frame();
