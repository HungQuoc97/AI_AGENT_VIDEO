import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js';
import A from './assets.gen.js';
import { buildJunk, JUNK_SLOTS, JUNK_DECK } from './junk.js';

const Q = new URLSearchParams(location.hash.slice(1));
const CAP = Q.has('cap');            // chế độ quay video: không UI, điều khiển bằng __setTime
if (CAP) document.body.classList.add('cap');
const T_END = 74;

// ---------- tiện ích ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (i, j) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function vn(x, y) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j; const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

// ---------- thủy triều & sóng ----------
const WL_HI = 1.2, WL_LO = -4.8, TIP_Y = -2.2;
const wl = t => lerp(WL_HI, WL_LO, sm(16, 44, t));
const wave = (x, z, t) => 0.22 * Math.sin(x * 0.07 + t * 1.3) + 0.15 * Math.sin(z * 0.11 - t * 1.7 + x * 0.03) + 0.07 * Math.sin(x * 0.23 + z * 0.17 + t * 2.4);

// ---------- địa hình ----------
function H(x, z) {
  const az = Math.abs(z);
  let h = -8 + 11 * sm(42, 62, az);
  h += sm(62, 160, az) * (10 + 16 * vn(x * 0.008 + 5, z * 0.008)) + sm(58, 90, az) * 3.2 * vn(x * 0.04 + 3, z * 0.04);
  h += 0.4 * (vn(x * 0.25, z * 0.25) - 0.5) * (1 - sm(40, 56, az));
  return h;
}

// ---------- renderer / cảnh ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: CAP });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const FOG = new THREE.Color(0xe8d6b6);
scene.fog = new THREE.Fog(FOG, 140, 720);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.5, 2500);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

// bầu trời
{
  const g = new THREE.SphereGeometry(1600, 24, 16);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x5f88b5) }, hor: { value: new THREE.Color(0xf3dcb4) } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,hor;varying vec3 v;void main(){float h=clamp(v.y,0.,1.);gl_FragColor=vec4(mix(hor,top,pow(h,.55)),1.);}' });
  const sky = new THREE.Mesh(g, m); sky.renderOrder = -10; scene.add(sky);
}
const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x6a5a40, 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffd8a0, 2.6); sun.position.set(300, 190, 160); scene.add(sun);

// terrain
{
  const g = new THREE.PlaneGeometry(900, 560, 300, 186); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = H(x, z); p.setY(i, h);
    const n = vn(x * 0.12, z * 0.12);
    if (h < -4.2) c.set(0x8a7852); else if (h < 0.5) c.set(0x7a6c46).lerp(new THREE.Color(0x6d8a3e), sm(-2, 0.5, h));
    else c.set(0x6a8d3a).lerp(new THREE.Color(0x3f6330), sm(2, 20, h));
    c.offsetHSL(0, 0, (n - 0.5) * 0.08); col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })));
}
// nước
const water = (() => {
  const g = new THREE.PlaneGeometry(900, 140, 180, 28); g.rotateX(-Math.PI / 2);
  const m = new THREE.MeshStandardMaterial({ color: 0x4d8088, transparent: true, opacity: 0.9, flatShading: true, roughness: 0.62, metalness: 0, depthWrite: false });
  const w = new THREE.Mesh(g, m); w.renderOrder = 5; scene.add(w); return w;
})();
function updateWater(t) {
  const p = water.geometry.attributes.position, L = wl(t);
  for (let i = 0; i < p.count; i++) p.setY(i, L + wave(p.getX(i), p.getZ(i), t));
  p.needsUpdate = true; water.geometry.computeVertexNormals();
}

// ---------- tải mô hình ----------
const loader = new GLTFLoader();
const LIB = {};
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
await Promise.all(Object.entries(A).map(([k, s]) => new Promise(r => loader.parse(b64(s), '', g => { LIB[k] = g; r(); }))));
function tint(obj, rgb) {
  obj.traverse(o => { if (o.isMesh || o.isSkinnedMesh) { o.material = o.material.clone(); o.material.color.setRGB(...rgb); o.userData.base = new THREE.Color(...rgb); } });
}
const mats = o => { const a = []; o.traverse(m => { if (m.material) a.push(m); }); return a; };
function inst(key, rgb) { const o = SU.clone(LIB[key].scene); if (rgb) tint(o, rgb); return o; }

