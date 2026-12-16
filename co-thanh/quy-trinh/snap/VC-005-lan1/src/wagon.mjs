import { WAGON_MODEL as wagon } from './scale.mjs'

// Mẫu trưng bày của xe trong sortie/src/demo.js.
export function sortieWagon(THREE, wood) {
  const root = new THREE.Group()
  const roof = new THREE.MeshStandardMaterial({ color: 0x614c36, roughness: 0.94 })
  const iron = new THREE.MeshStandardMaterial({ color: 0x595c60, roughness: 0.94 })
  const { sideRail, upright, spoke, beam, tip } = wagon
  const wheel = new THREE.CylinderGeometry(...wagon.wheel, 12)
  const unitBox = new THREE.BoxGeometry(1, 1, 1)
  function part(geometry, material, x, y, z) {
    const object = new THREE.Mesh(geometry, material)
    object.position.set(x, y, z)
    root.add(object)
    return object
  }
  function block(material, x, y, z, w, h, d) {
    const object = part(unitBox, material, x, y, z)
    object.scale.set(w, h, d)
    return object
  }
  for (const side of [-1, 1]) {
    block(wood, side * sideRail.x, sideRail.y, sideRail.z, ...sideRail.size)
    block(roof, side * wagon.roof.x, wagon.roof.y, wagon.roof.z, ...wagon.roof.size).rotation.z = -side * 0.38
    for (const z of wagon.axles) {
      block(wood, side * upright.x, upright.y, z, ...upright.size)
      part(wheel, wood, side * wagon.wheelX, wagon.wheelY, z).rotation.z = Math.PI / 2
      for (const angle of [0, Math.PI / 2]) {
        block(iron, side * wagon.wheelX, spoke.y, z, ...spoke.size).rotation.x = angle
      }
    }
  }
  block(wood, 0, beam.y, beam.z, ...beam.size)
  block(iron, 0, tip.y, tip.z, ...tip.size)
  return root
}
