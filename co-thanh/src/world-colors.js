import { Color, DataTexture, FloatType, MathUtils, RGBAFormat, Vector2, Vector3 } from 'three'
import { effectiveColor, SLOTS } from './colors.mjs'
import { modelColorSlot } from './catalog.mjs'
import { CELL, LEGACY } from './scale.mjs'

export function colorRegion(object, slot) {
  object.userData.colorSlots = [slot]
  return object
}

export function colorModelRegions(object, item) {
  object.traverse(mesh => {
    if (!mesh.isMesh) return
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    mesh.userData.colorSlots = materials.map(material => modelColorSlot(item, material.name, mesh.name))
  })
}

// Hai mẫu dựng lưới cũ gộp các bề mặt vào một mesh vertex color.
export function splitBuildingRegions(model, name) {
  const normalized = model.normalized.clone()
  normalized.updateMatrixWorld(true)
  const vertex = new Vector3()
  const natural = new Color()
  const limits = name === 'house' ? LEGACY.house : LEGACY.watchtower
  normalized.traverse(object => {
    if (!object.isMesh) return
    const geometry = object.geometry.clone()
    const { position, color } = geometry.attributes
    const groups = Object.fromEntries(SLOTS.map(slot => [slot, []]))
    for (let i = 0; i < geometry.index.count; i += 3) {
      const triangle = [geometry.index.getX(i), geometry.index.getX(i + 1), geometry.index.getX(i + 2)]
      let y = 0
      let red = 0
      let green = 0
      for (const index of triangle) {
        y += vertex.fromBufferAttribute(position, index).applyMatrix4(object.matrixWorld).y / 3
        red += color.getX(index) / 3
        green += color.getY(index) / 3
      }
      const timber = object.name.startsWith('door') || (name === 'tower' && red > 2 * green)
      const slot = timber ? 'timber' : y <= limits.modelBaseY ? 'base' : y >= limits.modelEaveY ? 'roof' : 'wall'
      groups[slot].push(...triangle)
    }
    for (let i = 0; i < color.count; i += 1) {
      natural.fromBufferAttribute(color, i)
      const light = MathUtils.clamp((natural.r + natural.g + natural.b) / 1.05, 0.35, 1.12)
      color.setXYZ(i, light, light, light)
    }
    geometry.clearGroups()
    const indices = []
    const slots = []
    for (const slot of SLOTS) {
      if (!groups[slot].length) continue
      geometry.addGroup(indices.length, groups[slot].length, slots.length)
      for (const index of groups[slot]) indices.push(index)
      slots.push(slot)
    }
    geometry.setIndex(indices)
    object.geometry = geometry
    object.userData.colorSlots = slots
    if (slots.length > 1) object.material = slots.map(() => object.material)
  })
  return { normalized, size: model.size }
}

const houseSlots = SLOTS.filter(slot => slot !== 'roof')
export function hasMixedHouseColors(cells, { index, indices }) {
  return houseSlots.some(slot => {
    const first = effectiveColor(cells[index], slot).toLowerCase()
    return indices.some(at => effectiveColor(cells[at], slot).toLowerCase() !== first)
  })
}

