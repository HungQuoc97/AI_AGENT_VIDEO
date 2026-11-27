import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const [,, out, json] = process.argv; const V = JSON.parse(json);
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal','--ignore-gpu-blocklist'], defaultViewport: { width: 1280, height: 720 }, protocolTimeout: 600000 });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('C', m.text()));
await p.goto('file://' + path.join(here, 'index.html') + '#cap', { timeout: 300000 }); await p.waitForFunction('window.__ready', { timeout: 300000 });
for (const [i, v] of V.entries()) { await p.evaluate(v => window.__view(...v), v); await p.screenshot({ path: `${out}_${i}.png` }); }
await b.close();
