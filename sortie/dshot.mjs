// chụp trang demo: node dshot.mjs <N> <outprefix> '<json>'  — json: [t, ...] (camera kịch bản) hoặc [[t,[cx,cy,cz],[lx,ly,lz],fov], ...]
// tuỳ chọn: W=960 H=540 EVAL='js' (chạy sau khi sẵn sàng, in kết quả)
import puppeteer from 'puppeteer-core'; import path from 'node:path'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const [,, N, out, json = '[]'] = process.argv; const V = JSON.parse(json);
fs.mkdirSync(path.dirname(out), { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--ignore-gpu-blocklist'], defaultViewport: { width: +(process.env.W || 960), height: +(process.env.H || 540) }, protocolTimeout: 600000 });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => (m.type() === 'error' || m.text().startsWith('[d]')) && console.log('C', m.text()));
const t0 = Date.now();
await p.goto('file://' + path.join(here, 'demo/demo.html') + '#cap&demo=' + N + (process.env.HASH || ''), { timeout: 300000 }); await p.waitForFunction('window.__ready', { timeout: 300000 });
console.log('ready', Date.now() - t0, 'ms', JSON.stringify(await p.evaluate('window.__loadMs')));
if (process.env.EVAL) console.log(JSON.stringify(await p.evaluate(process.env.EVAL)));
for (const [i, v] of V.entries()) { if (typeof v === 'number') await p.evaluate((t, st) => st ? window.__setStory(t) : window.__setTime(t), v, !!process.env.STORY); else await p.evaluate(v => window.__view(...v), v); await p.screenshot({ path: `${out}_${String(i).padStart(3, '0')}.png` }); }
await b.close();
