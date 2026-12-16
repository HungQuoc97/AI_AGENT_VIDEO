import { allowedSurface, catalogById, modelScaleIndex, modelVariation } from './catalog.mjs'

import { CELL, GRID_D, GRID_W, LEVEL_HEIGHTS, TERRAIN } from './scale.mjs'

export const width = GRID_W
export const depth = GRID_D
export const size = CELL
export const heights = LEVEL_HEIGHTS
export const indexOf = (x, z) => z * width + x
export const coord = index => [index % width, Math.floor(index / width)]
export const inBounds = (x, z) => x >= 0 && z >= 0 && x < width && z < depth
export const position = (x, z) => [(x - (width - 1) / 2) * size, (z - (depth - 1) / 2) * size]
export const adjacent = [[0, -1], [1, 0], [0, 1], [-1, 0]]
export const isTerrainTool = tool => tool === 'raise' || tool === 'lower'
export const blocksSlope = (tool, cell) => cell.slope === true && ['house', 'wall', 'tower'].includes(tool)

export const tools = {
  house: { label: 'Nhà', hint: 'Bấm để dựng nhà, kéo để nới diện tích.' },
  wall: { label: 'Tường', hint: 'Kéo một nét để vẽ tường. Góc gấp sẽ có tháp.' },
  tower: { label: 'Tháp', hint: 'Bấm lên đất để dựng tháp.' },
  path: { label: 'Đường', hint: 'Kéo qua đất, dốc hoặc nước để tạo đường, bậc thang hoặc cầu.' },
  raise: { label: 'Nâng đất', hint: 'Kéo để nâng một tầng. Giữ Shift để vuốt dốc các mép mới.' },
  lower: { label: 'Hạ đất', hint: 'Kéo để hạ một tầng. Giữ Shift khi kéo dọc vách để nối hai tầng bằng dốc.' },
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

export function terrainBrush(stroke, radius) {
  const selection = new Set()
  const reach = radius / size
  for (let i = 0; i < stroke.length; i += 1) {
    const [ax, az] = coord(stroke[Math.max(0, i - 1)])
    const [bx, bz] = coord(stroke[i])
    const dx = bx - ax
    const dz = bz - az
    const lengthSquared = dx * dx + dz * dz
    for (let z = Math.max(0, Math.ceil(Math.min(az, bz) - reach)); z <= Math.min(depth - 1, Math.floor(Math.max(az, bz) + reach)); z += 1) {
      for (let x = Math.max(0, Math.ceil(Math.min(ax, bx) - reach)); x <= Math.min(width - 1, Math.floor(Math.max(ax, bx) + reach)); x += 1) {
        const t = lengthSquared ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / lengthSquared)) : 0
        if ((x - ax - t * dx) ** 2 + (z - az - t * dz) ** 2 <= reach ** 2 + Number.EPSILON) selection.add(indexOf(x, z))
      }
    }
  }
  return [...selection]
}

export function cellAcross(index, edge) {
  const [x, z] = coord(index)
  const [dx, dz] = adjacent[edge]
  return inBounds(x + dx, z + dz) ? indexOf(x + dx, z + dz) : -1
}

export function slopeAcross(cells, index) {
  const cell = cells[index]
  if (!cell?.slope || !Number.isInteger(cell.slopeEdge) || !adjacent[cell.slopeEdge]) return -1
  const other = cellAcross(index, cell.slopeEdge)
  const opposite = cells[other]
  return opposite?.slope && opposite.slopeEdge === (cell.slopeEdge + 2) % 4
    && cell.level && opposite.level && Math.abs(opposite.level - cell.level) === 1 ? other : -1
}

export function needsStairs(cells, index, other) {
  return cells[other]?.kind === 'path' && cells[other].level > cells[index].level
    && !cells[index].slope && !cells[other].slope
}

// Each new raised edge is a source for the inward ramp and its shoulders.
export function raisedSlopeEdges(cells) {
  const fronts = []
  cells.forEach(({ level, slopeEdges }, index) => {
    if (!slopeEdges) return
    const [x, z] = coord(index)
    adjacent.forEach(([dx, dz], edge) => {
      const other = cells[cellAcross(index, edge)]
      if (!(slopeEdges & (1 << edge)) || !other?.level || other.level !== level - 1) return
      const tip = cells[cellAcross(index, (edge + 1) % adjacent.length)]?.level !== level
        && cells[cellAcross(index, (edge + adjacent.length - 1) % adjacent.length)]?.level !== level
      fronts.push({ index, edge, x: x + dx / 2, z: z + dz / 2, dx, dz, level, tip })
    })
  })
  return fronts
}

