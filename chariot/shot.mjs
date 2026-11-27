import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const [,, out, hash, w='1280', h='720'] = process.argv;
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal','--ignore-gpu-blocklist'], defaultViewport: { width: +w, height: +h }, protocolTimeout: 300000 });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('C', m.text()));
await p.goto('file://' + path.join(here, 'index.html') + '#' + hash, { timeout: 180000 }); await p.waitForFunction('window.__ready', { timeout: 120000 }); await new Promise(r => setTimeout(r, 2500));
console.log('units', await p.evaluate('window.__units')); await p.screenshot({ path: out }); await b.close();