// ---------- quỹ đạo (Hermite theo thời gian) ----------
function makeTrack(w) {
  const n = w.length, P = w.map(q => ({ t: q[0], x: q[1], z: q[2], vx: q[3], vz: q[4] }));
  for (let k = 0; k < n; k++) {
    const a = P[Math.max(0, k - 1)], b = P[Math.min(n - 1, k + 1)], dt = Math.max(1e-6, b.t - a.t);
    if (P[k].vx === undefined) { P[k].vx = (b.x - a.x) / dt; P[k].vz = (b.z - a.z) / dt; }
  }
  return t => {
    if (t <= P[0].t) return [P[0].x, P[0].z];
    if (t >= P[n - 1].t) return [P[n - 1].x, P[n - 1].z];
    let k = 0; while (P[k + 1].t < t) k++;
    const a = P[k], b = P[k + 1], d = b.t - a.t, u = (t - a.t) / d, u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    return [h00 * a.x + h10 * d * a.vx + h01 * b.x + h11 * d * b.vx, h00 * a.z + h10 * d * a.vz + h01 * b.z + h11 * d * b.vz];
  };
}

// thuyền buồm đỏ (mô hình GLB): xoay mũi về +z, đặt đường nước ở gốc, tâm ở giữa
function makeGlb() {
  const R = new THREE.Group(), M = SU.clone(LIB.junkglb.scene);
  M.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.metalness = 0; o.material.roughness = 0.85; o.material.color.setScalar(1.35); } });
  M.scale.setScalar(2); M.position.set(0, 2.2, -6.18); R.rotation.y = Math.PI; R.add(M); return R;
}
// ---------- thuyền ----------
const TEAM = {
  han: { hull: [1.25, 0.62, 0.52], man: [1.15, 0.55, 0.45] },
  viet: { hull: [1.2, 1.05, 0.72], man: [1.15, 1.0, 0.62] },
};
const boats = [];
class Boat {
  constructor(o) {
    Object.assign(this, { s: 1.4, team: 'han', rest: -Math.PI / 2, crewN: 4, burn: null, stuck: null, flag: false, field: false }, o);
    this.track = makeTrack(o.wps);
    this.g = new THREE.Group(); scene.add(this.g);
    this.junk = this.kind === 'junk' || this.kind === 'glb'; this.glb = this.kind === 'glb';
    this.floatOff = this.glb ? 0 : -0.65; this.keel = this.glb ? 1.46 : 0.25;
    this.model = this.glb ? makeGlb() : this.junk ? buildJunk(this.team === 'han' ? 0xa22a22 : 0xd9a520, this.team === 'viet') : inst('barge', TEAM[this.team].hull); this.model.scale.setScalar(this.s); this.g.add(this.model);
    this.sail = this.model.getObjectByName('sail');
    this.hullMats = [...new Set(mats(this.model).map(m => m.material))];
    const deckY = (this.glb ? 1.6 : this.junk ? JUNK_DECK : 0.8) * this.s;
    this.deckMul = this.glb ? 1.6 : this.junk ? JUNK_DECK : 0.8;
    this.crew = []; this.mixers = [];
    const R = rng(this.seed || 7);
    const slots = this.junk ? JUNK_SLOTS : [[0.7, 3.5], [-0.7, 4.6], [0.7, -3.4], [-0.7, -4.5], [1.3, 1.4], [-1.3, -1.2], [-1.0, 2.8], [1.0, -2.6]];
    for (let i = 0; i < this.crewN; i++) {
      const sl = slots[i % slots.length];
      const sd = inst(i % 3 === 2 ? 'spear' : 'crossbow', TEAM[this.team].man);
      sd.position.set(sl[0] * this.s * (this.junk ? 1 : 0.9), deckY, sl[1] * this.s * (this.junk ? 1 : 0.9));
      const mx = new THREE.AnimationMixer(sd); const clip = LIB.crossbow.animations.find(a => a.name === 'Idle');
      const ac = mx.clipAction((i % 3 === 2 ? LIB.spear : LIB.crossbow).animations.find(a => a.name === 'Idle') || clip); ac.play();
      this.g.add(sd); this.crew.push({ o: sd, mx, off: R() * 3 });
    }
    if (this.flag) {
      const gen = inst('general', [1.3, 0.5, 0.4]); gen.scale.setScalar(1.25); gen.position.set(0, deckY, this.junk ? 0.2 * this.s : -2.2 * this.s); this.g.add(gen);
      const mx = new THREE.AnimationMixer(gen); mx.clipAction(LIB.general.animations.find(a => a.name === 'Idle')).play();
      this.general = { o: gen, mx }; 
    }
    this.fx = null;
    boats.push(this);
  }
  state(t) {
    const [x, z] = this.track(t), [x2, z2] = this.track(t + 0.25), [x1, z1] = this.track(t - 0.25);
    const vx = (x2 - x1) / 0.5, vz = (z2 - z1) / 0.5, sp = Math.hypot(vx, vz);
    const w = clamp(sp / 1.5), yaw = this.rest + angDiff(Math.atan2(vx, vz), this.rest) * w;
    const L = wl(t), s = this.s;
    let y = L + this.floatOff * s + wave(x, z, t) * 0.8, pitch = 0, roll = 0;
    // sóng lắc
    const fx = Math.sin(yaw), fz = Math.cos(yaw), d = 4 * s;
    pitch = -(wave(x + fx * d, z + fz * d, t) - wave(x - fx * d, z - fz * d, t)) / (2 * d) * 1.6;
    roll = (wave(x - fz * 2 * s, z + fx * 2 * s, t) - wave(x + fz * 2 * s, z - fx * 2 * s, t)) / (4 * s) * 1.6;
    let sink = 0;
    if (this.field) {
      const rest = TIP_Y + this.keel * s + 0.35;
      if (y < rest) { y = rest; }
      if (this.stuck !== null) {
        const k = sm(this.stuck - 1.5, this.stuck + 3.5, t);
        const tk = this.glb ? 0.55 : 1; pitch += k * this.tiltP * tk; roll += k * this.tiltR * tk;
        if (this.burn !== null) { const k2 = sm(this.burn + 6, this.burn + 20, t); roll += k2 * this.tiltR * 1.3 * tk; pitch += k2 * this.tiltP * 0.8 * tk; sink = k2 * 1.8 * (s / 1.4); }
      }
    }
    return { x, z, vx, vz, sp, yaw, y: y - sink, pitch, roll, L };
  }
  deck(t, dy = 2.2) { const st = this.state(t); return new THREE.Vector3(st.x, st.y + dy * this.s * 0.8, st.z); }
  apply(t) {
    const st = this.state(t); this._st = st;
    this.g.position.set(st.x, st.y, st.z); this.g.rotation.set(st.pitch, st.yaw, st.roll, 'YXZ');
    // đội lính: nhìn theo hướng đi, dừng thì quay về phía bờ/địch
    const side = this.faceYaw !== undefined ? this.faceYaw : (st.z > 0 ? 0 : Math.PI);
    const wv = 1 - clamp(st.sp / 2);
    for (const c of this.crew) { c.o.rotation.y = angDiff(side, st.yaw) * wv; c.mx.setTime(t * 0.9 + c.off); }
    if (this.general) {
      this.general.mx.setTime(t * 0.8);
      const k = sm(56.2, 57.4, t); this.general.o.rotation.x = -k * Math.PI / 2; this.general.o.position.y = this.deckMul * this.s - k * 0.25 * this.s;
    }
    // cháy: thân sẫm lại, buồm cháy rụi
    const b = this.burn !== null ? sm(this.burn, this.burn + 12, t) : 0;
    this.burnAmt = this.burn !== null ? clamp((t - this.burn) / 4) : 0;
    for (const m of this.hullMats) m.color.copy(m.userData.c0 || (m.userData.c0 = m.color.clone())).lerp(new THREE.Color(0.1, 0.08, 0.07), b * 0.7);
    if (this.sail) this.sail.visible = !(this.burn !== null && t > this.burn + 7);
    this.hullMats.forEach(m => {});
  }
}