export function distanceToSlopeEdge(front, x, z, inset = 0) {
  const along = (x - front.x) * front.dx + (z - front.z) * front.dz
  const across = (x - front.x) * front.dz - (z - front.z) * front.dx
  return Math.hypot(Math.max(0, Math.abs(along) - inset), Math.max(0, Math.abs(across) - 0.5 - inset))
}

export function visitRaisedSlopeTiles(cells, visit, reach = TERRAIN.slopeLength / size) {
  const search = Math.ceil(reach + 1)
  for (const front of raisedSlopeEdges(cells)) {
    const [x, z] = coord(front.index)
    for (let row = Math.max(0, z - search); row <= Math.min(depth - 1, z + search); row += 1) {
      for (let col = Math.max(0, x - search); col <= Math.min(width - 1, x + search); col += 1) {
        const index = indexOf(col, row)
        if (cells[index].level === front.level && distanceToSlopeEdge(front, col, row, 0.5) < reach) visit(index, front)
      }
    }
  }
}

function paintRaisedSlopes(before, next, selected) {
  const raised = new Set()
  for (const index of selected) {
    if (!before[index]?.level || next[index].level !== before[index].level + 1) continue
    raised.add(index)
    let slopeEdges = 0
    adjacent.forEach((_, edge) => {
      const across = cellAcross(index, edge)
      if (!selected.has(across) && next[across]?.level === before[index].level) slopeEdges |= 1 << edge
    })
    if (slopeEdges) next[index] = { ...next[index], slopeEdges }
  }
  visitRaisedSlopeTiles(next, (index, front) => {
    if (raised.has(front.index) && raised.has(index)) {
      const cell = next[index]
      cell.slope = true
      // A zero mask marks the interior of a ramp and distinguishes it from legacy saves.
      cell.slopeEdges ??= 0
    }
  })
}

function cleanRaisedSlopes(cells) {
  const covered = new Set()
  const masks = new Map()
  for (const { index, edge } of raisedSlopeEdges(cells)) masks.set(index, (masks.get(index) ?? 0) | (1 << edge))
  visitRaisedSlopeTiles(cells, index => covered.add(index))
  cells.forEach((cell, index) => {
    if (cell.slopeEdges === undefined) return
    const mask = masks.get(index) ?? 0
    if (!covered.has(index)) {
      const { slope, slopeEdges, ...flat } = cell
      cells[index] = flat
    } else if (mask !== cell.slopeEdges) {
      cells[index] = { ...cell, slopeEdges: mask }
    }
  })
}

function existingSlopeEdges(cells, selected, step) {
  const pairs = []
  for (const index of selected) {
    if (!cells[index]?.level || cells[index].slope) continue
    for (let edge = 0; edge < adjacent.length; edge += 1) {
      const across = cellAcross(index, edge)
      const other = cells[across]
      if (selected.has(across) && other?.level && !other.slope && other.level === cells[index].level + step) {
        pairs.push({ index, across, edge })
      }
    }
  }
  return pairs
}

function newSlopeEdges(before, next, selected) {
  const pairs = []
  for (const index of selected) {
    if (!next[index]?.level || next[index].level === before[index].level) continue
    for (let edge = 0; edge < adjacent.length; edge += 1) {
      const across = cellAcross(index, edge)
      if (selected.has(across) || !next[across]?.level || before[index].level !== next[across].level) continue
      // Reserve the inside edge of a new plateau so the ramp stays within the brush.
      const inside = cellAcross(index, (edge + 2) % 4)
      if (selected.has(inside) && next[inside].level === next[index].level && before[inside].level === before[index].level) {
        pairs.push({ index: inside, across: index, edge })
      }
    }
  }
  return pairs
}

function paintSlopes(next, pairs, restoredEdge) {
  const counts = adjacent.map((_, edge) => pairs.filter(pair => pair.edge === edge).length)
  const direction = counts.indexOf(Math.max(...counts))
  const used = new Set()
  for (const { index, across, edge } of pairs) {
    if (edge !== direction || used.has(index) || used.has(across)) continue
    const outer = restoredEdge?.[across] ?? next[across]
    next[index] = { ...next[index], slope: true, slopeEdge: edge }
    next[across] = { ...outer, slope: true, slopeEdge: (edge + 2) % 4 }
    used.add(index)
    used.add(across)
  }
}

