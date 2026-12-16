import assert from 'node:assert/strict'
import test from 'node:test'
import { modelColorSlot } from '../src/catalog.mjs'
import { DEFAULT_PRESET, effectiveColor, isHexColor, PRESETS, SLOTS } from '../src/colors.mjs'
import { area, depth, houseBlocks, indexOf, modelPlacement, paint, restore, sampleColor, width } from '../src/rules.mjs'

const land = () => Array.from({ length: width * depth }, () => ({ level: 1 }))
const at = indexOf(20, 20)
const load = cells => restore(JSON.stringify({ cells, hour: 15 })).cells

test('sáu bộ màu có đủ năm vùng và đúng mã màu mục 3.3', () => {
  assert.deepEqual(SLOTS, ['roof', 'wall', 'timber', 'base', 'trim'])
  const expected = [
    ['Ngói son', '#A4553F', '#EDE3CC', '#6E4630', '#9A9286', '#C9473A'],
    ['Lưu ly lục', '#4F8A6A', '#E4D6B8', '#9C3A2A', '#A39C8E', '#D8A645'],
    ['Hoàng cung', '#E6B94E', '#8E2F25', '#6B241B', '#D2CBBB', '#3F6E8C'],
    ['Thành gạch xám', '#55585E', '#A29E96', '#5E4232', '#7E7A73', '#B23A2F'],
    ['Thành đất nện', '#6A5240', '#C29E70', '#5A3D2A', '#8F7A60', '#A8432F'],
    ['Hoài cổ', '#7D6E66', '#D8D0C2', '#5B5048', '#8D877E', '#9C7F5B'],
  ]
  const actual = Object.values(PRESETS).map(preset => {
    const { name, ...colors } = preset
    assert.deepEqual(Object.keys(colors), SLOTS)
    assert.ok(Object.values(colors).every(isHexColor))
    return [name, ...SLOTS.map(slot => colors[slot])]
  })
  assert.deepEqual(actual, expected)
})

test('mái và tường chênh ít nhất 25 điểm phần trăm theo L trong HSL', () => {
  const lightness = hex => {
    const channels = hex.slice(1).match(/../g).map(channel => Number.parseInt(channel, 16))
    return (Math.max(...channels) + Math.min(...channels)) / (2 * 255)
  }
  for (const { name, roof, wall } of Object.values(PRESETS)) {
    assert.ok(Math.abs(lightness(roof) - lightness(wall)) >= 0.25, name)
  }
})

test('màu hiệu lực ưu tiên màu sơn, rồi bộ màu, rồi Ngói son', () => {
  const preset = 'hoang-cung'
  const cell = { preset, colors: { roof: '#123456', timber: '#bad' } }
  assert.equal(effectiveColor(cell, 'roof'), '#123456')
  assert.equal(effectiveColor(cell, 'wall'), PRESETS[preset].wall)
  assert.equal(effectiveColor(cell, 'timber'), PRESETS[preset].timber)
  assert.equal(effectiveColor({}, 'roof'), PRESETS[DEFAULT_PRESET].roof)
  assert.equal(effectiveColor({ preset: '__proto__' }, 'roof'), PRESETS[DEFAULT_PRESET].roof)
})

test('restore chuyển mái cũ, giữ tháp tròn và lọc từng giá trị màu sai', () => {
  const cells = land()
  cells[at] = { level: 1, kind: 'house', variant: 1, roof: 'jade' }
  cells[at + 1] = { level: 1, kind: 'house', variant: 1, roof: 'clay' }
  cells[at + 2] = { level: 1, kind: 'tower', variant: 2, roof: 'stone' }
  cells[at + 3] = { level: 1, kind: 'wall', preset: 'constructor', colors: { roof: '#AaBBCC', wall: '#123', base: 12, other: '#123456' } }
  cells[at + 4] = { level: 1, kind: 'tower', variant: 1, preset: 'hoang-cung', shape: 'round', roof: 'invalid', colors: 'invalid' }
  cells[at + 5] = { level: 1, prop: { id: 'rammed-earth-farmhouse-6432fc', turn: 0, scale: 2, colors: { roof: '#GG0000', trim: '#fedcba' } } }
  const restored = load(cells)
  assert.equal(restored[at].preset, 'luu-ly-luc')
  assert.equal(restored[at + 1].preset, DEFAULT_PRESET)
  assert.deepEqual(restored[at + 2], { level: 1, kind: 'tower', variant: 2, preset: 'thanh-gach-xam', shape: 'round' })
  assert.deepEqual(restored[at + 3], { level: 1, kind: 'wall', preset: DEFAULT_PRESET, colors: { roof: '#aabbcc' } })
  assert.deepEqual(restored[at + 4], { level: 1, kind: 'tower', variant: 1, preset: 'hoang-cung', shape: 'round' })
  assert.deepEqual(restored[at + 5].prop.colors, { trim: '#fedcba' })
  assert.equal(restored[at].roof, undefined)
  assert.deepEqual(load(restored), restored)
})

