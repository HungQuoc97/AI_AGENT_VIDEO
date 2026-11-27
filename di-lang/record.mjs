// Quay index.html thành mp4: node record.mjs out.mp4 [fps=30] [t0=0] [t1=110] [width=1280] [height=720]
import puppeteer from 'puppeteer-core'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)); const [,, out = 'di-lang.mp4', fps = '30', t0 = '0', t1 = '110', w = '1280', h = '720'] = process.argv;
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--ignore-gpu-blocklist'], defaultViewport: { width: +w, height: +h } });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + path.join(here, 'index.html') + '#cap&t=0'+(process.env.PARTQ?'&part='+process.env.PARTQ:''), { timeout: 180000 }); await p.waitForFunction('window.__ready', { timeout: 180000 });
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-preset', 'medium', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const n = Math.round((+t1 - +t0) * +fps), t = performance.now();
for (let i = 0; i <= n; i++) { await p.evaluate(`window.__setT(${(+t0 + i / +fps).toFixed(4)})`); const buf = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 100 === 0) console.log(`frame ${i}/${n}  ${((performance.now() - t) / 1000).toFixed(0)}s`); }
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('xong', out);
