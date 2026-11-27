// Lâu thuyền chiến kiểu Trung Quốc cổ (dựng bằng mã): thân cong, mũi/đuôi cao, lầu hai tầng mái ngói, buồm nan, khiên, mái chèo.
import * as THREE from 'three';
const C = h => new THREE.Color(h);
export const JUNK_SLOTS = [[1.6, 5.2], [-1.6, 6.4], [0, 8.2], [-1.8, 3.4], [1.8, 3.6], [0, 0.4], [1.9, 7.4], [-1.9, 1.4]];
export const JUNK_DECK = 1.25;
export function buildJunk(accent = 0xa22a22, light = false) {
  const g = new THREE.Group(), L = 10, N = 28;
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, ...o });
  const hw = u => Math.max(0.3, 3.0 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.3)), 0.55));
  const topY = u => 1.75 + (u > 0 ? 2.3 * Math.pow(u, 3) : 1.6 * Math.pow(-u, 3));
  const keelY = u => -0.3 + (u > 0 ? 1.0 * u * u : 0.45 * u * u);
  // thân: các mặt cắt
  const pos = [], col = [];
  const dark = C(0x3e2a1a), mid = C(0x62432a), band = C(accent);
  const sec = k => { const u = -1 + 2 * k / N, z = u * L, w = hw(u), t = topY(u), ky = keelY(u);
    return [[0, ky], [0.55 * w, ky + 0.15], [0.93 * w, ky + (t - ky) * 0.5], [w, t - 0.55], [w * 1.03, t]]; };
  const tri = (a, b, c, color) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(color.r, color.g, color.b); };
  for (let k = 0; k < N; k++) {
    const u0 = -1 + 2 * k / N, u1 = -1 + 2 * (k + 1) / N, z0 = u0 * L, z1 = u1 * L, s0 = sec(k), s1 = sec(k + 1);
    for (const sd of [1, -1]) for (let j = 0; j < 4; j++) {
      const c = j < 2 ? dark : j === 2 ? mid : band;
      const A = [sd * s0[j][0], s0[j][1], z0], B = [sd * s0[j + 1][0], s0[j + 1][1], z0], Cc = [sd * s1[j + 1][0], s1[j + 1][1], z1], D = [sd * s1[j][0], s1[j][1], z1];
      if (sd > 0) { tri(A, D, B, c); tri(B, D, Cc, c); } else { tri(A, B, D, c); tri(B, Cc, D, c); }
    }
  }
  // sàn
  const deckC = C(0x9a7a50);
  for (let k = 0; k < N; k++) {
    const u0 = -1 + 2 * k / N, u1 = -1 + 2 * (k + 1) / N, w0 = hw(u0) * 0.96, w1 = hw(u1) * 0.96, y = 1.2;
    tri([-w0, y, u0 * L], [w0, y, u0 * L], [w1, y, u1 * L], deckC); tri([-w0, y, u0 * L], [w1, y, u1 * L], [-w1, y, u1 * L], deckC);
  }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); hg.computeVertexNormals();
  const hullMat = std(0xffffff, { vertexColors: true, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(hg, hullMat));
  const box = (w, h, d, m, x, y, z, p = g) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const wood = std(0x5a3d26), lacq = std(0x8a2b22), tile = std(0x2f3338, { roughness: 0.6 }), gold = std(0xd8aa40, { metalness: 0.4, roughness: 0.4 }), cream = std(0xdac79b, { side: THREE.DoubleSide }), accentM = std(accent);
  // hàng khiên dọc mạn
  const shields = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.9, 0.7), std(0xffffff), 40), m4 = new THREE.Matrix4(); let n = 0;
  for (let z = -7; z <= 7.5; z += 1.05) for (const sd of [1, -1]) {
    const u = z / L; m4.makeTranslation(sd * (hw(u) * 0.99), topY(u) + 0.35, z); shields.setMatrixAt(n, m4); shields.setColorAt(n, n % 2 ? band : C(0xe0c070)); n++;
  }
  shields.count = n; g.add(shields);
  // lầu ở đuôi (thuyền nhẹ: chỉ có mái che chiếu thấp)
  const cab = new THREE.Group(); cab.position.set(0, 1.2, -4.4); g.add(cab);
  const roof = (r, h, y, parent) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), tile); m.rotation.y = Math.PI / 4; m.position.y = y; parent.add(m); return m; };
  if (light) {
    box(3.4, 1.0, 3.6, std(0x7a5a34), 0, 0.5, 0, cab);
    box(4.0, 0.14, 4.4, std(0xc8a45a), 0, 1.35, 0, cab);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.15, 1.2, 0.15, wood, sx * 1.7, 0.7, sz * 1.9, cab);
  } else {
  box(4.4, 1.9, 4.8, lacq, 0, 0.95, 0, cab);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.25, 2.0, 0.25, wood, sx * 2.1, 1.0, sz * 2.3, cab);
  box(2.0, 0.9, 0.06, std(0x2a1a10), 0, 1.0, 2.43, cab);
  roof(3.9, 1.1, 2.45, cab); box(5.2, 0.14, 5.6, wood, 0, 1.95, 0, cab);
  box(3.0, 1.5, 3.2, lacq, 0, 3.05, 0, cab); roof(2.8, 1.0, 4.35, cab); box(3.8, 0.12, 4.0, wood, 0, 3.8, 0, cab);
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.2, 6, 5), gold); fin.position.y = 5.0; cab.add(fin);
  }
  // cột buồm + buồm nan
  const sail = new THREE.Group(); sail.name = 'sail'; g.add(sail);
  const mast = (z, h, sw, sh) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, h, 6), wood); m.position.set(0, 1.2 + h / 2, z); g.add(m);
    const y0 = 1.9 + (h - 1.4 - sh) * 0.15 + sh / 2;
    box(sw, sh, 0.05, cream, 0, y0 + 0.6, z + 0.2, sail);
    for (let i = 0; i <= 7; i++) box(sw + 0.3, 0.1, 0.1, wood, 0, y0 + 0.6 - sh / 2 + i * sh / 7, z + 0.26, sail);
    const pen = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.7), new THREE.MeshStandardMaterial({ color: accent, side: THREE.DoubleSide, flatShading: true })); pen.position.set(0, 1.2 + h + 0.2, z - 0.9); pen.rotation.y = Math.PI / 2; g.add(pen);
  };
  if (light) mast(2.4, 8.5, 4.0, 5.6); else { mast(2.4, 10.5, 5.2, 7.4); mast(7.4, 7.5, 3.4, 4.8); }
  // cờ lớn đuôi
  box(0.12, 6, 0.12, wood, 0, 4.2, -9.0); const flg = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), accentM);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7), new THREE.MeshStandardMaterial({ color: accent, side: THREE.DoubleSide })); fl.position.set(0, 6.3, -10.2); fl.rotation.y = Math.PI / 2; g.add(fl);
  // đèn lồng
  for (const sx of [-1, 1]) { const lt = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 5), std(0xff8a30, { emissive: 0xff6a10, emissiveIntensity: 0.6 })); lt.position.set(sx * 2.4, 3.4, -2.3); g.add(lt); }
  // mái chèo
  const NO = light ? 9 : 6;
  for (let i = 0; i < NO; i++) for (const sd of [1, -1]) {
    const z = -2.2 + i * (light ? 1.15 : 1.5), o = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 5.2), wood);
    o.position.set(sd * (hw(z / L) + 1.1), 0.5, z); o.rotation.set(0, sd * 1.5708, -sd * 0.05); o.rotation.order = 'YXZ';
    o.rotation.set(0, sd * Math.PI / 2, 0); o.rotateX(-0.42); g.add(o);
  }
  // bánh lái + mũi
  box(0.25, 2.2, 1.6, wood, 0, 0.7, -L - 0.3).rotation.x = 0.2;
  box(0.5, 0.5, 1.8, std(0x3e2a1a), 0, 3.5, L * 0.99 + 0.3).rotation.x = -0.4;
  // đầu rồng ở mũi
  const dh = new THREE.Group(); dh.position.set(0, topY(1) + 0.2, L + 0.5); g.add(dh);
  const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.6, 5), std(accent)); jaw.rotation.x = Math.PI / 2 - 0.35; jaw.position.set(0, 0.3, 0.7); dh.add(jaw);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 1.4, 5), std(accent)); neck.position.set(0, -0.3, -0.1); neck.rotation.x = -0.5; dh.add(neck);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.14, 5, 4), gold); e.position.set(sx * 0.3, 0.55, 0.3); dh.add(e); const h = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.8, 4), gold); h.position.set(sx * 0.3, 1.05, -0.2); h.rotation.x = -0.5; dh.add(h); }
  return g;
}
