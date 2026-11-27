import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import * as SU from 'three/examples/jsm/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import A from './assets.gen.js';
import { simulate, REL as REL_PH, T_END, DT, WZ, ST, GATE_OPEN_T, GATES, WALL_H, NM_H, WING_Z, MOAT_IN, MOAT_OUT, BRIDGE_HW, MOAT_HW, MOAT_LOOP, MOAT_RECTS, BZ } from './sim.js';

const Q = new URLSearchParams(location.hash.slice(1)); if (Q.has('twistlog')) window.__twistLog = [];
const CAP = Q.has('cap'); if (CAP) document.body.classList.add('cap');
const PI = Math.PI, V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const ease = u => u * u * (3 - 2 * u);
const angDiff = (a, b) => { let d = (a - b) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (i, j) => { let h = Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function vn(x, y) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
const loadEl = document.getElementById('lp'); const say = s => { if (loadEl) loadEl.textContent = s; };

// ---------- renderer & cảnh ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(CAP ? 1 : Math.min(devicePixelRatio, 1.5)); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !Q.has('xnoshadow'); renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.18;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xdfd6c0, 220, 780);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.3, 2500);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.maxPolarAngle = PI * 0.495; controls.maxDistance = 500; controls.enabled = false;
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
{ const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x5f8fc0) }, hor: { value: new THREE.Color(0xeadfc4) } },
    vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,hor;varying vec3 v;void main(){float h=clamp(v.y,0.,1.);gl_FragColor=vec4(mix(hor,top,pow(h,.5)),1.);}' });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1800, 24, 16), m)); }
scene.add(new THREE.HemisphereLight(0xe2ecff, 0x8a7a5a, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d0, 3.1); sun.position.set(-70, 110, 40); sun.target.position.set(0, 0, -10); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -115, right: 115, top: 90, bottom: -110, near: 10, far: 320 }); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);
const G = (x, z) => { const rc = Math.hypot(Math.max(0, Math.abs(x) - 122), Math.max(0, -218 - z)), r = Math.min(Math.hypot(x * 0.8, (z - 20) * 0.8), z < -30 ? 130 + rc : 1e9); return sm(130, 330, r) * (14 + 26 * vn(x * 0.008 + 4, z * 0.008)); };
{ const g = new THREE.PlaneGeometry(1500, 1500, 220, 220); g.rotateX(-PI / 2); const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, G(x, z)); const r = Math.min(Math.hypot(x * 0.8, (z - 20) * 0.8), z < -30 ? 130 + Math.hypot(Math.max(0, Math.abs(x) - 122), Math.max(0, -218 - z)) : 1e9), n = vn(x * 0.15, z * 0.15);
    c.set(0x8a7a52).lerp(new THREE.Color(0x6f9040), sm(75, 130, r)).lerp(new THREE.Color(0x44683a), sm(170, 320, r)).offsetHSL(0, 0, (n - 0.5) * 0.07); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const gm = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
  gm.onBeforeCompile = sh => {   // khoét lòng hào trên mặt đất
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.uniforms.uR = { value: MOAT_RECTS.map(q => new THREE.Vector4(...q)) };
    sh.fragmentShader = 'varying vec3 vWP;\nuniform vec4 uR[' + MOAT_RECTS.length + '];\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n vec2 q = vWP.xz; for (int i = 0; i < ' + MOAT_RECTS.length + '; i++) { if (q.x > uR[i].x && q.x < uR[i].z && q.y > uR[i].y && q.y < uR[i].w) discard; }'); };
  const m = new THREE.Mesh(g, gm); m.receiveShadow = true; scene.add(m); }

// ---------- tải mô hình ----------
const LIB = {}; const loader = new GLTFLoader(); const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
{ let done = 0; const tot = Object.keys(A).length; await Promise.all(Object.entries(A).map(([k, s]) => new Promise(r => loader.parse(b64(s), '', g => { LIB[k] = g; say(`mô hình ${++done}/${tot}`); r(); })))); }
const shadows = o => o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } });
const tint = (o, rgb) => o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setRGB(...rgb); } });
const inst = (k, rgb) => { const o = SU.clone(LIB[k].scene); if (rgb) tint(o, rgb); shadows(o); return o; };
const clip = (k, n) => LIB[k].animations.find(a => a.name === n);
const RED = [1.25, 0.5, 0.42], BLUE = [0.5, 0.72, 1.3];
const SIDE_TINT = [RED, BLUE];