// ---- hạm đội Nam Hán (chín thuyền; thuyền soái là số 0) ----
const EZ = [-3, 14, -16, 6, 22, -24, -6, 12, -18];
const enemies = [];
for (let i = 0; i < 9; i++) {
  const z = EZ[i], x0 = 134 + 26.6 * i, flag = i === 0;
  let wps, o = { kind: 'glb', s: flag ? 1.45 : 1.0, team: 'han', flag, crewN: flag ? 7 : 5, field: true, seed: 11 + i };
  if (i <= 5) {
    const xs = -62 + 14 * i, ts = 28 + 1.8 * i, D = x0 - xs - 14, v = -D / (ts - 4);
    wps = [[0, x0, z, v, 0], [ts - 4, xs + 14, z, v, 0], [ts, xs, z, 0, 0], [T_END, xs, z, 0, 0]];
    o.stuck = ts; o.tiltP = (i % 2 ? 1 : -1) * 0.15; o.tiltR = (i % 3 === 0 ? 1 : -1) * 0.2;
    o.burn = flag ? 44 : 41 + i * 1.3 + (i > 3 ? 1 : 0);
  } else {
    const tt = 34 + (i - 6) * 1.5, x1 = x0 - 7 * tt, dz = i % 2 ? 7 : -7;
    wps = [[0, x0, z, -7, 0], [tt, x1, z, -7, 0], [tt + 4.5, x1 - 3, z + dz, 0, dz * 0.5], [tt + 12, x1 + 40, z + dz * 1.5, 6, 0], [T_END, x1 + 40 + 6 * (T_END - tt - 12), z + dz * 1.5, 6, 0]];
    o.burn = i === 6 ? 47 : (i === 7 ? 52 : null);
  }
  const b = new Boat({ ...o, wps }); b.enemy = true; enemies.push(b);
}
// ---- thuyền nhẹ nhử địch (5) ----
const lure = [];
for (let i = 0; i < 5; i++) {
  const x0 = 40 + 10 * i, zf = 34 + (i % 2) * 3, xf = -70 + 16 * i;
  const b = new Boat({ kind: 'junk', s: 0.75, team: 'viet', rest: Math.PI / 2, crewN: 4, seed: 30 + i, faceYaw: Math.PI,
    wps: [[0, x0, zf, -7.6, 0], [26, -157 + 10 * i, zf, -7.6, 0], [32, -215 + 10 * i, zf + 4, 0, 1], [37, -225 + 10 * i, zf, 6, 0], [48, xf - 30, zf, 9, 0], [54, xf, zf, 0, 0], [T_END, xf, zf, 0, 0]] });
  lure.push(b);
}
// ---- thuyền mai phục (bắc 4, nam 3) ----
const amb = [];
for (let k = 0; k < 7; k++) {
  const north = k < 4, z = north ? -37 - (k % 2) * 3 : 36 + (k % 2) * 4, kk = north ? k : k - 4 + 1.5, xf = -78 + 17 * kk;
  const x0 = -300 - 9 * k;
  const b = new Boat({ kind: 'junk', s: 0.8, team: 'viet', rest: Math.PI / 2, crewN: 4, seed: 50 + k, faceYaw: north ? 0 : Math.PI,
    wps: [[0, x0, z, 0, 0], [28 + k * 0.4, x0, z, 0, 0], [31 + k * 0.4, x0 + 22, z, 12, 0], [46, xf - 22, z, 12, 0], [51, xf, z, 0, 0], [T_END, xf, z, 0, 0]] });
  amb.push(b);
}
const viet = [...lure, ...amb];

