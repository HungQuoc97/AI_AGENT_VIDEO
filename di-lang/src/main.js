import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import TOWER_FLAT from './tower_faces.json';
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import A from './assets.gen.js';
import { U, L, ARROWS, ST, T_END, WIND, A as AN, CAPS, CAM, fireT, PART, ENV, IMPACT } from './sim.js';

const Q = new URLSearchParams(location.hash.slice(1)), CAPM = Q.has('cap'); if (CAPM) document.body.classList.add('cap');
const PI = Math.PI, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = id => document.getElementById(id);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const hash = (i, j = 0) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); };
const say = s => { const e = $('lp'); if (e) e.textContent = s; };
const tint = (c0, c1, u) => new THREE.Color(c0).lerp(new THREE.Color(c1), u);

// ---------- renderer / cảnh ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(CAPM ? 1 : Math.min(devicePixelRatio, 1.5)); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0xc97a4b, 0.0008);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.3, 3000);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.maxPolarAngle = PI * 0.495; controls.maxDistance = 900; controls.enabled = false;
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
const skyU = { top: { value: new THREE.Color(0x6a7fa0) }, hor: { value: new THREE.Color(0xc97a4b) } };
scene.add(new THREE.Mesh(new THREE.SphereGeometry(2600, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 top,hor;varying vec3 v;void main(){float h=clamp(v.y,0.,1.);gl_FragColor=vec4(mix(hor,top,pow(h,.45)),1.);}' })));
const hemi = new THREE.HemisphereLight(0xe2c6a0, 0x7a6a4a, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffae66, 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 700 }); sun.shadow.bias = -0.0005; scene.add(sun, sun.target);
const moon = new THREE.DirectionalLight(0x8fa4d8, 0); moon.position.set(300, 260, -200); scene.add(moon);
const PL = [AN.C1, AN.C2, AN.C3, AN.C4, AN.C5, AN.C6].map(p => { const l = new THREE.PointLight(0xff6a00, 0, 240, 1.5); l.position.set(p[0], 14, p[1]); scene.add(l); return l; });

const hillGlow = new THREE.PointLight(0xff7a3a, 0, 300, 1.3); hillGlow.position.set(AN.MAAN[0] + 60, 50, AN.MAAN[1] - 50); scene.add(hillGlow);
// ---------- mô hình ----------
const LIB = {}, loader = new GLTFLoader(), b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
{ let n = 0; const tot = Object.keys(A).length; await Promise.all(Object.entries(A).map(([k, s]) => new Promise(r => loader.parse(b64(s), '', g => { LIB[k] = g; say(`mô hình ${++n}/${tot}`); r(); })))); }
const clipOf = (k, n) => LIB[k].animations.find(c => c.name === n);
const TINT_RE = /armour|tunic|helmet|hat|bracers|blanket|lefthand/i, tintable = m => TINT_RE.test(m.name + ' ' + (m.parent ? m.parent.name : '')), WHITE = new THREE.Color(1, 1, 1);
const visibleChain = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
function bakeGeo(roots, tn = null) {
  const pos = [], col = [], idx = []; let base = 0; const v = V3(), c = new THREE.Color();
  for (const root of roots) { root.updateMatrixWorld(true); root.traverse(m => {
    if (!m.isMesh || !visibleChain(m)) return; const g = m.geometry, P = g.attributes.position, C = g.attributes.color, mat = Array.isArray(m.material) ? m.material[0] : m.material, mc = (mat && mat.color) || WHITE, tm = tn && tintable(m) ? tn : null;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); pos.push(v.x, v.y, v.z); if (C) c.fromBufferAttribute(C, i); else c.setRGB(1, 1, 1); c.multiply(mc); if (tm) c.multiply(tm); col.push(c.r, c.g, c.b); }
    if (g.index) for (let j = 0; j < g.index.count; j++) idx.push(g.index.getX(j) + base); else for (let j = 0; j < P.count; j++) idx.push(base + j);
    base += P.count; }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const baseMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
class Pool { constructor(geos, cap) { this.meshes = geos.map(g => { const m = new THREE.InstancedMesh(g, baseMat, cap); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, WHITE); scene.add(m); return m; }); this.n = new Int32Array(geos.length); }
  begin() { this.n.fill(0); }
  add(f, mat, color) { const m = this.meshes[f], k = this.n[f]++; if (k >= m.instanceMatrix.count) return; m.setMatrixAt(k, mat); m.setColorAt(k, color); }
  end() { this.meshes.forEach((m, f) => { m.count = this.n[f]; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); } }
const poseAt = (mx, c, t) => { mx.stopAllAction(); mx.uncacheRoot(mx.getRoot()); mx.clipAction(c).play(); mx.setTime(t); };

// ---------- địa hình ----------
const MA = AN.MAAN, HILL = AN.LU_HILL;
const G = (x, z) => { let h = 1.1 * vn(x * 0.012 + 3, z * 0.012); const r = Math.abs(z + 225); h -= 3.6 * (1 - sm(42, 60, r));
  h += sm(-285, -390, z) * 30 * (0.4 + vn(x * 0.008, z * 0.008)) + sm(205, 340, z) * 38 * (0.4 + vn(x * 0.007 + 9, z * 0.007));
  h += 42 * Math.exp(-(((x - MA[0]) ** 2 + (z - MA[1]) ** 2) / 60 ** 2)) + 6 * Math.exp(-(((x - HILL[0]) ** 2 + (z - HILL[1]) ** 2) / 22 ** 2)); return h; };
const ground = (() => { const g = new THREE.PlaneGeometry(1500, 1000, 300, 200); g.rotateX(-PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = G(x, z); p.setY(i, h); const n = vn(x * 0.09, z * 0.09), hill = sm(8, 30, h);
    c.set(0x8d7b4c).lerp(new THREE.Color(0x6b6c3c), sm(0.2, 0.8, vn(x * 0.02, z * 0.02)) * 0.6).lerp(new THREE.Color(0x7d7446), hill).lerp(new THREE.Color(0x5a4c34), 1 - sm(-3, 0.5, h)).offsetHSL(0, 0, (n - 0.5) * 0.08); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.receiveShadow = true; scene.add(m); return m; })();
const water = new THREE.Mesh(new THREE.PlaneGeometry(1500, 150).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0x4f7482, roughness: 0.3, metalness: 0.2, emissive: 0x000000 })); water.position.set(0, -1.3, -225); scene.add(water);

// ---------- vật thể tĩnh (instanced) ----------
function propGeo(key, size, by = 'w') { const o = SU.clone(LIB[key].scene); const root = new THREE.Group(); root.add(o); root.updateMatrixWorld(true); let b = new THREE.Box3().setFromObject(root), s = b.getSize(V3()); const k = size / (by === 'h' ? s.y : Math.max(s.x, s.z)); o.scale.setScalar(k); root.updateMatrixWorld(true); b = new THREE.Box3().setFromObject(root); o.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); root.updateMatrixWorld(true); return bakeGeo([root]); }

// ---------- tháp canh gỗ cao ~13m, cổng trại gỗ mộc + hai cánh cửa (dựng thủ tục) ----------
function cbox(parts, w, h, d, pos, col, rot = [0, 0, 0]) { const g = new THREE.BoxGeometry(w, h, d); g.deleteAttribute('uv'); if (rot[0] || rot[1] || rot[2]) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot))); g.translate(...pos); const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(g.index ? g.toNonIndexed() : g); }
function ccone(parts, r, h, pos, col, seg = 4, ry = PI / 4) { const g = new THREE.ConeGeometry(r, h, seg); g.rotateY(ry); g.deleteAttribute('uv'); g.translate(...pos); const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(g.index ? g.toNonIndexed() : g); }
const WOOD = [0x6a4a2c, 0x7a5834, 0x5c3f25, 0x86643b];
function makeTowerGeo() { // mô hình tháp canh gỗ (DXF 3DFACE, trục z lên) phóng 1.5x; sàn ban công ở z=6.45 -> 9.7m; thêm mái ngói đỏ
  const SC = 1.5, pos = [], col = [], c = new THREE.Color(), n = TOWER_FLAT.length / 12;
  for (let f = 0; f < n; f++) { const P = []; for (let k = 0; k < 4; k++) { const o = f * 12 + k * 3; P.push([TOWER_FLAT[o] * SC, TOWER_FLAT[o + 2] * SC, -TOWER_FLAT[o + 1] * SC]); }
    const zc = (P[0][1] + P[1][1] + P[2][1] + P[3][1]) / 4, big = Math.abs(P[0][1] - P[2][1]) < 0.05 && zc > 12;
    const h = hash(f, 5), base = big ? 0x6a2a1c : [0x7a5834, 0x6a4a2c, 0x8a6840, 0x5c3f25][Math.floor(h * 4)]; c.set(base).offsetHSL(0, 0, (hash(f, 9) - 0.5) * 0.06);
    const tri = (a, b, d) => { for (const q of [a, b, d]) { pos.push(...q); col.push(c.r, c.g, c.b); } };
    tri(P[0], P[1], P[2]); if (P[3][0] !== P[2][0] || P[3][1] !== P[2][1] || P[3][2] !== P[2][2]) tri(P[0], P[2], P[3]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const roof = []; ccone(roof, 4.5, 2.0, [0, 8.3 * SC + 1.0, 0], 0x7a2c1c, 4, PI / 4); cbox(roof, 6.6, 0.16, 6.6, [0, 8.3 * SC + 0.05, 0], 0x4a2418);
  return mergeGeometries([g.index ? g.toNonIndexed() : g, ...roof.map(x => x.index ? x.toNonIndexed() : x)]); }
function makeGateGeo() { const p = []; // rộng 10 (cột ở x=±4.6), cao ~11, độ dày z=1
  for (const x of [-4.6, 4.6]) { cbox(p, 0.95, 9.4, 0.95, [x, 4.7, 0], WOOD[0]); cbox(p, 1.25, 0.45, 1.25, [x, 0.22, 0], 0x5a5750); cbox(p, 1.2, 0.3, 1.2, [x, 9.55, 0], WOOD[2]); }
  cbox(p, 10.8, 0.85, 1.0, [0, 9.0, 0], WOOD[2]); cbox(p, 11.6, 0.5, 1.2, [0, 9.95, 0], WOOD[3]);
  for (const x of [-3.2, 3.2]) cbox(p, 0.35, 1.6, 0.35, [x, 8.1, 0.0], WOOD[1]);
  cbox(p, 4.0, 0.35, 1.5, [0, 10.45, 0], WOOD[0]); ccone(p, 3.6, 1.3, [0, 11.3, 0], 0x6a2a1c, 4, PI / 4);
  for (const sx of [-1, 1]) cbox(p, 0.5, 2.4, 0.2, [sx * 3.4, 10.6, 0.65], 0xb02818);   // dải cờ đỏ hai bên
  return mergeGeometries(p); }
function makeDoorGeo() { const p = [], W = 4.0, Hh = 7.6; // gốc bản lề ở x=0, mở về +x
  for (let i = 0; i < 6; i++) cbox(p, W / 6 - 0.03, Hh, 0.32, [W / 12 + i * W / 6, Hh / 2 + 0.1, 0], WOOD[(i + 1) % 4]);
  for (const y of [1.2, 3.8, 6.4]) cbox(p, W, 0.3, 0.14, [W / 2, y, 0.24], 0x34322f);
  cbox(p, 0.22, 0.5, 0.22, [W - 0.35, 3.8, 0.3], 0x8a7a4a);
  return mergeGeometries(p); }

// ---------- rào chông: cọc gỗ vót nhọn chĩa NGHIÊNG ra ngoài (+z cục bộ), khiên gỗ dựng ở chân, dây buộc ----------
function makeChevauxGeo() { const p = [], C = [0x5a4126, 0x6a4c2c, 0x4a361f, 0x76583a];
  for (let i = 0; i < 9; i++) { const x = -2.4 + i * 0.6, h = 3.0 + ((i * 37) % 7) * 0.09, lean = 0.5 + ((i * 53) % 5) * 0.035, parts = []; cbox(parts, 0.27, h, 0.27, [0, h / 2, 0], C[i % 3]); ccone(parts, 0.2, 0.7, [0, h + 0.3, 0], 0x8a6a3e, 5, 0);
    const g = mergeGeometries(parts); g.applyMatrix4(new THREE.Matrix4().makeRotationX(lean)); g.translate(x, 0, -0.55); p.push(g); }
  for (const x of [-2.2, -0.7, 0.8, 2.2]) cbox(p, 0.32, 3.4, 0.32, [x, 1.7, -1.5], C[2]);
  for (const y of [0.9, 2.1]) cbox(p, 5.2, 0.18, 0.2, [0, y, -0.95], C[1]);
  for (const x of [-1.15, 1.2]) { const parts = []; for (let j = 0; j < 3; j++) cbox(parts, 0.4, 1.7, 0.11, [(j - 1) * 0.41, 0.85, 0], C[(j + 1) % 4]); cbox(parts, 1.3, 0.12, 0.14, [0, 1.15, 0.07], 0x34322f); const g = mergeGeometries(parts); g.applyMatrix4(new THREE.Matrix4().makeRotationX(-0.28)); g.translate(x, 0, 0.95); p.push(g); }
  return mergeGeometries(p); }
function makeTorchGeo() { const p = []; cbox(p, 0.1, 2.5, 0.1, [0, 1.25, 0], 0x5a3c22); cbox(p, 0.24, 0.34, 0.24, [0, 2.6, 0], 0x2a2018); return mergeGeometries(p); }
const P = {
  tent: propGeo('tent', 5.5), ctent: propGeo('ctent', 10), cart: propGeo('cart', 4.2), chariot: propGeo('chariot', 5.6), drum: propGeo('drum', 2.6, 'h'), banner: propGeo('banner', 8, 'h'),
  tree: [propGeo('tree1', 11, 'h'), propGeo('tree2', 9, 'h'), propGeo('bamboo', 8, 'h')], peak: propGeo('peak', 80, 'h'), barge: propGeo('barge', 17), granary: propGeo('granary', 7.5), pal: makeChevauxGeo(), torch: makeTorchGeo(), tower: makeTowerGeo(), gate: makeGateGeo(), door: makeDoorGeo(), hay: propGeo('hay', 2.6) };
const mkInst = (geo, n) => { const m = new THREE.InstancedMesh(geo, baseMat, Math.max(1, n)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, WHITE); scene.add(m); return m; };
const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = V3(), _S = V3(), _C = new THREE.Color(), CHAR = new THREE.Color(0.14, 0.11, 0.095);
const matr = (x, y, z, yaw, s = 1, sy = s, rx = 0, rz = 0) => { _E.set(rx, yaw, rz, 'YXZ'); _Q.setFromEuler(_E); _P.set(x, y, z); _S.set(s, sy, s); return _M.compose(_P, _Q, _S); };
const SIDEC = [new THREE.Color(1, 1, 1), new THREE.Color(0.45, 0.72, 1.25)];
const sets = []; // {mesh, items, kind}
const reg = (geo, items, kind) => { const mesh = mkInst(geo, items.length); sets.push({ mesh, items, kind }); return mesh; };
reg(P.tent, L.tents.filter(o => !o.big), 'tent'); reg(P.ctent, L.tents.filter(o => o.big), 'tent'); reg(P.cart, L.carts, 'cart'); reg(P.chariot, L.chariots, 'cart'); reg(P.drum, L.drums, 'static'); reg(P.pal, L.walls.filter(o => o.kind === 'pal'), 'pal'); reg(P.tower, L.walls.filter(o => o.kind === 'tower'), 'tower'); reg(P.gate, L.walls.filter(o => o.kind === 'gate'), 'gate'); reg(P.granary, L.granaries, 'granary'); reg(P.banner, L.banners, 'banner');
for (let k = 0; k < 3; k++) reg(P.tree[k], L.trees.filter(o => o.kind === k), 'tree'); reg(P.peak, L.peaks, 'static');
const torchMesh = mkInst(P.torch, Math.max(1, L.torches.length)), stuckMesh = mkInst(ARROW_GEO, Math.max(1, L.stuck.length)), doorMesh = mkInst(P.door, 2), wuchMesh = mkInst(P.chariot, Math.max(1, L.wuch.length)), boatMesh = mkInst(P.barge, L.boats.length), oxMesh = mkInst(propGeo('oxcart', 6.5), L.ox.length), hayMesh = mkInst(P.hay, L.ox.length);
for (const o of L.ox) o.y = 0;
for (const o of L.granaries) { o.h = 6; } for (const o of L.walls) o.h = o.kind === 'gate' ? 9 : o.kind === 'tower' ? 12.5 : 3;
const flam = [...L.tents, ...L.carts, ...L.chariots, ...L.trees, ...L.ox, ...L.granaries, ...L.walls].filter(o => o.ign < 200); for (const o of flam) if (o.h === undefined) o.h = o.big ? 5 : o.kind !== undefined ? [11, 9, 8][o.kind] * o.s : o.big ? 9 : o.rot !== undefined && L.chariots.includes(o) ? 3 : L.carts.includes(o) ? 2.4 : 3.2;
for (const { items } of sets) for (const o of items) o.y = G(o.x, o.z);
for (const o of flam) o.y = G(o.x, o.z);
{ const cs = new Set(L.carts), hs = new Set(L.chariots), ts = new Set(L.tents), os = new Set(L.ox), gs = new Set(L.granaries), ws = new Set(L.walls); for (const o of flam) { o.cart = cs.has(o); o.struct = o.kind === undefined; o.r = ws.has(o) ? (o.kind === 'gate' ? 4.4 : o.kind === 'tower' ? 3.4 : 1.8) : gs.has(o) ? 3.4 : o.big ? 4.2 : ts.has(o) ? 2.4 : cs.has(o) ? 1.9 : hs.has(o) ? 2.3 : os.has(o) ? 2 : 2; } }
function oxPos(o, t) { const k = o.tr; let j = 0; while (j < k.length - 2 && k[j + 1][0] <= t) j++; const a = k[j], b = k[j + 1], u = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0])) : 0; o.x = lerp(a[1], b[1], u); o.z = lerp(a[2], b[2], u); o.y = G(o.x, o.z); o.mv = u > 0 && u < 1; { const dx = b[1] - a[1], dz = b[2] - a[2]; if (dx * dx + dz * dz > 0.01) o.yaw = Math.atan2(dx, dz); else if (o.yaw === undefined) o.yaw = 0; } }
for (const a of ARROWS) { a.y0 = G(a.x0, a.z0); a.y1 = G(a.x1, a.z1) + (a.yt || 0); }
function updProps(t) {
  for (const { mesh, items, kind } of sets) { items.forEach((o, i) => { const y = o.y, s = o.s || 1; let col = WHITE, sy = s, sw = 0;
    if (kind === 'banner') { const wind = 0.05 + 0.1 * sm(10, 14, t); sw = Math.sin(t * 2.2 + o.ph) * wind; col = SIDEC[o.side]; }
    if (o.ign !== undefined && o.ign < 200) { const b = clamp((t - o.ign) / (o.burn * (kind === 'tree' ? 0.6 : kind === 'granary' ? 0.55 : 0.35))), done = clamp((t - o.ign - o.burn) / 8); if (b > 0) { _C.copy(WHITE).lerp(CHAR, b * 0.93); col = _C; } if (kind === 'tent' || kind === 'cart') sy = s * (1 - 0.65 * done); if (kind === 'granary') sy = s * (1 - 0.12 * done); if (kind === 'tower') sy = s * (1 - 0.3 * done); if (kind === 'gate') sy = s * (1 - 0.1 * clamp((t - o.ign - 12) / 6)); if (kind === 'tree') sy = s * (1 - 0.25 * done); }
    const bs = o.ign !== undefined && o.ign < 200 && (kind === 'tent' || kind === 'cart' || kind === 'granary' || kind === 'tower' || kind === 'gate') ? clamp((t - o.ign - o.burn * 0.5) / (o.burn * 0.5 + 6)) * (kind === 'granary' ? 0.35 : 1) : 0; mesh.setMatrixAt(i, matr(o.x, y - 0.05 - bs * 0.5, o.z, o.rot || 0, s, sy, bs * 0.12 * Math.sin(o.x), sw + bs * 0.15 * Math.cos(o.z))); mesh.setColorAt(i, col); });
    mesh.count = items.length; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; }
  L.ox.forEach((o, i) => { oxPos(o, t); const a = t - o.ign, b = clamp(a / 20); _C.copy(WHITE).lerp(CHAR, b * 0.9); oxMesh.setMatrixAt(i, matr(o.x, o.y + (o.mv ? Math.abs(Math.sin(t * 9 + i)) * 0.12 : 0), o.z, o.yaw, 1, 1 - 0.3 * clamp((a - o.burn) / 8), 0, o.mv ? Math.sin(t * 7 + i) * 0.04 : 0)); oxMesh.setColorAt(i, _C); const hf = Math.min(1, Math.max(0, 1 - (a - o.burn * 0.5) / (o.burn * 0.5))), hs = (a > 0 ? Math.max(0.15, hf) : 1) * 1.0; hayMesh.setMatrixAt(i, matr(o.x - Math.sin(o.yaw) * 1.5, o.y + 1.55 + (o.mv ? Math.abs(Math.sin(t * 9 + i)) * 0.1 : 0), o.z - Math.cos(o.yaw) * 1.5, o.yaw, 1, hs, PI / 2, 0)); hayMesh.setColorAt(i, _C); });
  hayMesh.count = L.ox.length; hayMesh.instanceMatrix.needsUpdate = true; hayMesh.instanceColor.needsUpdate = true;
  oxMesh.count = L.ox.length; oxMesh.instanceMatrix.needsUpdate = true; oxMesh.instanceColor.needsUpdate = true;
  HP.Run.pool.begin(); HP.Idle.pool.begin();
  L.ox.forEach((o, i) => { const tArr = o.tr[o.tr.length - 2][0], run = t - tArr; if (run > 10) return; const fx = Math.sin(o.yaw), fz = Math.cos(o.yaw), rx = Math.cos(o.yaw), rz = -Math.sin(o.yaw), moving = o.mv || run > 0;
    for (let side = -1; side <= 1; side += 2) { const lat = side * 0.75 + (run > 0 ? side * run * 1.3 : 0), fwd = 4.0 + (run > 0 ? run * 9 : 0), x = o.x + fx * fwd + rx * lat, z = o.z + fz * fwd + rz * lat, a = moving ? HP.Run : HP.Idle, off = hash(i, side + 5), rate = run > 0 ? 1.3 : 1.15,
        fr = Math.floor((((t * rate / a.dur + off) % 1) + 1) % 1 * a.n) % a.n; a.pool.add(fr, matr(x, G(x, z) + (moving ? Math.abs(Math.sin(t * 8 + i)) * 0.06 : 0), z, o.yaw + (run > 0 ? side * Math.min(0.5, run * 0.2) : 0)), WHITE); } });
  HP.Run.pool.end(); HP.Idle.pool.end();
  L.torches.forEach((o, i) => { torchMesh.setMatrixAt(i, matr(o.x, G(o.x, o.z) + o.y, o.z, 0, 1)); torchMesh.setColorAt(i, WHITE); }); torchMesh.count = L.torches.length; torchMesh.instanceMatrix.needsUpdate = true; if (torchMesh.instanceColor) torchMesh.instanceColor.needsUpdate = true;
  L.stuck.forEach((o, i) => { const on = t >= o.t0; stuckMesh.setMatrixAt(i, matr(o.x, G(o.x, o.z) + o.y, o.z, o.yaw, on ? 1 : 0.001, on ? 1 : 0.001, o.pitch, 0)); _C.setRGB(0.55, 0.42, 0.3); stuckMesh.setColorAt(i, _C); }); stuckMesh.count = L.stuck.length; stuckMesh.instanceMatrix.needsUpdate = true; if (stuckMesh.instanceColor) stuckMesh.instanceColor.needsUpdate = true;
  { const g = L.walls.find(o => o.kind === 'gate'); if (g) { const tb = g.ign, u = clamp((t - tb) / 0.38), ang = u < 1 ? 1.45 * (1 - (1 - u) * (1 - u)) : 1.45 - 0.07 * Math.sin((t - tb - 0.38) * 5) * Math.exp(-(t - tb - 0.38) * 2.2), open = t >= tb ? ang : 0, yG = g.rot, gy = G(g.x, g.z), c = Math.cos(yG), sn = Math.sin(yG), bb = clamp((t - tb) / 8);
      _C.copy(WHITE).lerp(CHAR, bb * 0.85);
      [[-4.0, 0, -open, 0], [4.0, PI, open, 1]].forEach(([hx, flip, dpsi], di) => { const wx = g.x + hx * c, wz = g.z - hx * sn; doorMesh.setMatrixAt(di, matr(wx, gy - 0.05, wz, yG + dpsi + flip, 1, 1, 0, (t > tb ? (di ? 1 : -1) * 0.05 * Math.min(1, (t - tb) * 2) : 0))); doorMesh.setColorAt(di, _C); }); doorMesh.count = 2; doorMesh.instanceMatrix.needsUpdate = true; doorMesh.instanceColor.needsUpdate = true; } }
  L.wuch.forEach((c, i) => { const k = c.tr; let j = 0; while (j < k.length - 2 && k[j + 1][0] <= t) j++; const a = k[j], b = k[j + 1], u = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0])) : 0, x = lerp(a[1], b[1], u), z = lerp(a[2], b[2], u); wuchMesh.setMatrixAt(i, matr(x, G(x, z) + (u > 0 && u < 1 ? Math.sin(t * 5 + i) * 0.04 : 0), z, c.yaw, 1)); wuchMesh.setColorAt(i, SIDEC[1]); });
  wuchMesh.count = L.wuch.length; wuchMesh.instanceMatrix.needsUpdate = true; if (wuchMesh.instanceColor) wuchMesh.instanceColor.needsUpdate = true;
  L.boats.forEach((b, i) => { const k = b.tr; let j = 0; while (j < k.length - 2 && k[j + 1][0] <= t) j++; const a = k[j], c = k[j + 1], u = c[0] > a[0] ? clamp((t - a[0]) / (c[0] - a[0])) : 0, x = lerp(a[1], c[1], u), z = lerp(a[2], c[2], u);
    boatMesh.setMatrixAt(i, matr(x, -1.2 + Math.sin(t * 1.3 + i) * 0.12, z, b.side ? PI / 2 : PI / 2 + 0.2, 1, 1, Math.sin(t * 1.1 + i) * 0.02, Math.sin(t * 0.9 + i * 2) * 0.03)); boatMesh.setColorAt(i, SIDEC[b.side]); });
  boatMesh.count = L.boats.length; boatMesh.instanceMatrix.needsUpdate = true; boatMesh.instanceColor.needsUpdate = true;
}

