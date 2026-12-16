import { adjacent, cellAcross, coord, depth, distanceToSlopeEdge, heights, inBounds, indexOf, position, size, slopeAcross, visitRaisedSlopeTiles, width } from './rules.mjs'
import { MAP_DEPTH, MAP_WIDTH, TERRAIN, WATER_LEVEL } from './scale.mjs'

const divisions = size / TERRAIN.meshStep
const stride = width + 1
const mapX = -MAP_WIDTH / 2
const mapZ = -MAP_DEPTH / 2
const contourSteps = Math.round(TERRAIN.contourRadius / TERRAIN.meshStep)
const contourMargin = size / 2 - TERRAIN.meshStep / 2
const corners = [[0, 0], [1, 0], [1, 1], [0, 1]]
const heightOf = level => level ? heights[level] : TERRAIN.seabed
const mix = (a, b, t) => a + (b - a) * t
const clamp = (value, low, high) => Math.max(low, Math.min(high, value))
const smooth = fraction => {
  const t = clamp(fraction, 0, 1)
  return t * t * (3 - 2 * t)
}

function contourBoundaries(levels, ramps) {
  const columns = width * divisions + 1
  const nodes = new Map()
  const edges = new Map()
  const pinned = new Set()

  function node(id) {
    if (!nodes.has(id)) nodes.set(id, { id, links: [] })
    return nodes.get(id)
  }

  // Trace each shared level break on the fine lattice before moving any of its vertices.
  for (let z = 0; z <= depth; z += 1) {
    for (let x = 0; x <= width; x += 1) {
      const vertex = z * stride + x
      for (const horizontal of [true, false]) {
        if (horizontal ? x === width : z === depth) continue
        const a = inBounds(x, z) ? indexOf(x, z) : -1
        const [bx, bz] = horizontal ? [x, z - 1] : [x - 1, z]
        const b = inBounds(bx, bz) ? indexOf(bx, bz) : -1
        const start = divisions * (z * columns + x)
        const step = horizontal ? 1 : columns
        if (ramps[a] || ramps[b]) {
          pinned.add(start)
          pinned.add(start + divisions * step)
          continue
        }
        const low = Math.min(levels[a] ?? 0, levels[b] ?? 0)
        const high = Math.max(levels[a] ?? 0, levels[b] ?? 0)
        if (low === high) continue
        const band = low * heights.length + high
        const chain = Array.from({ length: divisions + 1 }, (_, i) => node(start + i * step))
        for (let i = 1; i < chain.length; i += 1) {
          const forward = horizontal ? levels[a] === high : levels[b] === high
          chain[i - 1].links.push({ band, forward, next: chain[i] })
          chain[i].links.push({ band, forward: !forward, next: chain[i - 1] })
        }
        edges.set(2 * vertex + Number(horizontal), chain)
      }
    }
  }

  const grid = id => [id % columns, Math.floor(id / columns)]
  const world = (x, z) => [mapX + x * TERRAIN.meshStep, mapZ + z * TERRAIN.meshStep]
  const offset = (origin, value) => origin + clamp(value, -contourMargin, contourMargin)
  for (const current of nodes.values()) {
    const [x, z] = grid(current.id)
    const [wx, wz] = world(x, z)
    current.point = [wx, wz]
    const [first, second] = current.links
    if (current.links.length !== 2 || first.band !== second.band || pinned.has(current.id)) continue

    // A symmetric weighted average follows the contour through several cells.
    // Stop at junctions so the adjacent polygons still meet at the same point.
    let sumX = 0
    let sumZ = 0
    let spanX = 0
    let spanZ = 0
    let weight = contourSteps + 1
    let left = first.next
    let right = second.next
    let fromLeft = current
    let fromRight = current
    const continuable = next => next.links.length === 2 && next.links.every(link => link.band === first.band) && !pinned.has(next.id)
    for (let distance = 1; distance <= contourSteps; distance += 1) {
      const [lx, lz] = grid(left.id)
      const [rx, rz] = grid(right.id)
      const factor = contourSteps + 1 - distance
      sumX += factor * (lx + rx - 2 * x)
      sumZ += factor * (lz + rz - 2 * z)
      weight += 2 * factor
      spanX = rx - lx
      spanZ = rz - lz
      if (!continuable(left) || !continuable(right)) break
      const nextLeft = left.links.find(link => link.next !== fromLeft).next
      const nextRight = right.links.find(link => link.next !== fromRight).next
      fromLeft = left
      fromRight = right
      left = nextLeft
      right = nextRight
    }
    const length = Math.hypot(spanX, spanZ) || 1
    const seed = 2 * Math.PI * terrainRandom(first.band)
    const noise = TERRAIN.edgeJitter * Math.sin((wx + Math.SQRT2 * wz) / TERRAIN.contourRadius + seed)
      * Math.cos((Math.SQRT2 * wx - wz) / TERRAIN.contourRadius - seed)
    // Orient the normal consistently even where the link insertion order changes.
    const orientation = second.forward ? 1 : -1
    const fade = Math.min(1, length / contourSteps)
    current.point = [offset(wx, sumX / weight * TERRAIN.meshStep - noise * fade * orientation * spanZ / length),
      offset(wz, sumZ / weight * TERRAIN.meshStep + noise * fade * orientation * spanX / length)]
  }

  return (x, z, edge) => {
    const [ax, az] = corners[edge]
    const [bx, bz] = corners[(edge + 1) % 4]
    const horizontal = az === bz
    const reverse = edge >= 2
    const start = (z + Math.min(az, bz)) * stride + x + Math.min(ax, bx)
    const chain = edges.get(start * 2 + Number(horizontal))
    if (chain) {
      const points = chain.map(part => part.point)
      return reverse ? points.reverse() : points
    }
    const corner = (dx, dz) => {
      const id = divisions * ((z + dz) * columns + x + dx)
      return nodes.get(id)?.point ?? world((x + dx) * divisions, (z + dz) * divisions)
    }
    const a = corner(ax, az)
    const b = corner(bx, bz)
    return [a, b]
  }
}