// ---------- cọc nhọn dưới sông ----------
const stakes = [];
{
  const R = rng(99);
  for (let xi = 0; xi < 26; xi++) for (let zi = 0; zi < 19; zi++) {
    if (R() < 0.12) continue;
    const x = -82 + xi * 3.9 + (R() - 0.5) * 1.8, z = -29 + zi * 3.1 + (R() - 0.5) * 1.6;
    stakes.push([x, z, (R() - 0.5) * 0.1, -0.13 + (R() - 0.5) * 0.08, TIP_Y + (R() - 0.5) * 0.5]);
  }
  const N = stakes.length;
  const shaftG = new THREE.CylinderGeometry(0.3, 0.36, 6, 6); shaftG.translate(0, -3, 0);
  const tipG = new THREE.ConeGeometry(0.3, 1.0, 6); tipG.translate(0, 0.5, 0);
  const shaft = new THREE.InstancedMesh(shaftG, new THREE.MeshStandardMaterial({ color: 0x6a4b2c, flatShading: true, roughness: 1 }), N);
  const tip = new THREE.InstancedMesh(tipG, new THREE.MeshStandardMaterial({ color: 0x3b3f46, flatShading: true, roughness: 0.5, metalness: 0.6 }), N);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  stakes.forEach((s, i) => {
    e.set(s[2], 0, s[3]); q.setFromEuler(e);
    m.compose(new THREE.Vector3(s[0], s[4] - 1.0, s[1]), q, new THREE.Vector3(1, 1, 1)); shaft.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(s[0], s[4] - 1.0, s[1]), q, new THREE.Vector3(1, 1, 1)); tip.setMatrixAt(i, m);
  });
  scene.add(shaft, tip);
}

