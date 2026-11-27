import puppeteer from 'puppeteer-core'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), [,, dir, hash, json] = process.argv, SC = JSON.parse(json); fs.mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal'], defaultViewport: { width: 960, height: 540 }, protocolTimeout: 600000 });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + path.join(here, 'index.html') + '#cap' + hash, { timeout: 300000 }); await p.waitForFunction('window.__ready', { timeout: 300000 });
let k = 0; for (const [t0, t1, cam, look, fov] of SC) for (let t = t0; t < t1; t += 1 / 30) { await p.evaluate((t, c, l, f) => window.__view(t, c, l, f), t, cam, look, fov); await p.screenshot({ path: `${dir}/f${String(k++).padStart(4, '0')}.png` }); }
await b.close(); console.log('frames', k);
