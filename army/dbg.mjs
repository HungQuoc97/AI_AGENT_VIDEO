import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal'] });
const p = await b.newPage(); await p.goto('file://' + path.join(here, 'index.html') + '#labels=0'); await p.waitForFunction('window.__ready'); await new Promise(r=>setTimeout(r,1500));
console.log(await p.evaluate('window.__dbg()')); await b.close();