// ---------- bờ sông: cây, núi đá, doanh trại, lính trên bờ ----------
const bankMen = [];
{
  const R = rng(5);
  const keys = ['bamboo', 'pine', 'elm'];
  for (let i = 0; i < 150; i++) {
    const side = R() < 0.5 ? -1 : 1, z = side * (62 + R() * 150), x = -380 + R() * 760;
    if (Math.abs(x + 20) < 70 && Math.abs(z) < 100) continue;
    const o = inst(keys[i % 3]); const s = 1.6 + R() * 1.8; o.scale.setScalar(s); o.position.set(x, H(x, z) - 0.2, z); o.rotation.y = R() * 6.28; scene.add(o);
  }
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? -1 : 1, z = side * (190 + R() * 70), x = -400 + R() * 800;
    const o = inst('peak'); o.scale.set(5 + R() * 5, 5 + R() * 6, 5 + R() * 5); o.position.set(x, H(x, z) - 1, z); o.rotation.y = R() * 6.28; scene.add(o);
  }
  const place = (key, x, z, s, ry, rgb) => { const o = inst(key, rgb); o.scale.setScalar(s); o.position.set(x, H(x, z), z); o.rotation.y = ry; scene.add(o); return o; };
  // doanh trại bên bờ bắc
  for (let i = 0; i < 6; i++) place('tent', -95 + i * 20, -70 - (i % 2) * 7, 1.7, 0.3 * (i % 3), [1.1, 1.0, 0.7]);
  for (let i = 0; i < 4; i++) place('banner', -88 + i * 28, -63, 1.0, 0, [1.25, 1.1, 0.55]);
  place('banner', -30, -64, 1.4, 0, [1.4, 1.2, 0.5]);
  for (let i = 0; i < 3; i++) place('rack', -66 + i * 30, -66, 1.4, 0.2, null);
  // tháp lửa hiệu bờ nam
  const bc = place('beacon', -120, 62, 1.3, 0, null); window.__beacon = new THREE.Vector3(-120, H(-120, 62) + 12.5, 62);
  // Ngô Quyền
  const gq = inst('general', [1.3, 1.1, 0.5]); gq.scale.setScalar(1.35); gq.position.set(-42, H(-42, -63) + 0.2, -63); scene.add(gq);
  const gmx = new THREE.AnimationMixer(gq); gmx.clipAction(LIB.general.animations.find(a => a.name === 'Idle')).play(); bankMen.push({ o: gq, mx: gmx, off: 0 });
  // cung nỏ thủ mai phục hai bờ
  for (let i = 0; i < 16; i++) {
    const x = -88 + i * 6.8 + R() * 2, z = -61 - R() * 3;
    const m = inst(i % 4 === 3 ? 'spear' : 'crossbow', TEAM.viet.man); m.position.set(x, H(x, z), z); m.scale.setScalar(1.05); m.rotation.y = 0; scene.add(m);
    const mx = new THREE.AnimationMixer(m); mx.clipAction(LIB.crossbow.animations.find(a => a.name === 'Idle')).play(); bankMen.push({ o: m, mx, off: R() * 3 });
  }
  for (let i = 0; i < 10; i++) {
    const x = -95 + i * 9 + R() * 3, z = 62 + R() * 3;
    const m = inst('crossbow', TEAM.viet.man); m.position.set(x, H(x, z), z); m.scale.setScalar(1.05); m.rotation.y = Math.PI; scene.add(m);
    const mx = new THREE.AnimationMixer(m); mx.clipAction(LIB.crossbow.animations.find(a => a.name === 'Idle')).play(); bankMen.push({ o: m, mx, off: R() * 3 });
  }
}

