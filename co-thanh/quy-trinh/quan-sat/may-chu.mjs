// Đài quan sát chạy trực tiếp trên máy: đọc nhật ký, đẩy sự kiện mới ngay khi có, và nhận duyệt từ chủ dự án.
// Dùng: node co-thanh/quy-trinh/quan-sat/may-chu.mjs  rồi mở http://127.0.0.1:4317
// Chỉ nghe trên 127.0.0.1. Lệnh duyệt cần mã phiên in sẵn trong trang và Origin đúng của trang, để trang web khác không gửi thay được.
import http from 'node:http'
import { randomBytes } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { watchFile } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { ghi } from '../ghi.mjs'
import { listRecords, loadRecord } from './doc-ho-so.mjs'
import { watch } from 'node:fs'

const here = path.dirname(fileURLToPath(import.meta.url))
const logPath = path.join(here, '..', 'nhat-ky.jsonl')
const boardPath = path.join(here, '..', 'BANG-VIEC.md')
const port = Number(process.env.PORT ?? 4317)
const token = randomBytes(24).toString('hex')
const origins = new Set([`http://127.0.0.1:${port}`, `http://localhost:${port}`])
const clients = new Set()

async function snapshot() {
  const events = (await readFile(logPath, 'utf8')).split('\n').filter(Boolean)
    .flatMap(line => { try { return [JSON.parse(line)] } catch { return [] } })
    .sort((a, b) => a.t.localeCompare(b.t))
  const board = await readFile(boardPath, 'utf8')
  const tickets = { 'thu-kenh': { title: 'Thử kênh Codex' } }
  for (const [, id, title, status] of board.matchAll(/^\| (VC-\d+) \| ([^|]+) \|[^|]*\| ([A-Z-]+) \|/gm)) tickets[id] = { title: title.trim(), status }
  return { events, tickets, records: await listRecords(path.join(here, '..')) }
}
async function push() {
  const data = 'data: ' + JSON.stringify(await snapshot()) + '\n\n'
  for (const res of clients) res.write(data)
}
watchFile(logPath, { interval: 1000 }, push)
watchFile(boardPath, { interval: 1000 }, push)
setInterval(() => { for (const res of clients) res.write(': ping\n\n') }, 20000)
// Bước mới của Codex nằm trong ho-so/<lượt>/buoc.jsonl: đẩy cập nhật tối đa 1 lần mỗi giây.
let pending = null
try { watch(path.join(here, '..', 'ho-so'), { recursive: true }, () => { pending ??= setTimeout(() => { pending = null; push() }, 1000) }) } catch {}

async function setStatus(id, status) {
  const board = await readFile(boardPath, 'utf8')
  await writeFile(boardPath, board.replace(new RegExp(`^(\\| ${id} \\|[^|]+\\|[^|]+\\| )[A-Z-]+( \\|)`, 'm'), `$1${status}$2`))
  const ticketPath = path.join(here, '..', 've', id + '.md')
  const ticket = await readFile(ticketPath, 'utf8').catch(() => null)
  if (ticket) await writeFile(ticketPath, ticket.replace(/^Trạng thái: .*/m, 'Trạng thái: ' + status))
}

async function readBody(req) {
  let body = ''
  for await (const chunk of req) { body += chunk; if (body.length > 4096) throw new Error('Nội dung quá dài') }
  return JSON.parse(body)
}
function reply(res, code, data) {
  res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify(data))
}

async function decide(req, res) {
  if (!origins.has(req.headers.origin ?? '')) return reply(res, 403, { loi: 'Chỉ nhận duyệt từ trang Đài quan sát trên máy này' })
  let body
  try { body = await readBody(req) } catch { return reply(res, 400, { loi: 'Dữ liệu gửi lên không đọc được' }) }
  if (body.token !== token) return reply(res, 403, { loi: 'Mã phiên đã đổi, tải lại trang rồi thử lại' })
  const { ve, quyet } = body
  const note = String(body.ghi ?? '').slice(0, 600)
  const { tickets } = await snapshot()
  if (!/^VC-\d{3}$/.test(ve ?? '') || !tickets[ve]) return reply(res, 400, { loi: 'Không có vé ' + ve })
  if (tickets[ve].status !== 'DA-GHEP') return reply(res, 409, { loi: `${ve} đang ở trạng thái ${tickets[ve].status}, không chờ duyệt` })
  if (quyet === 'duyet') {
    await setStatus(ve, 'DA-DUYET')
    await ghi({ tu: 'ban', den: 'claude', ve, loai: 'duyet', ghi: 'Duyệt trên Đài quan sát' + (note ? ': ' + note : '') })
  } else if (quyet === 'sua' && note) {
    await setStatus(ve, 'SUA')
    await ghi({ tu: 'ban', den: 'claude', ve, loai: 'yeu-cau-sua', ghi: note })
  } else {
    return reply(res, 400, { loi: 'Lệnh không hợp lệ' })
  }
  reply(res, 200, { ok: true })
}

const page = async () => {
  const template = await readFile(path.join(here, 'mau.html'), 'utf8')
  const data = JSON.stringify({ generated: new Date().toISOString(), ...(await snapshot()) }).replace(/</g, '\\u003c')
  return '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + template.replace('/*DATA*/null', data).replace('/*TOKEN*/null', JSON.stringify(token)) + '</html>'
}

http.createServer(async (req, res) => {
  try {
    if (req.url === '/su-kien') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' })
      clients.add(res)
      res.write('data: ' + JSON.stringify(await snapshot()) + '\n\n')
      req.on('close', () => clients.delete(res))
      return
    }
    if (req.url === '/duyet' && req.method === 'POST') return await decide(req, res)
    const match = req.url.match(/^\/ho-so\/([A-Za-z0-9-]+)$/)
    if (match) { const record = await loadRecord(path.join(here, '..'), match[1]); return reply(res, record ? 200 : 404, record ?? { loi: 'Không có hồ sơ' }) }
    if (req.url === '/' || req.url === '/index.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
      res.end(await page())
      return
    }
    res.writeHead(req.url === '/favicon.ico' ? 204 : 404); res.end()
  } catch (error) {
    reply(res, 500, { loi: error.message })
  }
}).listen(port, '127.0.0.1', () => console.log(`Đài quan sát trực tiếp: http://127.0.0.1:${port}`))
