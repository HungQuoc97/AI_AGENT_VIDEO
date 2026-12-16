import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { allowedSurface, catalogById, scales } from './catalog.mjs'
import { loadModelFile } from './model-loader.js'
import { adjacent, area, coord, depth, heights, inBounds, indexOf, position, size, strokeLine, width } from './rules.mjs'
import house from '../../polyfork-3kingdoms/rammed-earth-farmhouse-6432fc.glb'
import tower from '../../polyfork-3kingdoms/wall-watchtower-721547.glb'
import willow from '../../polyfork-3kingdoms/weeping-willow-55e38c.glb'
import bamboo from '../../polyfork-3kingdoms/bamboo-grove-clump-7c747d.glb'
import peak from '../../polyfork-3kingdoms/karst-limestone-peak-ee1b76.glb'
import bridge from '../../polyfork-3kingdoms/arched-stone-bridge-9474cf.glb'
import jar from '../../polyfork-3kingdoms/clay-wine-jar-8eea26.glb'

const assets = { house, tower, willow, bamboo, peak, bridge, jar }
const palette = {
  jade: 0x6a897b, clay: 0xbb7254, stone: 0x505d58,
}
const green = [0x9cab63, 0x9eab66, 0xa7b571, 0x939f5c, 0xa0aa60]
const cliffs = [0x8a7964, 0x9e896f, 0xb8a183, 0x776b58]
const oceanHeight = 0.06
const tileCount = width * depth
const dummy = new THREE.Object3D()
const color = new THREE.Color()
const stableRandom = index => {
  const value = Math.sin(index * 37.151 + 1.34) * 43758.5453
  return value - Math.floor(value)
}
const neighbor = (cells, x, z) => inBounds(x, z) ? cells[indexOf(x, z)] : undefined
const mat = (value, roughness = 0.94) => new THREE.MeshStandardMaterial({ color: value, roughness })
const wallMat = mat(0xccb397)
const capMat = mat(0x9e8a72)
const dirtMat = mat(0xc2a17a)
const stoneMat = mat(0xa7a491)
const woodMat = mat(0x80614c)
const leafMat = mat(0x668447)
const flowerMat = mat(0xf6dcc1)
const windowMat = new THREE.MeshStandardMaterial({ color: 0x3d3329, emissive: 0xffaf4b, emissiveIntensity: 0.025 })
const unitBox = new THREE.BoxGeometry(1, 1, 1)
const lampRoof = new THREE.ConeGeometry(0.21, 0.14, 4)
const rockGeometry = new THREE.DodecahedronGeometry(1, 0)
const rockMaterial = mat(0xc6b89c)
const grassGeo = new THREE.BufferGeometry()
grassGeo.setAttribute('position', new THREE.Float32BufferAttribute([
  -0.045, 0, 0, 0.016, 0.22, 0, 0.046, 0, 0,
  -0.013, 0, -0.045, -0.022, 0.16, 0.035, 0.016, 0, 0.043,
], 3))
grassGeo.computeVertexNormals()

function modelAsset(group, widthWanted, depthWanted, heightFactor = 1) {
  const instance = group.normalized.clone()
  const ratio = widthWanted / Math.max(group.size.x, group.size.z)
  instance.scale.set(ratio, ratio * heightFactor, (depthWanted ?? widthWanted) / Math.max(group.size.x, group.size.z))
  return instance
}

function normalize(assetScene) {
  const bounds = new THREE.Box3().setFromObject(assetScene)
  if (bounds.isEmpty()) throw new Error('Mô hình không có hình học')
  const midpoint = bounds.getCenter(new THREE.Vector3())
  assetScene.position.sub(new THREE.Vector3(midpoint.x, bounds.min.y, midpoint.z))
  assetScene.traverse(object => {
    if (!object.isMesh) return
    object.castShadow = true
    object.receiveShadow = true
  })
  const normalized = new THREE.Group()
  normalized.add(assetScene)
  return { normalized, size: bounds.getSize(new THREE.Vector3()) }
}

async function loadModels(loader) {
  return Object.fromEntries(await Promise.all(Object.entries(assets).map(async ([name, bytes]) => {
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    const result = await loader.parseAsync(buffer, '')
    return [name, normalize(result.scene)]
  })))
}

const nativeModels = new Map([
  ['rammed-earth-farmhouse-6432fc', 'house'], ['wall-watchtower-721547', 'tower'],
  ['bamboo-grove-clump-7c747d', 'bamboo'], ['weeping-willow-55e38c', 'willow'],
  ['karst-limestone-peak-ee1b76', 'peak'], ['arched-stone-bridge-9474cf', 'bridge'],
  ['clay-wine-jar-8eea26', 'jar'],
])

