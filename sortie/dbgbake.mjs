import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal'], defaultViewport: { width: 640, height: 360 }, protocolTimeout: 600000 });
const p = await b.newPage(); await p.goto('file://' + path.join(here, 'index.html') + '#cap', { timeout: 300000 }); await p.waitForFunction('window.__ready', { timeout: 300000 });
const d = await p.evaluate('window.__dbg'); for (const k in d) console.log(k, JSON.stringify(d[k].slice(0, 12)));
await b.close();
