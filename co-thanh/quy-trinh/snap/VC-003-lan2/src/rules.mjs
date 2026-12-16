import { allowedSurface, catalogById, scales } from './catalog.mjs'

import { CELL, GRID_D, GRID_W, LEVEL_HEIGHTS } from './scale.mjs'

export const width = GRID_W
export const depth = GRID_D
export const size = CELL
export const heights = LEVEL_HEIGHTS
export const indexOf = (x, z) => z * width + x
export const coord = index => [index % width, Math.floor(index / width)]
export const inBounds = (x, z) => x >= 0 && z >= 0 && x < width && z < depth
export const position = (x, z) => [(x - (width - 1) / 2) * size, (z - (depth - 1) / 2) * size]
export const adjacent = [[0, -1], [1, 0], [0, 1], [-1, 0]]

export const tools = {
  house: { label: 'Nhà', hint: 'Bấm để dựng nhà, kéo để nới diện tích.' },
  wall: { label: 'Tường', hint: 'Kéo một nét để vẽ tường. Góc gấp sẽ có tháp.' },
  tower: { label: 'Tháp', hint: 'Bấm lên đất để dựng tháp.' },
  path: { label: 'Đường', hint: 'Kéo qua đất, dốc hoặc nước để tạo đường, bậc thang hoặc cầu.' },
  raise: { label: 'Nâng đất', hint: 'Kéo qua nền đất hoặc nước để nâng một tầng.' },
  lower: { label: 'Hạ đất', hint: 'Kéo để hạ một tầng. Tầng thấp nhất trở về mặt nước.' },
  tree: { label: 'Cây', hint: 'Kéo để trồng liễu và cụm tre.' },
  decor: { label: 'Trang trí', hint: 'Kéo để rải đèn, bụi hoa và đồ gốm.' },
  erase: { label: 'Tẩy', hint: 'Kéo để xóa công trình, cây hoặc đường.' },
}

export function newIsland() {
  const cells = []
  const land = []
  for (let z = 0; z < depth; z += 1) {
    for (let x = 0; x < width; x += 1) {
      const u = 2 * x / (width - 1) - 1
      const v = 2 * z / (depth - 1) - 1
      const oval = (u / 0.97) ** 2 + (v / 0.95) ** 2
      const shore = 1 + 0.045 * Math.sin(u * 19 + v * 7) + 0.03 * Math.cos(v * 23 - u * 5)
      const inlet = v > 0.25 && Math.abs(u + 0.24 + 0.08 * v) < 0.035 + (v - 0.25) * 0.19
      const edge = x === 0 || x === width - 1 || z === 0 || z === depth - 1
      const plateau = ((u - 0.32) / 0.32) ** 2 + ((v + 0.35) / 0.27) ** 2 < 1
      const level = !edge && oval < shore && !inlet ? (plateau ? 2 : 1) : 0
      if (level) land.push(cells.length)
      cells.push({ level })
    }
  }

  let seed = 0x56414e
  for (let i = 0; i < Math.min(40, land.length); i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const chosen = i + Math.floor(seed / 0x100000000 * (land.length - i))
    const index = land[chosen]
    land[chosen] = land[i]
    cells[index].kind = 'tree'
  }
  return cells
}

export function strokeLine(from, to) {
  let [x, z] = coord(from)
  const [targetX, targetZ] = coord(to)
  const lengthX = Math.abs(targetX - x)
  const lengthZ = Math.abs(targetZ - z)
  const stepX = Math.sign(targetX - x)
  const stepZ = Math.sign(targetZ - z)
  const result = [from]
  let movedX = 0
  let movedZ = 0
  while (movedX < lengthX || movedZ < lengthZ) {
    if ((movedX + 0.5) * lengthZ < (movedZ + 0.5) * lengthX) {
      movedX += 1
      x += stepX
    } else {
      movedZ += 1
      z += stepZ
    }
    result.push(indexOf(x, z))
  }
  return result
}

