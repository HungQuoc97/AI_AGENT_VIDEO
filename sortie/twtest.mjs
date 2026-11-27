import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), out = process.argv[2];
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal'], defaultViewport: { width: 640, height: 480 }, protocolTimeout: 600000 });
for (const mode of ['oldrun', 'new']) {
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(here, 'index.html') + '#cap&twistlog' + (mode === 'oldrun' ? '&oldrun' : ''), { timeout: 300000 }); await p.waitForFunction('window.__ready', { timeout: 300000 });
  const L = await p.evaluate('window.__twistLog'); const g = {}; for (const [k, a] of L) { const d = ((a - 180) % 360 + 540) % 360 - 180; (g[k] = g[k] || []).push(d); }
  for (const k in g) console.log(mode, k, 'xoắn vai: ', Math.min(...g[k]) + '°..' + Math.max(...g[k]) + '°');
  for (let i = 0; i < 4; i++) { await p.evaluate(t => window.__view(t, [7, 2.4, -42], [0, 1.1, -45], 40), 40 + i * 0.07); await p.screenshot({ path: `${out}_${mode}_${i}.png` }); }
  await p.close(); }
await b.close();
