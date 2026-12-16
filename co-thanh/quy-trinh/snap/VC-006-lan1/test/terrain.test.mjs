import assert from 'node:assert/strict'
import test from 'node:test'
import {
  depth, indexOf, needsStairs, newIsland, paint, position, restore, slopeAcross, strokeLine, terrainBrush,
  terrainTouchesStructure, width,
} from '../src/rules.mjs'
import { CELL, LEVEL_HEIGHTS, TERRAIN } from '../src/scale.mjs'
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

test('the shore and the upper terrace each have at least 60% diagonal fine-mesh segments', () => {
  const { breaks } = createTerrain(newIsland())
  for (const level of [1, 2]) {
    const edges = breaks.filter(edge => edge.level === level)
    const minOffset = TERRAIN.meshStep * 0.15
    const diagonal = edges.filter(({ from, to }) => Math.abs(from[0] - to[0]) >= minOffset && Math.abs(from[1] - to[1]) >= minOffset)
    assert.ok(edges.length && diagonal.length / edges.length >= 0.6, `level ${level}: ${diagonal.length}/${edges.length}`)
  }
})

test('a Shift raise creates continuous eight-metre ramps and open shoulders inside the brush', () => {
  const original = flat(1)
  const selection = terrainBrush([point, point + 4], TERRAIN.defaultBrushRadius)
  const next = paint(original, 'raise', selection, { slope: true })
  const terrain = createTerrain(next)
  const [x, z] = position(36, 32)
  const reach = TERRAIN.defaultBrushRadius + CELL / 2
  for (const [xStart, direction] of [[x - reach, 1], [x + 4 * CELL + reach, -1]]) {
    let previous = LEVEL_HEIGHTS[1]
    for (let offset = 0; offset <= TERRAIN.slopeLength; offset += TERRAIN.meshStep) {
      const y = terrain.heightAt(xStart + direction * offset, z)
      assert.ok(y >= previous - Number.EPSILON && y - previous <= 0.8, `${previous} → ${y}`)
      previous = y
    }
    assert.equal(previous, LEVEL_HEIGHTS[2])
  }
  const [middleX] = position(38, 32)
  for (const direction of [-1, 1]) {
    let previous = LEVEL_HEIGHTS[1]
    for (let offset = 0; offset <= TERRAIN.slopeLength; offset += TERRAIN.meshStep) {
      const y = terrain.heightAt(middleX, z + direction * (reach - offset))
      assert.ok(y >= previous - Number.EPSILON && y - previous <= 0.8, `${previous} → ${y}`)
      previous = y
    }
    assert.equal(previous, LEVEL_HEIGHTS[2])
  }
  assert.ok(next.filter(cell => cell.level === 2 && cell.slope).length > 4)
  const selected = new Set(selection)
  const cliffOwners = terrain.owners.filter((_, i) => terrain.sides[terrain.indices[3 * i]] === 1)
  assert.ok(cliffOwners.every(index => !selected.has(index)))
  next.forEach((cell, index) => {
    if (!selected.has(index)) assert.equal(cell, original[index])
  })
  assert.deepEqual(restore(JSON.stringify({ cells: next, hour: 12 })).cells, next)
})

test('a Shift raise beside an existing cliff raises the same cells and levels as a normal raise', () => {
  const cells = flat(1).map((cell, index) => index % width > point % width ? { level: 2 } : cell)
  const selection = terrainBrush([point, point + 1], TERRAIN.defaultBrushRadius)
  const next = paint(cells, 'raise', selection, { slope: true })
  const plain = paint(cells, 'raise', selection)
  assert.deepEqual(next.map(cell => cell.level), plain.map(cell => cell.level))
  assert.ok(next.some(cell => cell.slope))
  assert.ok(next.some((cell, index) => cell.level === 3 && cell.level > cells[index].level))
})

test('a Shift lower dragged along an existing cliff connects both levels without lowering either side', () => {
  const cells = flat(1).map((cell, index) => index % width > point % width ? { level: 2 } : cell)
  const selection = terrainBrush([point - 2 * width, point + 2 * width], TERRAIN.defaultBrushRadius)
  const next = paint(cells, 'lower', selection, { slope: true })
  assert.deepEqual(next.map(cell => cell.level), cells.map(cell => cell.level))
  for (let offset = -2; offset <= 2; offset += 1) {
    const index = point + offset * width
    assert.equal(slopeAcross(next, index), index + 1)
  }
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

test('construction cannot occupy a ramp and a road through either end never gets stairs', () => {
  const { next } = raiseRamp()
  // The perpendicular road reproduces the approach in the PO save.
  for (const line of [
    strokeLine(indexOf(30, 32), indexOf(44, 32)),
    strokeLine(indexOf(37, 26), indexOf(37, 38)),
  ]) {
    const slopes = line.filter(index => next[index].slope)
    assert.ok(slopes.length >= 4)
    for (const tool of ['house', 'wall', 'tower']) {
      assert.equal(paint(next, tool, slopes, { height: 1, roof: 'jade' }), next)
    }
    const road = paint(next, 'path', line, { path: 'stone' })
    for (let i = 1; i < line.length; i += 1) {
      const a = line[i - 1]
      const b = line[i]
      assert.equal(road[b].kind, 'path')
      assert.equal(needsStairs(road, a, b), false)
      assert.equal(needsStairs(road, b, a), false)
    }
    const flatRoad = road.map(({ slope, slopeEdges, ...cell }) => cell)
    assert.ok(line.some((index, i) => i && (needsStairs(flatRoad, index, line[i - 1]) || needsStairs(flatRoad, line[i - 1], index))))
    const erased = paint(road, 'erase', slopes)
    slopes.forEach(index => assert.deepEqual(erased[index], next[index]))
  }
})
