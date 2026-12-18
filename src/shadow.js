import * as T from 'three/webgpu'

// A painted door leaf, its frame and its fittings use different materials in
// the eye view. From the sun they are one rigid silhouette. Preserve the
// original triangles, but send just positions and indices in that pass.
function silhouette(meshes, material, layer) {
  let vertices = 0,
    indices = 0
  for (const { geometry: g } of meshes) {
    vertices += g.attributes.position.count
    indices += g.index.count
  }
  const p = new Float32Array(vertices * 3)
  const ix = vertices > 65534 ? new Uint32Array(indices) : new Uint16Array(indices)
  let v = 0,
    i = 0
  for (const { geometry: g } of meshes) {
    const src = g.attributes.position
    for (const n of g.index.array) ix[i++] = v + n
    for (let j = 0; j < src.count; j++, v++) {
      p[v * 3] = src.getX(j)
      p[v * 3 + 1] = src.getY(j)
      p[v * 3 + 2] = src.getZ(j)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(p, 3))
  geometry.setIndex(new T.BufferAttribute(ix, 1))
  geometry.computeBoundingSphere()
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'Sun silhouette'
  mesh.matrixAutoUpdate = false
  mesh.castShadow = true
  mesh.layers.set(layer)
  mesh.raycast = () => {}
  return mesh
}

export function packShadows(scene, sun, layer) {
  const sides = new Map()
  const identity = new T.Matrix4()
  const parents = new Map()
  scene.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.castShadow) return
    const m = mesh.material
    // A shared parent carries the motion of each train shell, door leaf
    // or lift. Keep independently transformed or masked parts separate.
    if (
      mesh.isInstancedMesh ||
      mesh.matrixAutoUpdate ||
      !mesh.matrix.equals(identity) ||
      !mesh.geometry.index ||
      m.transparent ||
      m.alphaTest ||
      m.shadowSide != null
    ) {
      mesh.layers.enable(layer)
      return
    }
    if (!parents.has(mesh.parent)) parents.set(mesh.parent, new Map())
    const set = parents.get(mesh.parent)
    if (!set.has(m.side)) set.set(m.side, [])
    set.get(m.side).push(mesh)
  })
  for (const [parent, sets] of parents) {
    for (const [side, parts] of sets) {
      if (parts.length < 3) {
        for (const mesh of parts) mesh.layers.enable(layer)
        continue
      }
      if (!sides.has(side)) sides.set(side, new T.MeshBasicMaterial({ side }))
      parent.add(silhouette(parts, sides.get(side), layer))
    }
  }
  sun.shadow.camera.layers.set(layer)
  sun.shadow.needsUpdate = true
}
