// Mở bản build với một bản lưu dựng sẵn, chụp ở vài mức zoom, đo fps, ghi lỗi console.
// Dùng: node co-thanh/quy-trinh/kiem-chung-canh.mjs <tên-lượt> <file-bản-lưu.json>
import { createRequire } from 'node:module'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
const require = createRequire(new URL('../../sortie/package.json', import.meta.url))
const puppeteer = require('puppeteer-core')
const project = fileURLToPath(new URL('..', import.meta.url))
const [label = 'thu', savePath] = process.argv.slice(2)
const out = path.join(project, 'kiem-tra', label + '-canh')
await mkdir(out, { recursive: true })
const save = await readFile(savePath, 'utf8')
const wait = ms => new Promise(r => setTimeout(r, ms))
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal'], defaultViewport: { width: 1440, height: 900 } })
const page = await browser.newPage()
const problems = []
page.on('pageerror', e => problems.push('pageerror: ' + e.message))
page.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(m.type() + ': ' + m.text()) })
await page.goto('file://' + path.join(project, 'dist', 'index.html'), { waitUntil: 'load' })
await page.evaluate(s => { localStorage.clear(); localStorage.setItem('van-canh-v2', s) }, save)
await page.reload({ waitUntil: 'load' })
await wait(9000)
const fps = () => page.evaluate(() => new Promise(res => { let f = 0; const s = performance.now(); const t = n => { f++; n - s < 4000 ? requestAnimationFrame(t) : res(Math.round(f / ((n - s) / 1000))) }; requestAnimationFrame(t) }))
await page.mouse.move(720, 450)
const result = {}
for (const [name, presses] of [['1-toan-canh', 0], ['2-gan', 9], ['3-sat', 6]]) {
  for (let i = 0; i < presses; i += 1) { await page.keyboard.press('='); await wait(60) }
  await wait(2500)
  await page.screenshot({ path: path.join(out, name + '.png') })
  result[name] = await fps()
}
await browser.close()
console.log('Ảnh: ' + out)
console.log('FPS headless: ' + JSON.stringify(result))
console.log(problems.length ? 'Lỗi console:\n' + [...new Set(problems)].join('\n') : 'Không có lỗi console.')