// ---------- nướng hoạt ảnh quân ----------
const RED = new THREE.Color(1.25, 0.5, 0.42), BLUE = new THREE.Color(0.5, 0.72, 1.3), SIDE_TINT = [RED, BLUE];
const FR = { Idle: 4, Walk: 12, Run: 12 }, HORSE_S = (() => { const b = new THREE.Box3().setFromObject(LIB.horse.scene), s = b.getSize(V3()); return 2.6 / Math.max(s.x, s.z) * 0.85; })();
const SEAT = +(Q.get('seat') || 0.9), SEATZ = +(Q.get('seatz') || -0.1);
function bakeSoldier(key, tn) { const u = { root: new THREE.Group() }; u.obj = SU.clone(LIB[key].scene); u.root.add(u.obj); scene.add(u.root); u.mx = new THREE.AnimationMixer(u.obj); const out = {};
  if (key === 'crossbow') { for (const n of ['attach-righthand', 'garment-quiver']) { const o = u.obj.getObjectByName(n); if (o) o.visible = false; } const bw = new THREE.Group(), bi = SU.clone(LIB.bow.scene); bw.add(bi); bonesOf(u.obj).Spine2.add(bw); bw.position.set(...BOW_BACK.p); bw.rotation.set(...BOW_BACK.r); bw.scale.setScalar(0.92); bi.position.copy(bowC).negate(); }
  for (const k in FR) { const c = clipOf(key, k), geos = []; for (let f = 0; f < FR[k]; f++) { poseAt(u.mx, c, c.duration * f / FR[k]); u.root.updateMatrixWorld(true); geos.push(bakeGeo([u.root], tn)); } out[k] = { geos, dur: c.duration }; }
  if (key === 'spear') out.Atk = bakeSpearAtk(tn);
  scene.remove(u.root); return out; }