// ---------- hiệu ứng: lửa, khói, tên ----------
function radialTex(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(s => gr.addColorStop(s[0], s[1])); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const fireTex = radialTex([[0, 'rgba(255,250,200,1)'], [0.3, 'rgba(255,170,50,.9)'], [0.65, 'rgba(220,60,10,.4)'], [1, 'rgba(120,20,0,0)']]);
const smokeTex = radialTex([[0, 'rgba(60,55,50,.85)'], [0.6, 'rgba(70,65,60,.4)'], [1, 'rgba(70,65,60,0)']]);
const fireMat = () => new THREE.SpriteMaterial({ map: fireTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
const smokeMat = () => new THREE.SpriteMaterial({ map: smokeTex, depthWrite: false, transparent: true });
function makeEmitter(nF, nS) {
  const g = new THREE.Group(); scene.add(g); const R = rng(nF * 13 + nS);
  const f = [], s = [];
  for (let i = 0; i < nF; i++) { const sp = new THREE.Sprite(fireMat()); g.add(sp); f.push({ sp, ph: R(), ox: R() - 0.5, oz: R() - 0.5 }); }
  for (let i = 0; i < nS; i++) { const sp = new THREE.Sprite(smokeMat()); g.add(sp); s.push({ sp, ph: R(), ox: R() - 0.5, oz: R() - 0.5 }); }
  return { g, f, s };
}
function runEmitter(e, pos, amt, size, t, rx, rz, h0) {
  e.g.visible = amt > 0.01; if (!e.g.visible) return;
  for (const p of e.f) {
    const ph = (t * 1.1 + p.ph) % 1;
    p.sp.position.set(pos.x + p.ox * rx, pos.y + h0 + ph * size * 1.6, pos.z + p.oz * rz);
    const sc = size * (0.55 + ph * 0.9) * amt * (1 - ph * 0.6); p.sp.scale.set(sc, sc * 1.3, 1); p.sp.material.opacity = (1 - ph) * 0.95 * amt;
  }
  for (const p of e.s) {
    const ph = (t * 0.35 + p.ph) % 1;
    p.sp.position.set(pos.x + p.ox * rx * 1.4 + ph * size * 0.9, pos.y + h0 + size * 0.8 + ph * size * 5, pos.z + p.oz * rz * 1.4);
    const sc = size * (0.9 + ph * 2.6) * amt; p.sp.scale.set(sc, sc, 1); p.sp.material.opacity = (1 - ph) * 0.55 * amt;
  }
}
for (const b of enemies) if (b.burn !== null) b.fx = makeEmitter(10, 8);
const beaconFx = makeEmitter(8, 8);

// tên bắn
const arrows = [];
{
  const R = rng(2024);
  const addVolley = (t0, t1, step, n, srcFn, dstFn, fire = 0, fl = 1.5) => {
    for (let t = t0; t < t1; t += step) for (let k = 0; k < n; k++) {
      const ts = t + R() * step * 0.9, dur = fl + R() * 0.5, src = srcFn(ts, R), dst = dstFn(ts + dur, R);
      if (src && dst) arrows.push({ t0: ts, dur, a: src, b: dst, fire: R() < fire });
    }
  };
  const north = ts => bankMen.length ? (r => { const x = -85 + r() * 90, z = -61 - r() * 3; return new THREE.Vector3(x, H(x, z) + 2.4, z); }) : null;
  const toEnemy = (idxMax) => (t, r) => enemies[Math.floor(r() * idxMax)].deck(t, 2.5).add(new THREE.Vector3((r() - 0.5) * 5, 0, (r() - 0.5) * 4));
  const bn = (t, r) => { const x = -85 + r() * 90, z = -61 - r() * 3; return new THREE.Vector3(x, H(x, z) + 2.4, z); };
  const bs = (t, r) => { const x = -95 + r() * 90, z = 62 + r() * 3; return new THREE.Vector3(x, H(x, z) + 2.4, z); };
  const vb = (t, r) => viet[Math.floor(r() * viet.length)].deck(t, 2.6);
  const eb = (t, r) => enemies[Math.floor(r() * 6)].deck(t, 2.8);
  const stuckTgt = toEnemy(6);
  addVolley(29, 60, 2.2, 7, (t, r) => bn(t, r), (t, r) => stuckTgt(t, r), 0.1);
  addVolley(30, 60, 2.4, 6, (t, r) => bs(t, r), (t, r) => stuckTgt(t, r), 0.1);
  addVolley(37, 58, 1.1, 5, (t, r) => vb(t, r), (t, r) => stuckTgt(t, r), 0.35);
  addVolley(39, 55, 2.2, 4, (t, r) => eb(t, r), (t, r) => vb(t, r), 0);
  addVolley(34, 52, 2.5, 4, (t, r) => enemies[6 + Math.floor(r() * 3)].deck(t, 2.6), (t, r) => vb(t, r), 0);
  addVolley(40, 56, 1.6, 3, (t, r) => vb(t, r), (t, r) => enemies[6 + Math.floor(r() * 3)].deck(t, 2.6), 0.3, 1.2);
}
const arrowMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.08, 1.6), new THREE.MeshBasicMaterial({ color: 0x4a3420 }), arrows.length);
const fireArrowMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.14, 1.8), new THREE.MeshBasicMaterial({ color: 0xffb040 }), arrows.length);
arrowMesh.frustumCulled = fireArrowMesh.frustumCulled = false; scene.add(arrowMesh, fireArrowMesh);
const arrowFx = []; for (let i = 0; i < 40; i++) { const sp = new THREE.Sprite(fireMat()); sp.visible = false; scene.add(sp); arrowFx.push(sp); }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _hide = new THREE.Matrix4().makeScale(0, 0, 0), _p = new THREE.Vector3(), _d = new THREE.Vector3(), _s1 = new THREE.Vector3(1, 1, 1);
function updateArrows(t) {
  let fi = 0;
  arrows.forEach((a, i) => {
    const u = (t - a.t0) / a.dur; const M = a.fire ? fireArrowMesh : arrowMesh, O = a.fire ? arrowMesh : fireArrowMesh;
    O.setMatrixAt(i, _hide);
    if (u < 0 || u > 1) { M.setMatrixAt(i, _hide); return; }
    const arc = Math.min(16, a.a.distanceTo(a.b) * 0.22);
    const f = (uu) => _p.lerpVectors(a.a, a.b, uu).y += 4 * arc * uu * (1 - uu);
    f(u); const p0 = _p.clone(); f(Math.min(1, u + 0.03)); _d.copy(_p).sub(p0).normalize(); _q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _d);
    _m.compose(p0, _q, _s1); M.setMatrixAt(i, _m);
    if (a.fire && fi < arrowFx.length) { const sp = arrowFx[fi++]; sp.visible = true; sp.position.copy(p0); sp.scale.setScalar(1.6); sp.material.opacity = 0.9; }
  });
  for (; fi < arrowFx.length; fi++) arrowFx[fi].visible = false;
  arrowMesh.instanceMatrix.needsUpdate = fireArrowMesh.instanceMatrix.needsUpdate = true;
}

