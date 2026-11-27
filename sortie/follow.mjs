import puppeteer from 'puppeteer-core'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), [,, dir, hash, id, t0, t1, ox, oy, oz] = process.argv; fs.mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal'], defaultViewport: { width: 960, height: 540 }, protocolTimeout: 600000 });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + path.join(here, 'index.html') + '#cap' + hash, { timeout: 300000 }); await p.waitForFunction('window.__ready', { timeout: 300000 });
let k = 0; for (let t = +t0; t < +t1; t += 1 / 30) { await p.evaluate((t, id, o) => { const s = window.__sample(id, t); window.__view(t, [s.x + o[0], 1.5 + o[1], s.z + o[2]], [s.x, 1.8, s.z], 40); }, t, +id, [+ox, +oy, +oz]); await p.screenshot({ path: `${dir}/f${String(k++).padStart(4, '0')}.png` }); }
await b.close(); console.log('frames', k);