function bakeCav(tn, sc = 1) { const h = { root: new THREE.Group() }; h.obj = SU.clone(LIB.horse.scene); h.obj.scale.setScalar(HORSE_S / 0.85); h.root.add(h.obj); h.mx = new THREE.AnimationMixer(h.obj);
  const r = { root: new THREE.Group() }; r.obj = SU.clone(LIB.spear.scene); r.obj.position.set(0, SEAT, SEATZ); r.obj.scale.setScalar(0.92); r.root.add(r.obj); h.root.add(r.root); scene.add(h.root); r.mx = new THREE.AnimationMixer(r.obj); const rIdle = clipOf('spear', 'Idle'), rb = bonesOf(r.obj), out = {}; r.bone = rb;
  r.obj.updateMatrixWorld(true); poseAt(r.mx, rIdle, 0.2); h.root.updateMatrixWorld(true); armLensOf(r);
  const wpR = n => rb[n].getWorldPosition(V3()), legLen = {}; for (const sd of ['Left', 'Right']) legLen[sd] = [wpR(sd + 'UpLeg').distanceTo(wpR(sd + 'Leg')), wpR(sd + 'Leg').distanceTo(wpR(sd + 'Foot'))];
  const riderLegs = () => { r.obj.updateMatrixWorld(true); const H = r.obj.worldToLocal(rb.Hips.getWorldPosition(V3())); for (const [sd, sx] of [['Left', 1], ['Right', -1]]) { const T = r.obj.localToWorld(H.clone().add(V3(sx * 0.5, -0.72, 0.1))); ikArm(rb[sd + 'UpLeg'], rb[sd + 'Leg'], rb[sd + 'Foot'], T, V3(sx * 0.35, 0.1, 1), legLen[sd][0], legLen[sd][1]); } };
  const VAR = [['Idle', 'Idle', FR.Idle, false], ['Walk', 'Walk', FR.Walk, false], ['Run', 'Run', FR.Run, false], ['RAtk', 'Run', ATK_N, true], ['RAtkI', 'Idle', ATK_N, true]];
  for (const [key, hk, n, atk] of VAR) { const c = clipOf('horse', hk), geos = []; for (let f = 0; f < n; f++) { poseAt(h.mx, c, c.duration * f / n); poseAt(r.mx, rIdle, 0.2); h.root.updateMatrixWorld(true); riderLegs(); if (atk) applySpearPose(r, spearPhase(f / n), 0.35, 0.6); h.root.updateMatrixWorld(true); geos.push(bakeGeo([h.root], tn)); } out[key] = { geos, dur: c.duration }; }
  scene.remove(h.root); return out; }

