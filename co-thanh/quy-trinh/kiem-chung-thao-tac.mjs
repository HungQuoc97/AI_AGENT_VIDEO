// Thử tay các công cụ trên bản build: dựng nhà, tường chữ L, nâng đất, vẽ đường, trồng cây, tẩy, hoàn tác, làm lại, tải lại.
// Dùng: node co-thanh/quy-trinh/kiem-chung-thao-tac.mjs <tên-lượt>
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const require = createRequire(new URL('../../sortie/package.json', import.meta.url))
const puppeteer = require('puppeteer-core')
const project = fileURLToPath(new URL('..', import.meta.url))
const out = path.join(project, 'kiem-tra', (process.argv[2] ?? 'thu') + '-thao-tac')
await mkdir(out, { recursive: true })
const wait = ms => new Promise(r => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new', args: ['--use-angle=metal'], defaultViewport: { width: 1440, height: 900 },
})
const page = await browser.newPage()
const problems = []
page.on('pageerror', e => problems.push('pageerror: ' + e.message))
page.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(m.type() + ': ' + m.text()) })
await page.goto('file://' + path.join(project, 'dist', 'index.html'), { waitUntil: 'load' })
await page.evaluate(() => localStorage.clear())
await page.reload({ waitUntil: 'load' })
await wait(6000)

const saved = () => page.evaluate(() => {
  const key = Object.keys(localStorage).find(k => k.startsWith('van-canh'))
  if (!key) return { key: null }
  const data = JSON.parse(localStorage.getItem(key))
  const kinds = {}
  for (const c of data.cells ?? []) if (c.kind) kinds[c.kind] = (kinds[c.kind] ?? 0) + 1
  const levels = {}
  for (const c of data.cells ?? []) levels[c.level] = (levels[c.level] ?? 0) + 1
  return { key, kinds, levels }
})
async function drag(from, to, steps = 12) {
  await page.mouse.move(...from); await page.mouse.down()
  for (let i = 1; i <= steps; i += 1) await page.mouse.move(from[0] + (to[0] - from[0]) * i / steps, from[1] + (to[1] - from[1]) * i / steps)
  await page.mouse.up(); await wait(900)
}
async function step(name, action) {
  await action()
  await page.screenshot({ path: path.join(out, name + '.png') })
  const s = await saved()
  console.log(name.padEnd(16), JSON.stringify(s.kinds), 'levels', JSON.stringify(s.levels))
}

// Zoom vào giữa đảo để thao tác.
await page.mouse.move(720, 470)
for (let i = 0; i < 14; i += 1) { await page.keyboard.press('='); await wait(50) }
await wait(1500)
console.log('ban đầu', JSON.stringify((await saved())))
await step('0-truoc', async () => {})
await step('1-nha', async () => { await page.keyboard.press('1'); await drag([620, 420], [700, 470]) })
await step('2-tuong-L', async () => { await page.keyboard.press('2'); await drag([820, 330], [960, 330]); await drag([960, 330], [960, 450]) })
await step('3-nang-dat', async () => { await page.keyboard.press('5'); await drag([480, 560], [640, 600]) })
await step('4-duong', async () => { await page.keyboard.press('4'); await drag([400, 640], [560, 560]) })
await step('5-cay', async () => { await page.keyboard.press('7'); await drag([760, 600], [860, 640]) })
await step('6-tay', async () => { await page.keyboard.press('9'); await drag([620, 420], [700, 470]) })
await step('7-hoan-tac', async () => { await page.keyboard.down('Meta'); await page.keyboard.press('z'); await page.keyboard.up('Meta'); await wait(800) })
await step('8-lam-lai', async () => { await page.keyboard.down('Meta'); await page.keyboard.down('Shift'); await page.keyboard.press('z'); await page.keyboard.up('Shift'); await page.keyboard.up('Meta'); await wait(800) })
const before = await saved()
await page.reload({ waitUntil: 'load' }); await wait(6000)
const after = await saved()
console.log('tải lại giữ nguyên:', JSON.stringify(before) === JSON.stringify(after))
await browser.close()
console.log('Ảnh: ' + out)
console.log(problems.length ? 'Lỗi console:\n' + [...new Set(problems)].join('\n') : 'Không có lỗi console.')