// Decorative version of the wagon from sortie/src/demo.js.
function sortieWagon() {
  const root = new THREE.Group()
  const roof = mat(0x614c36)
  const iron = mat(0x595c60)
  const wheel = new THREE.CylinderGeometry(0.35, 0.35, 0.16, 12)
  for (const side of [-1, 1]) {
    block(root, woodMat, side * 0.78, 0.69, 0.14, 0.17, 0.20, 4)
    block(root, roof, side * 0.54, 1.89, 0.15, 1.15, 0.13, 3.8).rotation.z = -side * 0.38
    for (const z of [-1.31, 1.59]) {
      block(root, woodMat, side * 0.78, 1.21, z, 0.13, 1.35, 0.15)
      mesh(root, wheel, woodMat, side * 0.9, 0.35, z).rotation.z = Math.PI / 2
      for (const angle of [0, Math.PI / 2]) {
        block(root, iron, side * 0.9, 0.35, z, 0.19, 0.53, 0.065).rotation.x = angle
      }
    }
  }
  block(root, woodMat, 0, 1.16, -0.2, 0.24, 0.26, 4.08)
  block(root, iron, 0, 1.16, -2.30, 0.31, 0.31, 0.32)
  return root
}

function configureProp(object, model, placement, index, level) {
  const item = catalogById.get(placement.id)
  const [x, z] = position(...coord(index))
  const maxHeight = item.height ?? Math.max(1.5, item.span * 1.45)
  const scale = Math.min(item.span / Math.max(model.size.x, model.size.z, 0.001),
    maxHeight / Math.max(model.size.y, 0.001)) * scales[placement.scale]
  object.position.set(x, level ? heights[level] + 0.008 : oceanHeight - 0.05, z)
  object.rotation.y = placement.turn * Math.PI / 2
  object.scale.setScalar(scale)
}

function coloredHouse(model, roof) {
  const normalized = model.normalized.clone()
  normalized.updateMatrixWorld(true)
  const tint = new THREE.Color(palette[roof])
  const vertex = new THREE.Vector3()
  normalized.traverse(object => {
    if (!object.isMesh || !object.geometry.attributes.color) return
    const geometry = object.geometry.clone()
    const colors = geometry.attributes.color
    for (let i = 0; i < colors.count; i += 1) {
      vertex.fromBufferAttribute(geometry.attributes.position, i).applyMatrix4(object.matrixWorld)
      if (vertex.y < model.size.y * 0.66) continue
      const natural = color.fromBufferAttribute(colors, i)
      const light = THREE.MathUtils.clamp((natural.r + natural.g + natural.b) / 1.05, 0.35, 1.12)
      natural.copy(tint).multiplyScalar(light)
      colors.setXYZ(i, natural.r, natural.g, natural.b)
    }
    object.geometry = geometry
  })
  return { normalized, size: model.size }
}

function mesh(parent, geometry, material, x, y, z) {
  const object = new THREE.Mesh(geometry, material)
  object.position.set(x, y, z)
  object.castShadow = true
  object.receiveShadow = true
  parent.add(object)
  return object
}

function block(parent, material, x, y, z, w, h, d) {
  const object = mesh(parent, unitBox, material, x, y, z)
  object.scale.set(w, h, d)
  return object
}

function corner(x, z) {
  const seed = x * 97 + z * 237
  return [
    (x - width / 2) * size + (stableRandom(seed) - 0.5) * 0.25,
    (z - depth / 2) * size + (stableRandom(seed + 9) - 0.5) * 0.25,
  ]
}

