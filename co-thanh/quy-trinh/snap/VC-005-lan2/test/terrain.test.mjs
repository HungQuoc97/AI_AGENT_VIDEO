import assert from 'node:assert/strict'
import test from 'node:test'
import {
  cellAcross, depth, indexOf, needsStairs, newIsland, paint, position, restore, slopeAcross, terrainBrush,
  terrainTouchesStructure, width,
} from '../src/rules.mjs'
import { LEVEL_HEIGHTS, TERRAIN } from '../src/scale.mjs'
import { createTerrain } from '../src/terrain.mjs'

const flat = level => Array.from({ length: width * depth }, () => ({ level }))
const point = indexOf(36, 32)

function raiseRamp(cells = flat(1)) {
  const selection = terrainBrush([point, point + 1, point + 2], TERRAIN.defaultBrushRadius)
  return { selection, next: paint(cells, 'raise', selection, { slope: true }) }
}

test('the rendered island keeps each land cell centre at its saved elevation', () => {
  const cells = newIsland()
  const terrain = createTerrain(cells)
  cells.forEach(({ level }, index) => {
    if (!level) return
    assert.ok(terrain.topFaces[index])
    assert.ok(Math.abs(terrain.heightAt(...position(index % width, Math.floor(index / width))) - LEVEL_HEIGHTS[level]) <= 0.02)
  })
  assert.deepEqual(createTerrain(cells).points, terrain.points)
})

test('a Shift raise creates continuous eight-metre ramps inside the brush', () => {
  const original = flat(1)
  const { selection, next } = raiseRamp(original)
  const selected = new Set(selection)
  const terrain = createTerrain(next)
  const lower = next.flatMap((cell, index) => cell.slope && cell.level === 1 ? [index] : [])
  assert.ok(lower.length > 0)
  for (const index of lower) {
    const upper = cellAcross(index, next[index].slopeEdge)
    assert.equal(slopeAcross(next, index), upper)
    assert.equal(next[upper].slope, true)
    assert.equal(next[upper].level, 2)
    const { x, z, dx, dz } = terrain.ramps[index]
    let previous = LEVEL_HEIGHTS[1]
    for (let offset = -TERRAIN.slopeLength / 2; offset <= TERRAIN.slopeLength / 2; offset += TERRAIN.meshStep) {
      const y = terrain.heightAt(x + offset * dx, z + offset * dz)
      assert.ok(y >= previous && y - previous <= 0.8, `${previous} → ${y}`)
      previous = y
    }
    assert.equal(previous, LEVEL_HEIGHTS[2])
  }
  next.forEach((cell, index) => {
    if (!selected.has(index)) assert.equal(cell, original[index])
  })
})

test('Shift rounds an existing ledge without raising either terrace again', () => {
  const cells = flat(1).map((cell, index) => index % width > point % width ? { level: 2 } : cell)
  const next = paint(cells, 'raise', terrainBrush([point], TERRAIN.defaultBrushRadius), { slope: true })
  assert.deepEqual(next.map(cell => cell.level), cells.map(cell => cell.level))
  const partner = slopeAcross(next, point)
  assert.equal(partner, point + 1)
  assert.equal(paint(next, 'raise', [point]), next)
})

test('a Shift lower joins the two levels and both cells survive save and restore', () => {
  const cells = flat(2)
  const next = paint(cells, 'lower', terrainBrush([point], TERRAIN.defaultBrushRadius), { slope: true })
  assert.ok(next.some((cell, index) => cell.level === 1 && slopeAcross(next, index) >= 0))
  assert.deepEqual(restore(JSON.stringify({ cells: next, hour: 12 })).cells, next)
})

test('the 4, 8 and 16 metre brushes cover a horizontal stroke and its round ends', () => {
  const cells = flat(1)
  for (const [radius, expected] of TERRAIN.brushRadii.map((radius, i) => [radius, [14, 28, 76][i]])) {
    const selection = terrainBrush([point, point + 3], radius)
    const next = paint(cells, 'raise', selection)
    assert.equal(next.filter(cell => cell.level === 2).length, expected)
    assert.ok(selection.includes(point + 1))
    assert.ok(selection.includes(point + 2))
  }
})

test('a normal stroke retains the previous levels, objects and stored cell shape', () => {
  const cells = flat(1)
  cells[point] = { level: 1, kind: 'house', variant: 1, roof: 'jade' }
  cells[point + 1] = { level: 0, kind: 'path', style: 'stone', axis: 'x' }
  cells[point + 2] = { level: 3, kind: 'tree' }
  const expected = [...cells]
  expected[point] = { ...cells[point], level: 2 }
  expected[point + 1] = { ...cells[point + 1], level: 1 }
  const next = paint(cells, 'raise', [point, point + 1, point + 2, point])
  assert.deepEqual(next, expected)
  assert.equal(terrainTouchesStructure(cells, next), true)
  assert.equal(terrainTouchesStructure(cells, paint(cells, 'raise', [point + 3])), false)
  assert.deepEqual(paint(cells, 'lower', [point])[point], { level: 0 })
})

test('restore keeps a true slope flag and strips malformed slope values', () => {
  const cells = flat(1)
  cells[point] = { level: 1, slope: true }
  cells[point + 1] = { level: 1, slope: 'true', slopeEdge: 2 }
  cells[point + 2] = { level: 1, slope: true, slopeEdge: 'east' }
  const saved = restore(JSON.stringify({ cells, hour: 12 }))
  assert.deepEqual(saved.cells.slice(point, point + 3), [
    { level: 1, slope: true }, { level: 1 }, { level: 1, slope: true },
  ])
})

test('construction cannot occupy a ramp, and its low to high path requires no stairs', () => {
  const { next } = raiseRamp()
  const lower = next.findIndex(cell => cell.slope && cell.level === 1)
  const upper = slopeAcross(next, lower)
  for (const tool of ['house', 'wall', 'tower']) {
    assert.equal(paint(next, tool, [lower, upper], { height: 1, roof: 'jade' }), next)
  }
  const road = paint(next, 'path', [lower, upper], { path: 'stone' })
  assert.equal(road[lower].kind, 'path')
  assert.equal(road[upper].kind, 'path')
  assert.equal(slopeAcross(road, lower), upper)
  assert.equal(needsStairs(road, lower, upper), false)
  const noRamp = road.map(({ slope, slopeEdge, ...cell }) => cell)
  assert.equal(needsStairs(noRamp, lower, upper), true)
  const erased = paint(road, 'erase', [lower, upper])
  assert.equal(slopeAcross(erased, lower), upper)
})
