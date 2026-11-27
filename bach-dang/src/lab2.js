import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(innerWidth, innerHeight); document.body.appendChild(r.domElement);
const s = new THREE.Scene(); s.background = new THREE.Color(0x9fb0bf); s.add(new THREE.HemisphereLight(0xffffff, 0x555555, 2)); const d = new THREE.DirectionalLight(0xffffff, 2.2); d.position.set(5, 10, 7); s.add(d);
window.__ready = true;
window.__load = (b64, view) => new Promise(res => {
  const buf = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;
  new GLTFLoader().parse(buf, '', g => {
    const o = g.scene; const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
    s.add(o); const R = Math.max(sz.x, sz.y, sz.z) * 1.6; const cam = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.01, 5000);
    const v = { side: [R, 0.1 * R, 0], front: [0, 0.1 * R, R], top: [0, R, 0.01], iso: [R * .8, R * .5, R * .8] }[view];
    cam.position.set(c.x + v[0], c.y + v[1], c.z + v[2]); cam.lookAt(c); r.render(s, cam); s.remove(o);
    res({ size: sz.toArray(), center: c.toArray(), mats: (() => { let m = []; o.traverse(x => x.material && m.push(x.material.map ? 'tex' : 'col')); return [...new Set(m)]; })() });
  }, e => res('ERR ' + e));
});
