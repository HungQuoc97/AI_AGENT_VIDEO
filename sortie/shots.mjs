import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const [,, out, w='960', h='540', ...ts] = process.argv;
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal','--ignore-gpu-blocklist'], defaultViewport: { width: +w, height: +h }, protocolTimeout: 600000 });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log('C', m.text()));
await p.goto('file://' + path.join(here, 'index.html') + '#cap', { timeout: 300000 }); await p.waitForFunction('window.__ready', { timeout: 300000 });
console.log('stats', JSON.stringify(await p.evaluate('window.__stats')), 'rout', await p.evaluate('window.__routT'));
for (const t of ts) { const t0 = Date.now(); await p.evaluate(t => window.__setTime(t), +t); await p.screenshot({ path: `${out}_${t}.png` }); console.log(t, Date.now() - t0, 'ms'); }
await b.close();
