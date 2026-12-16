// Đọc hồ sơ các lượt làm việc trong quy-trinh/ho-so/ cho Đài quan sát.
import { readFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'

const cut = (text, n) => text.length > n ? text.slice(0, n) + `\n… (đã cắt, bản đầy đủ ${Math.round(text.length / 1024)} KB trong file)` : text
const read = async (file, n) => existsSync(file) ? cut(await readFile(file, 'utf8'), n) : null

// Danh sách hồ sơ (bản nhẹ, gửi kèm mọi lần cập nhật).
export async function listRecords(root) {
  const dir = path.join(root, 'ho-so')
  if (!existsSync(dir)) return {}
  const out = {}
  for (const name of (await readdir(dir)).sort()) {
    const base = path.join(dir, name)
    const summary = existsSync(path.join(base, 'tom-tat.json')) ? JSON.parse(await readFile(path.join(base, 'tom-tat.json'), 'utf8')) : null
    let last = null
    if (!summary && existsSync(path.join(base, 'buoc.jsonl'))) {
      const steps = (await readFile(path.join(base, 'buoc.jsonl'), 'utf8')).trim().split('\n').filter(Boolean)
      last = steps.length ? JSON.parse(steps[steps.length - 1]) : null
      out[name] = { dang_chay: true, so_buoc: steps.length, buoc_cuoi: last }
    } else out[name] = { ...summary }
  }
  return out
}

// Hồ sơ đầy đủ của một lượt (gửi khi bấm xem).
export async function loadRecord(root, name, limits = { diff: 400000, text: 120000 }) {
  if (!/^[A-Z]+-\d+-lan\d+$/.test(name)) return null
  const base = path.join(root, 'ho-so', name)
  if (!existsSync(base)) return null
  const stepsText = await read(path.join(base, 'buoc.jsonl'), 2000000) ?? ''
  const steps = stepsText.split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l)).filter(s => s.loai !== 'lenh-bat-dau')
  return {
    ten: name,
    tom_tat: existsSync(path.join(base, 'tom-tat.json')) ? JSON.parse(await readFile(path.join(base, 'tom-tat.json'), 'utf8')) : null,
    gui: await read(path.join(base, 'gui.txt'), limits.text),
    buoc: steps,
    tra_loi: await read(path.join(base, 'tra-loi.md'), limits.text),
    diff: await read(path.join(base, 'thay-doi.diff'), limits.diff),
  }
}
