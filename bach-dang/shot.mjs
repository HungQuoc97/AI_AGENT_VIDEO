import puppeteer from 'puppeteer-core';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const [,, out, w='960', h='540', ...ts] = process.argv;
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
  args: ['--use-angle=metal','--ignore-gpu-blocklist','--enable-unsafe-swiftshader', `--window-size=${w},${h}`], defaultViewport: { width: +w, height: +h } });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type()==='error' && console.log('C', m.text()));
await p.goto('file://' + path.join(here, 'index.html') + '#cap'); await p.waitForFunction('window.__ready', { timeout: 120000 });
for (const t of ts) { const t0=Date.now(); await p.evaluate(t => window.__setTime(t), +t); await p.screenshot({ path: `${out}_${t}.png` }); console.log(t, Date.now()-t0,'ms'); }
await b.close();