// ---------- cung thủ: cung thật, kéo dây, lắp tên lửa, thả (IK hai tay) ----------
LIB.bow.scene.traverse(m => { if (!m.isMesh) return; const g = m.geometry, pos = g.attributes.position; if (!g.index) return; const ix = g.index.array, keep = [], col = g.attributes.color;   // bỏ dây tĩnh của mô hình cung (sẽ vẽ dây động)
  for (let i = 0; i < ix.length; i += 3) { let str = true, lo = true, hi = true; for (let k = 0; k < 3; k++) { const v = ix[i + k], y = pos.getY(v); if (!col || col.getZ(v) <= col.getX(v)) str = false; if (y >= 0.2) lo = false; if (y <= 1.25) hi = false; } if (lo || hi) str = false; if (!str) keep.push(ix[i], ix[i + 1], ix[i + 2]); }
  g.setIndex(keep); });
const bowGeos = []; LIB.bow.scene.traverse(m => { if (m.isMesh) bowGeos.push([m.geometry, m.geometry.attributes.position.array.slice()]); });
function bendBow(b) { for (const [g, o] of bowGeos) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const y = o[i + 1], dy = Math.abs(y - GRIP_Y), Lh = y > GRIP_Y ? BOW_TOP - GRIP_Y : GRIP_Y; let x = o[i], yy = y; if (dy > 0.15) { const w = ((dy - 0.15) / (Lh - 0.15)) ** 2; x += b * w; yy -= Math.sign(y - GRIP_Y) * b * 0.25 * w; } a[i] = x; a[i + 1] = yy; a[i + 2] = o[i + 2]; } g.attributes.position.needsUpdate = true; } }
const GRIP_Y = 0.68, BOW_TOP = 1.454, TIP_X = 0.115, BOW_S = 0.96, BOW_BACK = { p: [0, -0.3, -0.2], r: [0, PI, 0.9] }, bowC = new THREE.Box3().setFromObject(LIB.bow.scene).getCenter(new THREE.Vector3());
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _p1 = V3(), _p2 = V3(), _p3 = V3(), _p4 = V3(), _mm = new THREE.Matrix4(), UPV = V3(0, 1, 0);
function setWorldQuat(bone, q) { bone.parent.getWorldQuaternion(_qa); bone.quaternion.copy(_qa.invert().multiply(q)); bone.updateMatrixWorld(true); }
const basisQuat = (c1, c2, c3) => { _mm.makeBasis(c1, c2, c3); return new THREE.Quaternion().setFromRotationMatrix(_mm); };
function ikArm(upper, lower, hand, target, pole, l1, l2) {
  const S = upper.getWorldPosition(_p1.clone()), E0 = lower.getWorldPosition(_p2.clone()), to = target.clone().sub(S); let d = to.length(); const u = to.divideScalar(d || 1);
  d = clamp(d, Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.998); const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const pv = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))); if (pv.lengthSq() < 1e-6) pv.set(0, -1, 0); pv.normalize();
  const E = S.clone().addScaledVector(u, a).addScaledVector(pv, h), T = S.clone().addScaledVector(u, d);
  let q = new THREE.Quaternion().setFromUnitVectors(E0.sub(S).normalize(), E.clone().sub(S).normalize()); upper.getWorldQuaternion(_qb); setWorldQuat(upper, q.multiply(_qb));
  const E1 = lower.getWorldPosition(_p3.clone()), H1 = hand.getWorldPosition(_p4.clone()); q = new THREE.Quaternion().setFromUnitVectors(H1.sub(E1).normalize(), T.clone().sub(E1).normalize()); lower.getWorldQuaternion(_qb); setWorldQuat(lower, q.multiply(_qb));
}
const bonesOf = o => { const b = {}; o.traverse(x => { if (x.isBone) b[x.name] = x; }); return b; };
function colBox(parts, w, h, d, pos, col, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); g.translate(...pos); g.deleteAttribute('uv'); const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(g.index ? g.toNonIndexed() : g); }
const ARROW_L = 0.85, ARROW_GEO = (() => { const p = []; colBox(p, 0.02, 0.02, 0.80, [0, 0, 0.40], 0x7a5532); colBox(p, 0.03, 0.012, 0.05, [0, 0, 0.825], 0xff9a30); colBox(p, 0.004, 0.046, 0.12, [0, 0, 0.075], 0xf6f0e0); colBox(p, 0.004, 0.046, 0.12, [0, 0, 0.075], 0xf6f0e0, PI / 2); return mergeGeometries(p); })();
const arrowMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), strMat = new THREE.MeshStandardMaterial({ color: 0xcfc6ae, roughness: 0.8 });
// 14 khung: 0-9 nâng cung và kéo dây (có tên), 10 thả, 11 theo đà, 12-13 hạ cung
const AIM_N = 14, AIM_EL = 0.7, aimSpec = i => { const sm1 = u => u * u * (3 - 2 * u); if (i <= 9) return { el: lerp(-0.2, AIM_EL, sm1(clamp(i / 4))), draw: sm1(clamp((i - 1) / 8)), arrow: true, slip: 0 }; if (i === 10) return { el: AIM_EL, draw: 0, arrow: false, slip: 0.1 }; if (i === 11) return { el: AIM_EL * 0.9, draw: 0, arrow: false, slip: 0.16 }; return { el: i === 12 ? 0.35 : 0.0, draw: 0, arrow: false, slip: 0.1 }; };
function bakeAim(tn) {
  const u = { root: new THREE.Group() }; u.obj = SU.clone(LIB.crossbow.scene); u.root.add(u.obj); scene.add(u.root); u.mx = new THREE.AnimationMixer(u.obj); u.bone = bonesOf(u.obj);
  for (const n of ['attach-righthand', 'garment-quiver']) { const o = u.obj.getObjectByName(n); if (o) o.visible = false; }
  const idle = clipOf('crossbow', 'Idle'); poseAt(u.mx, idle, 0.3); u.root.rotation.set(0, -PI / 2, 0); u.root.updateMatrixWorld(true);
  const wp = n => u.bone[n].getWorldPosition(V3()); u.lenL = [wp('LeftArm').distanceTo(wp('LeftForeArm')), wp('LeftForeArm').distanceTo(wp('LeftHand'))]; u.lenR = [wp('RightArm').distanceTo(wp('RightForeArm')), wp('RightForeArm').distanceTo(wp('RightHand'))];
  const hn = u.bone.Head.getWorldQuaternion(new THREE.Quaternion()), nn = u.bone.Neck.getWorldQuaternion(new THREE.Quaternion());
  const bowG = new THREE.Group(), bowIn = SU.clone(LIB.bow.scene); bowG.add(bowIn); bowIn.position.set(0, -GRIP_Y, 0); bowG.scale.setScalar(BOW_S); scene.add(bowG);
  const seg = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1, 4), strMat); scene.add(m); return m; }, s1 = seg(), s2 = seg(), arr = new THREE.Mesh(ARROW_GEO, arrowMat); scene.add(arr);
  const segTo = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(1e-4, a.distanceTo(b)), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); m.updateMatrixWorld(true); };
  const geos = [], tips = [];
  for (let f = 0; f < AIM_N; f++) { const S = aimSpec(f); poseAt(u.mx, idle, 0.3); u.root.updateMatrixWorld(true);
    setWorldQuat(u.bone.Neck, new THREE.Quaternion().setFromAxisAngle(UPV, PI / 2 * 0.4).multiply(nn)); setWorldQuat(u.bone.Head, new THREE.Quaternion().setFromAxisAngle(UPV, PI / 2).multiply(hn)); u.obj.updateMatrixWorld(true);
    const F = V3(0, Math.sin(S.el), Math.cos(S.el)), H = wp('Head'), anchor = H.clone().add(V3(-0.07, -0.07, 0.02)), WL = anchor.clone().addScaledVector(F, 0.66 - 0.04 * (1 - S.draw));
    const N = WL.clone().addScaledVector(F, -0.17).lerp(anchor, S.draw).addScaledVector(F, -S.slip);
    ikArm(u.bone.LeftArm, u.bone.LeftForeArm, u.bone.LeftHand, WL, V3(0.4, -0.3, 0.2), u.lenL[0], u.lenL[1]); ikArm(u.bone.RightArm, u.bone.RightForeArm, u.bone.RightHand, N, V3(-0.2, 0.25, -1), u.lenR[0], u.lenR[1]); u.obj.updateMatrixWorld(true);
    const top = UPV.clone().addScaledVector(F, -UPV.dot(F)).normalize(), c1 = F.clone().negate(), bq = basisQuat(c1, top, new THREE.Vector3().crossVectors(c1, top)); bowG.position.copy(WL); bowG.quaternion.copy(bq); bowG.updateMatrixWorld(true);
    const Lw = v => WL.clone().add(v.clone().multiplyScalar(BOW_S).applyQuaternion(bq)), bb = S.draw * 0.13; bendBow(bb); const tA = Lw(V3(TIP_X + bb, BOW_TOP - GRIP_Y - bb * 0.25, 0)), tB = Lw(V3(TIP_X + bb, -GRIP_Y + bb * 0.25, 0)); segTo(s1, tA, N); segTo(s2, N, tB);
    arr.visible = S.arrow; if (S.arrow) { arr.position.copy(N); arr.quaternion.setFromUnitVectors(V3(0, 0, 1), F); arr.updateMatrixWorld(true); tips.push(N.clone().addScaledVector(F, ARROW_L).toArray()); } else tips.push(null);
    geos.push(bakeGeo([u.root, bowG, s1, s2, arr], tn)); }
  bendBow(0); scene.remove(u.root, bowG, s1, s2, arr); return { geos, tips };
}

