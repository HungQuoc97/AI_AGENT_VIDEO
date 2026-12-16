// Giao một vé cho Codex CLI (tài khoản ChatGPT đang đăng nhập trong ~/.codex) và lưu hồ sơ chi tiết của lượt làm việc.
// Dùng: node co-thanh/quy-trinh/giao-codex.mjs VC-003 [--sua "nội dung review cần sửa"]
//       node co-thanh/quy-trinh/giao-codex.mjs --hoan VC-003-lan1
//
// Hồ sơ mỗi lượt nằm ở quy-trinh/ho-so/VC-xxx-lanN/:
//   gui.txt         toàn bộ lời giao việc gửi cho Codex
//   buoc.jsonl      từng bước Codex làm (tin nhắn, lệnh đã chạy, file sửa), ghi ngay khi xảy ra
//   thay-doi.diff   diff đầy đủ giữa trước và sau lượt
//   tom-tat.json    thời gian, token, số lệnh, file đã đọc, file đã đổi (+/− dòng)
//   tra-loi.md      câu trả lời cuối của Codex (bản sao của tra-loi/VC-xxx-lanN.md)
import { readFile, writeFile, mkdir, cp, rm, readdir, appendFile, copyFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { ghi } from './ghi.mjs'
import { watched, cleanCommand, filesRead, diffTrees } from './ho-so-lib.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const project = path.resolve(here, '..')
const args = process.argv.slice(2)

async function snapshotTo(dir) {
  for (const item of watched) {
    const from = path.join(project, item)
    if (existsSync(from)) await cp(from, path.join(dir, item), { recursive: true })
  }
}

if (args[0] === '--hoan') {
  const snap = path.join(here, 'snap', args[1])
  for (const item of watched) {
    const target = path.join(project, item)
    if (!existsSync(path.join(snap, item))) continue
    await rm(target, { recursive: true, force: true })
    await cp(path.join(snap, item), target, { recursive: true })
  }
  console.log('Đã khôi phục từ ' + snap)
  await ghi({ tu: 'claude', den: 'claude', ve: args[1].replace(/-lan\d+$/, ''), loai: 'hoan-tac', ghi: 'Khôi phục từ ' + args[1] })
  process.exit(0)
}

const id = args[0]
const fixIndex = args.indexOf('--sua')
const fix = fixIndex >= 0 ? args[fixIndex + 1] : ''
if (!id) throw new Error('Thiếu mã vé, ví dụ VC-003')

const ticket = await readFile(path.join(here, 've', id + '.md'), 'utf8')
const role = ticket.match(/^Vai:\s*([a-z-]+)/m)?.[1]
if (!role) throw new Error('Vé thiếu dòng "Vai:"')
const rolePrompt = (await readFile(path.join(here, 'mau', 'vai-' + role + '.md'), 'utf8')).replace(/\n*Trả lời "Đã sẵn sàng".*$/s, '')
const body = ticket.replace(/^(Trạng thái|Vai|Cuộc trò chuyện):.*\n/gm, '').replace(/\n## Review \(Claude ghi\)[\s\S]*$/, '\n').trim()

await mkdir(path.join(here, 'tra-loi'), { recursive: true })
const done = (await readdir(path.join(here, 'tra-loi'))).filter(name => name.startsWith(id + '-lan')).length
const round = `${id}-lan${done + 1}`
const output = path.join(here, 'tra-loi', round + '.md')
const record = path.join(here, 'ho-so', round)
await mkdir(record, { recursive: true })

const prompt = [
  rolePrompt.trim(), '',
  'Bạn đang chạy trong thư mục co-thanh/ của repo. Tự đọc các file cần thiết (README.md, YEU-CAU-v2.md, src/, quy-trinh/).',
  role === 'dev'
    ? 'Sửa file trực tiếp trong co-thanh/. Không sửa gì ngoài co-thanh/. Không chạy git commit. Câu trả lời cuối cùng chỉ cần 3 mục: Đã thay đổi, Cách kiểm tra, Chưa chắc / cần PO quyết (không cần dán lại toàn bộ code).'
    : 'Không sửa file nào. Câu trả lời cuối cùng là báo cáo Markdown theo vé.',
  '', `=================== VÉ ${id} ===================`, body,
  ...(fix ? ['', '=================== REVIEW CỦA PO, CẦN SỬA ===================', fix] : []),
].join('\n')
await writeFile(path.join(record, 'gui.txt'), prompt)

const snap = path.join(here, 'snap', round)
if (role === 'dev') await snapshotTo(snap)

const title = ticket.match(/^# \S+ · (.*)$/m)?.[1] ?? ''
await ghi({ tu: 'claude', den: 'codex', ve: id, loai: fix ? 'sua' : 'giao', luot: done + 1, ho_so: round, ghi: fix ? 'Giao lại: ' + fix.slice(0, 140) : title })
console.log(`Giao ${id} cho Codex (vai ${role}), lượt ${done + 1}. Hồ sơ: ${record}`)

// Chạy Codex, ghi từng bước ngay khi xảy ra để Đài quan sát hiện trực tiếp.
const started = Date.now()
const steps = path.join(record, 'buoc.jsonl')
await writeFile(steps, '')
const commands = []
const messages = []
const patched = new Set()
let usage = null
const child = spawn('codex', ['exec', '--json', '--skip-git-repo-check', '-s', role === 'dev' ? 'workspace-write' : 'read-only', '-C', project, '-o', output, '-'],
  { stdio: ['pipe', 'pipe', 'pipe'] })
child.stdin.end(prompt)
let buffer = ''
let queue = Promise.resolve()
const at = () => Math.round((Date.now() - started) / 1000)
child.stdout.on('data', chunk => {
  buffer += chunk
  const lines = buffer.split('\n')
  buffer = lines.pop()
  for (const line of lines) {
    if (!line.trim()) continue
    let event
    try { event = JSON.parse(line) } catch { continue }
    const item = event.item
    let step = null
    if (event.type === 'turn.completed') usage = event.usage
    else if (event.type === 'item.started' && item?.type === 'command_execution') step = { s: at(), loai: 'lenh-bat-dau', lenh: cleanCommand(item.command) }
    else if (event.type === 'item.completed' && item?.type === 'command_execution') {
      const entry = { s: at(), loai: 'lenh', lenh: cleanCommand(item.command), ma: item.exit_code, ra: tail(item.aggregated_output, 1500) }
      commands.push(entry); step = entry
    } else if (event.type === 'item.completed' && item?.type === 'agent_message') { messages.push(item.text); step = { s: at(), loai: 'tin-nhan', noi_dung: item.text } }
    else if (event.type === 'item.completed' && item?.type === 'file_change') {
      const files = (item.changes ?? []).map(c => ({ tep: rel(c.path), kieu: c.kind?.type ?? c.kind }))
      files.forEach(f => patched.add(f.tep)); step = { s: at(), loai: 'sua-tep', tep: files }
    } else if (event.type === 'item.completed' && item?.type === 'reasoning') step = { s: at(), loai: 'suy-nghi', noi_dung: tail(item.text, 400) }
    else if (event.type === 'error' || event.type === 'turn.failed') step = { s: at(), loai: 'loi', noi_dung: JSON.stringify(event).slice(0, 600) }
    if (step) { const text = JSON.stringify(step) + '\n'; queue = queue.then(() => appendFile(steps, text)); process.stdout.write(`[${step.s}s] ${step.loai} ${step.lenh ?? (step.noi_dung ?? '').slice(0, 100)}\n`) }
  }
})
let stderr = ''
child.stderr.on('data', chunk => { stderr += chunk })
const status = await new Promise(resolve => child.on('close', resolve))
await queue
const seconds = Math.round((Date.now() - started) / 1000)

function tail(text, n) { const s = String(text ?? ''); return s.length > n ? '…' + s.slice(-n) : s }
function rel(p) { return path.relative(project, path.resolve(project, String(p ?? ''))) }

const read = filesRead(commands.map(c => c.lenh), project)
let changed = []
if (role === 'dev') {
  const diff = diffTrees(snap, project)
  changed = diff.files
  await writeFile(path.join(record, 'thay-doi.diff'), diff.text)
}

const token = usage ? (usage.input_tokens ?? 0) + (usage.output_tokens ?? 0) : undefined
const summary = {
  luot: round, ve: id, vai: role, bat_dau: new Date(started).toISOString(), giay: seconds, ma_thoat: status,
  token: usage ?? null, so_lenh: commands.length, lenh_loi: commands.filter(c => c.ma && c.ma !== 0).length,
  tep_doc: read, tep_doi: changed, tep_codex_bao_sua: [...patched].sort(),
}
await writeFile(path.join(record, 'tom-tat.json'), JSON.stringify(summary, null, 2))
if (existsSync(output)) await copyFile(output, path.join(record, 'tra-loi.md'))

if (status !== 0) {
  await ghi({ tu: 'codex', den: 'claude', ve: id, loai: 'loi', luot: done + 1, ho_so: round, ghi: 'Codex dừng với mã ' + status + (stderr ? ': ' + stderr.trim().slice(-200) : ''), giay: seconds })
  throw new Error('Codex dừng với mã ' + status)
}
const added = changed.reduce((s, f) => s + f.them, 0), removed = changed.reduce((s, f) => s + f.bot, 0)
await ghi({
  tu: 'codex', den: 'claude', ve: id, loai: 'tra', luot: done + 1, ho_so: round, token, giay: seconds,
  ghi: role === 'dev' ? `Đổi ${changed.length} file (+${added} −${removed}), đọc ${read.length} file, chạy ${commands.length} lệnh` : `Báo cáo, đọc ${read.length} file, chạy ${commands.length} lệnh`,
})
console.log(`\nXong sau ${seconds} giây. Câu trả lời: ${output}`)
for (const f of changed) console.log(`  ${f.tep}  +${f.them} −${f.bot}`)