// ---------- camera ----------
const cr = (a, b, c, d, u) => 0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
function keyed(keys, t) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
  let k = 0; while (keys[k + 1][0] < t) k++;
  const u = (t - keys[k][0]) / (keys[k + 1][0] - keys[k][0]), P0 = keys[Math.max(0, k - 1)], P1 = keys[k], P2 = keys[k + 1], P3 = keys[Math.min(n - 1, k + 2)];
  return P1.slice(1).map((_, j) => cr(P0[j + 1], P1[j + 1], P2[j + 1], P3[j + 1], u));
}
const flag = enemies[0];
const SHOTS = [
  // 0 trên cao nhìn bãi cọc dưới nước
  { a: 0, b: 7, f: t => keyed([[0, -20, 70, -75, -30, -3, 0, 46], [7, 0, 38, -45, -32, -3, -2, 46]], t) },
  // 1 Ngô Quyền trên đồi bắc
  { a: 7, b: 14, f: t => keyed([[7, -60, 7, -54, -42, 5, -63, 48], [14, -52, 9, -58, 20, 0, 8, 50]], t) },
  // 2 hạm đội Nam Hán tiến vào
  { a: 14, b: 21, f: t => keyed([[14, -30, 14, -58, 90, 1, 5, 42], [21, 25, 11, -52, 120, 1, 8, 42]], t) },
  // 3 thuyền nhẹ nhử địch, địch bám theo
  { a: 21, b: 28, f: t => { const l = lure[0].state(t), e = enemies[0].state(t); const cx = (l.x + e.x) / 2;
      return keyed([[21, cx + 35, 12, 62, cx, 1, 22, 46], [28, cx + 10, 10, 60, cx - 25, 1, 22, 46]], t); } },
  // 4 nước triều rút, cọc nhô lên
  { a: 28, b: 36, f: t => { const y = wl(t) + 1.3; return keyed([[28, 38, y + 0.2, -6, -20, wl(28) - 1.6, -4, 52], [36, 20, y, 4, -34, wl(36) - 0.5, -3, 52]], t); } },
  // 5 thuyền mai phục lao tới
  { a: 36, b: 43, f: t => { const q = amb[1].state(t), u = (t - 36) / 7; return [q.x - 34 + u * 14, 4.2 + u, q.z + 17 - u * 5, q.x + 12, 2.5, q.z - 2, 52 - u * 6]; } },
  // 6 cung thủ bờ bắc bắn
  { a: 43, b: 50, f: t => keyed([[43, -10, 11, -62, -30, 2, -8, 52], [50, -52, 10, -62, -22, 2, -8, 52]], t) },
  // 7 thuyền giặc cháy trên bãi cọc
  { a: 50, b: 57, f: t => { const y = wl(t) + 1.6; return keyed([[50, 52, y, -4, -28, wl(50) + 3.5, -4, 48], [57, 20, y + 0.5, 16, -54, wl(57) + 4, -3, 48]], t); } },
  // 8 thuyền soái
  { a: 57, b: 63, f: t => { const s = flag.state(t); return keyed([[57, s.x + 46, s.y + 14, s.z + 40, s.x, s.y + 9, s.z, 46], [63, s.x - 10, s.y + 22, s.z + 68, s.x, s.y + 9, s.z, 46]], t); } },
  // 9 toàn cảnh
  { a: 63, b: 74, f: t => keyed([[63, 60, 38, 85, -30, 3, 0, 46], [74, -15, 55, 60, -40, 0, -5, 46]], t) },
];
function setCamera(t) {
  const sh = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const k = sh.f(t); camera.position.set(k[0], k[1], k[2]); camera.lookAt(k[3], k[4], k[5]);
  if (camera.fov !== k[6]) { camera.fov = k[6]; camera.updateProjectionMatrix(); }
  return sh;
}

