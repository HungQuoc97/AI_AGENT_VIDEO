import { adjacent, cellAcross, coord, depth, heights, inBounds, indexOf, position, size, slopeAcross, width } from './rules.mjs'
import { MAP_DEPTH, MAP_WIDTH, TERRAIN, WATER_LEVEL } from './scale.mjs'

const divisions = size / TERRAIN.meshStep
const stride = width + 1
const mapX = -MAP_WIDTH / 2
const mapZ = -MAP_DEPTH / 2
const cornerOffset = TERRAIN.cornerRadius * (1 - Math.SQRT1_2)
const cornerFalloff = size / (2 * cornerOffset)
const corners = [[0, 0], [1, 0], [1, 1], [0, 1]]
const quadrants = [[0, 0], [-1, 0], [-1, -1], [0, -1]]
const heightOf = level => level ? heights[level] : TERRAIN.seabed
const mix = (a, b, t) => a + (b - a) * t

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
  const cornerOffsets = []
  for (let z = 0; z <= depth; z += 1) {
    for (let x = 0; x <= width; x += 1) {
      const tiles = quadrants.map(([dx, dz]) => inBounds(x + dx, z + dz) ? indexOf(x + dx, z + dz) : -1)
      const nearby = tiles.map(index => levels[index] ?? 0)
      // Offset toward the isolated quadrant at a convex or concave corner.
      const lone = nearby.findIndex(level => nearby.filter(value => value === level).length === 1)
      const threeEqual = lone >= 0 && nearby.every((level, i) => i === lone || level === nearby[(lone + 1) % 4])
      if (threeEqual && !tiles.some(index => ramps[index])) {
        const [dx, dz] = quadrants[lone]
        cornerOffsets.push([(2 * dx + 1) * cornerOffset, (2 * dz + 1) * cornerOffset])
      } else {
        cornerOffsets.push([0, 0])
      }
    }
  }

  const edges = []
  function boundary(x, z, edge, index) {
    const [ax, az] = corners[edge]
    const [bx, bz] = corners[(edge + 1) % 4]
    const reverse = edge >= 2
    const start = reverse ? (z + bz) * stride + x + bx : (z + az) * stride + x + ax
    const horizontal = az === bz
    const end = start + (horizontal ? 1 : stride)
    const key = start * 2 + Number(horizontal)
    let points = edges[key]
    if (!points) {
      const other = cellAcross(index, edge)
      const cliff = levels[index] !== (levels[other] ?? 0)
      const ramp = ramps[index] || ramps[other]
      const count = cliff || ramp ? divisions : 1
      const [sx, sz] = cornerOffsets[start]
      const [ex, ez] = cornerOffsets[end]
      const px = mapX + (start % stride) * size
      const pz = mapZ + Math.floor(start / stride) * size
      const jitter = (terrainRandom(key) - 0.5) * 2 * TERRAIN.edgeJitter
      points = []
      for (let i = 0; i <= count; i += 1) {
        const t = i / count
        const fadeStart = (1 - t) ** cornerFalloff
        const fadeEnd = t ** cornerFalloff
        const noise = cliff && !ramp ? jitter * Math.sin(Math.PI * t) ** 2 : 0
        points.push([
          px + (horizontal ? t * size : noise) + sx * fadeStart + ex * fadeEnd,
          pz + (horizontal ? noise : t * size) + sz * fadeStart + ez * fadeEnd,
        ])
      }
      edges[key] = points
    }
    return reverse ? points.slice().reverse() : points
  }

  function tileHeight(index, x, z) {
    const ramp = ramps[index]
    if (!ramp) return heightOf(levels[index])
    const fraction = 0.5 + ((x - ramp.x) * ramp.dx + (z - ramp.z) * ramp.dz) / TERRAIN.slopeLength
    const t = Math.max(0, Math.min(1, fraction))
    return mix(ramp.low, ramp.high, t * t * (3 - 2 * t))
  }

  const points = []
  const indices = []
  const owners = []
  const sides = []
  const tiles = []
  let tile
  const rims = []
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
    const boundaryPoints = adjacent.map((_, edge) => boundary(x, z, edge, index))
    const first = indices.length
    const rim = boundaryPoints.flatMap(edge => edge.slice(0, -1))
    if (ramps[index]) {
      const start = points.length / 3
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
      if (rim.some(([px, pz], i) => px !== wx + corners[i % 4][0] * size || pz !== wz + corners[i % 4][1] * size)) rims[index] = rim
      const top = rim.map(([px, pz]) => vertex(px, pz, heights[levels[index]], 0))
      if (top.length === 4) {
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
    const ramp = ramps[index]
    const step = TERRAIN.meshStep
    const along = ramp.dx ? x : z
    const low = Math.floor(along / step) * step
    // Match the piecewise-linear triangles of the rendered mesh.
    return ramp.dx ? mix(tileHeight(index, low, z), tileHeight(index, low + step, z), (along - low) / step)
      : mix(tileHeight(index, x, low), tileHeight(index, x, low + step), (along - low) / step)
  }

  function surfaceAt(x, z) {
    const column = Math.floor((x - mapX) / size)
    const row = Math.floor((z - mapZ) / size)
    const home = indexOf(column, row)
    const candidates = [inBounds(column, row) ? home : -1]
    // Only points near a grid edge can cross into a warped neighbour.
    const margin = cornerOffset + TERRAIN.edgeJitter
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

  return { points, indices, owners, sides, tiles, topFaces, surfaceAt, ramps, rampHeight, heightAt: (x, z) => Math.max(WATER_LEVEL, surfaceAt(x, z)) }
}