export function terrainRandom(index) {
  const value = Math.sin(index * 37.151 + 1.34) * 43758.5453
  return value - Math.floor(value)
}

export function createTerrain(cells) {
  const ramps = cells.map((cell, index) => {
    const other = slopeAcross(cells, index)
    if (other < 0) return null
    const high = cells[other].level > cell.level
    const [wx, wz] = position(...coord(index))
    const [dx, dz] = adjacent[cell.slopeEdge]
    return {
      x: wx + dx * size / 2, z: wz + dz * size / 2, dx: high ? dx : -dx, dz: high ? dz : -dz,
      low: heights[Math.min(cell.level, cells[other].level)], high: heights[Math.max(cell.level, cells[other].level)],
    }
  })
  const levels = cells.map(cell => cell.level)
  const frontsByTile = []
  const reach = TERRAIN.slopeLength / size
  const maxRise = Math.max(...heights.slice(2).map((height, index) => height - heights[index + 1]))
  const influence = reach + maxRise / (TERRAIN.maxSlopeGrade * size)
  visitRaisedSlopeTiles(cells, (index, front) => {
    if (cells[index].slopeEdges === undefined) return
    const nearby = frontsByTile[index] ??= []
    nearby.push(front)
    ramps[index] = { raised: true }
  }, influence)
  const boundary = contourBoundaries(levels, ramps)

  function tileHeight(index, x, z) {
    const ramp = ramps[index]
    if (!ramp) return heightOf(levels[index])
    if (ramp.raised) {
      const column = (x - mapX) / size - 0.5
      const row = (z - mapZ) / size - 0.5
      let closest = reach
      for (const front of frontsByTile[index]) {
        closest = Math.min(closest, distanceToSlopeEdge(front, column, row))
      }
      const level = levels[index]
      const rise = heights[level] - heights[level - 1]
      const grade = TERRAIN.maxSlopeGrade * size
      let lift = rise * smooth(closest / reach)
      // Propagate the full-depth profile inward from the end of the stroke,
      // while tapering it to zero at nearby shoulders with a bounded grade.
      for (const front of frontsByTile[index]) {
        if (!front.tip) continue
        for (let step = 1; step <= reach * divisions; step += 1) {
          const fraction = step / divisions
          const px = front.x - front.dx * fraction
          const pz = front.z - front.dz * fraction
          const distance = Math.hypot(column - px, row - pz)
          lift = Math.max(lift, rise * smooth(fraction / reach) - distance * grade)
        }
      }
      return heights[level - 1] + Math.min(lift, closest * grade, rise)
    }

    const along = (x - ramp.x) * ramp.dx + (z - ramp.z) * ramp.dz
    const fraction = 0.5 + along / TERRAIN.slopeLength
    let y = mix(ramp.low, ramp.high, smooth(fraction))
    const across = (x - ramp.x) * ramp.dz - (z - ramp.z) * ramp.dx
    if (across) {
      const edge = adjacent.findIndex(([dx, dz]) => dx === Math.sign(across) * ramp.dz && dz === -Math.sign(across) * ramp.dx)
      const other = cellAcross(index, edge)
      if (!ramps[other] && levels[other] === levels[index]) {
        // Keep the adjoining flat plot at its stored elevation and feather up to it.
        y = mix(y, heights[levels[index]], smooth(Math.abs(across) / (size / 2)) * smooth(Math.abs(along) / TERRAIN.meshStep))
      }
    }
    return y
  }

  const points = []
  const indices = []
  const owners = []
  const sides = []
  const tiles = []
  let tile
  const rims = []
  const rampVertices = []
  const breaks = []
  const topFaces = []
  function vertex(x, z, y, shade) {
    const id = points.length / 3
    points.push(x, y, z)
    sides.push(shade)
    tiles.push(tile)
    return id
  }
  function triangle(a, b, c, index) {
    indices.push(a, b, c)
    owners.push(index)
  }

  for (let index = 0; index < cells.length; index += 1) {
    if (!levels[index]) continue
    tile = index
    const [x, z] = coord(index)
    const wx = mapX + x * size
    const wz = mapZ + z * size
    const boundaryPoints = adjacent.map((_, edge) => boundary(x, z, edge))
    const first = indices.length
    const rim = boundaryPoints.flatMap(edge => edge.slice(0, -1))
    if (ramps[index]) {
      const start = points.length / 3
      rampVertices[index] = start
      for (let j = 0; j <= divisions; j += 1) {
        for (let i = 0; i <= divisions; i += 1) {
          const px = wx + i * TERRAIN.meshStep
          const pz = wz + j * TERRAIN.meshStep
          vertex(px, pz, tileHeight(index, px, pz), 0)
          if (i === divisions || j === divisions) continue
          const a = start + j * (divisions + 1) + i
          const b = a + divisions + 1
          triangle(a, b, b + 1, index)
          triangle(a, b + 1, a + 1, index)
        }
      }
    } else {
      if (rim.length !== 4 || rim.some(([px, pz], i) => px !== wx + corners[i][0] * size || pz !== wz + corners[i][1] * size)) rims[index] = rim
      const top = rim.map(([px, pz]) => vertex(px, pz, heights[levels[index]], 0))
      if (!rims[index]) {
        triangle(top[0], top[3], top[2], index)
        triangle(top[0], top[2], top[1], index)
      } else {
        const center = vertex(wx + size / 2, wz + size / 2, heights[levels[index]], 0)
        top.forEach((a, i) => triangle(center, top[(i + 1) % top.length], a, index))
      }
    }

    topFaces[index] = [first, indices.length]
    boundaryPoints.forEach((edgePoints, edge) => {
      const other = cellAcross(index, edge)
      if (edgePoints.length > 2) {
        if (levels[index] > (levels[other] ?? 0)) {
          for (let i = 1; i < edgePoints.length; i += 1) breaks.push({ level: levels[index], from: edgePoints[i - 1], to: edgePoints[i] })
        }
      } else if (ramps[index] || ramps[other]) {
        const [a, b] = edgePoints
        edgePoints = Array.from({ length: divisions + 1 }, (_, i) => [mix(a[0], b[0], i / divisions), mix(a[1], b[1], i / divisions)])
      }
      if (!ramps[index] && !ramps[other] && levels[index] <= (levels[other] ?? 0)) return
      const bottom = (px, pz) => other < 0 ? TERRAIN.seabed : tileHeight(other, px, pz)
      for (let i = 1; i < edgePoints.length; i += 1) {
        let [ax, az] = edgePoints[i - 1]
        let [bx, bz] = edgePoints[i]
        let aHigh = tileHeight(index, ax, az)
        let bHigh = tileHeight(index, bx, bz)
        let aLow = bottom(ax, az)
        let bLow = bottom(bx, bz)
        const aDrop = aHigh - aLow
        const bDrop = bHigh - bLow
        if (Math.max(aDrop, bDrop) <= Number.EPSILON) continue
        if (Math.min(aDrop, bDrop) < 0) {
          const t = aDrop / (aDrop - bDrop)
          const cut = [mix(ax, bx, t), mix(az, bz, t), mix(aHigh, bHigh, t)]
          if (aDrop < 0) [ax, az, aHigh, aLow] = [...cut, cut[2]]
          else [bx, bz, bHigh, bLow] = [...cut, cut[2]]
        }
        const a = vertex(ax, az, aHigh, 1)
        const b = vertex(bx, bz, bHigh, 1)
        const c = vertex(bx, bz, bLow, 2)
        const d = vertex(ax, az, aLow, 2)
        triangle(a, b, c, index)
        triangle(a, c, d, index)
      }
    })
  }

  function contains(index, x, z) {
    if (ramps[index] || !rims[index]) {
      const cx = index % width
      const cz = Math.floor(index / width)
      return x >= mapX + cx * size && x <= mapX + (cx + 1) * size
        && z >= mapZ + cz * size && z <= mapZ + (cz + 1) * size
    }
    const rim = rims[index]
    let inside = false
    for (let i = 0, j = rim.length - 1; i < rim.length; j = i, i += 1) {
      const [ax, az] = rim[i]
      const [bx, bz] = rim[j]
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside
    }
    return inside
  }

  function rampHeight(index, x, z) {
    const start = rampVertices[index]
    const px = clamp((x - mapX) / TERRAIN.meshStep - index % width * divisions, 0, divisions)
    const pz = clamp((z - mapZ) / TERRAIN.meshStep - Math.floor(index / width) * divisions, 0, divisions)
    const col = Math.min(divisions - 1, Math.floor(px))
    const row = Math.min(divisions - 1, Math.floor(pz))
    const dx = px - col
    const dz = pz - row
    const a = start + row * (divisions + 1) + col
    const b = a + divisions + 1
    const y = vertex => points[vertex * 3 + 1]
    // Same diagonal and interpolation as the two rendered triangles.
    return dx <= dz ? y(a) * (1 - dz) + y(b) * (dz - dx) + y(b + 1) * dx
      : y(a) * (1 - dx) + y(a + 1) * (dx - dz) + y(b + 1) * dz
  }

  function surfaceAt(x, z) {
    const column = Math.floor((x - mapX) / size)
    const row = Math.floor((z - mapZ) / size)
    const home = indexOf(column, row)
    const candidates = [inBounds(column, row) ? home : -1]
    // Only points near a grid edge can cross into a warped neighbour.
    const margin = contourMargin
    const localX = x - mapX - column * size
    const localZ = z - mapZ - row * size
    const dx = localX < margin ? -1 : localX > size - margin ? 1 : 0
    const dz = localZ < margin ? -1 : localZ > size - margin ? 1 : 0
    if (dx && inBounds(column + dx, row)) candidates.push(home + dx)
    if (dz && inBounds(column, row + dz)) candidates.push(home + dz * width)
    if (dx && dz && inBounds(column + dx, row + dz)) candidates.push(home + dx + dz * width)
    let result = TERRAIN.seabed
    for (const index of candidates) {
      if (!levels[index] || !contains(index, x, z)) continue
      result = Math.max(result, ramps[index] ? rampHeight(index, x, z) : heights[levels[index]])
    }
    return result
  }

  return { points, indices, owners, sides, tiles, topFaces, breaks, surfaceAt, ramps, rampHeight, heightAt: (x, z) => Math.max(WATER_LEVEL, surfaceAt(x, z)) }
}
