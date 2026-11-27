import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + path.join(here, 'export.html')); await p.waitForFunction('window.__ready', { timeout: 60000 });
const o = await p.evaluate('window.__glb');
for (const [k, v] of Object.entries(o)) { fs.writeFileSync(path.join(here, 'models', k + '.glb'), Buffer.from(v, 'base64')); console.log(k, (v.length * 0.75 / 1024).toFixed(0), 'KB'); }
await b.close();
