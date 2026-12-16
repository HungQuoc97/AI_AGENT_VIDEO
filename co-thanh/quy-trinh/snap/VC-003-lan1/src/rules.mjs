import { allowedSurface, catalogById, scales } from './catalog.mjs'

export const width = 19
export const depth = 17
export const size = 1.7
export const heights = [0, 0.48, 1.68, 2.88]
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
  for (let z = 0; z < depth; z += 1) {
    for (let x = 0; x < width; x += 1) {
      const oval = ((x - 9) / 8.4) ** 2 + ((z - 8) / 7.35) ** 2
      const shore = 0.98 + Math.sin(x * 1.51 + z * 0.42) * 0.09 + Math.cos(z * 1.42) * 0.06
      const inlet = z > 8 && x >= 6 && x <= (z > 11 ? 8 : 7)
      let level = oval < shore && !inlet ? 1 : 0
      if (level && ((x - 12) / 3.65) ** 2 + ((z - 5) / 2.6) ** 2 < 1) level = 2
      cells.push({ level })
    }
  }
  for (const [x, z] of [[3, 9], [4, 6], [6, 4], [9, 4], [13, 5], [15, 5], [16, 8], [15, 11], [12, 13], [11, 12], [4, 11]]) {
    cells[indexOf(x, z)].kind = 'tree'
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
      const level = Math.min(3, Math.max(0, cell.level + (tool === 'raise' ? 1 : -1)))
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
    if (saved.cells.some(cell => !cell || !Number.isInteger(cell.level) || cell.level < 0 || cell.level > 3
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