// ---------- đâm giáo: thủ thế -> giương -> đâm -> thu về (IK hai tay, khiên tay trái) ----------
const dirFromYP = (yaw, pitch) => V3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)), easeS = u => u * u * (3 - 2 * u);
const spearQuat = F => { const side = new THREE.Vector3().crossVectors(UPV, F).normalize().multiplyScalar(-1), c3 = F.clone(), c2 = new THREE.Vector3().crossVectors(c3, side); return basisQuat(side, c2, c3); };
const shieldQuat = N => { const c2 = N.clone().normalize(), c3 = UPV.clone().addScaledVector(c2, -UPV.dot(c2)).normalize(), c1 = new THREE.Vector3().crossVectors(c2, c3); return basisQuat(c1, c2, c3); };
const SKEY = { guard: { R: [-0.16, 1.04, 0.22], yaw: 0.10, pit: 0.14, L: [0.22, 1.16, 0.34], N: [0.15, 0.1, 1], twist: -0.35, lean: 0.05 }, windup: { R: [-0.14, 1.12, -0.02], yaw: 0.05, pit: 0.10, L: [0.20, 1.20, 0.40], N: [0.1, 0.1, 1], twist: -0.55, lean: -0.06 }, thrust: { R: [-0.10, 1.22, 0.50], yaw: 0.0, pit: 0.0, L: [0.22, 1.12, 0.28], N: [0.3, 0.1, 1], twist: 0.10, lean: 0.28 } };
const SRES = {}; for (const k in SKEY) { const K = SKEY[k]; SRES[k] = { R: V3(...K.R), q: spearQuat(dirFromYP(K.yaw, K.pit)), L: V3(...K.L), Lq: shieldQuat(V3(...K.N).normalize()), twist: K.twist, lean: K.lean }; }
const spMix = (a, b, u) => ({ R: a.R.clone().lerp(b.R, u), q: a.q.clone().slerp(b.q, u), L: a.L.clone().lerp(b.L, u), Lq: a.Lq.clone().slerp(b.Lq, u), twist: lerp(a.twist, b.twist, u), lean: lerp(a.lean, b.lean, u) });
function spearPhase(ph) { if (ph < 0.3) return spMix(SRES.guard, SRES.windup, easeS(ph / 0.3)); if (ph < 0.45) return spMix(SRES.windup, SRES.thrust, (ph - 0.3) / 0.15); if (ph < 0.6) return SRES.thrust; return spMix(SRES.thrust, SRES.guard, easeS((ph - 0.6) / 0.4)); }
function applySpearPose(u, P, tw = 1, ln = 1) {
  const b = u.bone; for (const n of ['Spine', 'Spine1', 'Spine2']) b[n].quaternion.multiply(_qa.setFromEuler(new THREE.Euler(P.lean * ln / 3, P.twist * tw / 3, 0, 'YXZ'))); u.obj.updateMatrixWorld(true);
  const rq = u.obj.getWorldQuaternion(new THREE.Quaternion()), W = p => u.obj.localToWorld(p.clone()), Wd = d => d.clone().applyQuaternion(rq);
  ikArm(b.RightArm, b.RightForeArm, b.RightHand, W(P.R), Wd(V3(-0.6, -1, -0.2)), u.lenR[0], u.lenR[1]); setWorldQuat(b.RightHand, rq.clone().multiply(P.q));
  ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, W(P.L), Wd(V3(0.6, -1, -0.2)), u.lenL[0], u.lenL[1]); setWorldQuat(b.LeftHand, rq.clone().multiply(P.Lq)); u.obj.updateMatrixWorld(true);
}
function armLensOf(u) { u.obj.updateMatrixWorld(true); const wp = n => u.bone[n].getWorldPosition(V3()); u.lenL = [wp('LeftArm').distanceTo(wp('LeftForeArm')), wp('LeftForeArm').distanceTo(wp('LeftHand'))]; u.lenR = [wp('RightArm').distanceTo(wp('RightForeArm')), wp('RightForeArm').distanceTo(wp('RightHand'))]; }
const ATK_N = 12;
function bakeSpearAtk(tn) { const u = { root: new THREE.Group() }; u.obj = SU.clone(LIB.spear.scene); u.root.add(u.obj); scene.add(u.root); u.mx = new THREE.AnimationMixer(u.obj); u.bone = bonesOf(u.obj); const idle = clipOf('spear', 'Idle'); poseAt(u.mx, idle, 0.2); armLensOf(u); const geos = [];
  for (let f = 0; f < ATK_N; f++) { poseAt(u.mx, idle, 0.2); u.root.updateMatrixWorld(true); applySpearPose(u, spearPhase(f / ATK_N)); geos.push(bakeGeo([u.root], tn)); } scene.remove(u.root); return { geos, dur: 1 }; }

// ---------- lính đánh trống: hai tay đánh dùi luân phiên ----------
function bakeDrummer(tn) { const u = { root: new THREE.Group() }; u.obj = SU.clone(LIB.crossbow.scene); u.root.add(u.obj); scene.add(u.root); u.mx = new THREE.AnimationMixer(u.obj); u.bone = bonesOf(u.obj);
  for (const n of ['attach-righthand', 'garment-quiver']) { const o = u.obj.getObjectByName(n); if (o) o.visible = false; }
  const idle = clipOf('crossbow', 'Idle'); poseAt(u.mx, idle, 0.2); armLensOf(u);
  const stick = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 5), new THREE.MeshStandardMaterial({ color: 0x7a5a34 })); scene.add(m); return m; }, sR = stick(), sL = stick(), wp = n => u.bone[n].getWorldPosition(V3());
  const gI = [], gD = []; u.root.updateMatrixWorld(true); gI.push(bakeGeo([u.root], tn)); const N = 8;
  for (let f = 0; f < N; f++) { poseAt(u.mx, idle, 0.2); u.root.updateMatrixWorld(true); const ph = f / N * 2 * PI;
    ikArm(u.bone.RightArm, u.bone.RightForeArm, u.bone.RightHand, V3(-0.2, 1.3 + 0.22 * Math.sin(ph), 0.5), V3(-0.5, -0.6, -0.2), u.lenR[0], u.lenR[1]); ikArm(u.bone.LeftArm, u.bone.LeftForeArm, u.bone.LeftHand, V3(0.2, 1.3 + 0.22 * Math.sin(ph + PI), 0.5), V3(0.5, -0.6, -0.2), u.lenL[0], u.lenL[1]); u.obj.updateMatrixWorld(true);
    const dir = V3(0, -0.28, 1).normalize(); for (const [m, h] of [[sR, 'RightHand'], [sL, 'LeftHand']]) { m.position.copy(wp(h)).addScaledVector(dir, 0.2); m.quaternion.setFromUnitVectors(V3(0, 1, 0), dir); m.updateMatrixWorld(true); }
    gD.push(bakeGeo([u.root, sR, sL], tn)); }
  scene.remove(u.root, sR, sL); return { Idle: { geos: gI, dur: 1 }, Drum: { geos: gD, dur: 0.55 } }; }

function bakeHorseOnly() { const h = { root: new THREE.Group() }; h.obj = SU.clone(LIB.horse.scene); h.obj.scale.setScalar(HORSE_S / 0.85); h.root.add(h.obj); scene.add(h.root); h.mx = new THREE.AnimationMixer(h.obj); const out = {};
  for (const k of ['Idle', 'Run']) { const c = clipOf('horse', k), geos = []; for (let f = 0; f < FR[k]; f++) { poseAt(h.mx, c, c.duration * f / FR[k]); h.root.updateMatrixWorld(true); geos.push(bakeGeo([h.root], null)); } out[k] = { pool: new Pool(geos, L.ox.length * 2 + 2), dur: c.duration, n: geos.length }; }
  scene.remove(h.root); return out; }