function landscape(cells) {
  const points = []
  const colors = []
  const indices = []
  function face(a, b, c, d, tintA, tintB = tintA) {
    const count = points.length / 3
    points.push(...a, ...b, ...c, ...d)
    for (const tint of [tintA, tintA, tintB, tintB]) {
      color.setHex(tint)
      colors.push(color.r, color.g, color.b)
    }
    indices.push(count, count + 1, count + 2, count, count + 2, count + 3)
  }
  cells.forEach((cell, index) => {
    if (!cell.level) return
    const [x, z] = coord(index)
    const y = heights[cell.level]
    const corners = [corner(x, z), corner(x + 1, z), corner(x + 1, z + 1), corner(x, z + 1)]
    const top = corners.map(([a, b]) => [a, y, b])
    const tint = green[Math.floor(stableRandom(index) * green.length)]
    face(top[3], top[2], top[1], top[0], tint)
    adjacent.forEach(([dx, dz], i) => {
      const below = neighbor(cells, x + dx, z + dz)?.level ?? 0
      if (below >= cell.level) return
      const low = below ? heights[below] : -0.24
      const j = (i + 1) % 4
      const [ax, az] = corners[i]
      const [bx, bz] = corners[j]
      const slope = (y - low) * 0.14
      const mid = low + (y - low) * (0.48 + stableRandom(index + i) * 0.26)
      const footA = [ax + dx * slope, low, az + dz * slope]
      const footB = [bx + dx * slope, low, bz + dz * slope]
      const middleA = [ax + dx * slope * 0.38, mid, az + dz * slope * 0.38]
      const middleB = [bx + dx * slope * 0.38, mid - 0.11, bz + dz * slope * 0.38]
      const rock = cliffs[Math.floor(stableRandom(index + i * 39) * cliffs.length)]
      face(top[i], top[j], middleB, middleA, tint, rock)
      face(middleA, middleB, footB, footA, rock, 0x7d705a)
    })
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function shoreRocks(parent, cells) {
  const seeds = []
  cells.forEach((cell, index) => {
    if (!cell.level) return
    const [x, z] = coord(index)
    const [wx, wz] = position(x, z)
    adjacent.forEach(([dx, dz], edge) => {
      if (neighbor(cells, x + dx, z + dz)?.level) return
      const seed = index * 7 + edge * 931
      if (stableRandom(seed) < 0.42) return
      seeds.push([wx, wz, dx, dz, seed])
    })
  })
  const rocks = new THREE.InstancedMesh(rockGeometry, rockMaterial, seeds.length)
  rocks.castShadow = true
  rocks.receiveShadow = true
  seeds.forEach(([wx, wz, dx, dz, seed], index) => {
    const shift = (stableRandom(seed + 3) - 0.5) * 0.87
    const scale = 0.13 + stableRandom(seed + 4) * 0.22
    dummy.position.set(wx + dx * 0.92 + dz * shift, 0.14, wz + dz * 0.92 + dx * shift)
    dummy.rotation.set(0.27, stableRandom(seed + 5) * Math.PI, 0.19)
    dummy.scale.set(scale * 1.32, scale * 1.02, scale * 0.85)
    dummy.updateMatrix()
    rocks.setMatrixAt(index, dummy.matrix)
    rocks.setColorAt(index, color.setHex(cliffs[Math.floor(stableRandom(seed + 8) * cliffs.length)]))
  })
  parent.add(rocks)
}

function scatterGrass(parent, cells, hourUniform) {
  const count = cells.filter(cell => cell.level && (!cell.kind || cell.kind === 'tree')).length * 15
  const material = new THREE.MeshStandardMaterial({ color: 0xacbb72, side: THREE.DoubleSide, roughness: 1 })
  material.onBeforeCompile = shader => {
    shader.uniforms.uWind = hourUniform
    shader.vertexShader = 'uniform float uWind;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float phase = instanceMatrix[3].x * 0.48 + instanceMatrix[3].z * 0.31;
      transformed.x += sin(uWind * 2.1 + phase) * position.y * .24;`)
  }
  const grass = new THREE.InstancedMesh(grassGeo, material, count)
  let i = 0
  cells.forEach((cell, index) => {
    if (!cell.level || (cell.kind && cell.kind !== 'tree')) return
    const [x, z] = position(...coord(index))
    for (let j = 0; j < 15; j += 1) {
      const spread = index * 41 + j * 13
      dummy.position.set(x + (stableRandom(spread) - 0.5) * 1.45, heights[cell.level], z + (stableRandom(spread + 4) - 0.5) * 1.45)
      dummy.rotation.set(0, stableRandom(spread + 5) * Math.PI, 0)
      dummy.scale.setScalar(0.65 + stableRandom(spread + 7) * 0.75)
      dummy.updateMatrix()
      grass.setMatrixAt(i, dummy.matrix)
      grass.setColorAt(i, color.setHex(stableRandom(spread + 11) > 0.7 ? 0xeee2a1 : 0x869c67))
      i += 1
    }
  })
  grass.userData.disposableMaterial = true
  parent.add(grass)
}

function structure(parent, models, name, spanX, spanZ, level, x, z, variant, roof) {
  const base = heights[level]
  const model = models[name + (roof ? '-' + roof : '')] ?? models[name]
  const shadowPad = name === 'house' ? 0.13 : 0
  const heightFactor = 0.88 + (variant ?? 1) * 0.31
  const object = modelAsset(model, spanX - shadowPad, spanZ - shadowPad, heightFactor * Math.min(1, size / Math.max(spanX, 1)))
  if (name === 'house' && (spanX > size || spanZ > size)) {
    object.scale.x = (spanX - shadowPad) / model.size.x
    object.scale.z = (spanZ - shadowPad) / model.size.z
  }
  object.position.set(x, base, z)
  parent.add(object)
  const bounds = new THREE.Box3().setFromObject(object)
  if (name !== 'house') return object
  const faceWidth = bounds.max.x - bounds.min.x
  const faceDepth = bounds.max.z - bounds.min.z
  const forward = faceDepth * 0.42
  const windowY = base + Math.min((bounds.max.y - base) * 0.38, 1.7)
  for (let step = -1; step <= 1; step += 2) {
    const nearX = x + step * faceWidth * 0.28
    block(parent, woodMat, nearX, windowY, z + forward, 0.24, 0.29, 0.08)
    block(parent, windowMat, nearX, windowY, z + forward + 0.045, 0.15, 0.19, 0.04)
  }
  block(parent, capMat, x + faceWidth * 0.25, bounds.max.y - 0.14, z - faceDepth * 0.18, 0.17, 0.32, 0.16)
  addFlowers(parent, x - faceWidth * 0.29, base, z + faceDepth * 0.52, Math.round(x * 13))
  const pot = modelAsset(models.jar, 0.23)
  pot.position.set(x + faceWidth * 0.29, base, z + faceDepth * 0.52)
  parent.add(pot)
  for (let i = 0; i < 7; i += 1) {
    const offset = stableRandom(i + Math.round(x * 12))
    const leaves = block(parent, leafMat, x - faceWidth * 0.39 + (offset - 0.5) * 0.17,
      base + 0.08 + (i * 0.075), z + faceDepth * 0.43, 0.085, 0.067, 0.045)
    leaves.rotation.z = offset + i
  }
  return object
}

function houseBlocks(cells) {
  const seen = new Set()
  const blocks = []
  cells.forEach((cell, index) => {
    if (cell.kind !== 'house' || seen.has(index)) return
    const [x, z] = coord(index)
    const matches = (a, b) => {
      const test = neighbor(cells, a, b)
      return test?.kind === 'house' && test.level === cell.level && test.roof === cell.roof
        && test.variant === cell.variant && !seen.has(indexOf(a, b))
    }
    let endX = x + 1
    let endZ = z + 1
    while (matches(endX, z)) endX += 1
    while (Array.from({ length: endX - x }, (_, offset) => matches(x + offset, endZ)).every(Boolean)) endZ += 1
    for (let row = z; row < endZ; row += 1) {
      for (let col = x; col < endX; col += 1) seen.add(indexOf(col, row))
    }
    blocks.push({ cell, spanX: (endX - x) * size, spanZ: (endZ - z) * size, mid: position((x + endX - 1) / 2, (z + endZ - 1) / 2) })
  })
  return blocks
}

const drumGeometry = new THREE.CylinderGeometry(0.48, 0.54, 1, 12)
function roundTower(parent, x, y, z, height = 1.36) {
  const drum = mesh(parent, drumGeometry, wallMat, x, y + height / 2, z)
  drum.scale.y = height
  const ledge = mesh(parent, drumGeometry, capMat, x, y + height - 0.07, z)
  ledge.scale.set(1.09, 0.15, 1.09)
  for (let i = 0; i < 8; i += 1) {
    const angle = i * Math.PI / 4
    const crenel = block(parent, wallMat, x + Math.sin(angle) * 0.43, y + height + 0.065,
      z + Math.cos(angle) * 0.43, 0.19, 0.2, 0.15)
    crenel.rotation.y = angle
  }
}

function wall(parent, cells, x, z, y) {
  const [wx, wz] = position(x, z)
  const directions = adjacent.filter(([dx, dz]) => {
    const other = neighbor(cells, x + dx, z + dz)
    return other?.kind === 'wall' || other?.kind === 'tower'
  })
  if (directions.length > 2 || (directions.length === 2 && directions[0][0] + directions[1][0] !== 0)) {
    roundTower(parent, wx, y, wz)
  } else {
    block(parent, wallMat, wx, y + 0.38, wz, 0.31, 0.76, 0.31)
    block(parent, capMat, wx, y + 0.77, wz, 0.29, 0.13, 0.29)
  }
  for (const [dx, dz] of directions.length ? directions : [[0, 1], [0, -1]]) {
    if (neighbor(cells, x + dx, z + dz)?.level !== cells[indexOf(x, z)].level && directions.length) continue
    const run = size * 0.5
    block(parent, wallMat, wx + dx * run / 2, y + 0.38, wz + dz * run / 2, dx ? run : 0.29, 0.76, dz ? run : 0.29)
    for (const step of [0.45, 0.88]) {
      block(parent, capMat, wx + dx * run * step, y + 0.81, wz + dz * run * step, dx ? 0.15 : 0.3, 0.15, dz ? 0.15 : 0.3)
    }
  }
}

function addFlowers(parent, x, y, z, seed) {
  for (let i = 0; i < 3; i += 1) {
    const dx = (stableRandom(seed + i * 9) - 0.5) * 0.3
    const height = 0.10 + stableRandom(seed + i * 9 + 5) * 0.12
    block(parent, leafMat, x + dx, y + height / 2, z + i * 0.05, 0.035, height, 0.035)
    const blossom = block(parent, flowerMat, x + dx, y + height, z + i * 0.05, 0.10, 0.05, 0.10)
    blossom.rotation.y = 0.52 * i
  }
}

function addLantern(parent, x, y, z) {
  block(parent, woodMat, x, y + 0.23, z, 0.06, 0.46, 0.06)
  block(parent, windowMat, x, y + 0.48, z, 0.17, 0.18, 0.17)
  mesh(parent, lampRoof, woodMat, x, y + 0.625, z).rotation.y = Math.PI / 4
}

function stairs(parent, x, z, dx, dz, low, high) {
  const steps = 5
  for (let i = 0; i < steps; i += 1) {
    const rise = (i + 1) * (high - low) / steps
    const offset = 0.41 + i * 0.145
    block(parent, stoneMat, x + dx * offset, low + rise / 2, z + dz * offset,
      dx ? 0.16 : 0.8, rise, dz ? 0.16 : 0.8)
  }
}

function path(parent, cells, models, x, z, cell, bridged) {
  const [wx, wz] = position(x, z)
  const base = heights[cell.level]
  const directions = adjacent.filter(([dx, dz]) => neighbor(cells, x + dx, z + dz)?.kind === 'path')
  if (!cell.level) {
    const index = indexOf(x, z)
    if (bridged.has(index)) return
    const [sx, sz] = cell.axis === 'x' ? [1, 0] : [0, 1]
    const start = neighbor(cells, x - sx, z - sz)
    const channel = []
    let offset = 0
    let end = cell
    while (end?.kind === 'path' && !end.level) {
      channel.push(indexOf(x + offset * sx, z + offset * sz))
      offset += 1
      end = neighbor(cells, x + offset * sx, z + offset * sz)
    }
    if (start?.level && start.kind === 'path' && end?.level && end.kind === 'path') {
      const bx = wx + sx * (channel.length - 1) * size / 2
      const bz = wz + sz * (channel.length - 1) * size / 2
      const span = (channel.length + 0.91) * size
      const { size: bridgeSize } = models.bridge
      const longX = bridgeSize.x >= bridgeSize.z
      const widthWanted = longX ? span : 1.85 * bridgeSize.z / bridgeSize.x
      const depthWanted = longX ? 1.85 * bridgeSize.x / bridgeSize.z : span
      const object = modelAsset(models.bridge, widthWanted, depthWanted)
      object.scale.y = Math.min(2.1, span * 0.37) / bridgeSize.y
      object.rotation.y = Boolean(sx) === longX ? 0 : Math.PI / 2
      object.position.set(bx, Math.min(heights[start.level], heights[end.level]) - 0.26, bz)
      parent.add(object)
      for (const mark of channel) bridged.add(mark)
    } else {
      block(parent, woodMat, wx, 0.31, wz, sx ? size : 0.76, 0.19, sz ? size : 0.76)
      for (const a of [-1, 1]) block(parent, woodMat, wx + (sz ? 0.33 * a : 0), 0.18, wz + (sx ? 0.33 * a : 0), 0.11, 0.62, 0.11)
    }
    return
  }
  const material = cell.style === 'stone' ? stoneMat : dirtMat
  block(parent, material, wx, base + 0.024, wz, 0.77, 0.054, 0.77)
  for (const [dx, dz] of directions.length ? directions : (cell.axis === 'x' ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]])) {
    const other = neighbor(cells, x + dx, z + dz)
    block(parent, material, wx + dx * 0.57, base + 0.024, wz + dz * 0.57, dx ? 0.6 : 0.77, 0.06, dz ? 0.6 : 0.77)
    if (other?.kind === 'path' && other.level > cell.level) stairs(parent, wx, wz, dx, dz, base, heights[other.level])
  }
  if (cell.style === 'stone') {
    for (const offset of [-0.26, 0, 0.26]) {
      block(parent, capMat, wx + offset, base + 0.055, wz, 0.12, 0.02, 0.24)
    }
  }
}

function fillScene(parent, models, cells, wind) {
  shoreRocks(parent, cells)
  scatterGrass(parent, cells, wind)
  for (const { cell, spanX, spanZ, mid } of houseBlocks(cells)) structure(parent, models, 'house', spanX, spanZ, cell.level, ...mid, cell.variant, cell.roof)
  const bridged = new Set()
  cells.forEach((cell, index) => {
    const [x, z] = coord(index)
    const [wx, wz] = position(x, z)
    const y = heights[cell.level]
    if (cell.kind === 'tree') {
      const object = modelAsset(models[stableRandom(index) > 0.36 ? 'willow' : 'bamboo'], 1 + stableRandom(index + 6) * 0.7)
      object.position.set(wx, y, wz)
      object.rotation.y = stableRandom(index + 5) * Math.PI * 2
      parent.add(object)
    }
    if (cell.kind === 'wall') wall(parent, cells, x, z, y)
    if (cell.kind === 'tower') {
      if (cell.roof === 'stone') roundTower(parent, wx, y, wz, 1.1 + (cell.variant ?? 1) * 0.48)
      else structure(parent, models, 'tower', size, size, cell.level, wx, wz, cell.variant, cell.roof)
      addLantern(parent, wx + 0.55, y, wz + 0.55)
    }
    if (cell.kind === 'path') path(parent, cells, models, x, z, cell, bridged)
    if (cell.kind === 'decor') {
      addLantern(parent, wx + 0.25, y, wz)
      addFlowers(parent, wx - 0.32, y, wz + 0.11, index)
      addFlowers(parent, wx - 0.04, y, wz + 0.26, index + 17)
      const pot = modelAsset(models.jar, 0.38)
      pot.position.set(wx + 0.14, y, wz - 0.35)
      parent.add(pot)
    }
  })
}

function createWater(landTexture) {
  const water = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uDay: { value: 1 }, uLand: { value: landTexture },
    },
    vertexShader: `
      varying vec2 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position,1.);
        vWorld = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: `
      varying vec2 vWorld;
      uniform float uTime;
      uniform float uDay;
      uniform sampler2D uLand;
      void main() {
        vec2 uv = vWorld / vec2(${(width * size).toFixed(3)}, ${(depth * size).toFixed(3)}) + .5;
        float shore = 0.;
        if(all(greaterThan(uv,vec2(.01))) && all(lessThan(uv,vec2(.99)))) {
          shore = max(max(texture2D(uLand,uv+vec2(.017,0.)).r, texture2D(uLand,uv-vec2(.017,0.)).r),
          max(texture2D(uLand,uv+vec2(0.,.019)).r, texture2D(uLand,uv-vec2(0.,.019)).r));
        }
        vec2 p = vWorld;
        float wave = sin(p.x*2.2+p.y*2.6+uTime*1.5 + sin(p.y*.56-uTime*.65)) * sin(p.y*3.7-p.x*1.2+uTime);
        float large = sin(p.y*.69+p.x*.53 + uTime*.34) * .5 + .5;
        vec3 deep = mix(vec3(.022,.056,.102),vec3(.23,.51,.56),uDay);
        vec3 light = mix(vec3(.063,.14,.22),vec3(.38,.65,.66),uDay);
        vec3 hue = mix(deep,light,large*.35 + shore*.6);
        hue += pow(max(0.,wave), 11.) * (.031+.045*uDay);
        hue = mix(hue, mix(vec3(.11,.19,.28), vec3(.67,.77,.73), uDay), smoothstep(34.,140.,length(p))*.72);
        gl_FragColor = vec4(hue,1.);
      }`,
  })
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(570, 570), water)
  plane.rotateX(-Math.PI / 2)
  plane.position.y = oceanHeight
  return plane
}

