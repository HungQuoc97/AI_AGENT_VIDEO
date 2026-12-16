// Bản lưu thử vùng màu: 6 nhà theo 6 bộ màu, hai nhà sát nhau sơn khác mái, tường sơn cả vòng, cổng thành sơn lại.
// Dùng: node co-thanh/quy-trinh/canh-mau.mjs > file.json
import { newIsland, paint, indexOf, area, strokeLine } from '../src/rules.mjs'
import { PRESETS } from '../src/colors.mjs'
let cells = newIsland()
const at = (x, z) => indexOf(x, z)
for (let z = 24; z < 50; z += 1) for (let x = 24; x < 56; x += 1) if (cells[at(x, z)].kind === 'tree') cells[at(x, z)] = { level: cells[at(x, z)].level }
Object.keys(PRESETS).forEach((preset, i) => { cells = paint(cells, 'house', area(at(30 + i * 3, 33), at(31 + i * 3, 34)), { height: 1 + (i % 2), preset }) })
// Hai nhà sát nhau cùng bộ màu (gộp mái), rồi sơn mái một ô của nhà sau.
cells = paint(cells, 'house', area(at(32, 38), at(33, 39)), { height: 1, preset: 'ngoi-son' })
cells = paint(cells, 'house', area(at(34, 38), at(35, 39)), { height: 1, preset: 'ngoi-son' })
cells = paint(cells, 'paint', [at(35, 39)], { slot: 'roof', color: '#3f6e8c' })
cells = paint(cells, 'wall', strokeLine(at(30, 43), at(44, 43)), { preset: 'thanh-gach-xam' })
cells = paint(cells, 'wall', strokeLine(at(44, 43), at(44, 37)), { preset: 'thanh-gach-xam' })
cells = paint(cells, 'paint', [at(36, 43)], { slot: 'wall', color: '#c29e70', connected: true })
cells = paint(cells, 'model', [at(40, 39)], { prop: { id: 'city-gate-77d012', turn: 0, scale: 2 } })
cells = paint(cells, 'paint', [at(40, 39)], { slot: 'roof', color: '#e6b94e' })
const walls = cells.filter(c => c.kind === 'wall')
console.error('ô tường:', walls.length, '| ô tường đã sơn:', walls.filter(c => c.colors?.wall === '#c29e70').length,
  '| ô nhà sơn mái xanh:', cells.filter(c => c.kind === 'house' && c.colors?.roof === '#3f6e8c').length,
  '| cổng sơn mái:', cells.some(c => c.prop?.colors?.roof === '#e6b94e'))
process.stdout.write(JSON.stringify({ cells, hour: 15.5 }))