say('nướng tư thế…'); await new Promise(r => setTimeout(r, 30));
const HP = bakeHorseOnly();
const cnt = (s, t) => U.filter(u => u.side === s && u.type === t).length, POOLS = [0, 1].map(s => { const sp = bakeSoldier('spear', SIDE_TINT[s]), ar = bakeSoldier('crossbow', SIDE_TINT[s]), cv = bakeCav(SIDE_TINT[s]), mk = (set, n) => { const o = {}; for (const k in set) o[k] = { pool: new Pool(set[k].geos, n + 2), dur: set[k].dur, n: set[k].geos.length }; return o; };
  const ai = bakeAim(SIDE_TINT[s]), bowSet = mk(ar, cnt(s, 'bow')); bowSet.Aim = { pool: new Pool(ai.geos, cnt(s, 'bow') + 2), dur: 1, n: AIM_N, tips: ai.tips };
  return { spear: mk(sp, cnt(s, 'spear')), bow: bowSet, cav: mk(cv, cnt(s, 'cav')), drum: mk(bakeDrummer(SIDE_TINT[s]), cnt(s, 'drum') + 1) }; });
const GOLD = new THREE.Color(1.7, 1.25, 0.35), SILV = new THREE.Color(1.05, 1.1, 1.5), HMAP = { luxun: 'wu', zhuran: 'wu', liubei: 'shu', fudong: 'shuSpear' };
const mkP = (set, n) => { const o = {}; for (const k in set) o[k] = { pool: new Pool(set[k].geos, n), dur: set[k].dur, n: set[k].geos.length }; return o; };
const HSETS = { wu: mkP(bakeCav(SILV), 4), shu: mkP(bakeCav(GOLD), 3), shuSpear: mkP(bakeSoldier('spear', GOLD), 3) }, HBANC = { luxun: [0.6, 0.85, 1.5], zhuran: [0.4, 0.7, 1.4], liubei: [1.5, 1.25, 0.4], fudong: [1.4, 0.4, 0.35] };
const heroList = U.filter(u => u.hero), heroBan = mkInst(P.banner, Math.max(1, heroList.length));
const ALLP = [...Object.values(HSETS).flatMap(o => Object.values(o).map(x => x.pool)), ...POOLS.flatMap(p => Object.values(p).flatMap(o => Object.values(o).map(x => x.pool)))];

// ---------- hạt: lửa / khói / tàn / tên lửa ----------
const spriteMat = (additive, depthWrite = false) => new THREE.ShaderMaterial({ transparent: true, depthWrite, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { sc: { value: 1 } },
  vertexShader: 'attribute float size;attribute vec4 color4;varying vec4 c;uniform float sc;void main(){c=color4;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(size*sc/-mv.z,0.,96.);gl_Position=projectionMatrix*mv;}',
  fragmentShader: 'varying vec4 c;void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;if(r>1.)discard;float a=pow(1.-r,1.6);gl_FragColor=vec4(c.rgb,c.a*a);}' });
function mkPts(n, additive) { const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), sz = new Float32Array(n), col = new Float32Array(n * 4); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('size', new THREE.BufferAttribute(sz, 1).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color4', new THREE.BufferAttribute(col, 4).setUsage(THREE.DynamicDrawUsage));
  const m = new THREE.Points(g, spriteMat(additive)); m.frustumCulled = false; scene.add(m); return { m, g, pos, sz, col, n, k: 0, begin() { this.k = 0; }, add(x, y, z, s, r, gg, b, a) { if (this.k >= this.n) return; const i = this.k++; this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z; this.sz[i] = s; this.col.set([r, gg, b, a], i * 4); }, end() { this.g.setDrawRange(0, this.k); for (const a of ['position', 'size', 'color4']) this.g.attributes[a].needsUpdate = true; } }; }
const FL = mkPts(34000, true), SMK = mkPts(16000, false), EMB = mkPts(7000, true), ARW = mkPts(3000, true);
const arrowLines = (() => { const g = new THREE.BufferGeometry(), n = 700, pos = new Float32Array(n * 6); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xd8c8a0, transparent: true, opacity: 0.8 })); m.frustumCulled = false; scene.add(m); return { m, g, pos, n, k: 0 }; })();
const burnList = [];
function structFire(o, t, a, env, I, gale, seed) {
  if (o.h === 4.5 && env > 0.05) { const hx = o.x - Math.sin(o.yaw) * 1.5, hz = o.z - Math.cos(o.yaw) * 1.5, hy = o.y + 1.6, pw = clamp(a / 2.2);
    for (let j = 0; j < 18; j++) { const ph = (t * (1.6 + hash(seed, j)) + hash(seed + 3, j)) % 1, lat = (hash(seed, j + 20) - 0.5) * 3.2, lon = (hash(seed, j + 30) - 0.5) * 3.6, dx = -Math.sin(o.yaw) * 3.5 * ph, dz = -Math.cos(o.yaw) * 3.5 * ph;
      FL.add(hx + Math.cos(o.yaw) * lat + Math.sin(o.yaw) * lon + dx, hy + 0.5 + ph * (3.6 + 2.2 * hash(seed, j + 40)) * pw, hz - Math.sin(o.yaw) * lat + Math.cos(o.yaw) * lon + dz, (3.6 + 3.4 * hash(seed, j + 50)) * (1 - ph * 0.6) * pw, 1, lerp(0.8, 0.2, ph), lerp(0.35, 0.03, ph), (1 - ph) * 0.9 * pw); }
    FL.add(hx, hy + 1.2, hz, 9 * pw, 1, 0.5, 0.1, 0.35 * pw); }
  const R = o.r * 0.8, n = Math.round(Math.min(18, Math.max(8, 11 * R / 2.2))), boost = o.cart ? 1.35 : o.h === 4.5 ? 2.3 : 1, fl = 0.85 + 0.15 * Math.sin(t * 11 + seed);
  if (env > 0.05) {
    for (let j = 0; j < n; j++) { const ph = (t * (1.1 + 0.9 * hash(seed, j)) + hash(seed + 5, j)) % 1, ang = hash(seed, j + 20) * 6.283, rad = Math.sqrt(hash(seed, j + 21)) * R, H = o.h * (0.8 + 1.2 * hash(seed, j + 9)) * env * boost,
        x = o.x + Math.cos(ang) * rad + WIND[0] * ph * H * 0.35 * gale, z = o.z + Math.sin(ang) * rad + WIND[1] * ph * H * 0.35 * gale, sway = Math.sin(t * 6 + j * 2 + seed) * 0.3 * ph;
      FL.add(x + sway, o.y + o.h * 0.95 + ph * H, z, (3.4 + 3.6 * hash(seed, j + 40)) * (1 - ph * 0.65) * env * boost, 1, lerp(0.7, 0.16, ph), lerp(0.28, 0.02, ph), (1 - ph) * 0.5 * env); }
    FL.add(o.x, o.y + o.h * 0.9, o.z, R * 3.2 * env * fl, 1, 0.4, 0.08, 0.16 * env); }
  else if (a > o.burn) FL.add(o.x, o.y + 0.7, o.z, R * 2.6, 1, 0.28, 0.05, 0.25 * I); // than hồng âm ỉ sau khi cháy hết
  for (let j = 0; j < 3; j++) { const life = 6, ph = ((t / life) * (0.8 + 0.4 * hash(seed, j + 50)) + hash(seed + 9, j)) % 1, y = o.h * 0.8 + ph * (38 + 40 * gale / 3), d = ph * life * gale * 1.7;
    SMK.add(o.x + WIND[0] * d + (hash(seed, j + 60) - 0.5) * R, o.y + y, o.z + WIND[1] * d + (hash(seed, j + 70) - 0.5) * R, (9 + ph * 30) * (0.5 + 0.5 * I), 0.12, 0.105, 0.1, (1 - ph) * 0.62 * I); }
  if (o.cart && a >= 0 && a < 1.8) { // xe lương bắt lửa: nổ bùng, tia lửa bắn tung
    if (a < 0.5) FL.add(o.x, o.y + 2, o.z, 26 * (1 - a / 0.5), 1, 0.85, 0.45, 0.9 * (1 - a / 0.5));
    for (let j = 0; j < 16; j++) { const ang = hash(seed, j + 80) * 6.283, sp = 5 + 9 * hash(seed, j + 81), vy = 7 + 9 * hash(seed, j + 82), al = 1 - a / 1.8;
      EMB.add(o.x + Math.cos(ang) * sp * a, o.y + 1.2 + vy * a - 4.9 * a * a, o.z + Math.sin(ang) * sp * a, 1.6 * al + 0.5, 1, 0.75 - 0.4 * a / 1.8, 0.25, al); } }
}
function gateBurst(o, t) { const a = t - o.ign; if (a < 0 || a > 1.7) return; const gy = o.y;
  if (a < 0.45) FL.add(o.x + 1.5, gy + 3, o.z, 34 * (1 - a / 0.45), 1, 0.8, 0.4, 0.95 * (1 - a / 0.45));
  for (let j = 0; j < 46; j++) { const h1 = hash(j, 91), h2 = hash(j, 92), h3 = hash(j, 93), ang = (h1 - 0.5) * 2.4, sp = 4 + 11 * h2, vy = 3 + 9 * h3, al = 1 - a / 1.7;
    EMB.add(o.x + Math.cos(ang) * sp * a + 0.5, gy + 1.2 + vy * a - 4.9 * a * a, o.z + Math.sin(ang) * sp * a * 1.2 + (h1 - 0.5) * 6, 1.3 + h3 * 1.2, 1, 0.55 + 0.2 * h2, 0.22, al * 0.95); } }
