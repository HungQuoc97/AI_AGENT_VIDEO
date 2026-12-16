import bounds from '../tools/kich-thuoc-glb.json' with { type: 'json' }
import { catalogEntries } from './catalog-entries.mjs'
import { SLOTS } from './colors.mjs'
import { MODEL_METRES, MODEL_SOURCE_SCALE } from './scale.mjs'

export { categories } from './catalog-entries.mjs'

export const dimensionAxes = { w: 'x', d: 'z', h: 'y' }
export const catalog = catalogEntries.map(item => {
  const raw = bounds[item.id]
  if (!raw) return item // build.mjs reports which measurement to regenerate.
  const reference = MODEL_METRES[item.id]
  const [axis, metres] = Array.isArray(reference) ? reference : [item.fit, reference]
  const ratio = MODEL_SOURCE_SCALE[item.id] ?? metres / raw[dimensionAxes[axis]]
  const real = { w: raw.x * ratio, d: raw.z * ratio, h: raw.y * ratio }
  if (metres !== undefined) real[axis] = metres
  return { ...item, real }
})
export const catalogById = new Map(catalog.map(item => [item.id, item]))

// slots: { roof: ['Roof', 'Tile'], timber: ['Wood'] }, theo tên material hoặc mesh.
const colorKeywords = {
  roof: /roof|tile|ngoi/,
  timber: /wood|timber|beam|door/,
  base: /stone|base|step/,
  trim: /cloth|flag|banner|lantern/,
  wall: /wall|brick/,
}
const normalizeName = name => name.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
export function modelColorSlot(item, materialName = '', meshName = '') {
  const names = [normalizeName(materialName), normalizeName(meshName)]
  for (const name of names) {
    const explicit = SLOTS.find(slot => item.slots?.[slot]?.some(label => normalizeName(label) === name))
    if (explicit) return explicit
  }
  for (const name of names) {
    const inferred = Object.keys(colorKeywords).find(slot => colorKeywords[slot].test(name))
    if (inferred) return inferred
  }
  return 'wall'
}

// Dùng lại chỉ số 0–4 của bản lưu cũ, với mặc định là 100%.
const scaleSteps = [-1, -0.5, 0, 0.5, 1]
export const defaultPlacement = { turn: 0, scale: 2 }
export function modelScales(item) {
  return scaleSteps.map(step => 1 + step * (item.vary ?? 0))
}
export function modelScaleIndex(item, scale) {
  return item.vary && Number.isInteger(scale) && scale >= 0 && scale < scaleSteps.length
    ? scale : defaultPlacement.scale
}
export function modelVariation(item, scale) {
  return 1 + scaleSteps[modelScaleIndex(item, scale)] * (item.vary ?? 0)
}
export function modelScale(item, scale) {
  return item.real[item.fit] / bounds[item.id][dimensionAxes[item.fit]] * modelVariation(item, scale)
}
export function allowedSurface(item, level) {
  return item.surface === 'either' || (level ? item.surface === 'land' : item.surface === 'water')
}