// ---------- phụ đề ----------
const CAPS = [
  [6.6, 13.6, 'Cuối năm 938', 'Ngô Quyền cho đóng cọc nhọn bịt sắt xuống lòng sông Bạch Đằng, ẩn dưới mực nước triều.'],
  [14.4, 21, 'Thủy quân Nam Hán', 'Do Lưu Hoằng Tháo chỉ huy, ồ ạt tiến vào cửa sông.'],
  [21.4, 28, 'Kế nhử địch', 'Thuyền nhẹ của quân Ngô khiêu chiến rồi giả thua, dụ địch vượt bãi cọc lúc triều lên.'],
  [28.4, 35.6, 'Nước triều rút', 'Những ngọn cọc nhọn dần nhô lên khỏi mặt sông.'],
  [36.4, 43.6, 'Quân Ngô phản công', 'Hiệu lửa bùng lên, thuyền mai phục đồng loạt xuất kích.'],
  [44, 56.6, 'Tên bay như mưa', 'Thuyền giặc vướng cọc, thủng đáy, bốc cháy; quân Nam Hán tan vỡ.'],
  [57.4, 62.6, 'Lưu Hoằng Tháo tử trận', ''],
];
const capEl = document.getElementById('cap'), titleEl = document.getElementById('title'), fadeEl = document.getElementById('fade');
function setOverlays(t) {
  const c = CAPS.find(c => t >= c[0] && t < c[1]);
  capEl.innerHTML = c ? `<b>${c[2]}</b>${c[3]}` : ''; capEl.style.opacity = c ? Math.min(1, (t - c[0]) / 0.5, (c[1] - t) / 0.5).toFixed(2) : 0;
  if (t < 6.2) { titleEl.innerHTML = '<h1>BẠCH ĐẰNG GIANG</h1><h2>NĂM 938</h2>'; titleEl.style.opacity = Math.min(1, t / 1.2, (6.2 - t) / 1).toFixed(2); }
  else if (t >= 64.5) { titleEl.innerHTML = '<h1>CHIẾN THẮNG BẠCH ĐẰNG</h1><h2>NGÔ QUYỀN · 938</h2><h2 style="font-size:2.3vmin;margin-top:2vmin;max-width:70vw;letter-spacing:.06em">Chấm dứt hơn một nghìn năm Bắc thuộc, mở ra thời kỳ độc lập tự chủ của dân tộc.</h2>';
    titleEl.style.opacity = Math.min(1, (t - 64.5) / 1.5).toFixed(2); }
  else titleEl.style.opacity = 0;
  // chớp đen khi chuyển cảnh
  let f = 0; for (const s of SHOTS) { const d = Math.abs(t - s.a); if (s.a > 0 && d < 0.4) f = Math.max(f, 1 - d / 0.4); }
  if (t < 0.6) f = Math.max(f, 1 - t / 0.6); if (t > T_END - 1.2) f = Math.max(f, (t - (T_END - 1.2)) / 1.2);
  fadeEl.style.opacity = f.toFixed(2);
}

// ---------- cập nhật toàn cảnh ----------
function update(t) {
  updateWater(t);
  for (const b of boats) b.apply(t);
  for (const m of bankMen) m.mx.setTime(t * 0.8 + m.off);
  for (const b of enemies) if (b.fx) {
    const s = b._st; _p.set(s.x, s.y + 2.2 * b.s, s.z);
    runEmitter(b.fx, _p, b.burnAmt * (1 - sm(b.burn + 20, b.burn + 30, t) * 0.5), b.s * 3.4, t + b.burn, 3.2 * b.s, 7 * b.s, 0.4 * b.s);
  }
  const bl = sm(26, 28, t); runEmitter(beaconFx, window.__beacon, bl, 4.2, t, 1.6, 1.6, 0);
  updateArrows(t);
  const sh = setCamera(t); setOverlays(t);
  sun.intensity = 2.4 + 0.3 * Math.sin(t * 0.05);
  renderer.render(scene, camera);
  return sh;
}
window.__setTime = t => { update(t); return t; };
window.__T = T_END; window.__ready = true;

// ---------- phát ----------
if (!CAP) {
  let t = Q.has('t') ? +Q.get('t') : 0, playing = true, last = performance.now();
  const play = document.getElementById('play'), seek = document.getElementById('seek'), clock = document.getElementById('clock');
  play.onclick = () => { playing = !playing; play.textContent = playing ? '⏸ Tạm dừng' : '▶ Phát'; };
  document.getElementById('rst').onclick = () => { t = 0; };
  seek.oninput = () => { t = +seek.value; };
  (function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (playing) { t += dt; if (t > T_END) t = 0; }
    update(t); seek.value = t; clock.textContent = t.toFixed(1) + ' s';
    requestAnimationFrame(loop);
  })(performance.now());
} else update(0);
