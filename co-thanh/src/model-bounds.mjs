export function modelBounds(THREE, scene) {
  // Update the full hierarchy before reading vertices of skinned meshes.
  scene.updateMatrixWorld(true)
  return new THREE.Box3().setFromObject(scene, true)
}
