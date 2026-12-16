import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { catalogById, modelScale } from './catalog.mjs'
import { effectiveColor } from './colors.mjs'
import { modelBounds } from './model-bounds.mjs'
import { sortieWagon } from './wagon.mjs'
import { loadModelFile } from './model-loader.js'
import { colorModelRegions, colorRegion, createColorMaterials, createHouseColors, hasMixedHouseColors, splitBuildingRegions } from './world-colors.js'
import {
  adjacent, area, blocksSlope, coord, depth, heights, houseBlocks, inBounds, indexOf, isTerrainTool, modelPlacement,
  needsStairs, position, size, strokeLine, terrainBrush, terrainChanged, width,
} from './rules.mjs'
import { createTerrain, terrainRandom as stableRandom } from './terrain.mjs'
import {
  BACKGROUND_PEAKS, BUILDING, CAMERA, FOG, FORTIFICATION, houseDimensions, LEGACY, LEGACY_CELL, MAP_DEPTH, MAP_WIDTH,
  PEAK_BASE_HEIGHT, PROP_ANCHOR, SCATTER_LIMITS, SHADOW, TEMP_WALL, TERRAIN, WATER, WATER_LEVEL,
} from './scale.mjs'
import house from '../../polyfork-3kingdoms/rammed-earth-farmhouse-6432fc.glb'
import tower from '../../polyfork-3kingdoms/wall-watchtower-721547.glb'
import willow from '../../polyfork-3kingdoms/weeping-willow-55e38c.glb'
import bamboo from '../../polyfork-3kingdoms/bamboo-grove-clump-7c747d.glb'
import peak from '../../polyfork-3kingdoms/karst-limestone-peak-ee1b76.glb'
import bridge from '../../polyfork-3kingdoms/arched-stone-bridge-9474cf.glb'
import jar from '../../polyfork-3kingdoms/clay-wine-jar-8eea26.glb'

const assets = { house, tower, willow, bamboo, peak, bridge, jar }
const green = [0x9cab63, 0x9eab66, 0xa7b571, 0x939f5c, 0xa0aa60]
const cliffs = [0x8a7964, 0x9e896f, 0xb8a183, 0x776b58]
const legacyScale = size / LEGACY_CELL // TẠM VC-003
const tileCount = width * depth
const dummy = new THREE.Object3D()
const color = new THREE.Color()
const neighbor = (cells, x, z) => inBounds(x, z) ? cells[indexOf(x, z)] : undefined
const mat = (value, roughness = 0.94) => new THREE.MeshStandardMaterial({ color: value, roughness })
const paintMat = mat(0xffffff)
const capMat = mat(0x9e8a72)
const dirtMat = mat(0xc2a17a)
const stoneMat = mat(0xa7a491)
const woodMat = mat(0x80614c)
const leafMat = mat(0x668447)
const flowerMat = mat(0xf6dcc1)
const windowMat = new THREE.MeshStandardMaterial({ color: 0x3d3329, emissive: 0xffaf4b, emissiveIntensity: 0.025 })
const lanternMat = windowMat.clone()
lanternMat.color.setHex(0xffffff)
const unitBox = new THREE.BoxGeometry(1, 1, 1)
const lampRoof = new THREE.ConeGeometry(...LEGACY.lantern.roof, 4)
const rockGeometry = new THREE.DodecahedronGeometry(1, 0)
const rockMaterial = mat(0xc6b89c)
const grassGeo = new THREE.BufferGeometry()
grassGeo.setAttribute('position', new THREE.Float32BufferAttribute(LEGACY.grass.vertices, 3))
grassGeo.computeVertexNormals()

function modelAsset(group, widthWanted, depthWanted, heightFactor = 1) {
  const instance = group.normalized.clone()
  const ratio = widthWanted / Math.max(group.size.x, group.size.z)
  instance.scale.set(ratio, ratio * heightFactor, (depthWanted ?? widthWanted) / Math.max(group.size.x, group.size.z))
  return instance
}

