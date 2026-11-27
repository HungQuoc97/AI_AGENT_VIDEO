import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js';
import A from './assets.gen.js';
const Q = new URLSearchParams(location.hash.slice(1));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (i, j) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function vn(x, y) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); }

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xdfd6c0, 120, 520);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.2, 2000);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.495;
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
{ const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x5f8fc0) }, hor: { value: new THREE.Color(0xeadfc4) } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,hor;varying vec3 v;void main(){float h=clamp(v.y,0.,1.);gl_FragColor=vec4(mix(hor,top,pow(h,.5)),1.);}' });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1500, 24, 16), m)); }
scene.add(new THREE.HemisphereLight(0xd8e6ff, 0x6a5a3a, 1.4));
const sun = new THREE.DirectionalLight(0xfff0d0, 2.8); sun.position.set(-40, 60, 30); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 5, far: 200 }); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);
const G = (x, z) => { const r = Math.hypot(x, z); return sm(60, 220, r) * (12 + 20 * vn(x * 0.012 + 4, z * 0.012)); };
{ const g = new THREE.PlaneGeometry(1000, 1000, 160, 160); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, G(x, z)); const r = Math.hypot(x, z), n = vn(x * 0.15, z * 0.15);
    c.set(0x8a7a52).lerp(new THREE.Color(0x6f9040), sm(38, 80, r)).lerp(new THREE.Color(0x44683a), sm(120, 240, r)).offsetHSL(0, 0, (n - 0.5) * 0.07); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })); m.receiveShadow = true; scene.add(m); }

const LIB = {}; const loader = new GLTFLoader(); const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
await Promise.all(Object.entries(A).map(([k, s]) => new Promise(r => loader.parse(b64(s), '', g => { LIB[k] = g; r(); }))));
const shadows = o => o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } });
const tint = (o, rgb) => o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setRGB(...rgb); } });
const inst = (k, rgb) => { const o = SU.clone(LIB[k].scene); if (rgb) tint(o, rgb); shadows(o); return o; };
const clip = (k, n) => LIB[k].animations.find(a => a.name === n);

// cảnh vật cố định
{ const R = rng(7), keys = ['tree1', 'tree2', 'bamboo'];
  for (let i = 0; i < 90; i++) { const a = R() * 6.283, r = 55 + R() * 150, x = Math.cos(a) * r, z = Math.sin(a) * r; const o = inst(keys[i % 3]); o.scale.setScalar(1.8 + R() * 2); o.position.set(x, G(x, z) - 0.2, z); o.rotation.y = R() * 6.28; scene.add(o); }
  for (let i = 0; i < 10; i++) { const a = R() * 6.283, r = 230 + R() * 60, x = Math.cos(a) * r, z = Math.sin(a) * r; const o = inst('peak'); o.scale.set(6 + R() * 5, 6 + R() * 7, 6 + R() * 5); o.position.set(x, G(x, z) - 1, z); o.rotation.y = R() * 6.28; scene.add(o); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, o = inst('banner', [1.35, 1.1, 0.5]); o.scale.setScalar(0.8); o.position.set(Math.cos(a) * 40, 0, Math.sin(a) * 40); scene.add(o); } }