// ---------- HOÀNG THÀNH kiểu Huế: Ngọ Môn chữ U + Lầu Ngũ Phụng, hào nước, Hồ Thái Dịch, Thái Hòa, Tử Cấm Thành, Thế Miếu / Thái Miếu ----------
const GS = 1.3;
const place = (k, x, z, ry = 0, s = GS, rgb = null) => { const o = inst(k, rgb); o.scale.setScalar(s); o.position.set(x, G(x, z), z); o.rotation.y = ry; scene.add(o); return o; };
const doors = [], TREBS = [];
const WH = WALL_H, HB = NM_H, CW = { x0: -96, x1: 96, zb: -190 };
function stoneTex(lo, hi, moss, seed = 77) {   // tường đá: khối đá xếp lớp; mạch vữa dày-mềm, tương phản vừa phải để không lấp lánh khi ở xa
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = rng(seed);
  g.fillStyle = `rgb(${lo.map(v => v - 14).join(',')})`; g.fillRect(0, 0, S, S);
  const blk = (x, y, w, h, col) => { for (const ox of [0, -S, S]) { const X = x + ox; if (X + w < 0 || X > S) continue;
      g.fillStyle = `rgb(${col.join(',')})`; g.fillRect(X + 3, y + 3, w - 5, h - 5); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(X + 3, y + 3, w - 5, 5); g.fillStyle = 'rgba(0,0,0,0.07)'; g.fillRect(X + 3, y + h - 7, w - 5, 5); } };
  let y = 0; const rows = [80, 60, 72, 56, 80, 68, 96]; for (const h of rows) { let x = -R() * 80, x0 = x; while (x < x0 + S) { const w = Math.min(60 + R() * 140, x0 + S - x), v = 0.25 + R() * 0.5, tint = (R() - 0.5) * 10, col = lo.map((a, i) => (a + (hi[i] - a) * v + (i === 2 ? tint : i === 0 ? -tint * 0.5 : 0)) | 0);
      blk(x, y, w, h, col); for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(0,0,0,${(R() * 0.04).toFixed(3)})`; g.fillRect(x + 8 + R() * Math.max(1, w - 24), y + 8 + R() * (h - 20), 8 + R() * 18, 6 + R() * 10); }
      x += w; } y += h; }
  for (let i = 0; i < moss; i++) { const x = R() * S, y2 = R() * S, r = 16 + R() * 60, gr = g.createRadialGradient(x, y2, 0, x, y2, r); gr.addColorStop(0, `rgba(60,72,40,${(0.08 + R() * 0.14).toFixed(2)})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y2 - r, 2 * r, 2 * r); }
  const c2 = document.createElement('canvas'); c2.width = c2.height = S; const g2 = c2.getContext('2d'); g2.filter = 'blur(1.2px)'; g2.drawImage(c, 0, 0);   // làm mềm mép mạch vữa
  const t = new THREE.CanvasTexture(c2); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
// đá cổ phong hóa: chân tường ẩm rêu, vệt nước mưa chảy dọc từ đỉnh xuống (theo toạ độ thế giới)
function weather(m, top) { m.onBeforeCompile = sh => {
  sh.vertexShader = 'varying vec3 vWq;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
  sh.fragmentShader = 'varying vec3 vWq;\nfloat h1(float x){return fract(sin(x*127.1)*43758.5453);}\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { float y = vWq.y, cx = (vWq.x + vWq.z) * 0.45, c = floor(cx), f = fract(cx), s = h1(c), len = 0.8 + 3.5 * h1(c + 7.0);
      // vệt rộng ~2.2 m, mép mềm, tự mờ khi ở xa (fwidth) để không bị răng cưa / lấp lánh khi camera di chuyển
      float edge = smoothstep(0.0, 0.18, f) * smoothstep(1.0, 0.82, f), aa = 1.0 - smoothstep(0.08, 0.35, fwidth(cx));
      float streak = step(0.55, s) * edge * aa * smoothstep(${top.toFixed(1)} - len, ${top.toFixed(1)}, y) * (0.14 + 0.12 * h1(c + 3.0));
      float damp = 1.0 - smoothstep(0.0, 1.8, y);
      diffuseColor.rgb *= 1.0 - streak;
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.72, 0.55), damp * 0.75); }`); }; return m; }
const MB = weather(new THREE.MeshStandardMaterial({ map: stoneTex([118, 120, 118], [168, 170, 166], 40), roughness: 0.95 }), WALL_H);        // tường Hoàng thành: đá xám cổ
const MBW = weather(new THREE.MeshStandardMaterial({ map: stoneTex([126, 124, 118], [176, 172, 162], 30, 91), roughness: 0.95 }), NM_H);  // đế Ngọ Môn: đá xám
if (Q.has('xnomap')) { MB.map = null; MBW.map = null; MB.color.set(0x9a9a96); MBW.color.set(0x9a9a96); } if (Q.has('xnoweather')) { MB.onBeforeCompile = () => {}; MBW.onBeforeCompile = () => {}; }
const MS = new THREE.MeshStandardMaterial({ color: 0x8c877a, roughness: 0.9 }), MSL = new THREE.MeshStandardMaterial({ color: 0xb9b2a0, roughness: 0.85 }), MTOP = new THREE.MeshStandardMaterial({ color: 0x766e5c, roughness: 1 });
const MRED = new THREE.MeshStandardMaterial({ color: 0x962a1c, roughness: 0.7 }), MWD = new THREE.MeshStandardMaterial({ color: 0x6a3022, roughness: 0.9 }), MDOOR = new THREE.MeshStandardMaterial({ color: 0x4a2412, roughness: 0.8 });
const MGOLD = new THREE.MeshStandardMaterial({ color: 0xb08d48, roughness: 0.55, metalness: 0.45 }), MDG = new THREE.MeshStandardMaterial({ color: 0xb8892c, roughness: 0.5, metalness: 0.3 });
function tileTex() {   // ngói ống: hàng ngói song song mái hiên + gân ngói chạy dọc mái, loang rêu
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), R = rng(5); g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 8) { g.fillStyle = '#f4f4f4'; g.fillRect(x, 0, 3, 128); g.fillStyle = '#9a9a9a'; g.fillRect(x + 3, 0, 1, 128); }
  for (let y = 0; y < 128; y += 16) { g.fillStyle = 'rgba(40,40,40,0.35)'; g.fillRect(0, y, 128, 2); }
  for (let i = 0; i < 26; i++) { const x = R() * 128, y = R() * 128, r = 6 + R() * 18, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${R() < 0.5 ? '70,80,50' : '60,55,50'},${(0.2 + R() * 0.3).toFixed(2)})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const TILE = tileTex();
function panelTex(kind) {   // 'lat': cửa bức bàn (khung gỗ + song mắt cáo); 'band': diềm chồng diêm (ô hộc men xanh/vàng viền son)
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  if (kind === 'lat') { g.fillStyle = '#5b3420'; g.fillRect(0, 0, 128, 128); for (let x = 0; x < 128; x += 32) { g.fillStyle = '#7a2418'; g.fillRect(x, 0, 4, 128); g.fillStyle = '#2a1a12'; g.fillRect(x + 6, 10, 22, 70); g.strokeStyle = '#a77a48'; g.lineWidth = 2; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(x + 6, 10 + k * 10); g.lineTo(x + 28, 10 + k * 10); g.stroke(); } for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + 9 + k * 8, 10); g.lineTo(x + 9 + k * 8, 80); g.stroke(); } g.fillStyle = '#6e4428'; g.fillRect(x + 6, 88, 22, 30); g.strokeStyle = '#c29a52'; g.strokeRect(x + 9, 91, 16, 24); } g.fillStyle = '#7a2418'; g.fillRect(0, 0, 128, 6); g.fillRect(0, 82, 128, 4); g.fillRect(0, 122, 128, 6); }
  else { g.fillStyle = '#7a2418'; g.fillRect(0, 0, 128, 128); for (let x = 0; x < 128; x += 32) { g.fillStyle = '#c29a52'; g.fillRect(x + 3, 20, 26, 88); g.fillStyle = (x / 32) % 2 ? '#2f6e6a' : '#b8862e'; g.fillRect(x + 5, 22, 22, 84); g.fillStyle = 'rgba(240,230,200,0.55)'; g.fillRect(x + 10, 34, 12, 3); g.fillRect(x + 10, 52, 12, 3); g.fillRect(x + 10, 70, 12, 3); g.fillRect(x + 10, 88, 12, 3); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const MLAT = new THREE.MeshStandardMaterial({ map: panelTex('lat'), roughness: 0.85 }), MBAND = new THREE.MeshStandardMaterial({ map: panelTex('band'), roughness: 0.8 });
const MYEL = new THREE.MeshStandardMaterial({ color: 0xdcaa48, map: TILE, roughness: 0.75, flatShading: true, side: THREE.DoubleSide }), MGRN = new THREE.MeshStandardMaterial({ color: 0x3f8279, map: TILE, roughness: 0.75, flatShading: true, side: THREE.DoubleSide });
const MOCH = new THREE.MeshStandardMaterial({ color: 0xb59a64, roughness: 0.95 }), MTILE = new THREE.MeshStandardMaterial({ color: 0xb06a40, roughness: 0.95 }), MLAWN = new THREE.MeshStandardMaterial({ color: 0x6f9a48, roughness: 1 });
const BATCH = new Map();
function addG(geo, mat, M) { let g = geo.index ? geo.toNonIndexed() : geo; if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); g = g.clone(); g.applyMatrix4(M); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); let a = BATCH.get(mat); if (!a) BATCH.set(mat, a = []); a.push(g); }
const _bm = new THREE.Matrix4(), _bq = new THREE.Quaternion(), _be = new THREE.Euler();
const TM = (x, y, z, ry = 0, rx = 0, rz = 0) => { _be.set(rx, ry, rz, 'YXZ'); return _bm.compose(V3(x, y, z), _bq.setFromEuler(_be), V3(1, 1, 1)).clone(); };
function boxG(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, D = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * D[f][0] / 3, uv.getY(i) * D[f][1] / 3); } return g; }
const box = (w, h, d, mat, x, y, z, ry = 0, rx = 0, rz = 0) => addG(boxG(w, h, d), mat, TM(x, y, z, ry, rx, rz));
const plane = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
const uvScale = g => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3); return g; };
// ================= CỜ VẢI (soái kỳ / cờ lệnh / cờ hiệu): đỉnh lưới biến dạng theo thời gian =================
function flagTex({ bg, border, fg, ch, tri }, mir = false) {
  const glyph = (g, x, y) => { g.save(); g.translate(x, y); if (mir) g.scale(-1, 1); if (g.lineWidth > 1 && !tri) g.strokeText(ch, 0, 0); g.fillText(ch, 0, 0); g.restore(); };   // mir: mặt sau — chữ vẽ lật sẵn để nhìn từ sau vẫn đúng chiều
  const W = 512, H = tri ? 384 : 352, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  if (tri) { g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H / 2); g.lineTo(0, H); g.closePath(); g.fillStyle = border; g.fill();
    g.beginPath(); g.moveTo(26, 40); g.lineTo(W - 70, H / 2); g.lineTo(26, H - 40); g.closePath(); g.fillStyle = bg; g.fill();
    g.fillStyle = fg; g.font = `bold ${H * 0.42}px "Songti SC","STSong","Noto Serif CJK SC",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; glyph(g, W * 0.3, H / 2 + 4); }
  else { g.fillStyle = border; g.fillRect(0, 0, W, H);
    // viền răng cưa (ngọn lửa) quanh ba cạnh tự do
    g.fillStyle = bg; g.fillRect(34, 30, W - 68, H - 60);
    g.fillStyle = border; for (let x = 34; x < W - 34; x += 28) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 14, 48); g.lineTo(x + 28, 30); g.fill(); g.beginPath(); g.moveTo(x, H - 30); g.lineTo(x + 14, H - 48); g.lineTo(x + 28, H - 30); g.fill(); }
    for (let y = 30; y < H - 30; y += 28) { g.beginPath(); g.moveTo(W - 34, y); g.lineTo(W - 52, y + 14); g.lineTo(W - 34, y + 28); g.fill(); }
    const cx = W / 2 - 8, cy = H / 2;
    g.strokeStyle = border; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, H * 0.33, 0, PI * 2); g.stroke(); g.fillStyle = 'rgba(0,0,0,0.14)'; g.fill();
    g.fillStyle = fg; g.font = `900 ${H * 0.5}px "Songti SC","STSong","Noto Serif CJK SC","Noto Serif SC",serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeStyle = 'rgba(60,10,5,0.55)'; g.lineWidth = 5; glyph(g, cx, cy + 8); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// pole: gốc ở (0,0,0), vải gắn mép trái vào cán tại đỉnh; update(t, amp, droop)
function makeFlag({ w = 3.4, h = 2.4, poleH = 10, bg = '#a8201a', border = '#e3b648', fg = '#f7e6b0', ch = '帥', tri = false, sub = '', poleR = 0.07, seed = 1, nx = 26, ny = 14 }) {
  const root = new THREE.Group(), poleMat = new THREE.MeshStandardMaterial({ color: 0x4a2a18, roughness: 0.8 }), gold = new THREE.MeshStandardMaterial({ color: 0xc8a050, metalness: 0.5, roughness: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(poleR * 0.8, poleR, poleH, 8), poleMat); pole.position.y = poleH / 2; pole.castShadow = true; root.add(pole);
  const top = new THREE.Group(); top.position.y = poleH; root.add(top);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(poleR * 1.8, poleR * 6, 8), gold); fin.position.y = poleR * 3; top.add(fin);
  const tas = new THREE.Mesh(new THREE.ConeGeometry(poleR * 2.6, poleR * 7, 10), new THREE.MeshStandardMaterial({ color: 0xb01810, roughness: 0.9 })); tas.position.y = -poleR * 3; tas.rotation.x = PI; top.add(tas);
  const geo = new THREE.PlaneGeometry(w, h, nx, ny); geo.translate(w / 2, -h / 2, 0);
  if (tri) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = x / w; p.setY(i, -h / 2 + (y + h / 2) * (1 - u * 0.999)); } }
  const tex = flagTex({ bg, border, fg, ch, tri }), texB = flagTex({ bg, border, fg, ch, tri }, true);
  const mat = new THREE.MeshStandardMaterial({ map: tex, side: THREE.FrontSide, roughness: 0.92, alphaTest: 0.5 });
  const matB = new THREE.MeshStandardMaterial({ map: texB, side: THREE.BackSide, roughness: 0.92, alphaTest: 0.5 });
  const cloth = new THREE.Mesh(geo, mat); cloth.castShadow = true; cloth.position.set(poleR, -0.12, 0); top.add(cloth);
  const clothB = new THREE.Mesh(geo, matB); cloth.add(clothB);   // mặt sau: chữ không bị ngược
  const P0 = geo.attributes.position.array.slice();
  const f = { root, top, cloth, pole, w, h, poleH, poleR, amp: 1, droop: 0, dir: 0 };
  f.update = (t, amp = f.amp, droop = f.droop) => {
    const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = P0[i], y = P0[i + 1], u = x / w, v = -y / h;
      const ph = 5.2 * u - 7.5 * t + seed + v * 0.9, wv = Math.sin(ph) + 0.35 * Math.sin(2.3 * ph + 1.7 + v * 2);
      const z = amp * (0.06 + 0.22 * u) * w * 0.25 * wv * (0.4 + 0.6 * u);
      const sag = droop * u * u * h * 0.8;   // vải rủ khi gió yếu
      a[i] = x * (1 - 0.06 * amp * u * Math.abs(wv) * 0.5) * (1 - droop * 0.35); a[i + 1] = y - sag - droop * u * h * 0.15 * Math.sin(u * PI); a[i + 2] = z * (1 - droop * 0.6); }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
  f.update(0); return f;
}

// ================= CỜ TRÊN TƯỜNG THÀNH (dùng chung trận chính + demo) =================
const FLAGS = [], SOAI = { x: 0, z: WZ - 1.0 }, DRUM = { x: 3.4, z: WZ - 1.0, y: 1.2, r: 0.55, half: 0.4 };
function wallFlags() {
  const add = (x, z, k, ry = 0.25) => { const yel = k % 3 === 1;
    const f = makeFlag({ w: 1.5, h: 1.05, poleH: 4.2, ch: '守', seed: k * 1.7, poleR: 0.05, nx: 12, ny: 6, bg: yel ? '#d8a830' : '#a8201a', border: yel ? '#a8201a' : '#e3b648', fg: yel ? '#8a1810' : '#f7e6b0' });
    f.root.position.set(x, WH + 0.12, z); f.root.rotation.y = ry; scene.add(f.root); FLAGS.push(f); };
  let k = 0;
  for (const s of [-1, 1]) for (let x = 38; x <= 92; x += 6) add(s * x, WZ - 4.5, k++);                 // tường mặt nam hai bên Ngọ Môn: dày cờ
  for (const s of [-1, 1]) for (let z = WZ - 10; z >= CW.zb + 8; z -= 11) if (Math.abs(z + 104) > 6) add(s * 91.5, z, k++);   // tường đông/tây (tránh cửa)
  for (let x = -88; x <= 88; x += 11) if (Math.abs(x) > 7) add(x, CW.zb + 4.5, k++);                    // tường bắc (tránh cửa Hòa Bình)
  for (const s of [-1, 1]) for (const [x, z] of [[31, WING_Z - 1.2], [31, WZ + 0.9], [21, WING_Z - 1.2], [21, WZ + 4], [17, WZ - 0.8]]) { add(s * x, z, k++); FLAGS[FLAGS.length - 1].root.position.y = HB + 0.06; }   // mặt đế Ngọ Môn
  // SOÁI KỲ: giữa mặt đế Ngọ Môn, trên trục chính của thành, trước Lầu Ngũ Phụng
  const S = makeFlag({ w: 5.6, h: 4.0, poleH: 13, ch: '帥', poleR: 0.12, seed: 2 }); S.root.position.set(SOAI.x, HB + 0.06, SOAI.z); S.root.rotation.y = 0.08; scene.add(S.root); FLAGS.push(S); SOAI.flag = S;
  // TRỐNG LỆNH: trống đại trên giá gỗ, mặt trống quay theo trục x (người đánh đứng phía +x)
  const g = new THREE.Group(); g.position.set(DRUM.x, HB + 0.06, DRUM.z); scene.add(g); DRUM.g = g;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(DRUM.r, DRUM.r, DRUM.half * 2, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0x9a2216, roughness: 0.6, side: THREE.DoubleSide })); body.rotation.z = PI / 2; body.position.y = DRUM.y; g.add(body);
  const bulge = new THREE.Mesh(new THREE.SphereGeometry(DRUM.r * 1.04, 20, 10), body.material); bulge.scale.set(DRUM.half * 0.95 / DRUM.r, 1, 1); bulge.position.y = DRUM.y; g.add(bulge);
  const skinM = new THREE.MeshStandardMaterial({ color: 0xd9c08e, roughness: 0.85 }); DRUM.skins = [];
  for (const s of [-1, 1]) { const sk = new THREE.Mesh(new THREE.CircleGeometry(DRUM.r * 0.98, 24), skinM); sk.rotation.y = s * PI / 2; sk.position.set(s * (DRUM.half + 0.005), DRUM.y, 0); g.add(sk); DRUM.skins.push(sk);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(DRUM.r, 0.035, 6, 24), new THREE.MeshStandardMaterial({ color: 0xc8a050, metalness: 0.5, roughness: 0.4 })); ring.rotation.y = PI / 2; ring.position.set(s * DRUM.half, DRUM.y, 0); g.add(ring); }
  const wood = new THREE.MeshStandardMaterial({ color: 0x5a3420, roughness: 0.85 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const L = new THREE.Mesh(new THREE.BoxGeometry(0.09, DRUM.y + 0.1, 0.09), wood); L.position.set(sx * DRUM.half * 0.7, (DRUM.y + 0.1) / 2, sz * (DRUM.r + 0.08)); L.rotation.z = -sx * 0.12; g.add(L); }
  for (const sz of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(DRUM.half * 1.9, 0.08, 0.08), wood); c.position.set(0, DRUM.y, sz * (DRUM.r + 0.08)); g.add(c); const c2 = c.clone(); c2.position.y = 0.3; g.add(c2); }
  g.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } });
}
function tickFlags(t) { for (const f of FLAGS) f.update(t + f.root.position.x * 0.07 + f.root.position.z * 0.05, 1, 0); }

function segFrame(ax, az, bx, bz) { const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L; return { L, ry: Math.atan2(-dz, dx), cx: (ax + bx) / 2, cz: (az + bz) / 2 }; }
function merlons(ax, az, bx, bz, nx, nz, y, step = 2.6, th = 0.7, mat = MB) {
  const f = segFrame(ax, az, bx, bz), ox = -nx * th / 2, oz = -nz * th / 2;
  box(f.L, 0.55, th, mat, f.cx + ox, y + 0.275, f.cz + oz, f.ry);
  const n = Math.max(1, Math.round(f.L / step)), s = f.L / n;
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = ax + (bx - ax) * u + ox, z = az + (bz - az) * u + oz; if (globalThis.__MERLON_SKIP && globalThis.__MERLON_SKIP(x, z, y)) continue; box(s - 0.65, 0.85, th, mat, x, y + 0.55 + 0.425, z, f.ry); box(s - 0.5, 0.1, th + 0.08, MS, x, y + 1.45, z, f.ry); }
}
function balustrade(ax, az, bx, bz, y) {   // lan can đá trên đỉnh Ngọ Môn
  const f = segFrame(ax, az, bx, bz); box(f.L, 0.14, 0.3, MSL, f.cx, y + 0.85, f.cz, f.ry); box(f.L, 0.2, 0.34, MSL, f.cx, y + 0.1, f.cz, f.ry);
  const n = Math.max(1, Math.round(f.L / 1.6)); for (let i = 0; i <= n; i++) { const u = i / n; box(0.26, 0.95, 0.26, MSL, ax + (bx - ax) * u, y + 0.47, az + (bz - az) * u, f.ry); }
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; box(f.L / n - 0.5, 0.5, 0.12, MRED, ax + (bx - ax) * u, y + 0.48, az + (bz - az) * u, f.ry); }
}
function wallRun(ax, az, bx, bz, nx, nz, T = 6) {
  const f = segFrame(ax, az, bx, bz), c = (o, y, h, w, mat) => box(f.L, h, w, mat, f.cx - nx * o, y, f.cz - nz * o, f.ry);
  c(T / 2 - 0.25, 0.55, 1.1, T + 0.5, MS); c(T / 2, WH / 2, WH, T, MB); c(0.35, WH - 0.15, 0.3, 1.0, MS); c(0.7 + (T - 0.7) / 2, WH + 0.06, 0.12, T - 0.7, MTOP);
  merlons(ax, az, bx, bz, nx, nz, WH);
}
// mái cong cổ: mặt mái lõm (dốc ở gần nóc, thoải ở mái hiên), bốn góc vút lên; giữ giao diện { g, r } như mái cũ
function hipRoof(W, D, h, lift = 0.45) {
  const e = 0.35, Wx = W / 2 + e, Dz = D / 2 + e, r = Math.max(0.2, (W - D) / 2) * 0.95, g = new THREE.PlaneGeometry(2 * Wx, 2 * Dz, 40, 24); g.rotateX(-PI / 2);
  const P = g.attributes.position, uv = g.attributes.uv, L = lift * 1.6;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), tx = clamp((Math.abs(x) - r) / (Wx - r)), tz = clamp(Math.abs(z) / Dz), t = Math.max(tx, tz), m = Math.min(tx, tz);
    const y = h * Math.pow(1 - t, 1.6) + L * 0.8 * Math.pow(t, 2.5) * Math.pow(m, 1.6), fl = 1;
    P.setXYZ(i, x * fl, y, z * fl); uv.setXY(i, (tz >= tx ? x : z) / 1.6, t * (Dz + h) / 2.2); }
  g.computeVertexNormals(); return { g, r };
}
// lầu / điện: cột đỏ, mái chồng diêm hai tầng, góc mái cong, bờ nóc có rồng chầu
function pavilion(cx, y, cz, w, d, roof = MYEL, ry = 0, ch = 3) {
  const R = (lx, lz) => [cx + lx * Math.cos(ry) + lz * Math.sin(ry), cz - lx * Math.sin(ry) + lz * Math.cos(ry)];
  const at = (g, mat, lx, ly, lz) => { const p = R(lx, lz); addG(g, mat, TM(p[0], y + ly, p[1], ry)); };
  at(boxG(w + 0.6, 0.4, d + 0.6), MSL, 0, 0.2, 0);
  const col = () => new THREE.CylinderGeometry(0.17, 0.19, ch, 8), nx = Math.max(2, Math.round(w / 2.8)), xs = [...Array(nx + 1)].map((_, i) => -w / 2 + 0.5 + i * (w - 1) / nx);
  for (const lx of xs) for (const lz of [-d / 2 + 0.5, d / 2 - 0.5]) at(col(), MRED, lx, 0.4 + ch / 2, lz);
  for (const lz of [-d / 2 + 0.5 + (d - 1) / 3, d / 2 - 0.5 - (d - 1) / 3]) for (const lx of [-w / 2 + 0.5, w / 2 - 0.5]) at(col(), MRED, lx, 0.4 + ch / 2, lz);
  at(boxG(w - 2.2, ch - 0.3, d - 2.2), MLAT, 0, 0.4 + (ch - 0.3) / 2, 0);
  for (const s of [-1, 1]) { at(boxG(w - 0.6, 0.55, 0.12), MRED, 0, 0.68, s * (d / 2 - 0.5)); at(boxG(0.12, 0.55, d - 0.6), MRED, s * (w / 2 - 0.5), 0.68, 0); }
  at(boxG(w - 0.6, 0.3, d - 0.6), MRED, 0, ch + 0.4, 0); at(boxG(w - 0.5, 0.08, d - 0.5), MGOLD, 0, ch + 0.26, 0);
  const lo = hipRoof(w + 1.8, d + 1.8, 1.25); at(lo.g, roof, 0, ch + 0.5, 0);
  at(boxG(w - 2.6, 1.1, d - 2.6), MBAND, 0, ch + 1.7, 0);
  const up = hipRoof(w - 0.6, d - 0.6, 2.0, 0.55); at(up.g, roof, 0, ch + 2.15, 0);
  at(boxG(up.r * 2 + 0.6, 0.32, 0.32), MGOLD, 0, ch + 4.2, 0);
  for (const s of [-1, 1]) { at(boxG(0.32, 0.8, 0.32), MGOLD, s * (up.r + 0.25), ch + 4.55, 0); const q = R(s * (up.r + 0.05), 0); addG(new THREE.TorusGeometry(0.32, 0.09, 5, 10, PI * 1.4), MGOLD, TM(q[0], y + ch + 5.05, q[1], ry, 0, s * 0.6)); /* đầu kìm cuộn */ }
  at(new THREE.SphereGeometry(0.35, 8, 6), MGOLD, 0, ch + 4.6, 0);
}
// khối cửa xây: hình chiếu mặt đứng có các lỗ cửa, đùn theo chiều sâu D (trục z cục bộ), đặt tâm tại (cx, cz) xoay ry
// toạ độ ảnh cho mặt bên của khối đùn: mặt đứng -> (chiều sâu, độ cao) để hàng đá luôn nằm ngang; mặt nằm -> (x, sâu)
const WALL_UV = {
  generateTopUV: (g, v, a, b, c) => [a, b, c].map(i => new THREE.Vector2(v[i * 3], v[i * 3 + 1])),
  generateSideWallUV: (g, v, a, b, c, d) => { const P = i => [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]], A = P(a), B = P(b), vert = Math.abs(A[1] - B[1]) > Math.abs(A[0] - B[0]);
    return [a, b, c, d].map(i => { const p = P(i); return vert ? new THREE.Vector2(p[2], p[1]) : new THREE.Vector2(p[0], p[2]); }); } };
function gateBlock(cx, cz, ry, W, H, D, holes, mat) {
  const sh = new THREE.Shape(); sh.moveTo(-W, 0);
  for (const h of holes) { sh.lineTo(h.x - h.w, 0); sh.lineTo(h.x - h.w, h.h); if (h.arch) sh.absarc(h.x, h.h, h.w, PI, 0, true); else sh.lineTo(h.x + h.w, h.h); sh.lineTo(h.x + h.w, 0); }
  sh.lineTo(W, 0); sh.lineTo(W, H); sh.lineTo(-W, H); sh.lineTo(-W, 0);
  const g = uvScale(new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false, curveSegments: 10, UVGenerator: WALL_UV })); g.translate(0, 0, -D / 2); addG(g, mat, TM(cx, 0, cz, ry));
  // bệ đá chỉ dưới các trụ, chừa trống lối đi qua cửa (không còn thềm cao chắn lối)
  const hs = holes.map(h => [h.x - h.w, h.x + h.w]).sort((p, q) => p[0] - q[0]); let x0 = -W - 0.2;
  for (const [a, b] of [...hs, [W + 0.2, W + 0.2]]) { if (a - x0 > 0.05) { const L = a - x0, xm = (x0 + a) / 2, M = TM(cx, 0, cz, ry).multiply(TM(xm, 0.3, 0)); addG(boxG(L, 0.6, D + 0.4), MSL, M); } x0 = b; }
  addG(boxG(2 * W + 0.3, 0.3, D + 0.3), MSL, TM(cx, H - 0.15, cz, ry)); addG(boxG(2 * W - 0.2, 0.1, D - 0.2), MTILE, TM(cx, H + 0.05, cz, ry));
  for (const [a, b] of hs) { const M = TM(cx, 0, cz, ry).multiply(TM((a + b) / 2, 0.03, 0)); addG(boxG(b - a, 0.06, D), MSL, M); }   // nền đá lát trong lòng cửa, sát mặt đất
}
function doorPair(gx, zD, hw, h, mat, arch) {   // hai cánh cửa gỗ mở vào trong
  const mk = (hx, sgn) => { const gr = new THREE.Group(); gr.position.set(hx, 0, zD); const m = new THREE.Mesh(new THREE.BoxGeometry(hw, h, 0.22), mat); m.position.set(sgn * hw / 2, h / 2, 0); m.castShadow = m.receiveShadow = true; gr.add(m);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { const st = new THREE.Mesh(new THREE.SphereGeometry(0.06, 5, 4), MGOLD); st.position.set(sgn * (hw * 0.2 + c * hw * 0.3), h * (0.15 + r * 0.17), 0.13); gr.add(st); } scene.add(gr); return gr; };
  doors.push({ l: mk(gx - hw, 1), r: mk(gx + hw, -1) });
  if (arch) { const tr = new THREE.Mesh(new THREE.CircleGeometry(hw, 16, 0, PI), MDOOR); tr.position.set(gx, h, zD); scene.add(tr); }
}
{
  // ===== NGỌ MÔN: đế chữ U gạch đỏ, 3 cửa mặt chính + 2 cửa Dịch Môn xuyên qua hai cánh =====
  const zc = WZ - 5;   // thân giữa: từ WZ-10 tới WZ
  gateBlock(0, zc, 0, 20, HB, 10, [{ x: -8, w: 1.5, h: 4.0 }, { x: 0, w: 2.2, h: 4.8 }, { x: 8, w: 1.5, h: 4.0 }], MBW);
  for (const s of [-1, 1]) {
    gateBlock(s * 26, (WZ - 10 + WING_Z) / 2, 0, 6, HB, WING_Z - WZ + 10, [{ x: 0, w: 2.2, h: 3.4, arch: true }], MBW);
    const ring = new THREE.TorusGeometry(0.75, 0.16, 6, 16); addG(ring, MSL, TM(s * 30.2, 3.2, WING_Z + 0.05)); addG(new THREE.CircleGeometry(0.62, 16), MDOOR, TM(s * 30.2, 3.2, WING_Z + 0.03));
    for (const x of [21.6, 30.2]) addG(new THREE.TorusGeometry(0.75, 0.16, 6, 16), MSL, TM(s * (x === 21.6 ? 20 : 32) + s * 0.05, 3.2, WZ + 9, PI / 2));   // cửa sổ tròn hai bên hông cánh
    balustrade(s * 20.3, WZ, s * 20.3, WING_Z - 0.3, HB); balustrade(s * 31.7, WZ - 9.7, s * 31.7, WING_Z - 0.3, HB); balustrade(s * 20.3, WING_Z - 0.3, s * 31.7, WING_Z - 0.3, HB);
    pavilion(s * 26, HB, WZ + 3, 13, 8, MGRN, PI / 2); pavilion(s * 26, HB, WZ + 13, 8, 7.5, MGRN);
    pavilion(s * 13.5, HB, zc - 1.2, 8, 6.6, MGRN);
  }
  balustrade(-20, WZ - 0.3, 20, WZ - 0.3, HB); balustrade(-32, WZ - 9.7, 32, WZ - 9.7, HB);
  pavilion(0, HB, zc - 1.2, 17, 7, MYEL, 0, 4.2);   // Lầu Ngũ Phụng (mái chính vàng cam)
  for (const s of [-1, 0, 1]) for (const k of [-1, 1]) box(0.5, s ? 4.3 : 5.1, 0.25, MSL, s * 8 + k * (s ? 1.75 : 2.45), (s ? 4.3 : 5.1) / 2, WZ + 0.13);   // khung đá quanh cửa
  box(3.2, 0.9, 0.2, MGOLD, 0, 5.55, WZ + 0.12); box(2.8, 0.7, 0.26, MDOOR, 0, 5.55, WZ + 0.14);
  doorPair(0, WZ - 1.2, 2.2, 4.8, MDG, false); for (const s of [-1, 1]) box(3.0, 4.0, 0.25, MWD, s * 8, 2.0, WZ - 1.2);
  doorPair(-26, WING_Z - 1.2, 2.2, 3.4, MDOOR, true); doorPair(26, WING_Z - 1.2, 2.2, 3.4, MDOOR, true);
  // sân trước Ngọ Môn: lát gạch, đường đá giữa
  plane(40, WING_Z - WZ, MTILE, 0, 0.05, (WZ + WING_Z) / 2); plane(6, WING_Z - WZ + 2, MSL, 0, 0.07, (WZ + WING_Z) / 2 + 1);
  // ===== tường Hoàng thành =====
  wallRun(CW.x0, WZ, -32, WZ, 0, 1); wallRun(32, WZ, CW.x1, WZ, 0, 1);
  for (const sd of [-1, 1]) wallRun(sd * 96, WZ, sd * 96, CW.zb, sd, 0);
  wallRun(CW.x0, CW.zb, CW.x1, CW.zb, 0, -1);
  for (const [x, z, ry] of [[-96, -104, PI / 2], [96, -104, PI / 2], [0, CW.zb, 0]]) {   // cửa Chương Đức, Hiển Nhơn, Hòa Bình
    const off = ry ? Math.sign(x) * -3 : 3; gateBlock(x + (ry ? off : 0), z + (ry ? 0 : off), ry, 7, WH + 0.6, 7, [{ x: 0, w: 1.8, h: 3.0, arch: true }], MB);
    pavilion(x + (ry ? off : 0), WH + 0.6, z + (ry ? 0 : off), 9, 5.5, MYEL, ry);
  }
  for (const p of [[-34, WING_Z], [34, WING_Z]]) place('banner', p[0], p[1] - 1.5, 0, 0.9, [1.4, 0.55, 0.42]);
  wallFlags();
  for (const x of [-60, 60]) { const L = 15, a = Math.atan2(WH, L); box(Math.hypot(L, WH), 0.7, 3.6, MTOP, x, WH / 2 - 0.2, WZ - 7.9, 0, 0, x > 0 ? a : -a); }
  // ===== nền trong Hoàng thành: cỏ + đường lát =====
  plane(192, CW.zb - WZ < 0 ? WZ - CW.zb : 1, MLAWN, 0, 0.04, (WZ + CW.zb) / 2);
  const road = (w, d, x, z) => plane(w, d, MSL, x, 0.06, z);
  road(8, WZ - CW.zb, 0, (WZ + CW.zb) / 2); road(186, 5, 0, -116); road(186, 5, 0, -128 - 28); for (const x of [-40, 40]) road(5, WZ - CW.zb - 10, x, (WZ + CW.zb) / 2 - 5);
  plane(76, 34, MTILE, 0, 0.05, -97);   // sân tập kết quân trước Ngọ Môn (phía trong)
  for (const x of [-26, 26]) plane(18, 34, MTILE, x, 0.055, -97);
  // Hồ Thái Dịch + cầu Trung Đạo
  { const MW = new THREE.MeshStandardMaterial({ color: 0x3e6e68, roughness: 0.18, metalness: 0.15 });
    for (const s of [-1, 1]) { const cx = s * 18, cz = -124, w = 26, d = 9; plane(w, d, MW, cx, 0.08, cz); for (const k of [-1, 1]) { box(w + 0.8, 0.5, 0.4, MSL, cx, 0.25, cz + k * (d / 2 + 0.2)); box(0.4, 0.5, d, MSL, cx + k * (w / 2 + 0.2), 0.25, cz); } }
    box(7, 0.4, 11, MSL, 0, 0.3, -124); for (const k of [-1, 1]) for (let i = 0; i <= 5; i++) box(0.3, 0.8, 0.3, MSL, k * 3.3, 0.7, -129 + i * 2); for (const k of [-1, 1]) box(0.2, 0.12, 10, MRED, k * 3.3, 0.95, -124);
    const R = rng(55), lp = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.45, 0.45, 0.03, 9), new THREE.MeshStandardMaterial({ color: 0x4f7a34 }), 80), M = new THREE.Matrix4(); let a = 0;
    for (let i = 0; i < 80; i++) { const s = R() < 0.5 ? -1 : 1; M.compose(V3(s * (6 + R() * 24), 0.1, -124 + (R() - 0.5) * 8), new THREE.Quaternion(), V3(1, 1, 1).multiplyScalar(0.6 + R())); lp.setMatrixAt(a++, M); } lp.count = a; scene.add(lp); }
  // sân Đại Triều Nghi + điện Thái Hòa
  box(34, 0.5, 12, MSL, 0, 0.25, -136); box(26, 0.5, 8, MSL, 0, 0.75, -136);
  box(32, 1.3, 17, MSL, 0, 0.65, -149); pavilion(0, 1.3, -149, 26, 13, MYEL, 0, 3.6);
  for (let k = 0; k < 4; k++) box(6, 0.33, 0.6, MSL, 0, 0.16 + k * 0.33, -139.5 - k * 0.6);
  // Tử Cấm Thành: tường thấp, Đại Cung Môn, Cần Chánh, Kiến Trung
  { const z0 = -160, z1 = -186, x = 34, H = 3.8;
    for (const s of [-1, 1]) { box(x - 5, H, 1.2, MOCH, s * (x + 5) / 2, H / 2, z0); box(1.2, H, z0 - z1, MOCH, s * x, H / 2, (z0 + z1) / 2); box(x - 5 + 0.3, 0.25, 1.5, MTILE, s * (x + 5) / 2, H, z0); box(1.5, 0.25, z0 - z1 + 0.3, MTILE, s * x, H, (z0 + z1) / 2); }
    box(10, 4.2, 3, MBW, 0, 2.1, z0); pavilion(0, 4.2, z0, 9, 4.5, MYEL);
    box(22, 1.0, 11, MSL, 0, 0.5, -170); pavilion(0, 1.0, -170, 18, 9, MYEL, 0, 3.2); pavilion(0, 0.6, -181, 14, 6.5, MYEL); }
  // hai bên: Thế Miếu, Hưng Miếu (tây) — Thái Miếu, Triệu Miếu (đông) — Diên Thọ, Duyệt Thị Đường
  const compound = (cx, cz, w, d) => { for (const s of [-1, 1]) { box(w, 2.4, 0.8, MOCH, cx, 1.2, cz + s * d / 2); box(0.8, 2.4, d, MOCH, cx + s * w / 2, 1.2, cz); box(w + 0.3, 0.2, 1.1, MTILE, cx, 2.45, cz + s * d / 2); box(1.1, 0.2, d + 0.3, MTILE, cx + s * w / 2, 2.45, cz); } box(4, 3, 1.1, MBW, cx, 1.5, cz + d / 2); };
  for (const s of [-1, 1]) {
    compound(s * 68, -146, 40, 26); pavilion(s * 68, 0.6, -148, 28, 9, MYEL, 0, 3.0); for (const k of [-1, 1]) pavilion(s * 68 + k * 14, 0.4, -138, 5, 5, MGRN);
    compound(s * 68, -122, 26, 14); pavilion(s * 68, 0.5, -123, 13, 7.5, MYEL);
    pavilion(s * 66, 0.5, -177, 14, 8, s < 0 ? MYEL : MGRN); pavilion(s * 82, 0.4, -177, 7, 6, MYEL);
  }
  // cây xanh trên các bãi cỏ (tránh khu tập kết quân và công trình)
  { const R = rng(12), keys = ['tree1', 'tree2', 'bamboo'], avoid = [[-40, -116, 40, -76], [-34, -190, 34, -128], [-90, -162, -46, -108], [46, -162, 90, -108], [-92, -186, -56, -168], [56, -186, 92, -168], [-6, -190, 6, -72]];
    let n = 0; for (let i = 0; i < 400 && n < 70; i++) { const x = (R() * 2 - 1) * 90, z = WZ - 4 - R() * (WZ - CW.zb - 8); if (avoid.some(q => x > q[0] - 3 && x < q[2] + 3 && z > q[1] - 3 && z < q[3] + 3) || Math.abs(z + 116) < 4 || Math.abs(z + 156) < 4 || Math.abs(Math.abs(x) - 40) < 4 || (z > WZ - 12 && Math.abs(Math.abs(x) - 60) < 10)) continue;
      const o = inst(keys[n % 2 === 0 ? 0 : 1]); o.scale.setScalar(1.3 + R() * 1.2); o.position.set(x, 0, z); o.rotation.y = R() * 6.28; scene.add(o); n++; } }
  // ===== HÀO NƯỚC ôm sát tường, vòng ra trước Ngọ Môn; cầu đá trước 3 cửa =====
  const wy = -1.15, MW = new THREE.MeshStandardMaterial({ color: 0x3e6e68, roughness: 0.18, metalness: 0.15 }), L = MOAT_LOOP, nL = L.length;
  for (const q of MOAT_RECTS) plane(q[2] - q[0], q[3] - q[1], MW, (q[0] + q[2]) / 2, wy, (q[1] + q[3]) / 2);
  const nrm = i => { const a = L[i], b = L[(i + 1) % nL]; return [-Math.sign(b[1] - a[1]), Math.sign(b[0] - a[0])]; };
  for (const s of [-1, 1]) { const Q = L.map((p, i) => { const n1 = nrm((i - 1 + nL) % nL), n2 = nrm(i); return [p[0] + s * MOAT_HW * (n1[0] + n2[0]), p[1] + s * MOAT_HW * (n1[1] + n2[1])]; });
    for (let i = 0; i < nL; i++) { const A = Q[i], B = Q[(i + 1) % nL], nn = nrm(i), f = segFrame(A[0], A[1], B[0], B[1]); box(f.L + 0.6, 1.75, 0.6, MS, f.cx - s * nn[0] * 0.3, -0.72, f.cz - s * nn[1] * 0.3, f.ry); } }
  for (const gx of GATES) { const zc = (MOAT_IN + MOAT_OUT) / 2, Lb = MOAT_OUT - MOAT_IN + 2; box(2 * BRIDGE_HW, 0.55, Lb, MSL, gx, -0.26, zc);
    for (const s of [-1, 1]) { box(0.32, 0.75, Lb, MSL, gx + s * (BRIDGE_HW - 0.16), 0.35, zc); for (let k = 0; k <= 4; k++) box(0.42, 1.0, 0.42, MSL, gx + s * (BRIDGE_HW - 0.16), 0.5, MOAT_IN - 1 + k * Lb / 4); }
    for (const z of [zc - 1.8, zc + 1.8]) box(2 * BRIDGE_HW - 0.6, 1.2, 1.0, MS, gx, -1.0, z); }
  for (const [x, z] of [[-96, -104], [96, -104]]) { const sx = Math.sign(x); box(12, 0.55, 6, MSL, x + sx * 7, -0.26, z); }
  box(6, 0.55, 12, MSL, 0, -0.26, CW.zb - 7);
  { const R = rng(31), lp = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.45, 0.45, 0.03, 9), new THREE.MeshStandardMaterial({ color: 0x4f7a34, roughness: 0.8 }), 500), fw = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 6, 4), new THREE.MeshStandardMaterial({ color: 0xe48aa4, roughness: 0.6 }), 120), M = new THREE.Matrix4();
    let a = 0, b = 0; for (let i = 0; i < 900 && a < 500; i++) { const q = MOAT_RECTS[Math.floor(R() * MOAT_RECTS.length)], x = q[0] + 0.8 + R() * (q[2] - q[0] - 1.6), z = q[1] + 0.8 + R() * (q[3] - q[1] - 1.6);
      if (R() < 0.45 || GATES.some(g => Math.abs(x - g) < BRIDGE_HW + 1 && z > MOAT_IN - 1 && z < MOAT_OUT + 1)) continue; const s = 0.6 + R() * 0.9; M.compose(V3(x, wy + 0.02, z), new THREE.Quaternion(), V3(s, 1, s)); lp.setMatrixAt(a++, M); if (R() < 0.25 && b < 120) { M.compose(V3(x + 0.2, wy + 0.25, z), new THREE.Quaternion(), V3(1, 1.3, 1)); fw.setMatrixAt(b++, M); } }
    lp.count = a; fw.count = b; scene.add(lp, fw); }
  for (const [mat, geos] of BATCH) { const m = new THREE.Mesh(mergeGeometries(geos, false), mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
}
// phe công thành: trại, máy ném đá; thang để sẵn trong trại vì không qua được hào
{
  const R = rng(9);
  const CZ = BZ;   // trại xanh lùi về nam cùng trận địa xanh
  for (let i = 0; i < 11; i++) place('tent', -85 + i * 17, 82 + CZ + (i % 2) * 7, 0.2 * (i % 3), 1.6, [0.75, 0.9, 1.25]);
  place('ctent', 0, 98 + CZ, 0, 1.2, [0.75, 0.9, 1.25]);
  for (let i = 0; i < 7; i++) place('banner', -72 + i * 24, 70 + CZ, 0, 0.9, [0.55, 0.75, 1.3]);
  for (const x of [-30, 30, -70, 70]) TREBS.push(place('trebuchet', x, 64 + CZ, PI, 0.7, [0.85, 0.95, 1.1]));
  for (let i = 0; i < 6; i++) place('cart', -60 + i * 24, 76 + CZ, 0.2, 0.9);
  for (const x of [-22, 22]) place('drum', x, 68 + CZ, 0, 1.0);
  const ladderMat = new THREE.MeshStandardMaterial({ color: 0x7a5a34, flatShading: true });
  for (const [x, z0] of [[-50, 74], [-47, 75.5], [44, 74], [47, 75.5], [8, 76]]) for (let j = 0; j < 3; j++) { const z = z0 + CZ; const g = new THREE.Group(); for (const sx of [-0.45, 0.45]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 10.5), ladderMat); b.position.x = sx; g.add(b); }
    for (let k = 0; k < 11; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.08), ladderMat); r.position.z = -5 + k; g.add(r); } g.position.set(x + j * 0.2, 0.08 + j * 0.13, z); g.rotation.y = PI / 2 + j * 0.06; g.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(g); }
  const keys = ['tree1', 'tree2', 'bamboo'];
  for (let i = 0; i < 170; i++) { const a = R() * 6.283, r = 125 + R() * 230, x = Math.cos(a) * r * 1.2, z = 20 + Math.sin(a) * r; if (z < -20 && Math.abs(x) < 125) continue; const o = inst(keys[i % 3]); o.scale.setScalar(1.8 + R() * 2.4); o.position.set(x, G(x, z) - 0.2, z); o.rotation.y = R() * 6.28; scene.add(o); }
  for (let i = 0; i < 14; i++) { const a = R() * 6.283, r = 310 + R() * 90, x = Math.cos(a) * r * 1.3, z = 20 + Math.sin(a) * r; const o = inst('peak'); o.scale.set(6 + R() * 6, 6 + R() * 8, 6 + R() * 6); o.position.set(x, G(x, z) - 1, z); o.rotation.y = R() * 6.28; scene.add(o); }
}


// ---------- toán học xương & IK ----------
const _a = new THREE.Quaternion(), _b = new THREE.Quaternion(), _p1 = V3(), _p2 = V3(), _p3 = V3(), _p4 = V3(), _mm = new THREE.Matrix4();
function setWorldQuat(bone, q) { bone.parent.getWorldQuaternion(_a); bone.quaternion.copy(_a.invert().multiply(q)); bone.updateMatrixWorld(true); }
const basisQuat = (c1, c2, c3) => { _mm.makeBasis(c1, c2, c3); return new THREE.Quaternion().setFromRotationMatrix(_mm); };
function ikArm(upper, lower, hand, target, pole, l1, l2) {
  const S = upper.getWorldPosition(_p1.clone()), E0 = lower.getWorldPosition(_p2.clone());
  const to = target.clone().sub(S); let d = to.length(); const u = to.divideScalar(d || 1);
  d = clamp(d, Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.998);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const pv = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))); if (pv.lengthSq() < 1e-6) pv.set(0, -1, 0); pv.normalize();
  const E = S.clone().addScaledVector(u, a).addScaledVector(pv, h), T = S.clone().addScaledVector(u, d);
  let q = new THREE.Quaternion().setFromUnitVectors(E0.sub(S).normalize(), E.clone().sub(S).normalize());
  upper.getWorldQuaternion(_b); setWorldQuat(upper, q.multiply(_b));
  const E1 = lower.getWorldPosition(_p3.clone()), H1 = hand.getWorldPosition(_p4.clone());
  q = new THREE.Quaternion().setFromUnitVectors(H1.sub(E1).normalize(), T.clone().sub(E1).normalize());
  lower.getWorldQuaternion(_b); setWorldQuat(lower, q.multiply(_b));
}
const dirFromYP = (yaw, pitch) => V3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
// ---- tư thế giáo/khiên (đã hiệu chỉnh ở trang crossbow-battle) ----
function spearQuat(F) { const up = V3(0, 1, 0), side = new THREE.Vector3().crossVectors(up, F).normalize().multiplyScalar(-1), c3 = F.clone(), c1 = side, c2 = new THREE.Vector3().crossVectors(c3, c1); return basisQuat(c1, c2, c3); }
function shieldQuat(N) { const up = V3(0, 1, 0), c2 = N.clone().normalize(), c3 = up.clone().addScaledVector(c2, -up.dot(c2)).normalize(), c1 = new THREE.Vector3().crossVectors(c2, c3); return basisQuat(c1, c2, c3); }
const SKEY = {
  guard: { R: [-0.16, 1.04, 0.22], yaw: 0.10, pit: 0.14, L: [0.22, 1.16, 0.34], N: [0.15, 0.1, 1], twist: -0.35, lean: 0.05 },
  windup: { R: [-0.14, 1.12, -0.02], yaw: 0.05, pit: 0.10, L: [0.20, 1.20, 0.40], N: [0.1, 0.1, 1], twist: -0.55, lean: -0.06 },
  thrust: { R: [-0.10, 1.22, 0.50], yaw: 0.0, pit: 0.0, L: [0.22, 1.12, 0.28], N: [0.3, 0.1, 1], twist: 0.10, lean: 0.28 },
};
const SRES = {}; for (const k in SKEY) { const K = SKEY[k], F = dirFromYP(K.yaw, K.pit); SRES[k] = { R: V3(...K.R), q: spearQuat(F), L: V3(...K.L), Lq: shieldQuat(V3(...K.N).normalize()), twist: K.twist, lean: K.lean }; }
const spMix = (a, b, u) => ({ R: a.R.clone().lerp(b.R, u), q: a.q.clone().slerp(b.q, u), L: a.L.clone().lerp(b.L, u), Lq: a.Lq.clone().slerp(b.Lq, u), twist: lerp(a.twist, b.twist, u), lean: lerp(a.lean, b.lean, u) });
function spearPhase(ph) {   // chu kỳ đâm: thủ thế -> giương -> đâm -> thu về
  if (ph < 0.3) return spMix(SRES.guard, SRES.windup, ease(ph / 0.3));
  if (ph < 0.45) return spMix(SRES.windup, SRES.thrust, (ph - 0.3) / 0.15);
  if (ph < 0.6) return SRES.thrust;
  return spMix(SRES.thrust, SRES.guard, ease((ph - 0.6) / 0.4));
}
const POSE_BONES = ['Spine', 'Spine1', 'Spine2', 'Head', 'RightArm', 'RightForeArm', 'RightHand', 'LeftArm', 'LeftForeArm', 'LeftHand'];
const LEG_BONES = ['LeftUpLeg', 'LeftLeg', 'LeftFoot', 'RightUpLeg', 'RightLeg', 'RightFoot'];
function bonesOf(o) { const b = {}; o.traverse(x => { if (x.isBone) b[x.name] = x; }); return b; }
function armLens(u) { u.obj.updateMatrixWorld(true); const wp = n => u.bone[n].getWorldPosition(V3()); u.lenL = [wp('LeftArm').distanceTo(wp('LeftForeArm')), wp('LeftForeArm').distanceTo(wp('LeftHand'))]; u.lenR = [wp('RightArm').distanceTo(wp('RightForeArm')), wp('RightForeArm').distanceTo(wp('RightHand'))]; }
function savePose(u) { u.clean = u.clean || {}; for (const n of POSE_BONES.concat(LEG_BONES)) (u.clean[n] = u.clean[n] || new THREE.Quaternion()).copy(u.bone[n].quaternion); (u.hipPos = u.hipPos || V3()).copy(u.bone.Hips.position); }
function restorePose(u) { if (!u.clean) return; for (const n in u.clean) u.bone[n].quaternion.copy(u.clean[n]); u.bone.Hips.position.copy(u.hipPos); }
function applySpearPose(u, P) {
  const b = u.bone; savePose(u);
  for (const n of ['Spine', 'Spine1', 'Spine2']) { _a.setFromEuler(new THREE.Euler(P.lean / 3, P.twist / 3, 0, 'YXZ')); b[n].quaternion.multiply(_a); }
  u.obj.updateMatrixWorld(true);
  const rq = u.obj.getWorldQuaternion(new THREE.Quaternion()), W = p => u.obj.localToWorld(p.clone()), Wd = d => d.clone().applyQuaternion(rq);
  ikArm(b.RightArm, b.RightForeArm, b.RightHand, W(P.R), Wd(V3(-0.6, -1, -0.2)), u.lenR[0], u.lenR[1]); setWorldQuat(b.RightHand, rq.clone().multiply(P.q));
  ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, W(P.L), Wd(V3(0.6, -1, -0.2)), u.lenL[0], u.lenL[1]); setWorldQuat(b.LeftHand, rq.clone().multiply(P.Lq));
  u.obj.updateMatrixWorld(true);
}

// ---------- cung: bỏ dây tĩnh, dây động theo tay ----------
LIB.bow.scene.traverse(m => {
  if (!m.isMesh) return; const g = m.geometry, pos = g.attributes.position; if (!g.index) return;
  const ix = g.index.array, keep = [];
  for (let i = 0; i < ix.length; i += 3) {
    let str = true, lo = true, hi = true; const col = g.attributes.color;
    for (let k = 0; k < 3; k++) { const v = ix[i + k], y = pos.getY(v); if (!col || col.getZ(v) <= col.getX(v)) str = false; if (y >= 0.2) lo = false; if (y <= 1.25) hi = false; }
    if (lo || hi) str = false; if (!str) keep.push(ix[i], ix[i + 1], ix[i + 2]);
  }
  g.setIndex(keep);
});
const bowC = new THREE.Box3().setFromObject(LIB.bow.scene).getCenter(new THREE.Vector3()), GRIP_Y = 0.68;
const BOW_BACK = { p: [0, -0.3, -0.2], r: [0, PI, 0.9] };
// ---------- tên, ống tên, cung uốn ----------
const ARROW_L = 0.85, BOW_S = 0.96;
function colBox(parts, w, h, d, pos, col, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); g.translate(...pos); g.deleteAttribute('uv'); const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(g.index ? g.toNonIndexed() : g); }
// tên: gốc ở khấc đuôi, mũi theo +z; thân 2 cm, mũi sắt, lông đuôi sáng 0.12 m
const ARROW_GEO = (() => { const p = [];
  colBox(p, 0.02, 0.02, 0.80, [0, 0, 0.40], 0x7a5532); colBox(p, 0.03, 0.012, 0.05, [0, 0, 0.825], 0x3c3a38);
  colBox(p, 0.004, 0.046, 0.12, [0, 0, 0.075], 0xf6f0e0); colBox(p, 0.004, 0.046, 0.12, [0, 0, 0.075], 0xf6f0e0, PI / 2); colBox(p, 0.026, 0.026, 0.015, [0, 0, 0.0075], 0xd8c89a);
  return mergeGeometries(p); })();
const ARROW_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
// ống tên dài (miệng ở gốc, trục +y hướng ra ngoài), 5 mũi tên cắm sẵn ló đuôi lông
const QUIVER_L = 0.70;
const QUIVER_GEO = (() => { const p = [], cyl = new THREE.CylinderGeometry(0.06, 0.05, QUIVER_L, 8, 1, false); cyl.translate(0, -QUIVER_L / 2, 0); cyl.deleteAttribute('uv');
  const c = new THREE.Color(0x5a3a22), n = cyl.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); cyl.setAttribute('color', new THREE.BufferAttribute(a, 3)); p.push(cyl.toNonIndexed());
  colBox(p, 0.13, 0.03, 0.13, [0, -0.02, 0], 0x8a6a3a); colBox(p, 0.125, 0.03, 0.125, [0, -QUIVER_L * 0.6, 0], 0x8a6a3a);
  for (const [x, z, s] of [[0.02, 0.02, 0.2], [-0.025, 0.015, 0.17], [0.0, -0.025, 0.22], [0.028, -0.02, 0.15], [-0.02, -0.025, 0.19]]) { const g = ARROW_GEO.clone(); g.rotateX(PI / 2); g.translate(x, s, z); p.push(g); }
  return mergeGeometries(p); })();
const bowGeos = []; LIB.bow.scene.traverse(m => { if (m.isMesh) bowGeos.push([m.geometry, m.geometry.attributes.position.array.slice()]); });
// uốn cung theo độ kéo: hai đầu cung lùi về phía người (+x cục bộ) b (đơn vị cục bộ), bậc 2 từ vùng cách tay cầm > 0.15
const BOW_TOP = 1.454, TIP_X = 0.115;
function bendBow(b) { for (const [g, o] of bowGeos) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const y = o[i + 1], dy = Math.abs(y - GRIP_Y), L = y > GRIP_Y ? BOW_TOP - GRIP_Y : GRIP_Y; let x = o[i], yy = y;
  if (dy > 0.15) { const w = ((dy - 0.15) / (L - 0.15)) ** 2; x += b * w; yy -= Math.sign(y - GRIP_Y) * b * 0.25 * w; } a[i] = x; a[i + 1] = yy; a[i + 2] = o[i + 2]; } g.attributes.position.needsUpdate = true; } }
// ---------- tư thế bắn cung (nướng): mặt phẳng bắn hướng +z, thân quay ngang (root -90°), vai trái hướng đích ----------
const UPV = V3(0, 1, 0), XN = V3(-1, 0, 0), ZP = V3(0, 0, 1);
const qAxis = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax, a);
const dirEl = (el, yawToFront = 0) => V3(-Math.sin(yawToFront) * Math.cos(el), Math.sin(el), Math.cos(yawToFront) * Math.cos(el));   // hướng cao độ el, lệch về phía trước thân (-x) góc yawToFront
// điểm cục bộ trên cung (gốc = tay cầm, +x lùi về người, +y lên trên, -z phía phải người bắn)
const REST_L = V3(-0.07, 0.05, -0.045), TIPL = b => [V3(TIP_X + b, BOW_TOP - GRIP_Y - b * 0.25, 0), V3(TIP_X + b, -GRIP_Y + b * 0.25, 0)];
const JAW = V3(-0.055, 0.025, 0.07);   // góc hàm phải (toạ độ thân người, thân nhìn +z)
function bowQuat(Fb, cant) { const top0 = UPV.clone().addScaledVector(Fb, -UPV.dot(Fb)).normalize(), top = top0.applyQuaternion(qAxis(Fb, cant)), c1 = Fb.clone().negate(), c3 = new THREE.Vector3().crossVectors(c1, top); return basisQuat(c1, top, c3); }
function archerBase(u, rootRot, stance) {
  poseAt(u, u.cIdle, 0.3); u.root.rotation.set(0, rootRot, 0); u.root.updateMatrixWorld(true); const b = u.bone;
  u.hn = b.Head.getWorldQuaternion(new THREE.Quaternion()); u.nn = b.Neck.getWorldQuaternion(new THREE.Quaternion());
  if (stance) { b.Hips.position.copy(u.hip0); b.Hips.position.y += 0.01 / u.hipScale;   // hông giữ cao (gối gần thẳng) u.obj.updateMatrixWorld(true);
    const rootW = u.root.getWorldPosition(V3()), rq = u.root.getWorldQuaternion(new THREE.Quaternion()), fwd = V3(0, 0, 1).applyQuaternion(rq);
    for (const [sd, dir] of [['Left', 1], ['Right', -1]]) { const T = rootW.clone().addScaledVector(ZP, dir * 0.28); T.y = rootW.y + u.ankleH;
      ikArm(b[sd + 'UpLeg'], b[sd + 'Leg'], b[sd + 'Foot'], T, fwd.clone().addScaledVector(ZP, dir * 0.15), u.legL[sd][0], u.legL[sd][1]); setWorldQuat(b[sd + 'Foot'], rq.clone().multiply(u.footRest[sd])); } }
  u.obj.updateMatrixWorld(true);
}
// gập sườn (nâng vai trái theo góc ngẩng) và quay đầu nhìn dọc tên
function archerTorso(u, sb, hy, hp) {
  const b = u.bone; for (const n of ['Spine', 'Spine1', 'Spine2']) setWorldQuat(b[n], qAxis(XN, sb / 3).multiply(b[n].getWorldQuaternion(new THREE.Quaternion())));
  const f0 = V3(0, 0, 1).applyQuaternion(u.hn), a0 = Math.atan2(f0.x, f0.z), yaw = -a0 * hy;
  setWorldQuat(b.Neck, qAxis(UPV, yaw * 0.4).multiply(u.nn.clone()));
  const qy = qAxis(UPV, yaw), f1 = f0.clone().applyQuaternion(qy), e1 = Math.asin(clamp(f1.y, -1, 1)), ax = new THREE.Vector3().crossVectors(V3(f1.x, 0, f1.z).normalize(), UPV).normalize();
  const qd = qAxis(ax, hp - e1).multiply(qy).multiply(u.hn); setWorldQuat(b.Head, qd); u.qrel = qd.clone().multiply(u.hn.clone().invert());
  u.obj.updateMatrixWorld(true);
}
const wp = (u, n) => u.bone[n].getWorldPosition(V3());
function anchorPt(u) { const rq = u.root.getWorldQuaternion(new THREE.Quaternion()); return wp(u, 'Head').add(JAW.clone().applyQuaternion(rq).applyQuaternion(u.qrel)); }
const palmPt = (u, sd) => { const h = wp(u, sd + 'Hand'); return h.clone().add(h.clone().sub(wp(u, sd + 'ForeArm')).normalize().multiplyScalar(0.06)); };
// khung khoá: toạ độ tuyệt đối của đích tay trái/phải, hướng cung, tên...
function keySpec(u, name, th) {
  const S = { root: -PI / 2, stance: true, sb: 0, hy: 0.6, hp: -0.25, cant: 0, bend: 0, arrow: 'none', poleR: V3(0.7, -0.3, -0.6), poleL: V3(0, -1, 0) };
  const reachL = u.lenL[0] + u.lenL[1];
  const pre = () => { archerBase(u, S.root, S.stance); archerTorso(u, S.sb, S.hy, S.hp); };
  const bowLow = (el, yf, cant, ext) => { S.Fb = dirEl(el, yf); S.cant = cant; S.WL = wp(u, 'LeftArm').addScaledVector(S.Fb, reachL * ext); };
  const qm = () => { const m = u.quiver.matrixWorld, o = V3().setFromMatrixPosition(m), ax = V3(0, 1, 0).transformDirection(m); return [o, ax]; };
  if (name === 'A0' || name === 'A1' || name === 'F1') {   // A0: tay phải chạm miệng ống tên; A1: rút tên ra hết; F1: giữa pha hạ cung
    S.hp = -0.3; S.hy = 0.55; pre(); bowLow(-0.52, 0.55, 0.6, 0.9); const [o, ax] = qm();
    if (name === 'A0') { S.WR = o.clone().addScaledVector(ax, 0.055); S.arrow = 'hand'; S.dir = ax.clone().negate(); }
    else if (name === 'A1') { S.WR = o.clone().addScaledVector(ax, 0.82); S.arrow = 'hand'; S.dir = ax.clone().negate(); S.Fb = dirEl(-0.45, 0.5); S.WL = wp(u, 'LeftArm').addScaledVector(S.Fb, reachL * 0.9); }
    else { S.WR = o.clone().addScaledVector(ax, 0.35).add(V3(-0.05, 0, -0.05)); }
  } else if (name === 'B1') {   // lắp tên: cung ngang ngực, khấc tên chạm dây
    S.hp = -0.2; S.hy = 0.8; pre(); bowLow(-0.17, 0.0, 0.25, 0.9); S.arrow = 'string'; S.nockAtString = true; S.poleR = V3(0.5, -0.6, -0.5);
  } else if (name === 'D' || name === 'E1' || name === 'E2') {
    const t = th * PI / 180; S.sb = 0.6 * Math.max(0, t); S.hy = 1; S.hp = t; pre(); const F = dirEl(t, 0), A = anchorPt(u), SL = wp(u, 'LeftArm'), bq = bowQuat(F, 0), ro = REST_L.clone().multiplyScalar(BOW_S).applyQuaternion(bq);
    let L = 0.69, WL = null; for (let Ld = 0.79; Ld >= 0.69 - 1e-9; Ld -= 0.01) { const w = A.clone().addScaledVector(F, Ld).sub(ro).addScaledVector(F, -0.03 - 0.06); if (w.distanceTo(SL) <= (u.lenL[0] + u.lenL[1]) * 0.995) { L = Ld; WL = w; break; } }
    if (!WL) WL = A.clone().addScaledVector(F, L).sub(ro).addScaledVector(F, -0.09); S.Ldraw = L; S.reachSlack = (u.lenL[0] + u.lenL[1]) - WL.distanceTo(SL);
    S.Fb = F; S.WL = WL; S.A = A; S.poleR = F.clone().multiplyScalar(-0.7).add(V3(0.25, 0.6, 0)); S.poleL = V3(0.3, -1, 0);
    const right = new THREE.Vector3().crossVectors(F, UPV).normalize();
    if (name === 'D') { S.arrow = 'string'; S.N = A.clone(); S.WR = A.clone().addScaledVector(F, -0.07); S.bend = 0.125; }
    else if (name === 'E1') { S.WR = A.clone().addScaledVector(F, -0.07 - 0.11).addScaledVector(right, 0.03); }
    else { S.WR = A.clone().addScaledVector(F, -0.07 - 0.13).addScaledVector(right, 0.04).addScaledVector(UPV, -0.04); S.Fb = dirEl(t - 0.05, 0); S.WL = SL.clone().add(WL.clone().sub(SL).applyQuaternion(qAxis(XN, -0.05))); }
  } else if (name === 'T1' || name === 'T2') {   // tháo cung từ lưng: thân xoay -30° / -60°
    S.root = name === 'T1' ? -PI / 6 : -PI / 3; S.stance = false; S.hy = 0; S.hp = 0; pre(); S.keepHead = true;
    if (name === 'T1') { const rq = u.root.getWorldQuaternion(new THREE.Quaternion()), fw = V3(0, 0, 1).applyQuaternion(rq); S.Fb = fw; S.cant = 0; S.WL = wp(u, 'LeftArm').add(V3(0, -reachL * 0.93, 0)).addScaledVector(fw, 0.12); }
    else bowLow(-0.6, 0.9, 0.5, 0.88);
    S.WR = null;
  }
  return S;
}
// đặt một khung theo spec (đã nội suy)
function poseArcher(u, S, meta) {
  archerBase(u, S.root, S.stance); if (!S.keepHead) archerTorso(u, S.sb, S.hy, S.hp);
  const b = u.bone; ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, S.WL, S.poleL, u.lenL[0], u.lenL[1]); u.obj.updateMatrixWorld(true);
  bendBow(S.bend); const bq = bowQuat(S.Fb, S.cant), lh = wp(u, 'LeftHand'), bp = lh.clone().addScaledVector(S.Fb, 0.03 + 0.06);
  u.bow.position.copy(bp); u.bow.quaternion.copy(bq); u.bow.updateMatrixWorld(true);
  const Lw = v => bp.clone().add(v.clone().multiplyScalar(BOW_S).applyQuaternion(bq)), [tA, tB] = TIPL(S.bend).map(Lw), rest = Lw(REST_L);
  let N = null;
  if (S.arrow === 'string') N = S.nockAtString ? Lw(V3(TIP_X, REST_L.y, 0)) : S.N.clone();
  let WR = S.WR; if (S.nockAtString) WR = N.clone().addScaledVector(rest.clone().sub(N).normalize(), -0.07);
  if (WR) { ikArm(b.RightArm, b.RightForeArm, b.RightHand, WR, S.poleR, u.lenR[0], u.lenR[1]); u.obj.updateMatrixWorld(true); }
  const A = u.arrowM; A.visible = S.arrow !== 'none';
  if (S.arrow === 'hand') { const p = palmPt(u, 'Right'); A.position.copy(p); A.quaternion.setFromUnitVectors(ZP, S.dir.clone().normalize()); }
  else if (S.arrow === 'string') { A.position.copy(N); A.quaternion.setFromUnitVectors(ZP, rest.clone().sub(N).normalize()); }
  A.updateMatrixWorld(true);
  const mid = N || tA.clone().add(tB).multiplyScalar(0.5); u.segTo(u.s1, tA, mid); u.segTo(u.s2, mid, tB);
  if (meta) { const pr = palmPt(u, 'Right'); Object.assign(meta, { rh: pr.toArray(), wr: wp(u, 'RightHand').toArray(), bowC: Lw(V3(0.05, BOW_TOP / 2 - GRIP_Y, 0)).toArray(), rootRot: S.root, arrow: S.arrow,
      N: N && N.toArray(), dir: S.arrow !== 'none' ? V3(0, 0, 1).applyQuaternion(A.quaternion).toArray() : null, tail: S.arrow !== 'none' ? A.position.toArray() : null, rest: rest.toArray(), tipA: tA.toArray(), tipB: tB.toArray(), grip: bp.toArray(),
      lf: wp(u, 'LeftForeArm').toArray(), lh: lh.toArray(), head: wp(u, 'Head').toArray(), headF: V3(0, 0, 1).applyQuaternion(b.Head.getWorldQuaternion(new THREE.Quaternion())).toArray(),
      ankL: wp(u, 'LeftFoot').toArray(), ankR: wp(u, 'RightFoot').toArray(), hipY: wp(u, 'Hips').y, hipY0: u.hipY0, kneeL: wp(u, 'LeftLeg').toArray(), kneeR: wp(u, 'RightLeg').toArray(), thighL: wp(u, 'LeftUpLeg').toArray(), thighR: wp(u, 'RightUpLeg').toArray(),
      relbow: wp(u, 'RightForeArm').toArray(), qm: V3().setFromMatrixPosition(u.quiver.matrixWorld).toArray(), A: S.A && S.A.toArray(), Ldraw: S.Ldraw, slack: S.reachSlack }); }
}
const lerpV = (a, b, w) => a && b ? a.clone().lerp(b, w) : (a || b);
function mixSpec(a, b, w) {
  if (w >= 0.999) return b; const o = { ...a };
  for (const k of ['sb', 'hy', 'hp', 'cant', 'bend', 'root']) o[k] = lerp(a[k], b[k], w);
  for (const k of ['WL', 'WR', 'poleR', 'poleL', 'N']) o[k] = lerpV(a[k], b[k], w);
  o.Fb = a.Fb.clone().lerp(b.Fb, w).normalize(); if (a.dir && b.dir) o.dir = a.dir.clone().lerp(b.dir, w).normalize();
  return o;
}
// đặt cung theo spec để biết vị trí dây/tên (dùng khi tính khung khoá lắp tên)
function placeBowOnly(u, S) { const b = u.bone; ikArm(b.LeftArm, b.LeftForeArm, b.LeftHand, S.WL, S.poleL, u.lenL[0], u.lenL[1]); u.obj.updateMatrixWorld(true);
  const bq = bowQuat(S.Fb, S.cant), bp = wp(u, 'LeftHand').addScaledVector(S.Fb, 0.09); return v => bp.clone().add(v.clone().multiplyScalar(BOW_S).applyQuaternion(bq)); }
// nướng toàn bộ chu kỳ bắn: 2 khung tháo cung + khung dùng chung (A, B, cuối F) + khung theo từng bin góc ngẩng (C, D, E, đầu F)
const STEP_R = 0.095, STEP_L = 0.15;
function bakeArcherAim(u, bins, parts) {
  const geos = [], meta = [], sel = {}, anchor = {};
  const bakeF = (S, tag, ph) => { const m = { tag, ph }; poseArcher(u, S, m); geos.push(bakeGeo(parts, BAKE_TINT)); meta.push(m); return geos.length - 1; };
  const nSeg = (a, b, min = 1) => Math.max(min, Math.ceil(a.WR && b.WR ? a.WR.distanceTo(b.WR) / STEP_R : 1), Math.ceil(a.WL.distanceTo(b.WL) / STEP_L));
  const track = (a, b, p0, p1, list, tag, min) => { const n = nSeg(a, b, min); for (let i = 0; i < n; i++) { const w = i / n; list.push([p0 + (p1 - p0) * w, bakeF(i ? mixSpec(a, b, w) : a, tag + i, p0 + (p1 - p0) * w)]); } };
  const T1 = bakeF(keySpec(u, 'T1'), 'T1', -1), T2 = bakeF(keySpec(u, 'T2'), 'T2', -1);
  const A0 = keySpec(u, 'A0'), A1 = keySpec(u, 'A1'), F1 = keySpec(u, 'F1'), B1 = keySpec(u, 'B1');
  { const Lw = placeBowOnly(u, B1), N = Lw(V3(TIP_X, REST_L.y, 0)), rest = Lw(REST_L), d = rest.clone().sub(N).normalize(); B1.N = N; B1.dir = d; B1.WR = N.clone().addScaledVector(d, -0.07); delete B1.nockAtString; }
  const shared = [];
  track(A0, A1, 0, 0.15, shared, 'A', 3); track(A1, B1, 0.15, 0.30, shared, 'B', 3); shared.push([0.30, bakeF(B1, 'B1', 0.30)]); track(F1, A0, 0.80, 1.0, shared, 'F', 2);
  for (const th of bins) { const D = keySpec(u, 'D', th), E1 = keySpec(u, 'E1', th), E2 = keySpec(u, 'E2', th), L = [...shared];
    const n = nSeg(B1, D, 4); for (let i = 1; i < n; i++) L.push([0.30 + 0.2 * i / n, bakeF(mixSpec(B1, D, i / n), 'C' + i + '@' + th, 0.30 + 0.2 * i / n)]);
    L.push([0.50, bakeF(D, 'D@' + th, 0.5)]); anchor[th] = { N: D.A.toArray(), dir: dirEl(th * PI / 180, 0).toArray(), Ldraw: D.Ldraw, slack: D.reachSlack };
    L.push([REL_PH, bakeF(E1, 'E1@' + th, REL_PH)]); track(E2, F1, 0.665, 0.80, L, 'EF@' + th + '_', 2);
    L.sort((a, b) => a[0] - b[0]); sel[th] = L; }
  bendBow(0);
  if (!window.__arcMeta) window.__arcMeta = []; window.__arcMeta.push({ bins, meta, sel, anchor });
  return { geos, sel, bins, T1, T2, anchor };
}
// ---------- kỵ binh: chân kỵ sĩ ----------
function riderLegs(c) {
  const b = c.rb; c.rider.updateMatrixWorld(true);
  if (!c.legLen) { const wp = n => b[n].getWorldPosition(V3()); c.legLen = {}; for (const sd of ['Left', 'Right']) c.legLen[sd] = [wp(sd + 'UpLeg').distanceTo(wp(sd + 'Leg')), wp(sd + 'Leg').distanceTo(wp(sd + 'Foot'))]; }
  const H = c.rider.worldToLocal(b.Hips.getWorldPosition(V3()));
  for (const [sd, sx] of [['Left', 1], ['Right', -1]]) { const T = c.rider.localToWorld(H.clone().add(V3(sx * 0.5, -0.72, 0.1))); ikArm(b[sd + 'UpLeg'], b[sd + 'Leg'], b[sd + 'Foot'], T, V3(sx * 0.35, 0.1, 1), c.legLen[sd][0], c.legLen[sd][1]); }
}
// ---------- chiến xa (chỉnh tỉ lệ thật) ----------
{
  const FLOOR = 0.46, LIFT = 0.2, WALL = 0.55, POLE_UP = 0.55, STRETCH = 2.0, zmap = z => z > 1.05 ? z + 0.7 : z > 0.35 ? 0.35 + (z - 0.35) * STRETCH : z;
  LIB.chariot.scene.traverse(m => { if (!m.isMesh || !/^car/.test(m.name)) return; const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y0 = pos.getY(i), z0 = pos.getZ(i), z1 = zmap(z0); let y = y0; if (z0 < 0.4) { if (y0 > FLOOR) y = FLOOR + (y0 - FLOOR) * WALL; } else y = y0 + POLE_UP * sm(0.35, 1.9, z1); pos.setXYZ(i, x, y + LIFT, z1); }
    pos.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); });
}
const HORSE_S = (() => { const b = new THREE.Box3().setFromObject(LIB.horse.scene), s = b.getSize(new THREE.Vector3()); return 2.6 / Math.max(s.x, s.z) * 0.85; })();

// ================= NƯỚNG KHUNG TƯ THẾ → VẼ HÀNG LOẠT (instancing) =================
// Mỗi tư thế (đứng/đi/chạy/đâm/giương cung/ngồi ngựa/ngựa chạy) được "nướng" thành một hình tĩnh;
// mỗi khung là một InstancedMesh, mỗi người là một instance (màu đỏ/xanh qua instanceColor).
const WHITE = new THREE.Color(1, 1, 1);
function visibleChain(o) { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }
const TINT_RE = /armour|tunic|helmet|hat|bracers|blanket|lefthand/i;
const tintable = m => TINT_RE.test(m.name + ' ' + (m.parent ? m.parent.name : ''));
function bakeGeo(roots, tint = null) {
  const pos = [], col = [], idx = []; let base = 0; const v = V3(), c = new THREE.Color();
  for (const root of roots) { root.updateMatrixWorld(true); root.traverse(m => {
    if (!m.isMesh || !visibleChain(m)) return; const g = m.geometry, P = g.attributes.position, C = g.attributes.color, mat = Array.isArray(m.material) ? m.material[0] : m.material, mc = (mat && mat.color) || WHITE, tm = tint && tintable(m) ? tint : null;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (m.isSkinnedMesh) m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld); pos.push(v.x, v.y, v.z); if (C) c.fromBufferAttribute(C, i); else c.setRGB(1, 1, 1); c.multiply(mc); if (tm) c.multiply(tm); col.push(c.r, c.g, c.b); }
    if (g.index) for (let j = 0; j < g.index.count; j++) idx.push(g.index.getX(j) + base); else for (let j = 0; j < P.count; j++) idx.push(base + j);
    base += P.count; }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const baseMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
class Pool {   // một bộ khung; mỗi khung = một InstancedMesh
  constructor(geos, cap) { this.meshes = geos.map(g => { const m = new THREE.InstancedMesh(g, baseMat, cap); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, WHITE); scene.add(m); return m; }); this.n = new Int32Array(geos.length); }
  begin() { this.n.fill(0); }
  add(f, mat, color) { const m = this.meshes[f], k = this.n[f]++; if (k >= m.instanceMatrix.count) return; m.setMatrixAt(k, mat); m.setColorAt(k, color); }
  end() { this.meshes.forEach((m, f) => { m.count = this.n[f]; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); }
}
const tmpU = key => { const u = { root: new THREE.Group() }; u.obj = SU.clone(LIB[key].scene); u.root.add(u.obj); scene.add(u.root); u.bone = bonesOf(u.obj); u.mx = new THREE.AnimationMixer(u.obj); u.root.updateMatrixWorld(true); armLens(u); return u; };
let BAKE_TINT = null;
// đặt tư thế clip tại thời điểm t và BUỘC ghi lại toàn bộ xương (mixer three.js bỏ qua xương có giá trị không đổi,
// khiến các chỉnh sửa tư thế từ khung trước bị cộng dồn)
function poseAt(u, c, t) { u.mx.stopAllAction(); u.mx.uncacheRoot(u.mx.getRoot()); u.mx.clipAction(c).play(); u.mx.setTime(t); }
function bakeClip(u, key, clipName, F, extra = [], pose) {
  const c = clip(key, clipName), a = u.mx.clipAction(c); u.mx.stopAllAction(); a.reset().play(); const out = [];
  for (let f = 0; f < F; f++) { poseAt(u, c, c.duration * f / F); u.root.updateMatrixWorld(true); if (pose) pose(f / F);
    if (window.__twistLog && key === 'horse') { let hb = null; u.obj.traverse(x => { if (x.isBone && /head/i.test(x.name) && !hb) hb = x; }); if (hb) { const q = hb.getWorldQuaternion(new THREE.Quaternion()), t = new THREE.Quaternion(0, q.y, 0, q.w).normalize(); const f = V3(0, 0, 1).applyQuaternion(q), hp = hb.getWorldPosition(V3()); window.__twistLog.push(['horse.' + clipName + '(' + hb.name + ') dur=' + c.duration.toFixed(2), 0, Math.round(Math.asin(clamp(f.y, -1, 1)) * 180 / PI), +hp.y.toFixed(2)]); } }
    if (window.__twistLog && u.bone && u.bone.LeftArm && /Walk|Run/.test(clipName)) { const L = u.bone.LeftArm.getWorldPosition(V3()), Rr = u.bone.RightArm.getWorldPosition(V3()); const tw = (b) => { const q = b.getWorldQuaternion(new THREE.Quaternion()).multiply(u.bone.Hips.getWorldQuaternion(new THREE.Quaternion()).invert()); const t = new THREE.Quaternion(0, q.y, 0, q.w).normalize(); return Math.round(2 * Math.atan2(t.y, t.w) * 180 / PI); };
      window.__twistLog.push([key + '.' + clipName, Math.round(Math.atan2(Rr.z - L.z, Rr.x - L.x) * 180 / PI), tw(u.bone.Head), u.bone.Neck ? tw(u.bone.Neck) : 0]); } out.push(bakeGeo([u.root, ...extra], BAKE_TINT)); }
  return { geos: out, dur: c.duration };
}
say('nướng tư thế…');
const FR = { Idle: 6, Walk: 16, Run: 16 };
// giảm xoắn thân: tách phần xoay quanh trục đứng (twist) của từng đốt sống so với đốt cha, chỉ giữ lại tỉ lệ k
// (clip Run gốc xoắn vai ±40°, người chạy thật ~±12°). #oldrun = giữ nguyên như cũ để so sánh.
const OLDRUN = Q.has('oldrun'), TWIST = { Run: OLDRUN ? 1 : 0.3, Walk: OLDRUN ? 1 : 0.6 };
function dampTwist(u, k) {
  if (k >= 1) return; const pw = new THREE.Quaternion(), bw = new THREE.Quaternion(), I = new THREE.Quaternion();
  for (const n of ['Spine', 'Spine1', 'Spine2']) { const b = u.bone[n]; if (!b) continue; b.parent.getWorldQuaternion(pw); b.getWorldQuaternion(bw);
    const rel = bw.clone().multiply(pw.clone().invert()), tw = new THREE.Quaternion(0, rel.y, 0, rel.w).normalize(), sw = rel.clone().multiply(tw.clone().invert());
    setWorldQuat(b, sw.multiply(I.clone().slerp(tw, k)).multiply(pw)); }
  steadyHead(u, 0.15);
}
// cổ + đầu: giữ hướng nhìn thẳng theo hông, chỉ còn tỉ lệ k độ xoay ngang
function steadyHead(u, k) { if (OLDRUN) return; const hw = u.bone.Hips.getWorldQuaternion(new THREE.Quaternion()), bw = new THREE.Quaternion(), I = new THREE.Quaternion();
  for (const n of ['Neck', 'Head']) { const b = u.bone[n]; if (!b) continue; b.getWorldQuaternion(bw);
    const rel = bw.clone().multiply(hw.clone().invert()), tw = new THREE.Quaternion(0, rel.y, 0, rel.w).normalize(), sw = rel.clone().multiply(tw.clone().invert());
    setWorldQuat(b, sw.multiply(I.clone().slerp(tw, k)).multiply(hw)); } }
// đầu ngựa: giảm ngoảnh ngang ở các đốt cổ/đầu (so với đốt cha)
function steadyHorseHead(u, k) { if (OLDRUN) return; let hb = null; u.obj.traverse(x => { if (x.isBone && /head/i.test(x.name) && !hb) hb = x; }); if (!hb) return;
  const chain = []; for (let b = hb; b && b.isBone && /neck|head/i.test(b.name); b = b.parent) chain.unshift(b);
  const pw = new THREE.Quaternion(), bw = new THREE.Quaternion(), I = new THREE.Quaternion();
  for (const b of chain) { b.parent.getWorldQuaternion(pw); b.getWorldQuaternion(bw); const rel = bw.clone().multiply(pw.clone().invert()), tw = new THREE.Quaternion(0, rel.y, 0, rel.w).normalize(), sw = rel.clone().multiply(tw.clone().invert());
    setWorldQuat(b, sw.multiply(I.clone().slerp(tw, k)).multiply(pw)); } }
function bakeAll(tint, bins, only = null) { BAKE_TINT = tint; const SETS = {}; const want = k => !only || only.includes(k);
// --- lính giáo ---
const SPEAR = {}; SETS.SPEAR = SPEAR;
if (want('SPEAR')) { const u = tmpU('spear');
  for (const k in FR) SPEAR[k] = bakeClip(u, 'spear', k, FR[k], [], TWIST[k] ? () => dampTwist(u, TWIST[k]) : undefined);
  SPEAR.Atk = bakeClip(u, 'spear', 'Idle', 8, [], ph => { applySpearPose(u, spearPhase(ph)); steadyHead(u, 0.3); });
  scene.remove(u.root); }
// --- cung thủ: cung đeo lưng (đứng/đi/chạy) và giương cung (đứng ngang, 4 mức kéo + nhả) ---
const ARC = {}; SETS.ARC = ARC;
function prepArcher(u) { const xb = u.obj.getObjectByName('attach-righthand'); if (xb) xb.visible = false; const oq = u.obj.getObjectByName('garment-quiver'); if (oq) oq.visible = false;
  u.cIdle = clip('crossbow', 'Idle'); poseAt(u, u.cIdle, 0.3); u.root.rotation.set(0, 0, 0); u.root.updateMatrixWorld(true);
  u.bowIn = SU.clone(LIB.bow.scene); u.bow = new THREE.Group(); u.bow.add(u.bowIn); u.hip0 = u.bone.Hips.position.clone();
  const wp = n => u.bone[n].getWorldPosition(V3()); u.legL = {}; u.footRest = {}; const rq0 = u.root.getWorldQuaternion(new THREE.Quaternion()).invert();
  for (const sd of ['Left', 'Right']) { u.legL[sd] = [wp(sd + 'UpLeg').distanceTo(wp(sd + 'Leg')), wp(sd + 'Leg').distanceTo(wp(sd + 'Foot'))]; u.footRest[sd] = rq0.clone().multiply(u.bone[sd + 'Foot'].getWorldQuaternion(new THREE.Quaternion())); }
  u.ankleH = wp('LeftFoot').y - u.root.getWorldPosition(V3()).y; u.hipY0 = wp('Hips').y;
  { const y0 = wp('Hips').y; u.bone.Hips.position.y += 0.1; u.obj.updateMatrixWorld(true); u.hipScale = (wp('Hips').y - y0) / 0.1; u.bone.Hips.position.copy(u.hip0); u.obj.updateMatrixWorld(true); }
  // ống tên dài ở hông phải (thân nhìn +z, bên phải = -x): miệng chếch ra trước, đáy sau đùi
  const q = new THREE.Mesh(QUIVER_GEO, ARROW_MAT); const ax = V3(-0.2, 0.85, 0.45).normalize(), Mw = new THREE.Matrix4().compose(V3(-0.24, 0.97, 0.03), new THREE.Quaternion().setFromUnitVectors(UPV, ax), V3(1, 1, 1));
  const H = u.bone.Hips; H.updateMatrixWorld(true); const Ml = H.matrixWorld.clone().invert().multiply(Mw); Ml.decompose(q.position, q.quaternion, q.scale); H.add(q); u.quiver = q; u.obj.updateMatrixWorld(true); }
if (want('ARC')) { const u = tmpU('crossbow'); prepArcher(u);
  u.bone.Spine2.add(u.bow); u.bow.position.set(...BOW_BACK.p); u.bow.rotation.set(...BOW_BACK.r); u.bow.scale.setScalar(0.92); u.bowIn.position.copy(bowC).negate();
  for (const k in FR) ARC[k] = bakeClip(u, 'crossbow', k, FR[k], [], TWIST[k] ? () => dampTwist(u, TWIST[k]) : undefined);
  scene.remove(u.root); }
if (want('AIM')) { const u = tmpU('crossbow'); prepArcher(u); scene.add(u.bow); u.bow.scale.setScalar(BOW_S); u.bowIn.position.set(0, -GRIP_Y, 0);
  const strM = new THREE.MeshStandardMaterial({ color: 0xb4ac9c, roughness: 0.8 }), seg = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 1, 4), strM); scene.add(m); return m; };
  u.s1 = seg(); u.s2 = seg(); u.arrowM = new THREE.Mesh(ARROW_GEO, ARROW_MAT); scene.add(u.arrowM);
  u.segTo = (m, a, b) => { m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, Math.max(1e-4, a.distanceTo(b)), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); m.updateMatrixWorld(true); };
  ARC.Aim = bakeArcherAim(u, bins, [u.root, u.bow, u.s1, u.s2, u.arrowM]);
  scene.remove(u.root, u.bow, u.s1, u.s2, u.arrowM); }
// --- kỵ sĩ (ngồi yên, giương giáo / đâm) ---
const RIDER = {}; SETS.RIDER = RIDER;
if (want('RIDER')) { const u = tmpU('spear'); u.rider = u.obj; u.rb = u.bone; const c = clip('spear', 'Idle'); u.mx.clipAction(c).play();
  const RF = OLDRUN ? 6 : 12, rTw = P => OLDRUN ? P : { ...P, twist: P.twist * 0.35, lean: P.lean * 0.6 };
  const g = []; for (let f = 0; f <= RF; f++) { poseAt(u, c, 0.2); u.root.updateMatrixWorld(true); riderLegs(u); applySpearPose(u, rTw(f === 0 ? SRES.guard : spearPhase((f - 1) / RF))); steadyHead(u, 0.15); if (window.__twistLog) { const L = u.bone.LeftArm.getWorldPosition(V3()), Rr = u.bone.RightArm.getWorldPosition(V3()); window.__twistLog.push(['rider.f' + f, Math.round(Math.atan2(Rr.z - L.z, Rr.x - L.x) * 180 / PI), 0, 0]); } g.push(bakeGeo([u.root], BAKE_TINT)); }
  RIDER.Sit = { geos: g }; scene.remove(u.root); }
// --- ngựa ---
const HORSE = {}; SETS.HORSE = HORSE;
if (want('HORSE')) { const u = { root: new THREE.Group() }; u.obj = SU.clone(LIB.horse.scene); u.root.add(u.obj); scene.add(u.root); u.mx = new THREE.AnimationMixer(u.obj);
  for (const k in FR) HORSE[k] = bakeClip(u, 'horse', k, k === 'Idle' && !OLDRUN ? 12 : FR[k], [], () => steadyHorseHead(u, 0.25)); scene.remove(u.root); }
return SETS; }
function setBakeTint(c) { BAKE_TINT = c; }
function tintSel(o, rgb) { o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.setRGB(...(tintable(m) ? rgb : [1, 1, 1])); } }); }

export { flagTex, makeFlag, FLAGS, tickFlags, SOAI, DRUM, Q, CAP, PI, V3, clamp, lerp, sm, ease, angDiff, rng, hash, vn, loadEl, say, renderer, scene, camera, controls, sun, G, LIB, loader, b64, shadows, tint, inst, clip, RED, BLUE, SIDE_TINT, GS, place, doors, WH, HB, CW, stoneTex, weather, MB, MBW, MS, MSL, MTOP, MRED, MWD, MDOOR, MGOLD, MDG, tileTex, TILE, panelTex, MLAT, MBAND, MYEL, MGRN, MOCH, MTILE, MLAWN, BATCH, addG, _bm, _bq, _be, TM, boxG, box, plane, uvScale, segFrame, merlons, balustrade, wallRun, hipRoof, pavilion, WALL_UV, gateBlock, doorPair, _a, _b, _p1, _p2, _p3, _p4, _mm, setWorldQuat, basisQuat, ikArm, dirFromYP, spearQuat, shieldQuat, SKEY, SRES, spMix, spearPhase, POSE_BONES, LEG_BONES, bonesOf, armLens, savePose, restorePose, applySpearPose, bowC, GRIP_Y, BOW_BACK, ARROW_L, BOW_S, colBox, ARROW_GEO, ARROW_MAT, QUIVER_L, QUIVER_GEO, bowGeos, BOW_TOP, TIP_X, bendBow, UPV, XN, ZP, qAxis, dirEl, REST_L, TIPL, JAW, bowQuat, archerBase, archerTorso, wp, anchorPt, palmPt, keySpec, poseArcher, lerpV, mixSpec, placeBowOnly, STEP_R, STEP_L, bakeArcherAim, riderLegs, HORSE_S, WHITE, visibleChain, TINT_RE, tintable, bakeGeo, baseMat, Pool, tmpU, BAKE_TINT, poseAt, bakeClip, FR, OLDRUN, TWIST, dampTwist, steadyHead, steadyHorseHead, bakeAll, tintSel, TREBS, setBakeTint };
