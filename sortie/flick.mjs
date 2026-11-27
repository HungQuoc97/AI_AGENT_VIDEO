import puppeteer from 'puppeteer-core'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), [,, dir, t0, t1, extra = ''] = process.argv; fs.mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal'], defaultViewport: { width: 1280, height: 720, deviceScaleFactor: 1 }, protocolTimeout: 600000 });
const p = await b.newPage(); await p.goto('file://' + path.join(here, 'index.html') + '#cap' + extra, { timeout: 300000 }); await p.waitForFunction('window.__ready', { timeout: 300000 });
let k = 0; for (let t = +t0; t < +t1; t += 1 / 30) { await p.evaluate(t => window.__setTime(t), t); await p.screenshot({ path: `${dir}/f${String(k++).padStart(4, '0')}.png` }); }
await b.close(); console.log('frames', k);
