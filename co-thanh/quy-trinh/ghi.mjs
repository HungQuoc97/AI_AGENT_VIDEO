// Ghi một sự kiện vào nhật ký tương tác.
// Dùng: node co-thanh/quy-trinh/ghi.mjs <tu> <den> <ve> <loai> "<ghi chú>" [luot] [token] [giay]
// tu/den: ban | claude | codex | chatgpt
// loai: yeu-cau | giao | tra | sua | kiem-chung | bao-cao | duyet | tu-lam | hoan-tac
import { appendFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

export async function ghi(event) {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 19)
  const line = JSON.stringify({ t: local, ...event })
  await appendFile(new URL('nhat-ky.jsonl', import.meta.url), line + '\n')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [tu, den, ve, loai, ghiChu, luot, token, giay] = process.argv.slice(2)
  if (!tu || !den || !ve || !loai) throw new Error('Thiếu tham số: tu den ve loai "ghi chú"')
  await ghi({
    tu, den, ve, loai, ghi: ghiChu ?? '',
    ...(luot && { luot: Number(luot) }),
    ...(token && { token: Number(token) }),
    ...(giay && { giay: Number(giay) }),
  })
}