export function area(from, to) {
  const [ax, az] = coord(from)
  const [bx, bz] = coord(to)
  const result = []
  for (let z = Math.min(az, bz); z <= Math.max(az, bz); z += 1) {
    for (let x = Math.min(ax, bx); x <= Math.max(ax, bx); x += 1) result.push(indexOf(x, z))
  }
  return result
}

export function paint(cells, tool, selection, options) {
  const next = [...cells]
  const pathDirections = new Map()
  if (tool === 'path') {
    selection.forEach((index, i) => {
      const other = selection[i + 1] ?? selection[i - 1] ?? index
      pathDirections.set(index, coord(index)[0] !== coord(other)[0] ? 'x' : 'z')
    })
  }
  for (const index of new Set(selection)) {
    const cell = cells[index]
    if (!cell) continue
    if (tool === 'model') {
      const prop = options.prop
      const item = catalogById.get(prop?.id)
      if (!item || !allowedSurface(item, cell.level)) continue
      if (cell.prop?.id !== prop.id || cell.prop.turn !== prop.turn || cell.prop.scale !== prop.scale) {
        next[index] = { ...cell, prop: { ...prop } }
      }
    } else if (tool === 'raise' || tool === 'lower') {
      const level = Math.min(heights.length - 1, Math.max(0, cell.level + (tool === 'raise' ? 1 : -1)))
      if (level === cell.level) continue
      const { prop, ...terrain } = cell
      next[index] = level ? { ...terrain, level } : { level }
      const item = catalogById.get(prop?.id)
      if (item && allowedSurface(item, level)) next[index].prop = prop
    } else if (tool === 'erase') {
      if (cell.prop) {
        const { prop, ...terrain } = cell
        next[index] = terrain
      } else if (cell.kind) {
        next[index] = { level: cell.level }
      }
    } else if (tool === 'path') {
      const style = options.path
      const axis = pathDirections.get(index)
      if (cell.kind !== tool || cell.style !== style || cell.axis !== axis) {
        next[index] = { level: cell.level, ...(cell.prop && { prop: cell.prop }), kind: tool, style, axis }
      }
    } else if (cell.level && Object.hasOwn(tools, tool)) {
      const variant = tool === 'house' || tool === 'tower' ? options.height : undefined
      const roof = tool === 'house' || tool === 'tower' ? options.roof : undefined
      if (cell.kind !== tool || cell.variant !== variant || cell.roof !== roof) {
        next[index] = { level: cell.level, ...(cell.prop && { prop: cell.prop }), kind: tool, variant, roof }
      }
    }
  }
  return next.some((cell, index) => cell !== cells[index]) ? next : cells
}

export function restore(raw) {
  try {
    const saved = JSON.parse(raw)
    if (!Array.isArray(saved.cells) || saved.cells.length !== width * depth || !Number.isFinite(saved.hour)) return null
    if (saved.cells.some(cell => !cell || !Number.isInteger(cell.level) || cell.level < 0 || cell.level >= heights.length
      || (cell.kind !== undefined && !['house', 'wall', 'tower', 'path', 'tree', 'decor'].includes(cell.kind))
      || (cell.kind && !cell.level && cell.kind !== 'path')
      || (cell.variant !== undefined && ![1, 2, 3].includes(cell.variant))
      || (cell.roof !== undefined && !['jade', 'clay', 'stone'].includes(cell.roof))
      || (cell.style !== undefined && !['dirt', 'stone'].includes(cell.style))
      || (cell.axis !== undefined && !['x', 'z'].includes(cell.axis)))) return null
    const cells = saved.cells.map(cell => {
      if (cell.prop === undefined) return cell
      const { prop, ...terrain } = cell
      const item = catalogById.get(prop?.id)
      if (!item || !allowedSurface(item, cell.level) || ![0, 1, 2, 3].includes(prop.turn)
        || !Number.isInteger(prop.scale) || prop.scale < 0 || prop.scale >= scales.length) return terrain
      return cell
    })
    return { cells, hour: Math.min(24, Math.max(0, saved.hour)) }
  } catch {
    return null
  }
}