function normalize(assetScene, exact = false) {
  const bounds = exact ? modelBounds(THREE, assetScene) : new THREE.Box3().setFromObject(assetScene)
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

function configureProp(object, placement, index, level, surface) {
  const item = catalogById.get(placement.id)
  const [x, z] = position(...coord(index))
  object.position.set(x, level ? surface.heightAt(x, z) + PROP_ANCHOR.landLift : WATER_LEVEL - PROP_ANCHOR.waterSink, z)
  object.rotation.y = placement.turn * Math.PI / 2
  object.scale.setScalar(modelScale(item, placement.scale))
}

function fitHouseEave(model) {
  // TẠM VC-003 — Chỉnh hiên mẫu cũ, giữ nguyên chiều cao nóc.
  const normalized = model.normalized.clone()
  const sourceEave = LEGACY.house.modelEaveY
  const { porchHeight, ridgeHeight } = BUILDING.singleStory
  const targetEave = model.size.y * porchHeight / ridgeHeight
  const lowerScale = targetEave / sourceEave
  const upperScale = (model.size.y - targetEave) / (model.size.y - sourceEave)
  const normal = new THREE.Vector3()
  normalized.traverse(object => {
    if (!object.isMesh) return
    const geometry = object.geometry.clone()
    const positions = geometry.attributes.position
    const normals = geometry.attributes.normal
    for (let i = 0; i < positions.count; i += 1) {
      const y = positions.getY(i)
      const scaleY = y <= sourceEave ? lowerScale : upperScale
      positions.setY(i, targetEave + (y - sourceEave) * scaleY)
      if (normals) {
        normal.fromBufferAttribute(normals, i)
        normal.y /= scaleY
        normal.normalize()
        normals.setXYZ(i, normal.x, normal.y, normal.z)
      }
    }
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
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

function landscape(surface) {
  const { points, indices, tiles, sides } = surface
  const colors = new Float32Array(points.length)
  const earth = green.map(tint => new THREE.Color(tint))
  const stone = cliffs.map(tint => new THREE.Color(tint))
  const foot = new THREE.Color(0x7d705a)
  let tile = -1
  let grass
  let rock
  for (let i = 0; i < tiles.length; i += 1) {
    if (tiles[i] !== tile) {
      tile = tiles[i]
      grass = earth[Math.floor(stableRandom(tile) * earth.length)]
      rock = stone[Math.floor(stableRandom(tile + 39) * stone.length)]
    }
    const tint = sides[i] === 0 ? grass : sides[i] === 1 ? rock : foot
    tint.toArray(colors, i * 3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function shoreRocks(parent, cells, surface) {
  const seeds = []
  cells.forEach((cell, index) => {
    if (!cell.level) return
    const [x, z] = coord(index)
    const [wx, wz] = position(x, z)
    if (surface.ramps[index] && stableRandom(index) > 0.65) seeds.push([wx, wz, 0, 0, index])
    adjacent.forEach(([dx, dz], edge) => {
      if (neighbor(cells, x + dx, z + dz)?.level) return
      const seed = index * 7 + edge * 931
      if (stableRandom(seed) < 0.42) return
      seeds.push([wx, wz, dx, dz, seed])
    })
  })
  const count = Math.min(seeds.length, SCATTER_LIMITS.rocks)
  if (!count) return
  const rocks = new THREE.InstancedMesh(rockGeometry, rockMaterial, count)
  rocks.castShadow = true
  rocks.receiveShadow = true
  const rock = LEGACY.rock
  for (let index = 0; index < count; index += 1) {
    const [wx, wz, dx, dz, seed] = seeds[Math.floor(index / count * seeds.length)]
    // TẠM VC-003 — Giữ tỉ lệ đá cũ theo ô mới, neo vào mặt nước.
    const shift = (stableRandom(seed + 3) - 0.5) * rock.shift * legacyScale
    const scale = (rock.minSize + stableRandom(seed + 4) * rock.sizeRange) * legacyScale
    const edge = rock.edgeOffset * legacyScale
    const px = wx + dx * edge + (dx ? 0 : dz || 1) * shift
    const pz = wz + dz * edge + dx * shift
    const y = Math.max(WATER_LEVEL + rock.lift * legacyScale, surface.surfaceAt(px, pz))
    dummy.position.set(px, y, pz)
    dummy.rotation.set(0.27, stableRandom(seed + 5) * Math.PI, 0.19)
    dummy.scale.set(scale * 1.32, scale * 1.02, scale * 0.85)
    dummy.updateMatrix()
    rocks.setMatrixAt(index, dummy.matrix)
    rocks.setColorAt(index, color.setHex(cliffs[Math.floor(stableRandom(seed + 8) * cliffs.length)]))
  }
  parent.add(rocks)
}

function scatterGrass(parent, cells, hourUniform, surface) {
  const plots = []
  cells.forEach((cell, index) => {
    if (cell.level && (!cell.kind || cell.kind === 'tree')) plots.push(index)
  })
  const count = Math.min(plots.length * 15, SCATTER_LIMITS.grass)
  if (!count) return
  const material = new THREE.MeshStandardMaterial({ color: 0xacbb72, side: THREE.DoubleSide, roughness: 1 })
  // TẠM VC-003 — Giữ bước sóng gió của cỏ khi đổi tỉ lệ.
  material.onBeforeCompile = shader => {
    shader.uniforms.uWind = hourUniform
    shader.vertexShader = 'uniform float uWind;\n' + shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float phase = (instanceMatrix[3].x * 0.48 + instanceMatrix[3].z * 0.31) / ${legacyScale.toFixed(6)};
      transformed.x += sin(uWind * 2.1 + phase) * position.y * .24;`)
  }
  const grass = new THREE.InstancedMesh(grassGeo, material, count)
  let instance = 0
  plots.forEach((index, plot) => {
    const [x, z] = position(...coord(index))
    const start = Math.floor(plot / plots.length * count)
    const end = Math.floor((plot + 1) / plots.length * count)
    // TẠM VC-003 — Nhân kích thước và độ rải của cụm cỏ cũ.
    const spread = LEGACY.grass.spread * legacyScale
    for (let i = start; i < end; i += 1) {
      const seed = index * 41 + (i - start) * 13
      const px = x + (stableRandom(seed) - 0.5) * spread
      const pz = z + (stableRandom(seed + 4) - 0.5) * spread
      const y = surface.surfaceAt(px, pz)
      if (y <= WATER_LEVEL) continue
      dummy.position.set(px, y, pz)
      dummy.rotation.set(0, stableRandom(seed + 5) * Math.PI, 0)
      dummy.scale.setScalar((0.65 + stableRandom(seed + 7) * 0.75) * legacyScale)
      dummy.updateMatrix()
      grass.setMatrixAt(instance, dummy.matrix)
      grass.setColorAt(instance, color.setHex(stableRandom(seed + 11) > 0.7 ? 0xeee2a1 : 0x869c67))
      instance += 1
    }
  })
  grass.count = instance
  grass.userData.disposableMaterial = true
  parent.add(grass)
}

function structure(parent, models, name, dimensions, seed = 0) {
  const houseSize = LEGACY.house
  const model = name === 'house' ? models.houseBrush : models.towerBrush
  const shadowPad = name === 'house' ? houseSize.inset : 0
  const object = model.normalized.clone()
  // TẠM VC-003 — Quy đổi mỗi trục về nhóm cũ, nhóm sẽ được nhân legacyScale khi đặt.
  object.scale.set(
    (dimensions.width / legacyScale - shadowPad) / model.size.x,
    dimensions.height / legacyScale / model.size.y,
    (dimensions.depth / legacyScale - shadowPad) / model.size.z,
  )
  parent.add(object)
  if (name !== 'house') return
  const bounds = new THREE.Box3().setFromObject(object)
  const faceWidth = bounds.max.x - bounds.min.x
  const faceDepth = bounds.max.z - bounds.min.z
  const forward = faceDepth * 0.42
  const windowY = Math.min(bounds.max.y * 0.38, houseSize.windowMaxY)
  for (const step of [-1, 1]) {
    const nearX = step * faceWidth * 0.28
    colorRegion(block(parent, paintMat, nearX, windowY, forward, ...houseSize.frame), 'timber')
    block(parent, windowMat, nearX, windowY, forward + houseSize.windowOffset, ...houseSize.window)
  }
  colorRegion(block(parent, paintMat, faceWidth * 0.25, bounds.max.y - houseSize.chimneyY, -faceDepth * 0.18, ...houseSize.chimney), 'trim')
  addFlowers(parent, -faceWidth * 0.29, 0, faceDepth * 0.52, seed, true)
  const pot = modelAsset(models.jar, houseSize.jarWidth)
  pot.position.set(faceWidth * 0.29, 0, faceDepth * 0.52)
  parent.add(pot)
  for (let i = 0; i < 7; i += 1) {
    const offset = stableRandom(i + seed)
    const leaves = block(parent, leafMat, -faceWidth * 0.39 + (offset - 0.5) * houseSize.vineSpread,
      houseSize.vineStart + i * houseSize.vineStep, faceDepth * 0.43, ...houseSize.leaf)
    leaves.rotation.z = offset + i
  }
}

const drumSides = 12
const drumGeometry = new THREE.CylinderGeometry(LEGACY.drum.topRadius, LEGACY.drum.baseRadius, 1, drumSides)
const drumBodyGeometry = new THREE.CylinderGeometry(LEGACY.drum.topRadius, LEGACY.drum.baseRadius, 1, drumSides, 4)
const drumWall = []
const drumBase = []
for (let i = 0; i < drumBodyGeometry.index.count; i += 3) {
  const indices = [0, 1, 2].map(offset => drumBodyGeometry.index.getX(i + offset))
  const y = indices.reduce((sum, index) => sum + drumBodyGeometry.attributes.position.getY(index), 0) / indices.length
  const region = y < -0.25 ? drumBase : drumWall
  region.push(...indices)
}
drumBodyGeometry.setIndex([...drumWall, ...drumBase])
drumBodyGeometry.clearGroups()
drumBodyGeometry.addGroup(0, drumWall.length, 0)
drumBodyGeometry.addGroup(drumWall.length, drumBase.length, 1)
function roundTower(parent, topHeight) {
  const tower = LEGACY.drum
  const height = topHeight / legacyScale - tower.crenelY - tower.crenel[1] / 2 // TẠM VC-003
  const drum = mesh(parent, drumBodyGeometry, [paintMat, paintMat], 0, height / 2, 0)
  drum.userData.colorSlots = ['wall', 'base']
  drum.scale.y = height
  const ledge = colorRegion(mesh(parent, drumGeometry, paintMat, 0, height - tower.ledgeInset, 0), 'trim')
  ledge.scale.set(1.09, tower.ledgeHeight, 1.09)
  for (let i = 0; i < 8; i += 1) {
    const angle = i * Math.PI / 4
    const crenel = colorRegion(block(parent, paintMat, Math.sin(angle) * tower.crenelRadius, height + tower.crenelY,
      Math.cos(angle) * tower.crenelRadius, ...tower.crenel), 'roof')
    crenel.rotation.y = angle
  }
}

function wall(parent, cells, x, z) {
  // TẠM VC-003 — Một thân tường rộng bằng ô, ghép kín tại cạnh chung.
  const section = TEMP_WALL
  const connected = ([dx, dz]) => {
    const other = neighbor(cells, x + dx, z + dz)
    return other?.kind === 'wall' || other?.kind === 'tower'
  }
  const directions = adjacent.filter(connected)
  const bodyHeight = section.height - section.baseHeight
  colorRegion(block(parent, paintMat, 0, section.baseHeight / 2, 0,
    section.thickness, section.baseHeight, section.thickness), 'base')
  colorRegion(block(parent, paintMat, 0, section.baseHeight + bodyHeight / 2, 0,
    section.thickness, bodyHeight, section.thickness), 'wall')
  if (directions.length > 2 || (directions.length === 2 && directions[0][0] + directions[1][0] !== 0)) {
    const tower = new THREE.Group()
    roundTower(tower, section.towerRise)
    addLegacyGroup(parent, tower, 0, section.height, 0)
  }
  const { height, merlonWidth, gap } = FORTIFICATION.outerParapet
  const rim = (section.thickness - section.merlonDepth) / 2
  for (const direction of adjacent) {
    if (connected(direction)) continue
    const [dx, dz] = direction
    for (const side of [-1, 1]) {
      const along = side * (merlonWidth + gap) / 2
      colorRegion(block(parent, paintMat, dx * rim + dz * along, section.height + height / 2, dz * rim + dx * along,
        dx ? section.merlonDepth : merlonWidth, height, dz ? section.merlonDepth : merlonWidth), 'roof')
    }
  }
}

function addFlowers(parent, x, y, z, seed, paintable = false) {
  const flower = LEGACY.flowers
  for (let i = 0; i < 3; i += 1) {
    const dx = (stableRandom(seed + i * 9) - 0.5) * flower.spread
    const height = flower.minHeight + stableRandom(seed + i * 9 + 5) * flower.heightRange
    block(parent, leafMat, x + dx, y + height / 2, z + i * flower.step, flower.stem, height, flower.stem)
    const blossom = block(parent, paintable ? paintMat : flowerMat, x + dx, y + height, z + i * flower.step, ...flower.blossom)
    if (paintable) colorRegion(blossom, 'trim')
    blossom.rotation.y = 0.52 * i
  }
}

function addLantern(parent, x, z, paintable = false) {
  const lamp = LEGACY.lantern
  const post = block(parent, paintable ? paintMat : woodMat, x, lamp.post[1] / 2, z, ...lamp.post)
  const light = block(parent, paintable ? lanternMat : windowMat, x, lamp.lightY, z, ...lamp.light)
  const cap = mesh(parent, lampRoof, paintable ? paintMat : woodMat, x, lamp.roofY, z)
  cap.rotation.y = Math.PI / 4
  if (paintable) {
    colorRegion(post, 'timber')
    colorRegion(light, 'trim')
    colorRegion(cap, 'trim')
  }
}

function stairs(parent, dx, dz, rise) {
  const stair = LEGACY.stairs
  const steps = 5
  for (let i = 0; i < steps; i += 1) {
    const height = (i + 1) * rise / steps
    const offset = stair.start + i * stair.step
    block(parent, stoneMat, dx * offset, height / 2, dz * offset,
      dx ? stair.tread : stair.width, height, dz ? stair.tread : stair.width)
  }
}

function foundation(parent, surface, x, z, y, width, depth, paintable = false) {
  const { meshStep, foundationInset, foundationOverlap } = TERRAIN
  const halfWidth = width / 2 - foundationInset
  const halfDepth = depth / 2 - foundationInset
  if (halfWidth <= 0 || halfDepth <= 0) return
  const across = Math.ceil(width / meshStep)
  const along = Math.ceil(depth / meshStep)
  let ground = surface.surfaceAt(x, z)
  for (let i = 0; i <= across; i += 1) {
    const px = x + halfWidth * (2 * i / across - 1)
    ground = Math.min(ground, surface.surfaceAt(px, z - halfDepth), surface.surfaceAt(px, z + halfDepth))
  }
  for (let i = 0; i <= along; i += 1) {
    const pz = z + halfDepth * (2 * i / along - 1)
    ground = Math.min(ground, surface.surfaceAt(x - halfWidth, pz), surface.surfaceAt(x + halfWidth, pz))
  }
  if (y - ground <= foundationOverlap) return
  const bottom = ground - foundationOverlap
  const base = block(parent, paintable ? paintMat : capMat, x, (y + bottom) / 2, z, 2 * halfWidth, y - bottom, 2 * halfDepth)
  if (paintable) colorRegion(base, 'base')
}

function rampRoad(parent, surface, index, wx, wz, directions, material) {
  const half = LEGACY.path.width * legacyScale / 2
  const edge = size / 2
  const step = TERRAIN.meshStep
  const lift = (LEGACY.path.lift + LEGACY.path.centerHeight / 2) * legacyScale
  const points = []
  function strip(left, right, near, far) {
    for (let z = near; z < far;) {
      const nextZ = Math.min(far, (Math.floor(z / step) + 1) * step)
      for (let x = left; x < right;) {
        const nextX = Math.min(right, (Math.floor(x / step) + 1) * step)
        for (const [px, pz] of [[x, z], [x, nextZ], [nextX, nextZ], [x, z], [nextX, nextZ], [nextX, z]]) {
          const y = surface.rampHeight(index, wx + px, wz + pz)
          points.push(px / legacyScale, (y + lift - parent.position.y) / legacyScale, pz / legacyScale)
        }
        x = nextX
      }
      z = nextZ
    }
  }
  strip(-half, half, -half, half)
  for (const [dx, dz] of directions) {
    if (dx) strip(dx < 0 ? -edge : half, dx < 0 ? -half : edge, -half, half)
    else strip(-half, half, dz < 0 ? -edge : half, dz < 0 ? -half : edge)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  geometry.computeVertexNormals()
  mesh(parent, geometry, material, 0, 0, 0).userData.disposableGeometry = true
}

function path(parent, structures, cells, models, x, z, cell, bridged, surface) {
  const base = cell.level ? heights[cell.level] : WATER_LEVEL
  if (!cell.level) {
    const [sx, sz] = cell.axis === 'x' ? [1, 0] : [0, 1]
    const start = neighbor(cells, x - sx, z - sz)
    const bridge = LEGACY.bridge
    const channel = []
    let end = cell
    if (start?.level && start.kind === 'path') {
      while (end?.kind === 'path' && !end.level) {
        const offset = channel.length
        channel.push(indexOf(x + offset * sx, z + offset * sz))
        end = neighbor(cells, x + (offset + 1) * sx, z + (offset + 1) * sz)
      }
    }
    if (end?.level && end.kind === 'path') {
      const center = (channel.length - 1) * LEGACY_CELL / 2
      const span = (channel.length + 0.91) * LEGACY_CELL
      const { size: bridgeSize } = models.bridge
      const longX = bridgeSize.x >= bridgeSize.z
      const widthWanted = longX ? span : bridge.width * bridgeSize.z / bridgeSize.x
      const depthWanted = longX ? bridge.width * bridgeSize.x / bridgeSize.z : span
      const object = modelAsset(models.bridge, widthWanted, depthWanted)
      object.scale.y = Math.min(bridge.maxHeight, span * 0.37) / bridgeSize.y
      object.rotation.y = Boolean(sx) === longX ? 0 : Math.PI / 2
      const [wx, wz] = position(x, z)
      const [cx, cz] = [wx + sx * center * legacyScale, wz + sz * center * legacyScale]
      const halfSpan = span * legacyScale / 2
      const reach = halfSpan - TERRAIN.foundationInset
      const first = surface.surfaceAt(cx - sx * reach, cz - sz * reach)
      const last = surface.surfaceAt(cx + sx * reach, cz + sz * reach)
      const dy = last - first
      const pitch = Math.atan2(dy, 2 * reach)
      const deck = new THREE.Group()
      const bankHeight = ((first + last) / 2 - base) / legacyScale
      deck.position.set(sx * center, bankHeight - bridge.bankInset, sz * center)
      deck.rotation.set(-sz * pitch, 0, sx * pitch)
      // Preserve the horizontal coverage after pitching the bridge.
      object.scale[longX ? 'x' : 'z'] /= Math.cos(pitch)
      deck.add(object)
      parent.add(deck)
      const foot = bridge.bankInset * legacyScale
      const deckWidth = bridge.width * legacyScale
      for (const [sign, y] of [[-1, first], [1, last]]) {
        const along = sign * (halfSpan - foot / 2)
        foundation(structures, surface, cx + sx * along, cz + sz * along, y,
          sx ? foot : deckWidth, sz ? foot : deckWidth)
      }
      for (const mark of channel) bridged.add(mark)
    } else {
      block(parent, woodMat, 0, bridge.pierY, 0, sx ? LEGACY_CELL : bridge.pierWidth, bridge.pierHeight, sz ? LEGACY_CELL : bridge.pierWidth)
      for (const a of [-1, 1]) {
        block(parent, woodMat, sz * bridge.postOffset * a, bridge.postY, sx * bridge.postOffset * a, ...bridge.post)
      }
    }
    return
  }
  const road = LEGACY.path
  const directions = adjacent.filter(([dx, dz]) => neighbor(cells, x + dx, z + dz)?.kind === 'path')
  const arms = directions.length ? directions : (cell.axis === 'x' ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1]])
  const material = cell.style === 'stone' ? stoneMat : dirtMat
  const index = indexOf(x, z)
  const [wx, wz] = position(x, z)
  if (surface.ramps[index]) rampRoad(parent, surface, index, wx, wz, arms, material)
  else {
    block(parent, material, 0, road.lift, 0, road.width, road.centerHeight, road.width)
    for (const [dx, dz] of arms) {
      block(parent, material, dx * road.armStart, road.lift, dz * road.armStart,
        dx ? road.armLength : road.width, road.armHeight, dz ? road.armLength : road.width)
    }
  }
  for (const [dx, dz] of arms) {
    if (!inBounds(x + dx, z + dz)) continue
    const other = indexOf(x + dx, z + dz)
    if (needsStairs(cells, index, other)) {
      const rise = surface.heightAt(...position(x + dx, z + dz)) - parent.position.y
      if (rise > 0) stairs(parent, dx, dz, rise / legacyScale)
    }
  }
  if (surface.ramps[index]) return
  if (cell.style === 'stone') {
    for (const offset of [-road.paverOffset, 0, road.paverOffset]) {
      block(parent, capMat, offset, road.paverY, 0, ...road.paver)
    }
  }
}

function plantTrees(parent, models, cells, surface) {
  const trees = { willow: [], bamboo: [] }
  cells.forEach((cell, index) => {
    if (cell.kind !== 'tree') return
    const [x, z] = position(...coord(index))
    const name = stableRandom(index) > 0.36 ? 'willow' : 'bamboo'
    const { size: modelSize } = models[name]
    const width = LEGACY.tree.minWidth + stableRandom(index + 6) * LEGACY.tree.widthRange
    dummy.position.set(x, surface.heightAt(x, z), z)
    dummy.rotation.set(0, stableRandom(index + 5) * Math.PI * 2, 0)
    dummy.scale.setScalar(width * legacyScale / Math.max(modelSize.x, modelSize.z)) // TẠM VC-003
    dummy.updateMatrix()
    trees[name].push(dummy.matrix.clone())
  })
  const matrix = new THREE.Matrix4()
  for (const [name, transforms] of Object.entries(trees)) {
    if (!transforms.length) continue
    const model = models[name].normalized
    model.updateMatrixWorld(true)
    model.traverse(object => {
      if (!object.isMesh) return
      const instances = new THREE.InstancedMesh(object.geometry, object.material, transforms.length)
      instances.castShadow = object.castShadow
      instances.receiveShadow = object.receiveShadow
      transforms.forEach((transform, index) => {
        instances.setMatrixAt(index, matrix.multiplyMatrices(transform, object.matrixWorld))
      })
      parent.add(instances)
    })
  }
}

function addLegacyGroup(parent, group, x, y, z) {
  // TẠM VC-003 — Nhân hình học gốc theo ô, giữ mốc nền ở cao độ thực.
  group.position.set(x, y, z)
  group.scale.setScalar(legacyScale)
  parent.add(group)
}

function fillHouses(parent, models, cells, surface, layouts, track) {
  for (const layout of layouts) {
    const { index, dimensions, mid: [x, z] } = layout
    const cell = cells[index]
    const root = new THREE.Group()
    const group = new THREE.Group()
    structure(group, models, 'house', dimensions, index)
    const y = heights[cell.level]
    const inset = LEGACY.house.inset * legacyScale
    foundation(root, surface, x, z, y, dimensions.width - inset, dimensions.depth - inset, true)
    addLegacyGroup(root, group, x, y, z)
    parent.add(root)
    track(index, root, layout)
  }
}

const samePlacement = (a, b) => a === b || Boolean(a && b && a.id === b.id && a.turn === b.turn && a.scale === b.scale)

function sameStructure(a, b) {
  return a.kind === b.kind && a.variant === b.variant && a.shape === b.shape && a.style === b.style && a.axis === b.axis
}

function fillScene(parent, models, cells, wind, surface, track) {
  shoreRocks(parent, cells, surface)
  scatterGrass(parent, cells, wind, surface)
  plantTrees(parent, models, cells, surface)
  const bridged = new Set()
  cells.forEach((cell, index) => {
    if (!['wall', 'tower', 'path', 'decor'].includes(cell.kind) || bridged.has(index)) return
    const [x, z] = coord(index)
    const [wx, wz] = position(x, z)
    const y = !cell.level ? WATER_LEVEL
      : cell.kind === 'path' || cell.kind === 'decor' ? surface.heightAt(wx, wz) : heights[cell.level]
    const group = new THREE.Group()
    group.position.y = y
    if (cell.kind === 'wall') {
      const root = new THREE.Group()
      wall(group, cells, x, z)
      foundation(root, surface, wx, wz, y, TEMP_WALL.thickness, TEMP_WALL.thickness, true)
      group.position.set(wx, y, wz)
      root.add(group)
      parent.add(root)
      track(index, root)
      return
    }
    if (cell.kind === 'tower') {
      const root = new THREE.Group()
      const dimensions = houseDimensions(1, 1, cell.variant)
      const base = cell.shape === 'round' ? LEGACY.drum.baseRadius * 2 * legacyScale : dimensions.width
      foundation(root, surface, wx, wz, y, base, base, true)
      if (cell.shape === 'round') roundTower(group, dimensions.height)
      else structure(group, models, 'tower', dimensions)
      addLantern(group, LEGACY.decor.towerLantern, LEGACY.decor.towerLantern, true)
      addLegacyGroup(root, group, wx, y, wz)
      parent.add(root)
      track(index, root)
      return
    }
    if (cell.kind === 'path') path(group, parent, cells, models, x, z, cell, bridged, surface)
    if (cell.kind === 'decor') {
      addLantern(group, LEGACY.decor.lanternX, 0)
      const [[ax, az], [bx, bz]] = LEGACY.decor.flowers
      addFlowers(group, ax, 0, az, index)
      addFlowers(group, bx, 0, bz, index + 17)
      const [px, pz, width] = LEGACY.decor.jar
      const pot = modelAsset(models.jar, width)
      pot.position.set(px, 0, pz)
      group.add(pot)
    }
    addLegacyGroup(parent, group, wx, y, wz)
  })
}

function createWater(landTexture) {
  const water = new THREE.ShaderMaterial({
    fog: true,
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      uTime: { value: 0 }, uDay: { value: 1 }, uLand: { value: landTexture },
    },
    vertexShader: `
      #include <fog_pars_vertex>
      varying vec2 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position,1.);
        vec4 mvPosition = viewMatrix * world;
        vWorld = world.xz;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #include <fog_pars_fragment>
      varying vec2 vWorld;
      uniform float uTime;
      uniform float uDay;
      uniform sampler2D uLand;
      void main() {
        vec2 mapSize = vec2(${MAP_WIDTH.toFixed(1)}, ${MAP_DEPTH.toFixed(1)});
        vec2 uv = vWorld / mapSize + .5;
        float shore = 0.;
        if(all(greaterThan(uv,vec2(0.))) && all(lessThan(uv,vec2(1.)))) {
          vec2 offset = ${WATER.shoreSampleDistance.toFixed(2)} / mapSize;
          shore = max(max(texture2D(uLand,uv+vec2(offset.x,0.)).r, texture2D(uLand,uv-vec2(offset.x,0.)).r),
          max(texture2D(uLand,uv+vec2(0.,offset.y)).r, texture2D(uLand,uv-vec2(0.,offset.y)).r));
        }
        vec2 p = vWorld * ${WATER.waveLengthFactor.toFixed(2)};
        float wave = sin(p.x*2.2+p.y*2.6+uTime*1.5 + sin(p.y*.56-uTime*.65)) * sin(p.y*3.7-p.x*1.2+uTime);
        float large = sin(p.y*.69+p.x*.53 + uTime*.34) * .5 + .5;
        vec3 deep = mix(vec3(.022,.056,.102),vec3(.23,.51,.56),uDay);
        vec3 light = mix(vec3(.063,.14,.22),vec3(.38,.65,.66),uDay);
        vec3 hue = mix(deep,light,large*.35 + shore*.6);
        hue += pow(max(0.,wave), 11.) * (.031+.045*uDay);
        hue = mix(hue, mix(vec3(.11,.19,.28), vec3(.67,.77,.73), uDay), smoothstep(${WATER.hazeStart.toFixed(1)}, ${WATER.hazeEnd.toFixed(1)}, length(vWorld))*.72);
        gl_FragColor = vec4(hue,1.);
        #include <fog_fragment>
      }`,
  })
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(WATER.extent, WATER.extent), water)
  plane.rotateX(-Math.PI / 2)
  plane.position.y = WATER_LEVEL
  return plane
}

function replaceContents(group) {
  for (const child of group.children) {
    child.traverse(object => {
      if (object.isInstancedMesh) object.dispose()
      if (object.userData.disposableMaterial) object.material.dispose()
      if (object.userData.disposableGeometry) object.geometry.dispose()
    })
  }
  group.clear()
}

function previewGeometry(indices, cells, surface, mode, invalidModel) {
  const vertices = []
  const colors = []
  const s = size * 0.46
  const good = new THREE.Color(0xe3f7a9)
  const bad = new THREE.Color(0xe99a77)
  const blocked = new THREE.Color(0xef554c)
  for (const index of indices) {
    const [x, z] = position(...coord(index))
    const tint = invalidModel || blocksSlope(mode, cells[index]) ? blocked : mode === 'erase' || mode === 'lower' ? bad : good
    const face = surface.topFaces[index]
    if (face) {
      for (let i = face[0]; i < face[1]; i += 1) {
        const offset = surface.indices[i] * 3
        vertices.push(surface.points[offset], surface.points[offset + 1] + TERRAIN.highlightLift, surface.points[offset + 2])
        colors.push(tint.r, tint.g, tint.b)
      }
    } else {
      const y = WATER_LEVEL + TERRAIN.highlightLift
      vertices.push(x-s,y,z-s, x-s,y,z+s, x+s,y,z+s, x-s,y,z-s, x+s,y,z+s, x+s,y,z-s)
      for (let i = 0; i < 6; i += 1) colors.push(tint.r, tint.g, tint.b)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

export async function createWorld(container, onStroke, getBrushRadius, onModelError) {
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
  models.houseBrush = fitHouseEave(splitBuildingRegions(models.house, 'house'))
  models.towerBrush = splitBuildingRegions(models.tower, 'tower')
  container.append(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color()
  scene.fog = new THREE.Fog(0xb2cbcb, FOG.near, FOG.far)
  const sky = new THREE.HemisphereLight(0xfff1d1, 0x6c7b56, 2.0)
  const sun = new THREE.DirectionalLight(0xffe2a7, 2.65)
  sun.castShadow = true
  sun.shadow.mapSize.set(SHADOW.mapSize, SHADOW.mapSize)
  Object.assign(sun.shadow.camera, { near: SHADOW.near, far: SHADOW.far })
  sun.shadow.bias = -0.00028
  sun.shadow.normalBias = SHADOW.normalBias
  sun.shadow.radius = 3
  const sunDirection = new THREE.Vector3(1, 1, 1).normalize()
  scene.add(sky, sun, sun.target)

  const pixels = new Uint8Array(tileCount)
  const landTexture = new THREE.DataTexture(pixels, width, depth, THREE.RedFormat)
  landTexture.magFilter = THREE.LinearFilter
  landTexture.minFilter = THREE.LinearFilter
  const water = createWater(landTexture)
  const wind = water.material.uniforms.uTime
  scene.add(water)
  for (const [x, z, scale] of BACKGROUND_PEAKS) {
    const island = modelAsset(models.peak, scale, scale * 0.82, 0.52)
    island.position.set(x, PEAK_BASE_HEIGHT, z)
    island.traverse(object => {
      if (object.isMesh) object.castShadow = object.receiveShadow = false
    })
    scene.add(island)
  }
  const terrainMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })
  const terrain = mesh(scene, new THREE.BufferGeometry(), terrainMaterial, 0, 0, 0)
  const structures = new THREE.Group()
  const houses = new THREE.Group()
  const props = new THREE.Group()
  const renderedHouses = new Map()
  const renderedWallsAndTowers = new Map()
  const renderedProps = new Map()
  const colorMaterials = createColorMaterials()
  scene.add(structures, houses, props)
  const ghostMaterial = new THREE.MeshBasicMaterial({
    color: 0xdae7ac, transparent: true, opacity: 0.48, depthWrite: false, side: THREE.DoubleSide,
  })
  let ghost = null
  let ghostId = null
  let placement = null
  const highlight = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide,
  }))
  scene.add(highlight)
  const camera = new THREE.PerspectiveCamera(CAMERA.fov, 1, CAMERA.near, CAMERA.far)
  const cameraDefaults = { azimuth: CAMERA.azimuth, pitch: CAMERA.pitch, distance: CAMERA.defaultDistance }
  const view = { ...cameraDefaults }
  const defaultTarget = new THREE.Vector3(
    Math.sin(CAMERA.azimuth) * CAMERA.defaultTargetOffset,
    heights[1],
    Math.cos(CAMERA.azimuth) * CAMERA.defaultTargetOffset,
  )
  const target = defaultTarget.clone()
  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const hit = new THREE.Vector3()
  const hitProp = new THREE.Vector3()
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0))
  let cells = []
  let surface
  let mode = 'house'
  let orbitMode = false
  let photoMode = false
  let gesture = null
  let focused = null

  function updateShadow() {
    const halfExtent = THREE.MathUtils.clamp(view.distance * SHADOW.zoomFactor, SHADOW.minHalfExtent, SHADOW.maxHalfExtent)
    const shadowCamera = sun.shadow.camera
    Object.assign(shadowCamera, { left: -halfExtent, right: halfExtent, top: halfExtent, bottom: -halfExtent })
    shadowCamera.updateProjectionMatrix()
    sun.target.position.copy(target)
    sun.position.copy(target).addScaledVector(sunDirection, SHADOW.lightDistance)
    renderer.shadowMap.needsUpdate = true
  }

  function updateTargetHeight() {
    const x = Math.round(target.x / size + (width - 1) / 2)
    const z = Math.round(target.z / size + (depth - 1) / 2)
    const level = neighbor(cells, x, z)?.level
    target.y = level === undefined ? heights[1] : surface.heightAt(target.x, target.z)
  }

  function setView() {
    const distance = view.distance
    camera.position.set(
      target.x + Math.sin(view.azimuth) * Math.cos(view.pitch) * distance,
      target.y + Math.sin(view.pitch) * distance,
      target.z + Math.cos(view.azimuth) * Math.cos(view.pitch) * distance,
    )
    camera.lookAt(target)
    camera.updateMatrixWorld(true)
    // Giữ bờ xa ngoài vùng sương khi lấy toàn cảnh, giữ mốc gần khi zoom sát.
    scene.fog.near = Math.max(FOG.near, Math.min(distance, CAMERA.defaultDistance) + FOG.overviewClearance)
    updateShadow()
  }

  function resize() {
    const w = Math.max(1, container.clientWidth)
    const h = Math.max(1, container.clientHeight)
    camera.aspect = w / h
    const halfFov = THREE.MathUtils.degToRad(CAMERA.fov / 2)
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(halfFov) / Math.min(1, camera.aspect)))
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
    setView()
  }
  new ResizeObserver(resize).observe(container)
  resize()

  function trackBuilding(entries, index, root, layout) {
    const entry = { root, layout, bounds: new THREE.Box3().setFromObject(root) }
    if (layout) updateHouseColors(entry)
    else colorMaterials.apply(root, cells[index])
    entries.set(index, entry)
  }

  function updateHouseColors(entry) {
    if (entry.colors || hasMixedHouseColors(cells, entry.layout)) {
      entry.colors ??= createHouseColors(entry.layout)
      entry.colors.update(cells)
    }
    colorMaterials.apply(entry.root, cells[entry.layout.index], entry.colors)
  }

  function releaseBuilding(entry) {
    colorMaterials.remove(entry.root)
    entry.colors?.dispose()
  }

  function clearBuildings(entries) {
    for (const entry of entries.values()) releaseBuilding(entry)
    entries.clear()
  }

  function syncHouses(before) {
    const next = houseBlocks(cells)
    for (const [index, entry] of renderedHouses) {
      const indices = next.byTile.get(index)?.indices
      if (indices?.length === entry.layout.indices.length && indices.every((at, i) => at === entry.layout.indices[i])) {
        if (indices.some(at => before[at] !== cells[at])) updateHouseColors(entry)
        continue
      }
      releaseBuilding(entry)
      houses.remove(entry.root)
      renderedHouses.delete(index)
    }
    const added = next.blocks.filter(({ index }) => !renderedHouses.has(index))
    fillHouses(houses, models, cells, surface, added, (index, root, layout) => trackBuilding(renderedHouses, index, root, layout))
    if (added.length) renderer.shadowMap.needsUpdate = true
  }

  function updateProps(surfaceChanged = false) {
    let shadowChanged = false
    for (const [index, entry] of renderedProps) {
      const saved = cells[index].prop
      if (samePlacement(saved, entry.saved)) {
        if (surfaceChanged) {
          configureProp(entry.object, saved, index, cells[index].level, surface)
          entry.object.updateMatrix()
          entry.bounds.copy(entry.localBounds).applyMatrix4(entry.object.matrix)
          shadowChanged = true
        }
        if (saved !== entry.saved) colorMaterials.apply(entry.object, saved, { overridesOnly: true })
        entry.saved = saved
        continue
      }
      colorMaterials.remove(entry.object)
      props.remove(entry.object)
      renderedProps.delete(index)
      shadowChanged = true
    }
    cells.forEach((cell, index) => {
      const saved = cell.prop
      if (!saved || renderedProps.has(index)) return
      const model = propModels.get(saved.id)
      if (!model) {
        if (!failedProps.has(saved.id)) ensureProp(saved.id).catch(() => {})
        return
      }
      const object = clone(model.normalized)
      configureProp(object, saved, index, cell.level, surface)
      colorModelRegions(object, catalogById.get(saved.id))
      colorMaterials.apply(object, saved, { overridesOnly: true })
      props.add(object)
      shadowChanged = true
      object.updateMatrix()
      const { x, y, z } = model.size
      const bounds = new THREE.Box3(new THREE.Vector3(-x / 2, 0, -z / 2), new THREE.Vector3(x / 2, y, z / 2))
      const localBounds = bounds.clone()
      bounds.applyMatrix4(object.matrix)
      renderedProps.set(index, { saved, object, bounds, localBounds })
    })
    if (shadowChanged) renderer.shadowMap.needsUpdate = true
  }

  function ensureProp(id) {
    if (propModels.has(id)) return Promise.resolve(propModels.get(id))
    if (loadingProps.has(id)) return loadingProps.get(id)
    failedProps.delete(id)
    const task = Promise.resolve().then(async () => {
      const item = catalogById.get(id)
      const name = nativeModels.get(id)
      const source = name ? models[name].normalized.clone() : item.builtIn
        ? sortieWagon(THREE, woodMat)
        : (await loader.parseAsync(await loadModelFile(id), '')).scene
      const model = normalize(source, true)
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
    const target = item && index !== undefined ? modelPlacement(cells, index, placement) : null
    const invalid = Boolean(target?.issue)
    const preview = target?.indices ?? (isTerrainTool(mode) ? terrainBrush(indices, getBrushRadius()) : indices)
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
      if (ghost.visible) configureProp(ghost, placement, index, cells[index].level, surface)
    }
    highlight.visible = Boolean(cells.length && preview.length && !orbitMode && !photoMode)
    if (!highlight.visible) return
    highlight.geometry.dispose()
    highlight.geometry = previewGeometry(preview, cells, surface, mode, invalid)
  }

  function pick(event) {
    if (!cells.length) return null
    const rect = container.getBoundingClientRect()
    pointer.set((event.clientX - rect.left) * 2 / rect.width - 1, 1 - (event.clientY - rect.top) * 2 / rect.height)
    raycaster.setFromCamera(pointer, camera)
    const [land] = raycaster.intersectObject(terrain, false)
    let nearest = land ? land.distance ** 2 : Infinity
    let selected = land ? surface.owners[land.faceIndex] : null
    plane.constant = -WATER_LEVEL
    if (raycaster.ray.intersectPlane(plane, hit)) {
      const x = Math.round(hit.x / size + (width - 1) / 2)
      const z = Math.round(hit.z / size + (depth - 1) / 2)
      const distance = raycaster.ray.origin.distanceToSquared(hit)
      if (distance < nearest && inBounds(x, z) && !cells[indexOf(x, z)].level) {
        selected = indexOf(x, z)
        nearest = distance
      }
    }
    if (mode === 'paint') {
      for (const entries of [renderedHouses, renderedWallsAndTowers]) {
        for (const [index, { bounds, layout }] of entries) {
          if (!raycaster.ray.intersectBox(bounds, hitProp)) continue
          const dist = raycaster.ray.origin.distanceToSquared(hitProp)
          if (dist > nearest) continue
          nearest = dist
          selected = index
          if (layout) {
            const [left, near] = coord(index)
            const [right, far] = coord(layout.indices.at(-1))
            const x = Math.round(hitProp.x / size + (width - 1) / 2)
            const z = Math.round(hitProp.z / size + (depth - 1) / 2)
            selected = indexOf(THREE.MathUtils.clamp(x, left, right), THREE.MathUtils.clamp(z, near, far))
          }
        }
      }
    }
    if (mode === 'erase' || mode === 'paint') {
      for (const [index, { bounds }] of renderedProps) {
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
    view.distance = THREE.MathUtils.clamp(view.distance * multiplier, CAMERA.minDistance, CAMERA.maxDistance)
    setView()
  }

  container.addEventListener('contextmenu', event => event.preventDefault())
  container.addEventListener('pointerdown', event => {
    if (gesture || event.button > 2) return
    const slope = event.shiftKey && event.button === 0 && !event.altKey && !orbitMode && !photoMode && isTerrainTool(mode)
    const painting = mode === 'paint' && event.button === 0 && !orbitMode && !photoMode
    const action = painting ? 'draw' : (event.shiftKey && !slope) || event.button === 1 ? 'pan'
      : event.altKey || event.button === 2 || orbitMode || photoMode ? 'orbit' : 'draw'
    const index = action === 'draw' ? pick(event) : null
    if (action === 'draw' && index === null) return
    container.setPointerCapture(event.pointerId)
    gesture = { action, mode, slope, sample: painting && event.altKey, connected: painting && event.shiftKey,
      id: event.pointerId, x: event.clientX, y: event.clientY, start: index, last: index, indices: index === null ? [] : [index] }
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
      view.azimuth -= deltaX * CAMERA.orbitRateX
      view.pitch = THREE.MathUtils.clamp(view.pitch + deltaY * CAMERA.orbitRateY, CAMERA.minPitch, CAMERA.maxPitch)
      setView()
    } else if (gesture.action === 'pan') {
      const rate = CAMERA.panRate * 2 * view.distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.max(1, container.clientHeight)
      target.x += (-deltaX * Math.cos(view.azimuth) + deltaY * Math.sin(view.azimuth)) * rate
      target.z += (deltaX * Math.sin(view.azimuth) + deltaY * Math.cos(view.azimuth)) * rate
      target.x = THREE.MathUtils.clamp(target.x, -MAP_WIDTH / 2, MAP_WIDTH / 2)
      target.z = THREE.MathUtils.clamp(target.z, -MAP_DEPTH / 2, MAP_DEPTH / 2)
      updateTargetHeight()
      setView()
    } else {
      if (gesture.mode !== mode || gesture.sample || gesture.connected) return
      const index = pick(event)
      if (index === null || index === gesture.last) return
      if (mode === 'model') gesture.indices = [index]
      else if (mode === 'house') gesture.indices = area(gesture.start, index)
      else if (isTerrainTool(mode)) gesture.indices.push(index)
      else gesture.indices.push(...strokeLine(gesture.last, index).slice(1))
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
    if (commit && current.action === 'draw' && current.mode === mode && !orbitMode && !photoMode) onStroke(current.indices, current)
    updateHighlight()
  }
  container.addEventListener('pointerup', event => endPointer(event, true))
  container.addEventListener('pointercancel', event => endPointer(event, false))
  container.addEventListener('lostpointercapture', event => endPointer(event, false))
  container.addEventListener('pointerleave', () => { if (!gesture) select(null) })
  container.addEventListener('wheel', event => {
    event.preventDefault()
    zoom(event.deltaY > 0 ? CAMERA.wheelOut : CAMERA.wheelIn)
  }, { passive: false })
  container.addEventListener('keydown', event => {
    if (!cells.length || photoMode || orbitMode || !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(event.key)) return
    event.preventDefault()
    const index = focused ?? indexOf(Math.floor(width / 2), Math.floor(depth / 2))
    const [x, z] = coord(index)
    if (event.key === 'Enter' || event.key === ' ') {
      onStroke([index], { slope: event.shiftKey && isTerrainTool(mode), connected: event.shiftKey, sample: event.altKey })
    }
    if (event.key === 'ArrowUp') select(indexOf(x, Math.max(0, z - 1)))
    if (event.key === 'ArrowDown') select(indexOf(x, Math.min(depth - 1, z + 1)))
    if (event.key === 'ArrowLeft') select(indexOf(Math.max(0, x - 1), z))
    if (event.key === 'ArrowRight') select(indexOf(Math.min(width - 1, x + 1), z))
  })

  function tick(timestamp) {
    requestAnimationFrame(tick)
    wind.value = timestamp / 1000
    renderer.render(scene, camera)
    colorMaterials.disposeUnused()
  }
  requestAnimationFrame(tick)

  return {
    setCells(next) {
      const before = cells
      const changed = !surface || next.some((cell, index) => terrainChanged(cells[index], cell))
      const recolor = !changed && next.every((cell, index) => cell === before[index] || sameStructure(cell, before[index]))
      cells = next
      if (changed) {
        surface = createTerrain(cells)
        terrain.geometry.dispose()
        terrain.geometry = landscape(surface)
        cells.forEach((cell, index) => { pixels[index] = cell.level ? 255 : 0 })
        landTexture.needsUpdate = true
        updateTargetHeight()
        setView()
      }
      if (recolor) {
        let regroup = false
        const updatedHouses = new Set()
        cells.forEach((cell, index) => {
          if (cell === before[index]) return
          const entry = renderedWallsAndTowers.get(index)
          if (entry && (cell.colors !== before[index].colors || cell.preset !== before[index].preset)) {
            colorMaterials.apply(entry.root, cell)
          }
          if (cell.kind !== 'house') return
          if (effectiveColor(cell, 'roof').toLowerCase() !== effectiveColor(before[index], 'roof').toLowerCase()) regroup = true
          updatedHouses.add(houseBlocks(before).byTile.get(index).index)
        })
        if (regroup) syncHouses(before)
        else for (const index of updatedHouses) updateHouseColors(renderedHouses.get(index))
      } else {
        clearBuildings(renderedHouses)
        clearBuildings(renderedWallsAndTowers)
        replaceContents(houses)
        replaceContents(structures)
        fillScene(structures, models, cells, wind, surface, (index, root) => trackBuilding(renderedWallsAndTowers, index, root))
        syncHouses(before)
        renderer.shadowMap.needsUpdate = true
      }
      updateProps(changed)
      updateHighlight()
    },
    ensureProp,
    setMode(next, orbit, photo, prop) {
      mode = next
      placement = prop
      orbitMode = orbit
      photoMode = photo
      highlight.material.depthTest = mode !== 'paint'
      highlight.renderOrder = mode === 'paint' ? 1 : 0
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
      sunDirection.set(Math.cos(phase) * 30, 15 + Math.abs(elevation) * 23, 10).normalize()
      updateShadow()
      windowMat.emissiveIntensity = 1.3 * (1 - day) + 0.04
    },
    zoom,
    resetView() {
      Object.assign(view, cameraDefaults)
      target.copy(defaultTarget)
      updateTargetHeight()
      setView()
    },
    capture() {
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL('image/png')
    },
  }
}
