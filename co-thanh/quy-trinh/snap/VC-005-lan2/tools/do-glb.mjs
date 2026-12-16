import { writeFile } from 'node:fs/promises'
import * as THREE from '../../sortie/node_modules/three/build/three.module.js'
import { GLTFLoader } from '../../sortie/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import { catalogEntries } from '../src/catalog-entries.mjs'
import { modelBounds } from '../src/model-bounds.mjs'
import { sortieWagon } from '../src/wagon.mjs'
import { readGlb } from './read-glb.mjs'

const material = new THREE.MeshBasicMaterial()
const loader = new GLTFLoader()
// Đo hình học ở tư thế mặc định, không giải mã ảnh hay cần DOM.
loader.register(() => ({ name: 'geometryOnly', loadMaterial: () => Promise.resolve(material) }))

const dimensions = {}
for (const item of catalogEntries) {
  let scene
  if (item.builtIn) {
    scene = sortieWagon(THREE, material)
  } else {
    const glb = await readGlb(item)
    const buffer = glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength)
    const model = await loader.parseAsync(buffer, '')
    scene = model.scene
  }
  const { x, y, z } = modelBounds(THREE, scene).getSize(new THREE.Vector3())
  if (![x, y, z].every(value => Number.isFinite(value) && value > 0)) {
    throw new Error('Khung bao không hợp lệ: ' + item.id)
  }
  dimensions[item.id] = { x, y, z }
}
await writeFile(new URL('kich-thuoc-glb.json', import.meta.url), JSON.stringify(dimensions, null, 2) + '\n')
console.log(`Đã đo ${Object.keys(dimensions).length} mẫu.`)