// ---------- xe chiến (chỉnh tỉ lệ theo chiến xa thật) ----------
// Thân xe gốc: thành quá cao, càng ngắn/thấp, bánh nhỏ so với thân. Chỉnh hình học một lần trước khi nhân bản:
//  - hạ thấp thành xe (còn ~55% chiều cao thành)
//  - kéo dài càng về phía trước và nâng đầu càng lên ngang vai ngựa
//  - nâng sàn xe lên; bánh phóng to 1.5x (đường kính ~1.35 m) và hạ xuống chạm đất
const FLOOR = 0.46, LIFT = 0.2, WALL = Q.has('wall') ? +Q.get('wall') : 0.55, POLE_UP = 0.55, POLE_STRETCH = 2.0;
const zmap = z => z > 1.05 ? z + (0.7 * POLE_STRETCH / 2) : z > 0.35 ? 0.35 + (z - 0.35) * POLE_STRETCH : z;
LIB.chariot.scene.traverse(m => {
  if (!m.isMesh || !/^car/.test(m.name)) return;
  const pos = m.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y0 = pos.getY(i), z0 = pos.getZ(i), z1 = zmap(z0); let y = y0;
    if (z0 < 0.4) { if (y0 > FLOOR) y = FLOOR + (y0 - FLOOR) * WALL; } else y = y0 + POLE_UP * sm(0.35, 1.9, z1);
    pos.setXYZ(i, x, y + LIFT, z1);
  }
  pos.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
});
const K = 1.0;
const rig = new THREE.Group(); scene.add(rig);
const car = SU.clone(LIB.chariot.scene); shadows(car); car.scale.setScalar(K); rig.add(car);
const wheels = ['wheel-r', 'wheel-l'].map(n => car.getObjectByName(n));
for (const w of wheels) { w.scale.setScalar(1.5); w.position.y = 0.675; }
const wheelR = 0.675 * K;
// ngựa: hai con đứng hai bên càng xe, ách đặt trên vai (ngựa cao ~1.4 m ở vai)
const HS = (() => { const b = new THREE.Box3().setFromObject(LIB.horse.scene), s = b.getSize(new THREE.Vector3()); return 2.6 / Math.max(s.x, s.z) * 0.85; })();
const horses = [];
for (const sx of [-1, 1]) {
  const h = SU.clone(LIB.horse.scene); shadows(h); h.scale.setScalar(HS); const g = new THREE.Group(); g.add(h);
  g.position.set(sx * 0.55 * K, 0, Q.has('hz') ? +Q.get('hz') : 1.5); rig.add(g);
  const mx = new THREE.AnimationMixer(h), act = {}; for (const n of ['Idle', 'Walk', 'Run']) { const c = clip('horse', n); if (c) act[n] = mx.clipAction(c); }
  act.Idle.play(); mx.setTime(sx > 0 ? 0 : 0.7); horses.push({ g, h, mx, act, cur: 'Idle' });
}
// lính trên xe
const soldier = inst('spear', [1.2, 0.58, 0.46]); soldier.position.set(0, Q.has('sy') ? +Q.get('sy') : 0.68, Q.has('sz') ? +Q.get('sz') : -0.15); rig.add(soldier);
const smx = new THREE.AnimationMixer(soldier); smx.clipAction(clip('spear', 'Idle')).play();

// ---------- đàn ngựa ----------
const herd = [];
{
  const R = rng(321), kinds = ['hBase', 'hWild', 'hSaddled', 'hDraft', 'hCorr'];
  const coats = [[1, 1, 1], [0.55, 0.5, 0.45], [1.45, 1.4, 1.35], [1.2, 0.9, 0.7], [0.8, 0.7, 0.62], [0.35, 0.33, 0.32], [1.3, 1.15, 0.9]];
  const TARGET_LEN = { hBase: 2.5, hWild: 2.5, hSaddled: 2.6, hDraft: 2.9, hCorr: 2.5 };
  for (let i = 0; i < 22; i++) {
    const k = kinds[i % 5], o = SU.clone(LIB[k].scene); tint(o, coats[Math.floor(R() * coats.length)]); shadows(o);
    const b = new THREE.Box3().setFromObject(LIB[k].scene), sz = b.getSize(new THREE.Vector3()); o.scale.setScalar(TARGET_LEN[k] / Math.max(sz.x, sz.z));
    const g = new THREE.Group(); g.add(o); scene.add(g);
    const mx = new THREE.AnimationMixer(o), act = {}; for (const n of ['Idle', 'Walk', 'Run']) { const c = clip(k, n); if (c) act[n] = mx.clipAction(c); }
    const kind = i % 6 === 5 ? 'idle' : (R() < 0.45 ? 'run' : 'walk'); act[kind === 'idle' ? 'Idle' : kind === 'run' ? 'Run' : 'Walk'].play(); mx.setTime(R() * 3);
    herd.push({ g, mx, kind, r: 52 + (i % 4) * 9 + R() * 5, a: R() * 6.283, dir: i % 2 ? 1 : -1, v: kind === 'run' ? 8 + R() * 3 : 2 + R() * 1.2, x0: 0, z0: 0, yaw0: R() * 6.28 });
  }
}
function herdStep(dt) {
  for (const h of herd) {
    if (h.kind !== 'idle') h.a += h.dir * h.v * dt / h.r;
    const x = Math.sin(h.a) * h.r, z = Math.cos(h.a) * h.r; h.g.position.set(x, G(x, z), z);
    h.g.rotation.y = h.kind === 'idle' ? h.yaw0 : Math.atan2(h.dir * Math.cos(h.a), -h.dir * Math.sin(h.a));
    h.mx.update(dt * (h.kind === 'run' ? 1.2 : 1));
  }
}

