import assert from 'node:assert/strict'
import test from 'node:test'
import { CELL, GRID_D, GRID_W, houseDimensions, LEVEL_HEIGHTS, WATER_LEVEL } from '../src/scale.mjs'
import { depth, heights, indexOf, newIsland, position, restore, size, width } from '../src/rules.mjs'

test('the grid and terrain levels use metres', () => {
  assert.equal(CELL, 4)
  assert.equal(GRID_W, 80)
  assert.equal(GRID_D, 72)
  assert.deepEqual(LEVEL_HEIGHTS, [0, 1.2, 4.2, 7.2])
  assert.ok(WATER_LEVEL < LEVEL_HEIGHTS[0])
  assert.deepEqual([width, depth, size, heights], [GRID_W, GRID_D, CELL, LEVEL_HEIGHTS])
})

test('the initial island has land, a plateau, seeded trees and a water border', () => {
  const cells = newIsland()
  assert.equal(cells.length, 80 * 72)
  const landRatio = cells.filter(cell => cell.level > 0).length / cells.length
  assert.ok(landRatio >= 0.55 && landRatio <= 0.8, `land ratio: ${landRatio}`)
  assert.ok(cells.some(cell => cell.level === 2))
  assert.equal(cells.filter(cell => cell.kind === 'tree' && cell.level > 0).length, 40)
  assert.deepEqual(newIsland(), cells)
  for (let x = 0; x < width; x += 1) {
    assert.equal(cells[indexOf(x, 0)].level, 0)
    assert.equal(cells[indexOf(x, depth - 1)].level, 0)
  }
  for (let z = 0; z < depth; z += 1) {
    assert.equal(cells[indexOf(0, z)].level, 0)
    assert.equal(cells[indexOf(width - 1, z)].level, 0)
  }
})

test('opposite cell centres are spaced four metres per grid step', () => {
  const [x1, z1] = position(0, 0)
  const [x2, z2] = position(79, 71)
  assert.deepEqual([x2 - x1, z2 - z1], [79 * 4, 71 * 4])
})

test('house ridge height depends on floor count and stays fixed as the footprint grows', () => {
  for (const [floors, height] of [[1, 5.5], [2, 8.5], [3, 11.5]]) {
    assert.deepEqual(houseDimensions(1, 1, floors), { width: 4, depth: 4, height })
    assert.deepEqual(houseDimensions(1, 3, floors), { width: 4, depth: 12, height })
    assert.deepEqual(houseDimensions(3, 1, floors), { width: 12, depth: 4, height })
  }
})

test('restore rejects saves with a different grid size', () => {
  const cells = newIsland()
  assert.deepEqual(restore(JSON.stringify({ cells, hour: 12 })), { cells, hour: 12 })
  assert.equal(restore(JSON.stringify({ cells: cells.slice(0, 19 * 17), hour: 12 })), null)
  assert.equal(restore(JSON.stringify({ cells: [...cells, { level: 0 }], hour: 12 })), null)
})
