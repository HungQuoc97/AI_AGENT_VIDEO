// Claude kiểm chứng bản build trong Chrome thật (headless, WebGL qua Metal).
// Dùng: node co-thanh/quy-trinh/kiem-chung.mjs <tên-lượt>
// Kết quả: ảnh trong co-thanh/kiem-tra/<tên-lượt>/, lỗi console và fps in ra màn hình.
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const require = createRequire(new URL('../../sortie/package.json', import.meta.url))
const puppeteer = require('puppeteer-core')
const project = fileURLToPath(new URL('..', import.meta.url))
const label = process.argv[2] ?? 'thu'
const out = path.join(project, 'kiem-tra', label)
await mkdir(out, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
  defaultViewport: { width: 1440, height: 900 },
  protocolTimeout: 300000,
})
const page = await browser.newPage()
const problems = []
page.on('pageerror', error => problems.push('pageerror: ' + error.message))
page.on('console', message => { if (['error', 'warning'].includes(message.type())) problems.push(message.type() + ': ' + message.text()) })

// Bản lưu trống để luôn bắt đầu từ đảo mới.
await page.goto('file://' + path.join(project, 'dist', 'index.html'), { waitUntil: 'load', timeout: 120000 })
await page.evaluate(() => localStorage.clear())
await page.reload({ waitUntil: 'load' })
await new Promise(resolve => setTimeout(resolve, 6000))

async function fps(seconds = 4) {
  return page.evaluate(seconds => new Promise(resolve => {
    let frames = 0
    const start = performance.now()
    const tick = now => {
      frames += 1
      if (now - start < seconds * 1000) requestAnimationFrame(tick)
      else resolve(Math.round(frames / ((now - start) / 1000)))
    }
    requestAnimationFrame(tick)
  }), seconds)
}
async function press(key, times) {
  await page.mouse.move(720, 450)
  for (let i = 0; i < times; i += 1) { await page.keyboard.press(key); await new Promise(r => setTimeout(r, 60)) }
  await new Promise(r => setTimeout(r, 1500))
}

const results = {}
await page.screenshot({ path: path.join(out, '1-mac-dinh.png') })
results['mặc định'] = await fps()
await press('=', 30)
await page.screenshot({ path: path.join(out, '2-zoom-gan.png') })
results['zoom gần'] = await fps()
await press('-', 70)
await page.screenshot({ path: path.join(out, '3-zoom-xa.png') })
results['zoom xa'] = await fps()

await browser.close()
console.log('Ảnh: ' + out)
console.log('FPS (headless, chỉ để so sánh tương đối): ' + JSON.stringify(results))
console.log(problems.length ? 'Lỗi console:\n' + [...new Set(problems)].join('\n') : 'Không có lỗi console.')
