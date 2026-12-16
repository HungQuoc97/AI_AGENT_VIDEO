// Đóng gói một vé thành một tin nhắn chữ để dán vào ChatGPT.
// Dùng: node co-thanh/quy-trinh/dong-goi.mjs VC-001 [--vai]
//   --vai  chèn prompt vai ở đầu (dùng cho tin nhắn đầu tiên của một cuộc trò chuyện mới)
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const project = path.resolve(here, '..')
const [id, ...flags] = process.argv.slice(2)
if (!id) {
  console.error('Thiếu mã vé. Ví dụ: node co-thanh/quy-trinh/dong-goi.mjs VC-001')
  process.exit(1)
}

const ticket = await readFile(path.join(here, 've', id + '.md'), 'utf8')
const role = ticket.match(/^Vai:\s*([a-z-]+)/m)?.[1]
// Dòng trạng thái, vai, link và mục Review chỉ dành cho Claude, không gửi đi.
const body = ticket
  .replace(/^(Trạng thái|Vai|Cuộc trò chuyện):.*\n/gm, '')
  .replace(/\n## Review \(Claude ghi\)[\s\S]*$/, '\n')
  .trim()

const attachSection = body.match(/## Kèm theo\n([\s\S]*?)(\n## |$)/)?.[1] ?? ''
const attachments = [...attachSection.matchAll(/^- (\S+)/gm)].map(m => m[1])

const parts = []
if (flags.includes('--vai') && role) parts.push(await readFile(path.join(here, 'mau', 'vai-' + role + '.md'), 'utf8'), '')
parts.push(`VÉ ${id}. Làm đúng phạm vi và trả lời theo mục "Định dạng trả về".`, '', body)
for (const file of attachments) {
  const content = await readFile(path.join(project, file), 'utf8')
  parts.push('', `=================== KÈM THEO: ${file} ===================`, content.trim())
}
const message = parts.join('\n') + '\n'

await mkdir(path.join(here, 'gui'), { recursive: true })
const out = path.join(here, 'gui', id + '.txt')
await writeFile(out, message)
console.log(`${out}\n${message.length} ký tự, ${attachments.length} file kèm theo${message.length > 30000 ? '\nCẢNH BÁO: tin nhắn dài, nên tách vé hoặc bớt file kèm theo.' : ''}`)
