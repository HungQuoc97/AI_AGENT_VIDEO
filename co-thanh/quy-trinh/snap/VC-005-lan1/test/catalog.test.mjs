import assert from 'node:assert/strict'
import test from 'node:test'
import bounds from '../tools/kich-thuoc-glb.json' with { type: 'json' }
import { catalog, catalogById, defaultPlacement, dimensionAxes, modelScale, modelScales } from '../src/catalog.mjs'
import { depth, footprint, indexOf, modelPlacement, paint, restore, width } from '../src/rules.mjs'

test('catalog entries have measured bounds, three positive real dimensions and a fit axis', () => {
  assert.equal(Object.keys(bounds).length, catalog.length)
  for (const item of catalog) {
    assert.ok(Object.hasOwn(dimensionAxes, item.fit), item.id)
    for (const [dimension, axis] of Object.entries(dimensionAxes)) {
      assert.ok(Number.isFinite(bounds[item.id]?.[axis]) && bounds[item.id][axis] > 0, item.id)
      assert.ok(Number.isFinite(item.real?.[dimension]) && item.real[dimension] > 0, item.id)
    }
  }
})

test('uniform scaling matches the fit dimension and keeps the GLB aspect ratio', () => {
  for (const item of catalog) {
    const raw = bounds[item.id]
    const scale = modelScale(item, defaultPlacement.scale)
    const fitAxis = dimensionAxes[item.fit]
    assert.ok(Math.abs(raw[fitAxis] * scale / item.real[item.fit] - 1) <= 0.02, item.id)
    for (const [dimension, axis] of Object.entries(dimensionAxes)) {
      assert.ok(Math.abs(raw[axis] * scale / item.real[dimension] - 1) < 1e-10, item.id + ' ' + dimension)
    }
  }
})

test('horse, gate, tower ship, halberds and banyan meet their reference sizes', () => {
  const landmarks = [
    ['barded-war-horse-6e921e', 'h', 2, 2.6],
    ['city-gate-77d012', 'w', 15, Infinity],
    ['lau-thuyen-nam-han', 'd', 25, 45],
    ['ji-halberd-1257ef', 'h', 2.2, 3.2],
    ['kich-trung-hoa', 'h', 2.2, 3.2],
    ['kich-hai-luoi', 'h', 2.2, 3.2],
    ['cay-da', 'h', 12, 22],
  ]
  for (const [id, dimension, min, max] of landmarks) {
    const item = catalogById.get(id)
    const actual = bounds[id][dimensionAxes[dimension]] * modelScale(item, defaultPlacement.scale)
    assert.ok(actual >= min && actual <= max, id + ': ' + actual)
  }
})

test('only natural models with vary can change size by up to twenty percent', () => {
  for (const item of catalog) {
    if (item.vary) {
      assert.equal(item.group, 'scenery')
      assert.equal(item.vary, 0.2)
      assert.deepEqual(modelScales(item), [0.8, 0.9, 1, 1.1, 1.2])
      const base = modelScale(item, defaultPlacement.scale)
      assert.ok(Math.abs(modelScale(item, 0) / base - 0.8) < 1e-10)
      assert.ok(Math.abs(modelScale(item, 4) / base - 1.2) < 1e-10)
    } else {
      assert.equal(modelScale(item, 4), modelScale(item, defaultPlacement.scale))
    }
  }
  assert.equal(catalogById.get('packed-earth-street-tile-dc6251').vary, undefined)
})

const tile = indexOf(20, 20)
const grid = level => Array.from({ length: width * depth }, () => ({ level }))
const placement = (id, turn = 0, scale = defaultPlacement.scale) => ({ prop: { id, turn, scale } })
const gate = placement('city-gate-77d012')
const ship = placement('lau-thuyen-nam-han')
const sizeOf = (...args) => footprint(...args).indices

test('footprints include intersected cells, rotate with the model and detect the map edge', () => {
  for (const turn of [0, 1]) {
    assert.equal(sizeOf(tile, { w: 9, d: 5 }, turn).length, 9)
  }
  assert.deepEqual(sizeOf(tile, { w: 9, d: 3 }, 0), [tile - 1, tile, tile + 1])
  assert.deepEqual(sizeOf(tile, { w: 9, d: 3 }, 1), [tile - width, tile, tile + width])
  assert.deepEqual(sizeOf(tile, { w: 4, d: 4 }, 0), [tile])
  assert.equal(footprint(0, { w: 9, d: 5 }, 1).outside, true)
})

test('a footprint checks the whole surface and blocks models, buildings and water paths', () => {
  const land = grid(1)
  const water = grid(0)
  const { indices: shipCells } = modelPlacement(water, tile, ship.prop)
  assert.ok(shipCells.length > 1)
  assert.equal(modelPlacement(water, 0, ship.prop).issue, 'bounds')
  assert.equal(modelPlacement(land, tile, ship.prop).issue, 'surface')
  const remote = shipCells.find(index => index !== tile)
  water[remote] = { level: 1 }
  assert.equal(paint(water, 'model', [tile], ship), water)
  water[remote] = { level: 0, kind: 'path' }
  assert.equal(modelPlacement(water, tile, ship.prop).issue, 'occupied')

  const { indices } = modelPlacement(land, tile, gate.prop)
  land[indices[0]] = { level: 0 }
  assert.equal(modelPlacement(land, tile, gate.prop).issue, 'surface')
  land[indices[0]] = { level: 1, kind: 'house' }
  assert.equal(modelPlacement(land, tile, gate.prop).issue, 'occupied')
  land[indices[0]] = { level: 1, kind: 'path' }
  const placed = paint(land, 'model', [tile], gate)
  assert.equal(placed[tile].prop.id, gate.prop.id)
  assert.equal(paint(placed, 'model', [tile + 1], gate), placed)
  assert.equal(paint(placed, 'wall', [indices[0]], {}), placed)
})

test('an entire model can be erased or invalidated from a non-anchor cell', () => {
  const land = grid(1)
  const { indices } = modelPlacement(land, tile, gate.prop)
  const placed = paint(land, 'model', [tile, tile + 1], gate)
  assert.equal(placed[tile + 1].prop, undefined)
  const erased = paint(placed, 'erase', [indices[0], tile], {})
  assert.deepEqual(erased, land)
  // The earlier snapshots still represent valid undo and redo states.
  assert.equal(modelPlacement(placed, indices[0], gate.prop).issue, 'occupied')
  assert.equal(modelPlacement(erased, tile, gate.prop).issue, undefined)
  assert.equal(placed[tile].prop.id, gate.prop.id)

  const lowered = paint(placed, 'lower', [indices[0]], {})
  assert.equal(lowered[tile].prop, undefined)
  assert.equal(lowered[indices[0]].level, 0)
})

test('restoring a legacy fixed model keeps the anchor and ignores its old scale index', () => {
  const land = grid(1)
  land[tile].prop = { ...gate.prop, scale: 4 }
  const saved = restore(JSON.stringify({ cells: land, hour: 12 }))
  assert.ok(saved)
  assert.deepEqual(saved.cells[tile].prop, gate.prop)
  assert.equal(modelPlacement(saved.cells, tile + 1, gate.prop).issue, 'occupied')
  assert.equal(land[tile].prop.scale, 4)
})