function replaceContents(group) {
  for (const child of group.children) {
    if (child.isInstancedMesh) child.dispose()
    if (child.userData.disposableMaterial) child.material.dispose()
  }
  group.clear()
}

function previewGeometry(indices, cells) {
  const vertices = []
  for (const index of indices) {
    const [x, z] = coord(index)
    const y = Math.max(heights[cells[index].level] + 0.055, oceanHeight + 0.045)
    const [wx, wz] = position(x, z)
    const s = size * 0.46
    vertices.push(wx-s,y,wz-s, wx-s,y,wz+s, wx+s,y,wz+s, wx-s,y,wz-s, wx+s,y,wz+s, wx+s,y,wz-s)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  return geometry
}

export async function createWorld(container, onStroke, getBrush, onModelError) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.97
  renderer.domElement.setAttribute('aria-hidden', 'true')
  const loader = new GLTFLoader()
  const models = await loadModels(loader)
  const propModels = new Map()
  const loadingProps = new Map()
  const failedProps = new Set()
  for (const name of ['house', 'tower']) {
    for (const roof of Object.keys(palette)) models[name + '-' + roof] = coloredHouse(models[name], roof)
  }
  container.append(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color()
  scene.fog = new THREE.FogExp2(0xb2cbcb, 0.014)
  const sky = new THREE.HemisphereLight(0xfff1d1, 0x6c7b56, 2.0)
  const sun = new THREE.DirectionalLight(0xffe2a7, 2.65)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 23, bottom: -23, near: 0.5, far: 85 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00028
  sun.shadow.normalBias = 0.022
  sun.shadow.radius = 3
  scene.add(sky, sun)

  const pixels = new Uint8Array(tileCount)
  const landTexture = new THREE.DataTexture(pixels, width, depth, THREE.RedFormat)
  landTexture.magFilter = THREE.LinearFilter
  landTexture.minFilter = THREE.LinearFilter
  const water = createWater(landTexture)
  const wind = water.material.uniforms.uTime
  scene.add(water)
  for (const [x, z, scale] of [[-34,-30,14],[-41,-23,12],[-22,-39,10],[28,-41,17],[36,-32,14],[43,-17,9],[-27,23,9],[32,22,8]]) {
    const island = modelAsset(models.peak, scale, scale * 0.82, 0.52)
    island.position.set(x, -0.8, z)
    scene.add(island)
  }
  const terrainMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })
  const terrain = mesh(scene, new THREE.BufferGeometry(), terrainMaterial, 0, 0, 0)
  const structures = new THREE.Group()
  const props = new THREE.Group()
  const propBounds = new Map()
  scene.add(structures, props)
  const ghostMaterial = new THREE.MeshBasicMaterial({
    color: 0xdae7ac, transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide,
  })
  let ghost = null
  let ghostId = null
  let placement = null
  const highlight = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide,
  }))
  scene.add(highlight)
  const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 270)
  const cameraDefaults = { azimuth: 0.48, pitch: 0.74, distance: 42 }
  const view = { ...cameraDefaults }
  const target = new THREE.Vector3(0, 0.35, 0)
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const hit = new THREE.Vector3()
  const hitProp = new THREE.Vector3()
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0))
  let cells = []
  let mode = 'house'
  let orbitMode = false
  let photoMode = false
  let gesture = null
  let focused = null
  let renderNeeded = true

  function setView() {
    const distance = view.distance * Math.max(1, 1.05 / camera.aspect)
    camera.position.set(
      target.x + Math.sin(view.azimuth) * Math.cos(view.pitch) * distance,
      target.y + Math.sin(view.pitch) * distance,
      target.z + Math.cos(view.azimuth) * Math.cos(view.pitch) * distance,
    )
    camera.lookAt(target)
    camera.updateMatrixWorld(true)
    renderNeeded = true
  }

  function resize() {
    const w = Math.max(1, container.clientWidth)
    const h = Math.max(1, container.clientHeight)
    camera.aspect = w / h
    camera.setViewOffset(w, h, 0, Math.round(h * 0.065), w, h)
    scene.fog.density = 0.014 / Math.max(1, 1.05 / camera.aspect)
    renderer.setSize(w, h, false)
    setView()
  }
  new ResizeObserver(resize).observe(container)
  resize()

  function updateProps() {
    props.clear()
    propBounds.clear()
    cells.forEach((cell, index) => {
      const saved = cell.prop
      if (!saved) return
      const model = propModels.get(saved.id)
      if (!model) {
        if (!failedProps.has(saved.id)) ensureProp(saved.id).catch(() => {})
        return
      }
      const object = clone(model.normalized)
      configureProp(object, model, saved, index, cell.level)
      props.add(object)
      object.updateMatrix()
      const { x, y, z } = model.size
      const bounds = new THREE.Box3(new THREE.Vector3(-x / 2, 0, -z / 2), new THREE.Vector3(x / 2, y, z / 2))
      propBounds.set(index, bounds.applyMatrix4(object.matrix))
    })
    renderer.shadowMap.needsUpdate = true
    renderNeeded = true
  }

  function ensureProp(id) {
    if (propModels.has(id)) return Promise.resolve(propModels.get(id))
    if (loadingProps.has(id)) return loadingProps.get(id)
    failedProps.delete(id)
    const task = Promise.resolve().then(async () => {
      const item = catalogById.get(id)
      const name = nativeModels.get(id)
      const model = name ? models[name] : item.builtIn
        ? normalize(sortieWagon())
        : normalize((await loader.parseAsync(await loadModelFile(id), '')).scene)
      propModels.set(id, model)
      updateProps()
      updateHighlight()
      return model
    }).catch(error => {
      failedProps.add(id)
      onModelError(id, error)
      throw error
    }).finally(() => loadingProps.delete(id))
    loadingProps.set(id, task)
    return task
  }

  function updateHighlight() {
    const indices = gesture?.action === 'draw' ? gesture.indices : focused === null ? [] : [focused]
    const index = indices.at(-1)
    const item = mode === 'model' && placement ? catalogById.get(placement.id) : null
    const invalid = item && index !== undefined && !allowedSurface(item, cells[index].level)
    const model = item && propModels.get(item.id)
    if ((model ? item.id : null) !== ghostId) {
      if (ghost) scene.remove(ghost)
      ghost = model ? clone(model.normalized) : null
      ghostId = model ? item.id : null
      if (ghost) {
        ghost.traverse(object => {
          if (!object.isMesh) return
          object.material = Array.isArray(object.material) ? object.material.map(() => ghostMaterial) : ghostMaterial
          object.castShadow = object.receiveShadow = false
        })
        scene.add(ghost)
      }
    }
    if (ghost) {
      ghost.visible = index !== undefined && !invalid && !orbitMode && !photoMode
      if (ghost.visible) configureProp(ghost, model, placement, index, cells[index].level)
    }
    highlight.visible = Boolean(cells.length && indices.length && !orbitMode && !photoMode)
    if (!highlight.visible) return
    highlight.geometry.dispose()
    highlight.geometry = previewGeometry(indices, cells)
    const selectedColor = mode === 'erase' || mode === 'lower' || invalid ? 0xe99a77 : 0xe3f7a9
    highlight.material.color.setHex(selectedColor)
    renderNeeded = true
  }

  function pick(event) {
    if (!cells.length) return null
    const rect = container.getBoundingClientRect()
    pointer.set((event.clientX - rect.left) * 2 / rect.width - 1, 1 - (event.clientY - rect.top) * 2 / rect.height)
    raycaster.setFromCamera(pointer, camera)
    let nearest = Infinity
    let selected = null
    for (let level = 3; level >= 0; level -= 1) {
      plane.constant = -(level ? heights[level] : oceanHeight)
      if (!raycaster.ray.intersectPlane(plane, hit)) continue
      const x = Math.round(hit.x / size + (width - 1) / 2)
      const z = Math.round(hit.z / size + (depth - 1) / 2)
      if (!inBounds(x, z)) continue
      const index = indexOf(x, z)
      if (cells[index].level !== level) continue
      const dist = raycaster.ray.origin.distanceToSquared(hit)
      if (dist < nearest) {
        nearest = dist
        selected = index
      }
    }
    if (mode === 'erase') {
      for (const [index, bounds] of propBounds) {
        if (!raycaster.ray.intersectBox(bounds, hitProp)) continue
        const dist = raycaster.ray.origin.distanceToSquared(hitProp)
        if (dist <= nearest) {
          nearest = dist
          selected = index
        }
      }
    }
    return selected
  }

  function select(index) {
    if (focused === index) return
    focused = index
    updateHighlight()
  }

  function zoom(multiplier) {
    view.distance = THREE.MathUtils.clamp(view.distance * multiplier, 9.5, 75)
    setView()
  }

  container.addEventListener('contextmenu', event => event.preventDefault())
  container.addEventListener('pointerdown', event => {
    if (gesture || event.button > 2) return
    const action = event.shiftKey || event.button === 1 ? 'pan'
      : event.altKey || event.button === 2 || orbitMode || photoMode ? 'orbit' : 'draw'
    const index = pick(event)
    if (action === 'draw' && index === null) return
    container.setPointerCapture(event.pointerId)
    gesture = { action, id: event.pointerId, x: event.clientX, y: event.clientY, start: index, last: index, indices: index === null ? [] : [index] }
    if (action === 'draw') {
      container.focus({ preventScroll: true })
      focused = index
      updateHighlight()
    } else {
      container.classList.add('moving')
    }
  })

  container.addEventListener('pointermove', event => {
    if (!gesture) { select(pick(event)); return }
    if (gesture.id !== event.pointerId) return
    const deltaX = event.clientX - gesture.x
    const deltaY = event.clientY - gesture.y
    gesture.x = event.clientX
    gesture.y = event.clientY
    if (gesture.action === 'orbit') {
      view.azimuth -= deltaX * 0.007
      view.pitch = THREE.MathUtils.clamp(view.pitch + deltaY * 0.006, 0.12, 1.45)
      setView()
    } else if (gesture.action === 'pan') {
      const rate = view.distance * 0.0017
      target.x += (-deltaX * Math.cos(view.azimuth) + deltaY * Math.sin(view.azimuth)) * rate
      target.z += (deltaX * Math.sin(view.azimuth) + deltaY * Math.cos(view.azimuth)) * rate
      target.x = THREE.MathUtils.clamp(target.x, -22, 22)
      target.z = THREE.MathUtils.clamp(target.z, -22, 22)
      setView()
    } else {
      const index = pick(event)
      if (index === null || index === gesture.last) return
      const brush = getBrush()
      gesture.indices = brush === 'model' ? [index] : brush === 'house'
        ? area(gesture.start, index)
        : [...gesture.indices, ...strokeLine(gesture.last, index).slice(1)]
      gesture.last = index
      focused = index
      updateHighlight()
    }
  })

  function endPointer(event, commit) {
    if (!gesture || gesture.id !== event.pointerId) return
    const current = gesture
    gesture = null
    container.classList.remove('moving')
    if (commit && current.action === 'draw') onStroke(current.indices)
    updateHighlight()
  }
  container.addEventListener('pointerup', event => endPointer(event, true))
  container.addEventListener('pointercancel', event => endPointer(event, false))
  container.addEventListener('lostpointercapture', event => endPointer(event, false))
  container.addEventListener('pointerleave', () => { if (!gesture) select(null) })
  container.addEventListener('wheel', event => {
    event.preventDefault()
    zoom(event.deltaY > 0 ? 1.11 : 0.90)
  }, { passive: false })
  container.addEventListener('keydown', event => {
    if (!cells.length || photoMode || orbitMode || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(event.key)) return
    event.preventDefault()
    const index = focused ?? indexOf(9, 8)
    const [x, z] = coord(index)
    if (event.key === 'Enter' || event.key === ' ') onStroke([index])
    if (event.key === 'ArrowUp') select(indexOf(x, Math.max(0, z - 1)))
    if (event.key === 'ArrowDown') select(indexOf(x, Math.min(depth - 1, z + 1)))
    if (event.key === 'ArrowLeft') select(indexOf(Math.max(0, x - 1), z))
    if (event.key === 'ArrowRight') select(indexOf(Math.min(width - 1, x + 1), z))
  })

  let lastFrame = -1000
  function tick(timestamp) {
    requestAnimationFrame(tick)
    if (!renderNeeded && timestamp - lastFrame < 40) return
    lastFrame = timestamp
    renderNeeded = false
    wind.value = timestamp / 1000
    renderer.render(scene, camera)
  }
  requestAnimationFrame(tick)

  return {
    setCells(next) {
      cells = next
      terrain.geometry.dispose()
      terrain.geometry = landscape(cells)
      cells.forEach((cell, index) => { pixels[index] = cell.level ? 255 : 0 })
      landTexture.needsUpdate = true
      replaceContents(structures)
      fillScene(structures, models, cells, wind)
      updateProps()
      updateHighlight()
    },
    ensureProp,
    setMode(next, orbit, photo, prop) {
      mode = next
      placement = prop
      orbitMode = orbit
      photoMode = photo
      container.classList.toggle('orbit', orbit || photo)
      updateHighlight()
    },
    setHour(hour) {
      const phase = (hour - 6) * Math.PI / 12
      const elevation = Math.sin(phase)
      const day = THREE.MathUtils.smoothstep(elevation, -0.24, 0.42)
      const warmth = 1 - THREE.MathUtils.smoothstep(Math.abs(elevation), 0.06, 0.72)
      water.material.uniforms.uDay.value = day
      scene.background.setHex(0x26394e).lerp(color.setHex(0xaac8c9), day)
      scene.fog.color.copy(scene.background)
      sky.color.setHex(0x7294d1).lerp(color.setHex(0xfff2d7), day)
      sky.intensity = 0.59 + 1.51 * day
      sun.color.setHex(0x9bb4f3).lerp(color.setHex(warmth > 0.54 ? 0xffb471 : 0xffead3), day)
      sun.intensity = 0.22 + 2.3 * day
      sun.position.set(Math.cos(phase) * 30, 15 + Math.abs(elevation) * 23, 10)
      windowMat.emissiveIntensity = 1.3 * (1 - day) + 0.04
      renderer.shadowMap.needsUpdate = true
    },
    zoom,
    resetView() {
      Object.assign(view, cameraDefaults)
      target.set(0, 0.35, 0)
      setView()
    },
    capture() {
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL('image/png')
    },
  }
}
