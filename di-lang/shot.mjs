import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const [,, outPrefix, ...ts] = process.argv;
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--ignore-gpu-blocklist'], defaultViewport: { width: 1280, height: 720 } });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('C', m.text().slice(0, 200)); });
await p.goto('file://' + path.join(here, 'index.html') + '#cap&t=0'+(process.env.PARTQ?'&part='+process.env.PARTQ:'')+(process.env.CAMQ?'&cam='+process.env.CAMQ:'')+'', { timeout: 180000 }); await p.waitForFunction('window.__ready', { timeout: 180000 });
for (const t of ts) { await p.evaluate(`window.__setT(${t})`); await new Promise(r => setTimeout(r, 400)); await p.evaluate(`window.__setT(${t})`); await p.screenshot({ path: `${outPrefix}-${t}.png` }); }
console.log('units', await p.evaluate('window.__units')); await b.close();
