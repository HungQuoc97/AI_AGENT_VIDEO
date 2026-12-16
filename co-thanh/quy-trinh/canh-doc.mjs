// Bản lưu thử dốc thoải: nâng một dải đất có Shift (dốc), vẽ đường lên dốc, thử đặt nhà trên dốc, đặt nhà và tường cạnh dốc.
// Dùng: node co-thanh/quy-trinh/canh-doc.mjs > file.json
import { newIsland, paint, indexOf, strokeLine, area, terrainBrush } from '../src/rules.mjs'
let cells = newIsland()
const at = (x, z) => indexOf(x, z)
for (let z = 28; z < 50; z += 1) for (let x = 28; x < 54; x += 1) if (cells[at(x, z)].kind === 'tree') cells[at(x, z)] = { level: cells[at(x, z)].level }
// Nền tầng 2 có vách đứng ở phía tây, dốc thoải ở phía đông.
cells = paint(cells, 'raise', terrainBrush(strokeLine(at(34, 36), at(38, 36)), 8), {})
cells = paint(cells, 'raise', terrainBrush(strokeLine(at(42, 36), at(46, 36)), 8), { slope: true })
const slopes = cells.filter(c => c.slope).length
cells = paint(cells, 'path', strokeLine(at(44, 44), at(44, 30)), { path: 'stone' })
const before = cells
cells = paint(cells, 'house', [...cells.keys()].filter(i => cells[i].slope).slice(0, 2), { height: 1, roof: 'clay' })
console.error('ô dốc:', slopes, '| nhà đặt lên dốc bị chặn:', cells === before)
cells = paint(cells, 'house', area(at(36, 35), at(37, 36)), { height: 2, roof: 'jade' })
cells = paint(cells, 'wall', strokeLine(at(30, 42), at(40, 42)), {})
process.stdout.write(JSON.stringify({ cells, hour: 15.5 }))