// Models are centred on the anchor cell. A shared edge alone does not occupy a neighbour.
export function footprint(index, dimensions, turn) {
  const [x, z] = coord(index)
  const [w, d] = turn % 2 ? [dimensions.d, dimensions.w] : [dimensions.w, dimensions.d]
  const radius = extent => {
    const cellsWide = extent / size
    return Math.max(0, Math.ceil((cellsWide - 1) / 2 - Number.EPSILON * cellsWide))
  }
  const rx = radius(w)
  const rz = radius(d)
  const outside = !inBounds(x - rx, z - rz) || !inBounds(x + rx, z + rz)
  const indices = []
  for (let row = Math.max(0, z - rz); row <= Math.min(depth - 1, z + rz); row += 1) {
    for (let column = Math.max(0, x - rx); column <= Math.min(width - 1, x + rx); column += 1) {
      indices.push(indexOf(column, row))
    }
  }
  return { indices, outside }
}

function propFootprint(index, prop, item) {
  const variation = modelVariation(item, prop.scale)
  return footprint(index, { w: item.real.w * variation, d: item.real.d * variation }, prop.turn)
}

// Build once per immutable edit snapshot, including older saves with overlapping models.
const occupancyCache = new WeakMap()
function occupiedModels(cells) {
  if (occupancyCache.has(cells)) return occupancyCache.get(cells)
  const occupied = new Map()
  cells.forEach(({ prop }, anchor) => {
    const item = catalogById.get(prop?.id)
    if (!item?.real) return
    for (const index of propFootprint(anchor, prop, item).indices) {
      const owners = occupied.get(index)
      if (owners) owners.push(anchor)
      else occupied.set(index, [anchor])
    }
  })
  occupancyCache.set(cells, occupied)
  return occupied
}

export function terrainTouchesStructure(cells, next) {
  const occupied = occupiedModels(cells)
  return next.some((cell, index) => {
    const before = cells[index]
    return terrainChanged(before, cell)
      && (before.prop || occupied.has(index) || ['house', 'wall', 'tower', 'path'].includes(before.kind))
  })
}

export function terrainChanged(before, after) {
  return before.level !== after.level || before.slope !== after.slope
    || before.slopeEdge !== after.slopeEdge || before.slopeEdges !== after.slopeEdges
}

export function modelPlacement(cells, index, prop) {
  return placementAt(cells, index, prop, occupiedModels(cells))
}

function placementAt(cells, index, prop, occupied) {
  const item = catalogById.get(prop?.id)
  if (!item?.real || !cells[index]) return { indices: [], issue: 'bounds' }
  const { indices, outside } = propFootprint(index, prop, item)
  if (outside) return { indices, issue: 'bounds' }
  if (['buildings', 'defenses'].includes(item.group) && indices.some(at => cells[at].slope)) return { indices, issue: 'slope' }
  if (indices.some(at => !allowedSurface(item, cells[at].level))) return { indices, issue: 'surface' }
  if (indices.some(at => {
    const { kind, level } = cells[at]
    // Ordinary land paths remain compatible. Paths over water render as piers or bridges.
    return occupied.has(at) || (kind && (kind !== 'path' || !level))
  })) return { indices, issue: 'occupied' }
  return { indices }
}

