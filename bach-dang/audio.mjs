import fs from 'node:fs';
const SR = 44100, T = 74, N = SR * T, L = new Float32Array(N), R = new Float32Array(N);
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const add = (i, v, pan = 0) => { if (i >= 0 && i < N) { L[i] += v * (1 - Math.max(0, pan)); R[i] += v * (1 + Math.min(0, pan)); } };
// nền: gió/nước (nhiễu lọc thấp) + drone
let lp1 = 0, lp2 = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR, n = rnd(); lp1 += (n - lp1) * 0.02; lp2 += (lp1 - lp2) * 0.05;
  const swell = 0.6 + 0.4 * Math.sin(t * 0.7 + Math.sin(t * 0.31) * 2);
  const water = lp2 * 5.0 * swell * (0.5 + 0.5 * sm(10, 30, t));
  const drone = (Math.sin(2 * Math.PI * 55 * t) + 0.6 * Math.sin(2 * Math.PI * 82.4 * t + 1) + 0.35 * Math.sin(2 * Math.PI * 110.5 * t)) * 0.05 * (0.4 + 0.6 * sm(0, 8, t)) * (0.7 + 0.3 * sm(30, 40, t));
  add(i, water + drone);
}
// trống trận
const drum = (t0, a = 1, f0 = 90) => { const s = Math.floor(t0 * SR); for (let k = 0; k < SR * 0.9; k++) { const t = k / SR, e = Math.exp(-t * 6); const f = f0 * (1 + 1.2 * Math.exp(-t * 28)); add(s + k, (Math.sin(2 * Math.PI * f * t) * e * 0.55 + rnd() * Math.exp(-t * 60) * 0.25) * a); } };
for (let t = 2; t < 28; t += 1.6) drum(t, 0.55);
for (let t = 28; t < 36; t += 1.0) drum(t, 0.75);
for (let t = 36; t < 60; t += 0.5) { drum(t, t % 1 < 0.01 ? 1 : 0.7); }
for (let t = 60; t < 64; t += 1.0) drum(t, 0.6);
drum(64.2, 0.9, 70);
// tù và/kèn hiệu lúc đốt lửa hiệu (26 s) và phản công (36 s)
const horn = (t0, dur, f) => { const s = Math.floor(t0 * SR); for (let k = 0; k < SR * dur; k++) { const t = k / SR, env = sm(0, 0.3, t) * (1 - sm(dur - 0.6, dur, t)); let v = 0; for (let h = 1; h < 8; h++) v += Math.sin(2 * Math.PI * f * h * t + Math.sin(t * 5) * 0.1) / h; add(s + k, v * 0.07 * env); } };
horn(26, 3.2, 110); horn(36, 3.5, 123.5); horn(63.5, 4, 98);
// tên bay: xoẹt nhiễu băng cao theo từng đợt
for (let t = 29; t < 58; t += 0.28) { const a = 0.25 * (0.3 + sm(29, 40, t)), s = Math.floor((t + (rnd() + 1) * 0.1) * SR), pan = rnd() * 0.8; let h = 0;
  for (let k = 0; k < SR * 0.35; k++) { const tt = k / SR, e = Math.sin(Math.PI * tt / 0.35) ** 2; const n = rnd(); const hp = n - h; h += (n - h) * 0.3; add(s + k, hp * e * a * 0.25, pan); } }
// lửa cháy lách tách từ 41 s
for (let i = Math.floor(41 * SR); i < Math.floor(66 * SR); i++) { const t = i / SR, env = sm(41, 48, t) * (1 - sm(60, 66, t)); if (Math.abs(rnd()) > 0.9985) for (let k = 0; k < 300; k++) add(i + k, rnd() * Math.exp(-k / 60) * 0.5 * env); }
// kết: giai điệu ngũ cung
const pent = [392, 440, 523.25, 587.33, 659.25, 784]; [0, 2, 3, 5, 4, 3, 2, 0].forEach((n, j) => { const s = Math.floor((64.5 + j * 0.9) * SR); for (let k = 0; k < SR * 2.2; k++) { const t = k / SR, e = Math.exp(-t * 1.8) * Math.min(1, t * 80); add(s + k, (Math.sin(2 * Math.PI * pent[n] * t) + 0.3 * Math.sin(4 * Math.PI * pent[n] * t)) * 0.08 * e); } });
// chuẩn hóa + fade
let mx = 0; for (let i = 0; i < N; i++) mx = Math.max(mx, Math.abs(L[i]), Math.abs(R[i]));
const g = 0.85 / mx, buf = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) { const t = i / SR, f = sm(0, 1.5, t) * (1 - sm(T - 2.5, T, t)); buf.writeInt16LE(Math.max(-32767, Math.min(32767, L[i] * g * f * 32767)), i * 4); buf.writeInt16LE(Math.max(-32767, Math.min(32767, R[i] * g * f * 32767)), i * 4 + 2); }
const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + buf.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(buf.length, 40);
fs.writeFileSync('audio.wav', Buffer.concat([h, buf])); console.log('audio ok');
