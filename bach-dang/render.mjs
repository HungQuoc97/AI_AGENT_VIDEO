import puppeteer from 'puppeteer-core'; import { spawn } from 'node:child_process';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const W = +(process.argv[2]||1920), Hh = +(process.argv[3]||1080), FPS = 30, out = process.argv[4]||'silent.mp4';
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
  args: ['--use-angle=metal','--ignore-gpu-blocklist',`--window-size=${W},${Hh}`], defaultViewport: { width: W, height: Hh }, protocolTimeout: 600000 });
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + path.join(here, 'index.html') + '#cap'); await p.waitForFunction('window.__ready', { timeout: 120000 });
const T = await p.evaluate('window.__T'), N = Math.round(T * FPS);
const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p',path.join(here,out)], { stdio: ['pipe','inherit','inherit'] });
for (let i = 0; i < N; i++) {
  await p.evaluate(t => window.__setTime(t), i / FPS);
  const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 150 === 0) console.log(i, '/', N);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done');