function updFire(t, gale) {
  burnList.length = 0; FL.begin(); SMK.begin(); EMB.begin();
  for (const o of flam) { const a = t - o.ign; if (a < 0 || a > o.burn + 30) continue; const env = a < 3 ? a / 3 : a < o.burn ? 1 : Math.max(0.0, 1 - (a - o.burn) / 8), smol = a > o.burn ? clamp(1 - (a - o.burn) / 30) * 0.35 : 0, I = Math.max(env, smol), big = o.kind !== undefined ? 1.2 : 1;
    if (env > 0.05) burnList.push(o);
    const seed = (o.x * 7.1 + o.z * 3.3) | 0; if (o.kind === 'gate') gateBurst(o, t); if (o.struct) { structFire(o, t, a, env, I, gale, seed); continue; } const nF = env > 0.05 ? 3 : 0;
    for (let j = 0; j < nF; j++) { const ph = (t * (0.9 + 0.5 * hash(seed, j)) + hash(seed + 5, j)) % 1, H = o.h * (0.3 + 0.3 * hash(seed, j + 9)) * env, x = o.x + (hash(seed, j + 20) - 0.5) * (o.kind !== undefined ? 4 : 3.4) + WIND[0] * ph * 2.5 * gale, z = o.z + (hash(seed, j + 30) - 0.5) * (o.kind !== undefined ? 4 : 3.4) + WIND[1] * ph * 2.5 * gale;
      FL.add(x, o.y + 0.8 + ph * H, z, (2.6 + 2.6 * hash(seed, j + 40)) * (1 - ph * 0.7) * env * big, 1, lerp(0.95, 0.25, ph), lerp(0.65, 0.04, ph), (1 - ph) * 0.7 * env); }
    for (let j = 0, nS = o.kind !== undefined ? (seed % 3 === 0 ? 2 : 0) : 3; j < nS; j++) { const life = 5, ph = ((t / life) * (0.8 + 0.4 * hash(seed, j + 50)) + hash(seed + 9, j)) % 1, y = o.h * 0.6 + ph * (30 + 40 * gale / 3), d = ph * life * gale * 1.6;
      SMK.add(o.x + WIND[0] * d + (hash(seed, j + 60) - 0.5) * 3, o.y + y, o.z + WIND[1] * d + (hash(seed, j + 70) - 0.5) * 3, (6 + ph * 22) * (0.6 + 0.4 * I), 0.16, 0.14, 0.13, (1 - ph) * 0.5 * I); } }
  const nb = burnList.length; if (nb) for (let i = 0; i < 2400; i++) { const o = burnList[(i * 7919) % nb], age = (t * 0.3 + hash(i, 3)) % 1, life = 7, d = age * life * gale; if (!o) continue;
    EMB.add(o.x + WIND[0] * d * 1.4 + Math.sin(t * 1.3 + i) * 3, o.y + 2 + age * (20 + 40 * hash(i, 5)), o.z + WIND[1] * d * 1.4 + Math.cos(t * 1.1 + i * 2) * 3, 1.0 + hash(i, 8) * 1.2, 1, 0.55, 0.15, (1 - age) * (0.5 + 0.5 * Math.sin(t * 9 + i))); }
  for (let i = 0; i < L.torches.length; i++) { const o = L.torches[i], fl = (0.75 + 0.25 * Math.sin(t * 13 + i * 2.3) + 0.12 * Math.sin(t * 29 + i)) * (ENV ? sm(2.6 + (i % 7) * 0.06, 3.2 + (i % 7) * 0.06, t) : 1); if (fl < 0.02) continue; FL.add(o.x + Math.sin(t * 7 + i) * 0.06, G(o.x, o.z) + o.y + 2.85, o.z, 1.6 * fl + 0.6, 1, 0.66, 0.2, 0.95); FL.add(o.x, G(o.x, o.z) + o.y + 2.9, o.z, 6 * fl, 1, 0.45, 0.1, 0.16); }
  FL.end(); SMK.end(); EMB.end();
  // đèn điểm theo cụm trại
  PL.forEach((l, i) => { const c = [AN.C1, AN.C2, AN.C3, AN.C4, AN.C5, AN.C6][i]; let s = 0; for (const o of burnList) if (Math.abs(o.x - c[0]) < 70) s++; l.intensity = Math.min(1, s / 12) * (300 + 50 * Math.sin(t * 7 + i * 3) + 25 * Math.sin(t * 13.7 + i)); });
  return nb;
}
const arrowOrder = ARROWS.slice().sort((a, b) => a.t0 - b.t0);
function updArrows(t) { const ln = arrowLines; ln.k = 0;
  for (const a of arrowOrder) { if (a.t0 > t) break; const u = (t - a.t0) / a.dur; if (u < 0 || u > 1) continue;
    const at = w => { const x = lerp(a.x0, a.x1, w), z = lerp(a.z0, a.z1, w); return [x, lerp(a.y0, a.y1, w) + 1.6 + 4 * a.h * w * (1 - w), z]; }, p = at(u);
    if (a.fire) { for (let k = 0; k < 10; k++) { const q = at(Math.max(0, u - k * 0.016)); ARW.add(q[0], q[1], q[2], k ? 3.4 - k * 0.28 : 5, 1, 0.6 - k * 0.05, 0.14, 1 - k * 0.1); } }
    else if (ln.k < ln.n) { const q = at(Math.max(0, u - 0.03)), i = ln.k++ * 6; ln.pos.set([p[0], p[1], p[2], q[0], q[1], q[2]], i); } }
  ln.g.setDrawRange(0, ln.k * 2); ln.g.attributes.position.needsUpdate = true; }

// ---------- quân ----------
const hash01 = id => hash(id, 7);
function lastMoveYaw(u, i) { const k = u.tr; for (let j = Math.min(i, k.length - 2); j >= 0; j--) { const dx = k[j + 1][1] - k[j][1], dz = k[j + 1][2] - k[j][2]; if (dx * dx + dz * dz > 0.01 && k[j + 1][0] > k[j][0]) return Math.atan2(dx, dz); } return undefined; }
function sample(u, t) { const k = u.tr; let i = 0, lo = 0, hi = k.length - 2; if (hi < 0) hi = 0; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (k[m][0] <= t) lo = m; else hi = m - 1; } i = lo; const a = k[i], b = k[Math.min(i + 1, k.length - 1)], d = b[0] - a[0], w = d > 0 ? clamp((t - a[0]) / d) : 0;
  return { i, face: a[4], x: lerp(a[1], b[1], w), z: lerp(a[2], b[2], w), st: a[3], vx: d > 0 ? (b[1] - a[1]) / d : 0, vz: d > 0 ? (b[2] - a[2]) / d : 0, t0: a[0] }; }
