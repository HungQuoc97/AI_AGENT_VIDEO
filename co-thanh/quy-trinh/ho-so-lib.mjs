// Hàm dùng chung để lập hồ sơ một lượt làm việc: file đã đọc, diff, số dòng thêm/bớt.
import { existsSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

export const watched = ['src', 'test', 'tools', 'build.mjs', 'README.md']

export function cleanCommand(command) {
  return String(command ?? '').replace(/^\/bin\/(z|ba)?sh -lc (['"])(.*)\2$/s, '$3')
}

// Suy ra file đã đọc từ các lệnh đọc có đường dẫn tồn tại trong thư mục dự án.
const readers = /^(cat|sed|nl|head|tail|rg|grep|wc|less|awk|jq)$/
export function filesRead(commands, project) {
  const read = new Set()
  for (const command of commands) {
    for (const part of command.split(/&&|\|\||;|\|/)) {
      const words = part.trim().split(/\s+/)
      if (!readers.test(words[0] ?? '')) continue
      for (const word of words.slice(1)) {
        const candidate = word.replace(/^['"]+|['"]+$/g, '').replace(/:\d+(-\d+)?$/, '')
        if (!candidate || candidate.startsWith('-')) continue
        const full = path.resolve(project, candidate)
        if (full.startsWith(project + path.sep) && existsSync(full) && statSync(full).isFile()) read.add(path.relative(project, full))
      }
    }
  }
  return [...read].sort()
}

// Diff giữa hai thư mục gốc (trước/sau) cho các mục được theo dõi.
export function diffTrees(beforeRoot, afterRoot) {
  let text = ''
  for (const item of watched) {
    const before = path.join(beforeRoot, item), after = path.join(afterRoot, item)
    if (!existsSync(before) && !existsSync(after)) continue
    const result = spawnSync('diff', ['-ruN', before, after], { encoding: 'utf8', maxBuffer: 1 << 28 })
    if (result.stdout) text += result.stdout.split(beforeRoot + '/').join('a/').split(afterRoot + '/').join('b/')
  }
  const files = []
  let current = null
  for (const line of text.split('\n')) {
    if (line.startsWith('+++ ')) { current = { tep: line.slice(4).split('\t')[0].replace(/^b\//, ''), them: 0, bot: 0 }; files.push(current) }
    else if (current && line.startsWith('+')) current.them += 1
    else if (current && line.startsWith('-') && !line.startsWith('---')) current.bot += 1
  }
  return { text, files }
}
