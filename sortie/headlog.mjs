import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal'], defaultViewport: { width: 320, height: 240 }, protocolTimeout: 600000 });
const p = await b.newPage(); await p.goto('file://' + path.join(here, 'index.html') + '#cap&twistlog', { timeout: 300000 }); await p.waitForFunction('window.__ready', { timeout: 300000 });
const L = await p.evaluate('window.__twistLog'); const g = {}; for (const [k, a, h, n] of L) (g[k] = g[k] || []).push(h + '/' + n); for (const k in g) console.log(k, 'đầu/cổ so với hông:', g[k].slice(0, 16).join(' '));
console.log('bones', await p.evaluate(() => 1));
await b.close();