// ---------- chế độ, đường chạy, camera ----------
const TRACK = 24; let mode = 'idle', ang = 0, speed = 0, dist = 0, view = 'toan';
const MODES = { idle: ['Đứng yên', 0], walk: ['Đi bộ', 2.4], trot: ['Chạy nước kiệu', 7], gallop: ['Phi nước đại', 12] };
function setMode(m) { mode = m; document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); }
const VIEWS = { toan: 'Toàn cảnh', theo: 'Bám theo xe', ben: 'Bên hông', truoc: 'Phía trước', tren: 'Trên cao' };
function setView(v) { view = v; document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); }
for (const [k, v] of Object.entries(MODES)) { const b = document.createElement('button'); b.textContent = v[0]; b.dataset.m = k; b.onclick = () => setMode(k); modesEl().appendChild(b); }
for (const [k, v] of Object.entries(VIEWS)) { const b = document.createElement('button'); b.textContent = v; b.dataset.v = k; b.onclick = () => setView(k); viewsEl().appendChild(b); }
function modesEl() { return document.getElementById('modes'); } function viewsEl() { return document.getElementById('views'); }

const _p = new THREE.Vector3(), _q = new THREE.Quaternion();
function placeRig() {
  const x = Math.sin(ang) * TRACK, z = Math.cos(ang) * TRACK;      // vòng tròn, đi ngược chiều kim đồng hồ
  rig.position.set(x, G(x, z), z); rig.rotation.y = ang + Math.PI / 2;   // đầu xe (+z cục bộ) hướng theo tiếp tuyến
}
function step(dt) {
  const tgt = MODES[mode][1]; speed += (tgt - speed) * Math.min(1, dt * 2.2);
  ang += speed * dt / TRACK; dist += speed * dt; placeRig();
  for (const w of wheels) w.rotation.x += speed * dt / wheelR;
  const want = speed < 0.3 ? 'Idle' : speed < 4.5 ? 'Walk' : 'Run';
  for (const h of horses) {
    if (h.cur !== want) { const a = h.act[want], p = h.act[h.cur]; a.reset().play(); p.crossFadeTo(a, 0.4, false); h.cur = want; }
    h.act[want].timeScale = want === 'Idle' ? 1 : want === 'Walk' ? clamp(speed / 2.4, 0.5, 1.3) : clamp(speed / 7, 0.8, 1.6);
    h.mx.update(dt);
  }
  smx.update(dt); herdStep(dt);
}
function followCam(dt) {
  const f = new THREE.Vector3(0, 0, 1).applyQuaternion(rig.quaternion), s = new THREE.Vector3(1, 0, 0).applyQuaternion(rig.quaternion), c = rig.position.clone().addScaledVector(f, 1.5);
  let pos, look = c.clone().add(new THREE.Vector3(0, 1.6, 0));
  if (view === 'theo') pos = rig.position.clone().addScaledVector(f, -9).addScaledVector(s, 5).add(new THREE.Vector3(0, 3.4, 0));
  else if (view === 'ben') pos = rig.position.clone().addScaledVector(f, 1).addScaledVector(s, 10).add(new THREE.Vector3(0, 2.2, 0));
  else if (view === 'truoc') pos = rig.position.clone().addScaledVector(f, 11).addScaledVector(s, 4).add(new THREE.Vector3(0, 2.4, 0));
  else if (view === 'tren') { pos = rig.position.clone().add(new THREE.Vector3(0, 22, 0)).addScaledVector(f, -4); }
  else return;
  camera.position.lerp(pos, Math.min(1, dt * 4)); controls.target.lerp(look, Math.min(1, dt * 6));
}
camera.position.set(34, 13, 34); controls.target.set(0, 1.5, 0);
if (Q.has('cam')) { const c = Q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); controls.target.set(c[3], c[4], c[5]); }
ang = Q.has('ang') ? +Q.get('ang') : 0; setMode(Q.get('mode') || 'idle'); setView(Q.get('view') || 'toan'); placeRig();
for (let i = 0; i < +(Q.get('ff') || 0); i++) step(0.05);
document.getElementById('load').remove(); if (Q.get('ui') === '0') document.getElementById('ui').style.display = 'none';
window.__ready = true; const clock = new THREE.Clock();
(function frame() { const dt = Math.min(0.05, clock.getDelta()); step(dt); if (view !== 'toan') followCam(dt); controls.update(); renderer.render(scene, camera); requestAnimationFrame(frame); })();