// Một mái chung vẫn có thể che nhiều ô dùng màu tường hoặc chân đá khác nhau.
export function createHouseColors({ dimensions, mid, indices }) {
  const columns = dimensions.width / CELL
  const rows = dimensions.depth / CELL
  const mapSize = new Vector2(columns, rows)
  const origin = new Vector2(mid[0] - dimensions.width / 2, mid[1] - dimensions.depth / 2)
  const data = new Float32Array(indices.length * houseSlots.length * 4)
  const texture = new DataTexture(data, columns, rows * houseSlots.length, RGBAFormat, FloatType)
  const byBase = new Map()
  const tint = new Color()

  function update(cells) {
    houseSlots.forEach((slot, region) => {
      indices.forEach((index, tile) => {
        tint.set(effectiveColor(cells[index], slot))
        data.set([tint.r, tint.g, tint.b, 1], (region * indices.length + tile) * 4)
      })
    })
    texture.needsUpdate = true
  }

  function materialFor(base, slot) {
    const region = houseSlots.indexOf(slot)
    if (region === -1) return null
    let materials = byBase.get(base)
    if (!materials) byBase.set(base, materials = new Map())
    if (materials.has(slot)) return materials.get(slot)
    const material = base.clone()
    material.onBeforeCompile = shader => {
      shader.uniforms.housePalette = { value: texture }
      shader.uniforms.houseOrigin = { value: origin }
      shader.uniforms.houseSize = { value: mapSize }
      shader.uniforms.houseRegion = { value: region }
      shader.uniforms.houseCellSize = { value: CELL }
      shader.vertexShader = shader.vertexShader.replace('#include <common>',
        '#include <common>\nvarying vec2 vHousePosition;').replace('#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nvHousePosition = (modelMatrix * vec4(transformed, 1.0)).xz;')
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
        varying vec2 vHousePosition;
        uniform sampler2D housePalette;
        uniform vec2 houseOrigin;
        uniform vec2 houseSize;
        uniform float houseCellSize;
        uniform float houseRegion;`).replace('#include <color_fragment>', `#include <color_fragment>
        vec2 tile = clamp(floor((vHousePosition - houseOrigin) / houseCellSize), vec2(0.0), houseSize - 1.0);
        tile.y += houseRegion * houseSize.y;
        vec2 paletteSize = houseSize * vec2(1.0, ${houseSlots.length.toFixed(1)});
        diffuseColor.rgb *= texture2D(housePalette, (tile + 0.5) / paletteSize).rgb;`)
    }
    materials.set(slot, material)
    return material
  }

  function dispose() {
    for (const materials of byBase.values()) {
      for (const material of materials.values()) material.dispose()
    }
    texture.dispose()
  }

  return { update, materialFor, dispose }
}

export function createColorMaterials() {
  const variants = new WeakMap()
  const bindings = new WeakMap()
  const unused = new Set()

  function acquire(base, hex) {
    if (!hex || !base.color) return null
    let colors = variants.get(base)
    if (!colors) variants.set(base, colors = new Map())
    let entry = colors.get(hex)
    if (!entry) {
      const material = base.clone()
      material.color.multiply(new Color(hex))
      entry = { material, hex, colors, uses: 0 }
      colors.set(hex, entry)
    }
    entry.uses += 1
    unused.delete(entry)
    return entry
  }

  function release(entry) {
    if (entry && --entry.uses === 0) unused.add(entry)
  }

  function apply(root, model, { overridesOnly = false, materialFor } = {}) {
    root.traverse(mesh => {
      const slots = mesh.userData.colorSlots
      if (!slots) return
      let binding = bindings.get(mesh)
      if (!binding) {
        const array = Array.isArray(mesh.material)
        binding = { array, bases: array ? mesh.material : [mesh.material], active: [] }
        bindings.set(mesh, binding)
      }
      const materials = binding.bases.map((base, index) => {
        const slot = slots[index]
        const regional = materialFor?.(base, slot)
        const previous = binding.active[index]
        if (regional) {
          release(previous)
          binding.active[index] = null
          return regional
        }
        const hex = (overridesOnly && !model.preset ? model.colors?.[slot] : effectiveColor(model, slot))?.toLowerCase()
        if (previous?.hex !== hex) {
          release(previous)
          binding.active[index] = acquire(base, hex)
        }
        return binding.active[index]?.material ?? base
      })
      mesh.material = binding.array ? materials : materials[0]
    })
  }

  function remove(root) {
    root.traverse(mesh => {
      bindings.get(mesh)?.active.forEach(release)
      bindings.delete(mesh)
    })
  }

  function disposeUnused() {
    for (const { material, hex, colors } of unused) {
      material.dispose()
      colors.delete(hex)
    }
    unused.clear()
  }

  return { apply, remove, disposeUnused }
}
