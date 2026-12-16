// Sinh trang quan sát từ nhật ký. Dùng: node co-thanh/quy-trinh/quan-sat/dung.mjs
// Kết quả: co-thanh/quy-trinh/quan-sat/index.html (Claude đăng lại sau mỗi lượt làm việc).
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { listRecords, loadRecord } from './doc-ho-so.mjs'

const here = new URL('./', import.meta.url)
const events = (await readFile(new URL('../nhat-ky.jsonl', here), 'utf8'))
  .split('\n').filter(Boolean).map(line => JSON.parse(line))
  .sort((a, b) => a.t.localeCompare(b.t))

const board = await readFile(new URL('../BANG-VIEC.md', here), 'utf8')
const tickets = { 'thu-kenh': { title: 'Thử kênh Codex' } }
for (const [, id, title, status] of board.matchAll(/^\| (VC-\d+) \| ([^|]+) \|[^|]*\| ([A-Z-]+) \|/gm)) tickets[id] = { title: title.trim(), status }

const shots = [
  { src: 'anh/truoc-VC-003_1-mac-dinh.jpg', caption: 'Trước VC-003: đảo 19 × 17 ô, ô 1,7 đơn vị' },
  { src: 'anh/VC-003-lan1_1-mac-dinh.jpg', caption: 'VC-003 lượt 1: đảo 320 × 288 m nhìn từ 580 m' },
  { src: 'anh/VC-003-lan1_2-zoom-gan.jpg', caption: 'VC-003 lượt 1: zoom sát đất, có bóng' },
  { src: 'anh/VC-003-lan1_3-zoom-xa.jpg', caption: 'VC-003 lượt 1: zoom xa, có sương' },
]

const now = new Date()
const generated = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 19)
const root = fileURLToPath(new URL('../', here))
const records = await listRecords(root)
const details = {}
for (const name of Object.keys(records)) details[name] = await loadRecord(root, name, { diff: 30000, text: 20000 })
const data = JSON.stringify({ generated, events, tickets, shots, records, details }).replace(/\uFFFD/g, '\\ufffd').replace(/</g, '\\u003c')
const template = await readFile(new URL('mau.html', here), 'utf8')
await writeFile(new URL('index.html', here), template.replace('/*DATA*/null', data))
console.log(`Đã sinh trang với ${events.length} sự kiện.`)