export function paint(cells, tool, selection, options = {}) {
  const next = [...cells]
  const selected = new Set(selection)
  const terrainEdit = isTerrainTool(tool)
  const step = tool === 'raise' ? 1 : -1
  const existingEdges = tool === 'lower' && options.slope ? existingSlopeEdges(cells, selected, step) : []
  const occupied = tool === 'model' ? new Map(occupiedModels(cells)) : occupiedModels(cells)
  function removeProp(index) {
    const { prop, ...remaining } = next[index]
    if (prop) next[index] = remaining
  }
  const pathDirections = new Map()
  if (tool === 'path') {
    selection.forEach((index, i) => {
      const other = selection[i + 1] ?? selection[i - 1] ?? index
      pathDirections.set(index, coord(index)[0] !== coord(other)[0] ? 'x' : 'z')
    })
  }
  for (const index of selected) {
    const cell = next[index]
    if (!cell) continue
    if (tool === 'model') {
      const prop = options.prop
      const { indices, issue } = placementAt(next, index, prop, occupied)
      if (issue) continue
      const item = catalogById.get(prop.id)
      next[index] = { ...cell, prop: { ...prop, scale: modelScaleIndex(item, prop.scale) } }
      for (const at of indices) occupied.set(at, [index])
    } else if (terrainEdit) {
      if (existingEdges.length) continue
      const partner = slopeAcross(cells, index)
      if (partner >= 0 && !selected.has(partner)) continue
      const level = Math.min(heights.length - 1, Math.max(0, cell.level + step))
      if (level === cell.level) continue
      const { slope, slopeEdge, slopeEdges, ...flat } = cell
      next[index] = level ? { ...flat, level } : { level, ...(cell.prop && { prop: cell.prop }) }
    } else if (tool === 'erase') {
      const owner = cells[index].prop ? index : occupied.get(index)?.[0]
      if (owner !== undefined) {
        removeProp(owner)
      } else if (cell.kind) {
        const { level, slope, slopeEdge, slopeEdges } = cell
        next[index] = { level, ...(slope && { slope }), ...(slopeEdge !== undefined && { slopeEdge }), ...(slopeEdges !== undefined && { slopeEdges }) }
      }
    } else if (tool === 'path') {
      if (!cell.level && occupied.has(index)) continue
      const style = options.path
      const axis = pathDirections.get(index)
      if (cell.kind !== tool || cell.style !== style || cell.axis !== axis) {
        const { level, prop, slope, slopeEdge, slopeEdges } = cell
        next[index] = { level, ...(prop && { prop }), ...(slope && { slope }),
          ...(slopeEdge !== undefined && { slopeEdge }), ...(slopeEdges !== undefined && { slopeEdges }), kind: tool, style, axis }
      }
    } else if (cell.level && !blocksSlope(tool, cell) && !occupied.has(index) && Object.hasOwn(tools, tool)) {
      const variant = tool === 'house' || tool === 'tower' ? options.height : undefined
      const roof = tool === 'house' || tool === 'tower' ? options.roof : undefined
      if (cell.kind !== tool || cell.variant !== variant || cell.roof !== roof) {
        const { level, prop, slope, slopeEdge, slopeEdges } = cell
        next[index] = { level, ...(prop && { prop }), ...(slope && { slope }),
          ...(slopeEdge !== undefined && { slopeEdge }), ...(slopeEdges !== undefined && { slopeEdges }), kind: tool, variant, roof }
      }
    }
  }
  if (terrainEdit) {
    if (existingEdges.length) paintSlopes(next, existingEdges)
    else if (options.slope && tool === 'lower') paintSlopes(next, newSlopeEdges(cells, next, selected), cells)
    if (options.slope && tool === 'raise') paintRaisedSlopes(cells, next, selected)
    cleanRaisedSlopes(next)
    next.forEach((cell, index) => {
      if (cell.slopeEdge !== undefined && slopeAcross(next, index) < 0) {
        const { slope, slopeEdge, ...flat } = cell
        next[index] = flat
      }
      if (cell.level === cells[index].level) return
      for (const owner of occupied.get(index) ?? []) {
        const item = catalogById.get(next[owner].prop?.id)
        if (item && !allowedSurface(item, cell.level)) removeProp(owner)
      }
    })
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
    const cells = saved.cells.map(savedCell => {
      const { slope, slopeEdge, slopeEdges, ...base } = savedCell
      const validEdges = Number.isInteger(slopeEdges) && slopeEdges >= 0 && slopeEdges < (1 << adjacent.length)
      const cell = slope === true && base.level
        ? { ...base, slope, ...(Number.isInteger(slopeEdge) && adjacent[slopeEdge] && { slopeEdge }), ...(validEdges && { slopeEdges }) }
        : base
      if (cell.prop === undefined) return cell
      const { prop, ...terrain } = cell
      const item = catalogById.get(prop?.id)
      if (!item?.real || !allowedSurface(item, cell.level) || ![0, 1, 2, 3].includes(prop.turn)) return terrain
      return { ...terrain, prop: { ...prop, scale: modelScaleIndex(item, prop.scale) } }
    })
    return { cells, hour: Math.min(24, Math.max(0, saved.hour)) }
  } catch {
    return null
  }
}
