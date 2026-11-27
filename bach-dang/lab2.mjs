import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const [,, file, out] = process.argv;
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal','--window-size=800,600'], defaultViewport: { width: 800, height: 600 }, protocolTimeout: 300000 });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + path.join(here, 'lab2.html')); await p.waitForFunction('window.__ready');
const b64 = fs.readFileSync(file).toString('base64');
for (const v of ['side','front','iso']) { const info = await p.evaluate((x, v) => window.__load(x, v), b64, v); if (v==='side') console.log(JSON.stringify(info)); await p.screenshot({ path: `${out}_${v}.png` }); }
await b.close();
