// Dựng một bản lưu có sẵn cảnh so sánh tỉ lệ (nhà, chiến mã, tường, cổng, kích, cây đa, lâu thuyền) quanh tâm đảo.
// Dùng: node co-thanh/quy-trinh/canh-so-sanh.mjs > file.json
import { newIsland, paint, indexOf, area, strokeLine, width, depth } from '../src/rules.mjs'

let cells = newIsland()
const at = (x, z) => indexOf(x, z)
const place = (id, x, z, turn = 0) => {
  const before = cells
  cells = paint(cells, 'model', [at(x, z)], { prop: { id, turn, scale: 2 } })
  if (cells === before) console.error('KHÔNG ĐẶT ĐƯỢC', id, x, z)
}
// Dọn cây quanh tâm cho dễ nhìn.
for (let z = 26; z < 50; z += 1) for (let x = 28; x < 56; x += 1) if (cells[at(x, z)].kind === 'tree') cells[at(x, z)] = { level: cells[at(x, z)].level }
cells = paint(cells, 'house', area(at(36, 38), at(37, 39)), { height: 1, roof: 'clay' })
place('barded-war-horse-6e921e', 39, 39)
place('ji-halberd-1257ef', 40, 39)
cells = paint(cells, 'wall', strokeLine(at(34, 44), at(50, 44)), {})
place('city-gate-77d012', 44, 48)
place('cay-da', 32, 39)
// Lâu thuyền: chọn vị trí hợp lệ gần tâm đảo nhất.
let best = null
for (let z = 0; z < depth; z += 1) for (let x = 0; x < width; x += 1) {
  if (cells[at(x, z)].level) continue
  for (const turn of [0, 1]) {
    const trial = paint(cells, 'model', [at(x, z)], { prop: { id: 'lau-thuyen-nam-han', turn, scale: 2 } })
    const d = (x - 42) ** 2 + (z - 46) ** 2
    if (trial !== cells && (!best || d < best.d)) best = { d, trial, x, z, turn }
  }
}
if (best) { cells = best.trial; console.error('lâu thuyền tại', best.x, best.z, 'hướng', best.turn) } else console.error('KHÔNG ĐẶT ĐƯỢC lâu thuyền')
process.stdout.write(JSON.stringify({ cells, hour: 15.5 }))
