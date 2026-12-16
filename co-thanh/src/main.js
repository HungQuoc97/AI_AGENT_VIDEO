import { isBuilding, isTerrainTool, modelPlacement, newIsland, paint, restore, sampleColor, terrainBrush, terrainTouchesStructure, tools } from './rules.mjs'
import { DEFAULT_PRESET, PRESETS, SLOTS } from './colors.mjs'
import { TERRAIN } from './scale.mjs'
import { createWorld } from './world.js'
import { catalog, catalogById, categories, defaultPlacement, modelScales } from './catalog.mjs'

const byId = id => document.getElementById(id)
const storageKey = 'van-canh-v2'
const shortcuts = new Map(Object.keys(tools).map((id, index) => [id === 'paint' ? 'c' : String(index + 1), id]))
const icons = {
  house: '<path d="M2 11 12 4l10 7M5 10v10h14V10M10 20v-6h4v6"/>',
  wall: '<path d="M3 9h3V6h3v3h3V6h3v3h3V6h3v14H3zM3 14h18m-15 3h3m5 0h3"/>',
  tower: '<path d="M5 9 12 3l7 6M7 8v13h10V8M10 13h4m-4 4h4"/>',
  path: '<path d="M5 22c2-8 13-4 12-10-.5-2.5-4.9-2.9-5-5-.1-2 1-3.5 3-5M10 22c2-4 12-3 12-10 0-4.5-5.5-5-5.5-7.5l1.5-2.5"/>',
  raise: '<path d="m2 21 6-5 3 2 4-4 7 7H2zm10-8V3m-4 4 4-4 4 4"/>',
  lower: '<path d="m2 21 6-5 3 2 4-4 7 7H2zm10-18v10m-4-4 4 4 4-4"/>',
  tree: '<path d="M12 22v-8m-3 0a4 4 0 0 1-3-6 6 6 0 0 1 12 0 4 4 0 0 1-3 6z"/>',
  decor: '<path d="M12 21v-7m-5 7h10M9 6c-2-4 6-4 6 0 4-1 5 4 2 5 2 3-2 5-5 3-3 2-7 0-5-3-3-1-2-6 2-5z"/><circle cx="12" cy="9" r="1"/>',
  erase: '<path d="m3 14 10-10a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3l-9 9H8zM8 9l8 8m-5 3h10"/>',
  paint: '<path d="M3 4h13v6H3zM16 7h4v6h-8v3m-2 0h4v5h-4z"/>',
  undo: '<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10"/>',
  redo: '<path d="m15 5 5 5-5 5m5-5H10a5 5 0 0 0 0 10"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.7 2.2c-.9.5-1.2 1-1.2 2.3M12 16.7h.01"/>',
  reset: '<path d="M12 4a8 8 0 1 1-6.9 4M4 4v5h5"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="11" ry="5.5" transform="rotate(-35 12 12)"/>',
  'zoom-in': '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8 10.5h5m-2.5-2.5v5"/>',
  'zoom-out': '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5M8 10.5h5"/>',
  recenter: '<path d="M9 3H4v5m11-5h5v5M9 21H4v-5m11 5h5v-5"/><circle cx="12" cy="12" r="3"/>',
  photo: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3.3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  library: '<path d="M3 5h18v14H3zM3 10h18M9 5v14m6-14v14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  rotate: '<path d="M5 9a8 8 0 1 1 0 7M5 4v5h5"/>',
  moon: '<path d="M21 13a9 9 0 0 1-10-10 9.2 9.2 0 1 0 10 10z"/>',
}
const icon = id => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[id]}</svg>`
for (const id of ['undo', 'redo', 'help', 'reset', 'orbit', 'zoom-in', 'zoom-out', 'recenter', 'photo', 'sun', 'moon']) byId(id).innerHTML = icon(id)

let loaded
try {
  loaded = restore(localStorage.getItem(storageKey))
} catch {
  byId('saved').textContent = 'Trình duyệt đang chặn lưu'
}

let cells = loaded?.cells ?? newIsland()
let hour = loaded?.hour ?? 15.5
let tool = 'house'
let orbit = false
let photo = false
let world
let noticeTimer
let prop = null
const readyModels = new Set()
const badModels = new Set()
const undo = []
const redo = []
const options = { height: 1, preset: DEFAULT_PRESET, path: 'dirt', radius: TERRAIN.defaultBrushRadius }
const slotNames = { roof: 'Mái', wall: 'Tường', timber: 'Gỗ', base: 'Chân đá', trim: 'Trang trí' }
const paintColors = Object.fromEntries(SLOTS.map(slot => [slot, PRESETS[DEFAULT_PRESET][slot].toLowerCase()]))
let paintSlot = 'roof'
let terrainWarning = false
const radiusButtons = TERRAIN.brushRadii.map(radius => {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = radius + ' m'
  button.addEventListener('click', () => {
    options.radius = radius
    terrainWarning = false
    refresh()
  })
  byId('terrain-options').append(button)
  return [radius, button]
})
const buttons = new Map()
const help = byId('help-dialog')
const reset = byId('reset-dialog')
const library = byId('library-dialog')
const search = byId('model-search')
const scalePicker = byId('model-scale')
const scaleLabel = byId('model-scale-label')
const groupButtons = new Map()
let activeGroup = 'all'

function optionButton(parent, label, onClick) {
  const button = document.createElement('button')
  button.type = 'button'
  button.title = label
  button.setAttribute('aria-label', label)
  button.addEventListener('click', onClick)
  byId(parent).append(button)
  return button
}

const presetButtons = Object.entries(PRESETS).map(([id, preset]) => {
  const button = optionButton('preset-options', preset.name, () => {
    options.preset = id
    refresh()
  })
  button.dataset.preset = id
  button.style.setProperty('--swatch', `linear-gradient(155deg, ${preset.roof} 50%, ${preset.wall} 50%)`)
  return [id, button]
})
const slotButtons = SLOTS.map(slot => {
  const button = optionButton('paint-slots', slotNames[slot], () => {
    paintSlot = slot
    refreshPaintOptions()
  })
  button.textContent = slotNames[slot]
  button.dataset.slot = slot
  return [slot, button]
})
const suggestedColors = Object.values(PRESETS).map(preset => {
  const button = optionButton('paint-suggestions', preset.name, () => choosePaintColor(preset[paintSlot]))
  return [preset, button]
})
const colorPicker = byId('paint-color')
colorPicker.addEventListener('input', () => choosePaintColor(colorPicker.value))

function choosePaintColor(color) {
  paintColors[paintSlot] = color.toLowerCase()
  refreshPaintOptions()
}

function refreshPaintOptions() {
  if (colorPicker.value !== paintColors[paintSlot]) colorPicker.value = paintColors[paintSlot]
  for (const [slot, button] of slotButtons) {
    button.setAttribute('aria-pressed', String(slot === paintSlot))
    button.style.setProperty('--swatch', paintColors[slot])
  }
  for (const [preset, button] of suggestedColors) {
    const color = preset[paintSlot]
    button.style.setProperty('--swatch', color)
    button.setAttribute('aria-pressed', String(color.toLowerCase() === paintColors[paintSlot]))
  }
}

function notify(message, persistent = false) {
  clearTimeout(noticeTimer)
  const element = byId('notice')
  element.textContent = message
  element.hidden = false
  if (!persistent) noticeTimer = setTimeout(() => { element.hidden = true }, 2400)
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ cells, hour }))
    byId('saved').textContent = 'Đã lưu trên trình duyệt'
  } catch {
    byId('saved').textContent = 'Trình duyệt đang chặn lưu'
  }
}

function refresh() {
  for (const [id, button] of buttons) button.setAttribute('aria-pressed', String(!orbit && id === tool))
  byId('orbit').setAttribute('aria-pressed', String(orbit))
  const item = tool === 'model' && prop ? catalogById.get(prop.id) : null
  const surface = item?.surface === 'water' ? 'trên mặt nước.' : item?.surface === 'either' ? 'trên đất hoặc mặt nước.' : 'trên đất.'
  const hint = item ? readyModels.has(item.id) ? 'Bấm để đặt ' + surface
    : badModels.has(item.id) ? 'Mở kho và chọn lại để thử tải.' : 'Đang tải mô hình…'
    : tools[tool]?.hint
  byId('tool-title').textContent = orbit ? 'Camera' : item?.label ?? tools[tool].label
  byId('tool-hint').textContent = orbit ? 'Kéo để xoay. Giữ Shift và kéo để di chuyển.'
    : terrainWarning && isTerrainTool(tool) ? 'Đã đổi nền dưới công trình hoặc mô hình.' : hint
  byId('model-options').hidden = orbit || !item
  scaleLabel.hidden = scalePicker.hidden = !item?.vary
  byId('open-library').setAttribute('aria-pressed', String(Boolean(item) && !orbit))
  if (item) {
    byId('model-angle').value = prop.turn * 90 + '°'
    scalePicker.value = prop.scale
  }
  const structured = !orbit && (tool === 'house' || tool === 'tower')
  byId('height-options').hidden = !structured
  byId('preset-options').hidden = orbit || !isBuilding(tool)
  byId('paint-options').hidden = orbit || tool !== 'paint'
  if (tool === 'paint') refreshPaintOptions()
  byId('path-options').hidden = orbit || tool !== 'path'
  byId('terrain-options').hidden = orbit || !isTerrainTool(tool)
  for (const [radius, button] of radiusButtons) button.setAttribute('aria-pressed', String(radius === options.radius))
  byId('levels').textContent = `${options.height} tầng`
  byId('height-down').disabled = options.height === 1
  byId('height-up').disabled = options.height === 3
  for (const [id, button] of presetButtons) button.setAttribute('aria-pressed', String(id === options.preset))
  for (const node of document.querySelectorAll('[data-path]')) node.setAttribute('aria-pressed', String(node.dataset.path === options.path))
  byId('undo').disabled = !undo.length || !world
  byId('redo').disabled = !redo.length || !world
  byId('interface').hidden = photo
  byId('photo-actions').hidden = !photo
  world?.setMode(tool, orbit, photo, prop)
}

function applyCells(next) {
  cells = next
  world.setCells(cells)
  save()
  refresh()
}

function commit(next) {
  if (next === cells) return
  undo.push(cells)
  if (undo.length > 60) undo.shift()
  redo.length = 0
  applyCells(next)
}

function travel(from, to, message) {
  if (!from.length || !world) return
  to.push(cells)
  terrainWarning = false
  applyCells(from.pop())
  notify(message)
}

function select(id, focus = true) {
  if (!world) return
  tool = id
  terrainWarning = false
  orbit = false
  refresh()
  if (focus) byId('map').focus({ preventScroll: true })
}

function onStroke(indices, { slope, connected, sample }) {
  if (tool === 'paint') {
    if (sample) {
      const color = sampleColor(cells, indices[0], paintSlot)
      if (color) choosePaintColor(color)
    } else {
      commit(paint(cells, 'paint', indices, { slot: paintSlot, color: paintColors[paintSlot], connected }))
    }
    return
  }
  if (tool === 'model') {
    const index = indices.at(-1)
    if (index === undefined || !readyModels.has(prop.id)) return
    const item = catalogById.get(prop.id)
    const { issue } = modelPlacement(cells, index, prop)
    if (issue) {
      if (issue === 'bounds') notify('Mẫu vượt ra ngoài bản đồ.')
      else if (issue === 'slope') notify('Không thể đặt công trình trên dốc.')
      else if (issue === 'occupied') notify('Có ô dưới mẫu đang bị chiếm.')
      else notify(item.surface === 'water' ? 'Toàn bộ mẫu phải nằm trên nước.' : 'Toàn bộ mẫu phải nằm trên đất.')
      return
    }
    commit(paint(cells, tool, [index], { prop }))
    return
  }
  const terrain = isTerrainTool(tool)
  const selection = terrain ? terrainBrush(indices, options.radius) : indices
  const next = paint(cells, tool, selection, { ...options, slope })
  terrainWarning = terrain && terrainTouchesStructure(cells, next)
  if (terrain && next === cells) refresh()
  if (next === cells && !terrain && tool !== 'erase') {
    notify('Chọn một ô trên đất hoặc đổi bút.')
  }
  commit(next)
}

function setHour(value) {
  hour = value
  byId('hour').value = hour
  const time = Math.round(hour * 60) % 1440
  const pad = number => String(number).padStart(2, '0')
  byId('clock').value = `${pad(Math.floor(time / 60))}:${pad(time % 60)}`
  world?.setHour(hour)
}

function setPhoto(value) {
  if (!world) return
  photo = value
  byId('notice').hidden = true
  refresh()
  byId('map').focus({ preventScroll: true })
}

function setHeight(delta) {
  options.height = Math.max(1, Math.min(3, options.height + delta))
  refresh()
}

const fold = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
const searchableModels = catalog.filter(item => !item.hidden).map(item => ({
  item,
  terms: fold([item.label, categories[item.group], item.id.replaceAll(/[-_.]/g, ' '), item.keywords].join(' ')),
}))

function showLibraryResults() {
  const terms = fold(search.value).trim().split(/\s+/).filter(Boolean)
  const models = searchableModels
    .filter(({ item, terms: haystack }) =>
      (activeGroup === 'all' || activeGroup === item.group) && terms.every(term => haystack.includes(term)))
    .map(({ item }) => item)
  for (const [id, button] of groupButtons) button.setAttribute('aria-pressed', String(id === activeGroup))
  const focusedId = document.activeElement?.dataset.model
  const list = byId('model-list')
  list.replaceChildren()
  byId('library-count').textContent = models.length ? models.length + ' mẫu' : 'Không tìm thấy mẫu. Thử từ khóa hoặc nhóm khác.'
  for (const item of models) {
    const row = document.createElement('li')
    const button = document.createElement('button')
    const name = document.createElement('strong')
    const meta = document.createElement('span')
    button.type = 'button'
    button.dataset.model = item.id
    name.textContent = item.label
    meta.textContent = categories[item.group] + (item.surface === 'water' ? ' · Mặt nước' : '')
    button.append(name, meta)
    button.setAttribute('aria-pressed', String(prop?.id === item.id))
    button.addEventListener('click', () => chooseModel(item.id))
    row.append(button)
    list.append(row)
    if (item.id === focusedId) button.focus()
  }
}

function chooseModel(id) {
  prop = { id, ...defaultPlacement }
  const item = catalogById.get(id)
  scalePicker.replaceChildren()
  if (item.vary) modelScales(item).forEach((scale, index) => {
    scalePicker.add(new Option(Math.round(scale * 100) + '%', index))
  })
  tool = 'model'
  orbit = false
  badModels.delete(id)
  library.close()
  refresh()
  byId('map').focus({ preventScroll: true })
  world.ensureProp(id).then(() => {
    readyModels.add(id)
    if (tool === 'model' && prop.id === id) refresh()
  }).catch(() => {
    badModels.add(id)
    if (tool === 'model' && prop.id === id) refresh()
  })
}

function openLibrary() {
  if (!world || library.open) return
  showLibraryResults()
  library.showModal()
  search.focus()
}

function rotateModel() {
  if (!prop || tool !== 'model') return
  prop = { ...prop, turn: (prop.turn + 1) % 4 }
  refresh()
}

byId('library-icon').innerHTML = icon('library')
byId('close-library').innerHTML = icon('close')
byId('model-rotate').innerHTML = icon('rotate')
byId('open-library').disabled = true
byId('open-library').addEventListener('click', openLibrary)
byId('model-rotate').addEventListener('click', rotateModel)
scalePicker.addEventListener('change', () => {
  if (tool !== 'model' || !catalogById.get(prop?.id)?.vary) return
  prop = { ...prop, scale: Number(scalePicker.value) }
  refresh()
})
for (const [id, label] of Object.entries({ all: 'Tất cả', ...categories })) {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = label
  button.dataset.group = id
  button.addEventListener('click', () => {
    activeGroup = id
    showLibraryResults()
  })
  byId('library-groups').append(button)
  groupButtons.set(id, button)
}
search.addEventListener('input', showLibraryResults)

for (const [key, id] of shortcuts) {
  const button = document.createElement('button')
  const { label, hint } = tools[id]
  button.className = 'brush'
  button.type = 'button'
  button.dataset.tool = id
  button.title = `${label} (${key.toUpperCase()}) · ${hint}`
  button.setAttribute('aria-label', label)
  button.disabled = true
  button.innerHTML = `${icon(id)}<span>${label}</span><kbd aria-hidden="true">${key.toUpperCase()}</kbd>`
  button.addEventListener('click', () => select(id))
  byId('brushes').append(button)
  buttons.set(id, button)
}

byId('undo').addEventListener('click', () => travel(undo, redo, 'Đã hoàn tác'))
byId('redo').addEventListener('click', () => travel(redo, undo, 'Đã làm lại'))
byId('help').addEventListener('click', () => help.showModal())
byId('reset').addEventListener('click', () => { reset.returnValue = 'cancel'; reset.showModal() })
reset.addEventListener('close', () => {
  if (reset.returnValue !== 'reset' || !world) return
  commit(newIsland())
  world.resetView()
  notify('Đã tạo một đảo mới')
})
byId('orbit').addEventListener('click', () => { orbit = !orbit; refresh() })
byId('zoom-in').addEventListener('click', () => world?.zoom(0.84))
byId('zoom-out').addEventListener('click', () => world?.zoom(1.19))
byId('recenter').addEventListener('click', () => world?.resetView())
byId('photo').addEventListener('click', () => setPhoto(true))
byId('exit-photo').addEventListener('click', () => setPhoto(false))
byId('capture').addEventListener('click', () => {
  const file = document.createElement('a')
  file.download = 'dao-thanh-khe.png'
  file.href = world.capture()
  file.click()
})
byId('height-down').addEventListener('click', () => setHeight(-1))
byId('height-up').addEventListener('click', () => setHeight(1))
for (const node of document.querySelectorAll('[data-path]')) node.addEventListener('click', () => { options.path = node.dataset.path; refresh() })
byId('hour').addEventListener('input', event => setHour(Number(event.target.value)))
byId('hour').addEventListener('change', save)
document.addEventListener('keydown', event => {
  if (!world || help.open || reset.open || library.open) return
  const key = event.key.toLowerCase()
  if (event.ctrlKey || event.metaKey) {
    if (key === 'z' || key === 'y') {
      event.preventDefault()
      if (event.shiftKey || key === 'y') travel(redo, undo, 'Đã làm lại')
      else travel(undo, redo, 'Đã hoàn tác')
    }
    return
  }
  if (event.repeat || event.target.matches?.('input, select')) return
  if (key === 'p' || (key === 'escape' && photo)) setPhoto(!photo)
  if (photo) return
  if (shortcuts.has(key)) select(shortcuts.get(key))
  if (key === '0') openLibrary()
  if (key === 'r' && tool === 'model') rotateModel()
  if (key === 'v') { orbit = !orbit; refresh() }
  if (key === '+' || key === '=') world.zoom(0.88)
  if (key === '-') world.zoom(1.13)
  if ((key === '[' || key === ']') && (tool === 'house' || tool === 'tower')) setHeight(key === '[' ? -1 : 1)
})

setHour(hour)
createWorld(byId('map'), onStroke, () => options.radius, (id, error) => {
  console.error(error)
  notify('Không tải được ' + catalogById.get(id).label + '. Kiểm tra thư mục models cạnh bản chơi.')
}).then(result => {
  result.setCells(cells)
  result.setHour(hour)
  world = result
  for (const button of buttons.values()) button.disabled = false
  byId('open-library').disabled = false
  byId('map').dataset.ready = 'true'
  refresh()
}).catch(error => {
  console.error(error)
  notify('Không mở được bản đồ 3D. Hãy dùng một trình duyệt hỗ trợ WebGL 2.', true)
  byId('tool-hint').textContent = 'Không tải được đảo 3D.'
})
