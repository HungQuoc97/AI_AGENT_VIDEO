import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { buildJunk } from './junk.js';
const out = {};
const exp = new GLTFExporter();
const jobs = [['lau-thuyen-nam-han', buildJunk(0xa22a22, false)], ['thuyen-nhe-dai-viet', buildJunk(0xd9a520, true)]];
for (const [name, obj] of jobs) {
  obj.name = name;
  const buf = await exp.parseAsync(obj, { binary: true });
  let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
  out[name] = btoa(s);
}
window.__glb = out; window.__ready = true;