const SHU = $('cs'), WUE = $('cw');
function updUnits(t) { for (const p of ALLP) p.begin(); const col = WHITE; let sa = 0, wa = 0;
  for (const u of U) { const dead = t >= u.dead, s = sample(u, dead ? u.dead : t), P = u.hero ? HSETS[HMAP[u.hero]] : POOLS[u.side][u.type], hs = u.hero ? 1.18 : 1, off = hash01(u.id), y = G(s.x, s.z) + (u.elev ? u.elev * (dead ? Math.max(0, 1 - Math.min(1, Math.max(0, (t - u.dead) / 1.15)) ** 2) : 1) : 0), sp = Math.hypot(s.vx, s.vz);
    if (!dead) u.side ? wa++ : sa++;
    let yaw; if (sp > 0.3) yaw = Math.atan2(s.vx, s.vz); else if (s.face !== undefined) yaw = s.face; else { const m = lastMoveYaw(u, s.i); yaw = m !== undefined ? m : u.face; }
    // quay thân mượt (yaw ghi nhớ theo hướng đi gần nhất)
    let anim = 'Idle', rate = 1, lunge = 0, pitch = 0, lift = 0, roll = 0, st = dead ? ST.DEAD : s.st;
    if (st === ST.WALK) { anim = 'Walk'; rate = clamp(sp / (u.type === 'cav' ? 3.5 : 1.8), 0.6, 1.6); } else if (st === ST.RUN) { anim = 'Run'; rate = clamp(sp / (u.type === 'cav' ? 11.5 : 5.5), 0.6, 1.5); }
    else if (st === ST.ATK) { if (u.type === 'spear') anim = 'Atk'; else if (u.type === 'cav') { anim = sp > 1.5 ? 'RAtk' : 'RAtkI'; rate = sp > 1.5 ? clamp(sp / 11.5, 0.7, 1.4) : 1; } else if (u.type === 'drum') anim = 'Drum'; }
    else if (st === ST.AIM) { pitch = 0; }
    let aimF = -1; if (u.type === 'bow' && !dead && u.vols && (st === ST.AIM || st === ST.ATK)) { for (const vt of u.vols) { const dt = t - vt; if (dt >= -1.8 && dt < 0.7) { aimF = dt < 0 ? Math.min(9, Math.floor((dt + 1.8) / 1.8 * 10)) : dt < 0.1 ? 10 : dt < 0.3 ? 11 : dt < 0.5 ? 12 : 13; break; } } if (aimF < 0) aimF = 0; anim = 'Aim'; }
    let mat;
    if (dead) { const k = clamp((t - u.dead) / 0.7), kk = k * k * (3 - 2 * k); if (u.type === 'cav') mat = matr(s.x, y - 0.1 * kk, s.z, yaw, 1, 1, 0, kk * 1.45); else if (u.elev) { const a = clamp((t - u.dead) / 1.3), out = 4.2 * Math.min(1, a * 1.3); mat = matr(s.x + out, y, s.z - out * 0.15, yaw, 1, 1, -Math.min(1, a * 2.2) * 1.5, Math.sin(a * 2.6) * 0.5); } else mat = matr(s.x, y + 0.12 * kk, s.z, yaw, 1, 1, -kk * 1.5 - 0.0, 0); anim = 'Idle'; }
    else mat = matr(s.x, y + lift, s.z, yaw, hs, hs, pitch, roll);
    const oo = P[anim], atkSpd = anim === 'Atk' ? 1.1 : anim === 'RAtkI' ? 0.9 : 1, fr = aimF >= 0 ? aimF : dead ? 0 : (anim === 'Atk' || anim === 'RAtkI') ? Math.floor((((t * atkSpd + off) % 1) + 1) % 1 * oo.n) % oo.n : Math.floor((((t * rate / oo.dur + off) % 1) + 1) % 1 * oo.n) % oo.n;
    let c = col; if (dead) { const k = clamp((t - u.dead) / 6); _C.setRGB(1 - 0.55 * k, 1 - 0.55 * k, 1 - 0.55 * k); c = _C; } else { const bt = t - fireT(s.x, s.z); if (u.side === 0 && bt > 0 && bt < 6 && ST.RUN === st) { _C.setRGB(1, 0.75, 0.6); c = _C; } }
    if (u.torchT && !dead && t >= u.torchT[0] && t < u.torchT[1]) ARW.add(s.x + Math.sin(yaw + 0.9) * 0.55, y + 1.75, s.z + Math.cos(yaw + 0.9) * 0.55, 2.4 + Math.sin(t * 14 + u.id) * 0.5, 1, 0.55, 0.12, 0.95);
    if (aimF >= 0 && oo.tips[aimF]) { const tp = oo.tips[aimF], cy = Math.cos(yaw), sy = Math.sin(yaw); ARW.add(s.x + tp[0] * cy + tp[2] * sy, y + tp[1], s.z - tp[0] * sy + tp[2] * cy, 2.0 + Math.sin(t * 30 + u.id) * 0.4, 1, 0.55, 0.12, 0.9); }
    if (u.hero) { const hi = heroList.indexOf(u); heroBan.setMatrixAt(hi, dead ? matr(0, -50, 0, 0, 0.001) : matr(s.x - Math.sin(yaw) * 0.9, y + (u.type === 'cav' ? 1.4 : 0.2), s.z - Math.cos(yaw) * 0.9, yaw, 0.62)); _C.setRGB(...HBANC[u.hero]); heroBan.setColorAt(hi, _C); }
    oo.pool.add(fr, mat, c); }
  heroBan.count = heroList.length; heroBan.instanceMatrix.needsUpdate = true; if (heroBan.instanceColor) heroBan.instanceColor.needsUpdate = true;
  for (const p of ALLP) p.end(); SHU.textContent = sa; WUE.textContent = wa; return [sa, wa]; }

// ---------- camera, ánh sáng, phụ đề ----------
const camPos = V3(), camTgt = V3(), _a = V3(), _b = V3();
const CO = Q.has('cam') ? Q.get('cam').split(',').map(Number) : null;
function camAt(t) { if (CO) { camPos.set(CO[0], CO[1], CO[2]); camTgt.set(CO[3], CO[4], CO[5]); return; } let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] <= t) i++; const a = CAM[i], b = CAM[Math.min(i + 1, CAM.length - 1)], u = b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0])) : 0, e = u * u * (3 - 2 * u);
  camPos.set(...a[1]).lerp(_a.set(...b[1]), e); camTgt.set(...a[2]).lerp(_b.set(...b[2]), e);
  const sh = (sm(26.5, 28, t) * (1 - sm(37, 39, t)) * 0.2 + sm(53, 55, t) * (1 - sm(62, 64, t)) * 0.3 + sm(85, 87, t) * (1 - sm(95, 96, t)) * 0.35) * (CAPM ? 0.6 : 1) + (IMPACT !== null && t > IMPACT && t < IMPACT + 1.8 ? 0.9 * Math.exp(-(t - IMPACT) * 2.6) : 0);
  { const hh = ENV ? (camPos.y < 2.2 ? 0.16 : 0.07) : 0; camPos.x += hh * Math.sin(t * 9.1) ; camPos.y += hh * Math.sin(t * 7.3 + 1) * 0.6; camPos.z += hh * Math.cos(t * 8.2); } camPos.x += sh * (Math.sin(t * 31) + Math.sin(t * 17.3)) * 0.5; camPos.y += sh * Math.sin(t * 23.7) * 0.5; camPos.z += sh * Math.cos(t * 27) * 0.5; camPos.y = Math.max(camPos.y, G(camPos.x, camPos.z) + 1.8); }
const capEl = $('cap'), titleEl = $('title'), fadeEl = $('fade'), TL = ['TRẬN DI LĂNG', 'Hào Đình · Năm 222 — Lục Tốn hỏa công liên doanh của Lưu Bị'];
function updEnv(t, nb) { const k = ENV ? lerp(ENV.k0, ENV.k1, clamp(t / T_END)) : sm(34, 80, t), glow = clamp(nb / 90) , gale = ENV ? 3.2 : 1 + 2.2 * sm(10, 16, t);
  skyU.top.value.copy(tint(0x6a7fa0, 0x120b0a, k)); skyU.hor.value.copy(tint(0xc97a4b, 0x351810, k)).lerp(new THREE.Color(0xff5a10), glow * 0.45); scene.fog.color.copy(skyU.hor.value).multiplyScalar(0.95); scene.fog.density = lerp(0.0008, 0.0024, k) + glow * 0.0004;
  hemi.color.copy(tint(0xe2c6a0, 0x8a5a55, k)); hemi.groundColor.copy(tint(0x7a6a4a, 0x7a4a34, k)); hemi.intensity = lerp(1.6, 1.7, k); moon.intensity = 1.1 * k; hillGlow.intensity = 900 * sm(58, 80, t); sun.color.copy(tint(0xffae66, 0xc0643c, k)); sun.intensity = lerp(3.0, 1.1, k);
  water.material.emissive.setRGB(0.22 * glow, 0.07 * glow, 0.01 * glow); renderer.toneMappingExposure = lerp(1.1, 1.0, k);
  const f = clamp((t - (T_END - 0.6)) / 0.6); fadeEl.style.opacity = t < 0.4 ? 1 - t / 0.4 : f;
  const cp = CAPS.find(c => t >= c[0] && t < c[1]); capEl.style.opacity = cp ? 1 : 0; if (cp) { const h = (cp[2] ? `<b>${cp[2]}</b>` : '') + cp[3]; if (capEl._h !== h) { capEl.innerHTML = h; capEl._h = h; } }
  const ti = ENV ? (t < 2.2 && t > 0.2 ? 1 : 0) : (t < 3.6 && t > 0.2 ? 1 : 0); titleEl.style.opacity = ti; if (!titleEl.innerHTML) titleEl.innerHTML = ENV ? `<h1 style="font-size:5vmin">${ENV.title}</h1>` : `<h1>${TL[0]}</h1><h2>${TL[1]}</h2>`;
  return gale; }
let T = +(Q.get('t') || 0), playing = !Q.has('t') && !CAPM, speed = 1, free = false;
function render(t) { const gale = 1 + 2.2 * sm(10, 16, t); camAt(t);
  if (!free) { camera.position.copy(camPos); camera.lookAt(camTgt); } else { controls.update(); }
  const tg = free ? controls.target : camTgt; sun.target.position.set(tg.x, 0, tg.z); sun.position.set(tg.x - 120, 170, tg.z + 90); sun.target.updateMatrixWorld();
  updProps(t); const nb = updFire(t, gale); updEnv(t, nb); ARW.begin(); updUnits(t); updArrows(t); ARW.end(); const sc = renderer.domElement.height / (2 * Math.tan(camera.fov * PI / 360)); for (const o of [FL, SMK, EMB, ARW]) o.m.material.uniforms.sc.value = sc;
  renderer.render(scene, camera); $('clock').textContent = t.toFixed(1) + ' / ' + T_END + 's'; $('seek').value = t; }
$('play').onclick = () => { playing = !playing; $('play').textContent = playing ? '⏸' : '▶'; }; $('rst').onclick = () => { T = 0; };
$('cam').onclick = () => { free = !free; controls.enabled = free; if (free) { controls.target.copy(camTgt); controls.update(); } $('cam').textContent = 'Camera: ' + (free ? 'tự do' : 'kịch bản'); $('cam').classList.toggle('on', free); };
$('spd').onclick = () => { speed = speed === 1 ? 2 : speed === 2 ? 4 : speed === 4 ? 0.5 : 1; $('spd').textContent = '×' + speed; }; $('seek').oninput = e => { T = +e.target.value; };
window.__setT = t => { T = t; render(T); }; window.__dbg = () => { const tn = flam.filter(o => o.struct && !o.cart && !o.side && o.x > 60 && o.x < 140 && Math.abs(o.z - 20) < 30); return { fl: FL.k, smk: SMK.k, emb: EMB.k, burn: burnList.length, tents: tn.slice(0, 4).map(o => [o.x | 0, o.z | 0, +o.ign.toFixed(1), +o.burn.toFixed(0), o.r, o.h]) }; };
$('seek').max = T_END; window.__ready = true; window.__units = U.length; $('load').style.display = 'none';
let last = performance.now(); (function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.1, (now - last) / 1000); last = now; if (playing) { T += dt * speed; if (T > T_END) T = T_END; } render(T); })(last);