test('màu thành gạch xám độc lập với hình tháp, kịch bản tạo cảnh cũ vẫn dựng được tháp tròn', () => {
  const next = paint(land(), 'tower', [at], { height: 1, preset: 'thanh-gach-xam' })
  assert.deepEqual(next[at], { level: 1, kind: 'tower', variant: 1, preset: 'thanh-gach-xam' })
  const legacy = paint(next, 'tower', [at + 1], { height: 1, roof: 'stone' })
  const changed = paint(legacy, 'paint', [at + 1], { slot: 'roof', color: '#123456' })
  assert.equal(changed[at + 1].shape, 'round')
  assert.equal(changed[at + 1].preset, 'thanh-gach-xam')
  assert.equal(changed[at + 1].roof, undefined)
})

test('sơn một ô nhà 2 × 2 đổi mái cả khối và giữ nguyên nhà sát cạnh khác mái', () => {
  const square = area(at, at + width + 1)
  const neighbor = at + 2
  const cells = paint(paint(land(), 'house', square, { height: 1 }), 'house', [neighbor], { height: 1, preset: 'luu-ly-luc' })
  const painted = paint(cells, 'paint', [square.at(-1)], { slot: 'roof', color: '#112233' })
  for (const index of square) {
    assert.deepEqual(painted[index].colors, { roof: '#112233' })
    assert.equal(cells[index].colors, undefined)
    assert.equal(sampleColor(painted, index, 'roof'), '#112233')
  }
  assert.equal(painted[neighbor], cells[neighbor])
  assert.equal(paint(painted, 'paint', square, { slot: 'roof', color: '#112233' }), painted)
  assert.deepEqual(load(painted), painted)
})

test('Shift + sơn lan hết tường chữ L theo cạnh chung', () => {
  const run = area(at, at + 4)
  const bend = area(at + 4 + width, at + 4 + 5 * width)
  const diagonal = at + 5 + 6 * width
  const fort = paint(land(), 'wall', [...run, ...bend, diagonal], { preset: 'thanh-dat-nen' })
  const tower = at - 1
  const cells = paint(fort, 'tower', [tower], { height: 1, preset: 'hoai-co' })
  const painted = paint(cells, 'paint', [bend.at(-1)], { slot: 'wall', color: '#aabbcc', connected: true })
  assert.equal(painted.filter((cell, index) => cell !== cells[index]).length, 10)
  for (const index of [...run, ...bend]) assert.deepEqual(painted[index].colors, { wall: '#aabbcc' })
  assert.equal(painted[diagonal], cells[diagonal])
  assert.equal(painted[tower], cells[tower])
})

test('hai nhà liền kề gộp mái dựa trên màu hiệu lực và giữ cao độ, số tầng', () => {
  const cells = paint(paint(land(), 'house', [at], { height: 1 }), 'house', [at + 1], { height: 1, preset: 'luu-ly-luc' })
  assert.equal(houseBlocks(cells).blocks.length, 2)
  const merged = paint(cells, 'paint', [at + 1], { slot: 'roof', color: PRESETS[DEFAULT_PRESET].roof })
  assert.deepEqual(houseBlocks(merged).blocks.map(block => block.indices), [[at, at + 1]])
  assert.equal(sampleColor(merged, at, 'wall'), PRESETS[DEFAULT_PRESET].wall)
  assert.equal(sampleColor(merged, at + 1, 'wall'), PRESETS['luu-ly-luc'].wall)
  const differentFloor = paint(merged, 'house', [at + 1], { height: 2 })
  assert.equal(houseBlocks(differentFloor).blocks.length, 2)
  assert.equal(houseBlocks(paint(merged, 'raise', [at + 1])).blocks.length, 2)
})

test('sơn và hút màu trên một ô dưới chân mẫu kho tác động đúng mẫu', () => {
  const cells = land()
  const prop = { id: 'rammed-earth-farmhouse-6432fc', turn: 0, scale: 2 }
  const placed = paint(cells, 'model', [at], { prop })
  const footprint = modelPlacement(cells, at, prop).indices
  const otherTile = footprint.find(index => index !== at)
  assert.notEqual(otherTile, undefined)
  const painted = paint(placed, 'paint', [otherTile], { slot: 'timber', color: '#123456' })
  assert.deepEqual(painted[at].prop, { ...prop, colors: { timber: '#123456' } })
  assert.equal(painted[otherTile], placed[otherTile])
  assert.equal(sampleColor(painted, otherTile, 'timber'), '#123456')
  assert.deepEqual(load(painted), painted)
})

test('bản đồ vùng của catalog ưu tiên tên khai báo rồi suy ra từ tên material hoặc mesh', () => {
  assert.equal(modelColorSlot({ slots: { trim: ['Door'] } }, 'Roof', 'Door'), 'trim')
  assert.equal(modelColorSlot({}, 'Ngói cũ', 'Stone'), 'roof')
  assert.equal(modelColorSlot({}, 'Unset', 'door-leaf'), 'timber')
  assert.equal(modelColorSlot({}, 'Stone steps', 'Unclassified'), 'base')
  assert.equal(modelColorSlot({}, 'Cloth', 'Unclassified'), 'trim')
  assert.equal(modelColorSlot({}, '', 'Unclassified'), 'wall')
})
