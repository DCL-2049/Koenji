// A second, very coarse light-space pass just for the city. It leaves the
// close platform shadow map alone. Only building envelopes, balcony slabs,
// parapets and the viaduct go into the depth pass, in a single triangle list.
// Rebuild the map as the sun moves, never as a result of a camera turn.
import * as T from 'three/webgpu'
import {
  positionView,
  positionWorld,
  normalWorldGeometry,
  normalLocal,
  texture,
  vec2,
  vec3,
  vec4,
  uniform,
  smoothstep,
  materialColor,
  mix,
} from 'three/tsl'
import { LOCAL } from './layout.js'
import district from './district.json'

// Spread occlusion across pavement at the foot of the actual wall loops.
// A summed-area table keeps four footprint sizes inexpensive at startup.
// The resulting one-channel map is only needed by ground materials.
function pavementShade() {
  const n = 768,
    span = 364,
    originX = -191,
    originS = -124
  const board = document.createElement('canvas')
  board.width = board.height = n
  const c = board.getContext('2d', { willReadFrequently: true })
  c.scale(n / span, n / span)
  c.translate(-originX, -originS)
  c.fillStyle = 'white'
  for (const [id, h, f, u, ...p] of district.buildings) {
    c.beginPath()
    c.moveTo(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
    c.closePath()
    c.globalAlpha = Math.min(1, 0.45 + h * 0.038)
    c.fill()
  }
  c.globalAlpha = 1
  c.fillRect(-23.713, -71.7, 32.02, 149.927)
  c.fillRect(8.31, -11.73, 5.272, 53.574)
  const pixels = c.getImageData(0, 0, n, n).data
  const b = n + 1,
    table = new Uint32Array(b * b)
  for (let y = 0; y < n; y++) {
    let sum = 0
    for (let x = 0; x < n; x++) {
      sum += pixels[(y * n + x) * 4 + 3]
      table[b * (y + 1) + x + 1] = table[b * y + x + 1] + sum
    }
  }
  const data = new Uint8Array(n * n)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let shadow = 0
      for (let r = 1; r <= 64; r *= 4) {
        const a = Math.max(0, x - r),
          d = Math.min(x + r + 1, n)
        const f = b * Math.max(0, y - r),
          t = b * Math.min(y + r + 1, n)
        const area = table[t + d] - table[f + d] + table[f + a] - table[t + a]
        shadow += (area / (r * 2 + 1) ** 2) * (r === 1 ? 0.337 : r === 4 ? 0.303 : r === 16 ? 0.247 : 0.21)
      }
      data[y * n + x] = 255 - Math.min(204, Math.round(shadow))
    }
  }
  const grid = new T.DataTexture(data, n, n, T.RedFormat)
  grid.magFilter = T.LinearFilter
  grid.minFilter = T.LinearMipmapLinearFilter
  grid.generateMipmaps = true
  grid.needsUpdate = true
  grid.name = 'Street contact'
  const q = vec2(positionWorld.x.sub(originX), positionWorld.z.negate().sub(originS)).div(span)
  const edge = q.sub(0.5).abs()
  return mix(texture(grid, q).r, 1, edge.x.max(edge.y).smoothstep(0.451, 0.493))
}

const origin = new T.Vector3(LOCAL / 2, 6, -48)

function skyline(city) {
  const list = []
  let count = 0
  city.updateWorldMatrix(true, true)
  // A soft silhouette for the larger clumps rather than a flickering
  // succession of tiny leaf shadows as the camera or light moves.
  const crown = new T.SphereGeometry(1, 7, 5)
  city.traverse((o) => {
    for (const [x, y, s, w, h, d] of o.userData.crowns || []) {
      const size = crown.index.count
      list.push({ g: crown, size, matrix: new T.Matrix4().makeScale(w, h, d).setPosition(x, y, -s) })
      count += size
    }
    const g = o.geometry,
      m = o.material
    if (
      !o.isMesh ||
      m.transparent ||
      !g.index ||
      m.userData.tree ||
      m.userData.busBay ||
      m.isMeshBasicMaterial ||
      m.userData.windowLight != null
    )
      return
    const size = g.userData.levels?.[4] ?? g.index.count
    if (size) {
      list.push({ g, matrix: o.matrixWorld, size })
      count += size
    }
  })
  // The station canopy and viaduct cast a separate silhouette across
  // the south square, even when the observer is on the street level.
  const cube = new T.BoxGeometry()
  for (const [x, y, s, w, h, d] of [
    [0, -1.33, 48, 16.491, 2.164, 256],
    [LOCAL, -1.42, 45.7, 16.339, 2.286, 206.4],
    [0, 4.261, 48, 7.801, 0.45, 253],
    [LOCAL, 4.211, 45.7, 7.884, 0.455, 203],
  ]) {
    list.push({ g: cube, size: 36, matrix: new T.Matrix4().makeScale(w, h, d).setPosition(x, y, -s) })
    count += 36
  }
  const pos = new Float32Array(count * 3)
  let at = 0
  const p = new T.Vector3(),
    q = new T.Vector3(),
    r = new T.Vector3()
  for (const { g, matrix, size } of list) {
    const { position } = g.attributes
    for (let i = 0; i < size; i += 3) {
      p.fromBufferAttribute(position, g.index.array[i]).applyMatrix4(matrix)
      q.fromBufferAttribute(position, g.index.array[i + 1]).applyMatrix4(matrix)
      r.fromBufferAttribute(position, g.index.array[i + 2]).applyMatrix4(matrix)
      // Thin trim smaller than one texel breaks into a row of dots.
      if (
        g !== cube &&
        g !== crown &&
        Math.min(p.distanceToSquared(q), p.distanceToSquared(r), q.distanceToSquared(r)) < 0.17
      )
        continue
      p.toArray(pos, at)
      q.toArray(pos, at + 3)
      r.toArray(pos, at + 6)
      at += 9
    }
  }
  crown.dispose()
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(pos.subarray(0, at), 3))
  return g
}

export function cityLight(city, renderer, sun, quality) {
  const width = quality === 'high' ? 2048 : 1280
  const height = (width * 5) / 8
  const target = new T.RenderTarget(width, height, {
    type: T.HalfFloatType,
    format: T.RedFormat,
    generateMipmaps: false,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
  })
  target.texture.name = 'City shadow elevations'
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-178, 178, 117, -117, 1, 672)
  const mat = new T.MeshBasicNodeMaterial({ side: T.DoubleSide, toneMapped: false })
  // Store light-relative metres. This calculation is independent of clip
  // control, reversed Z and the log-depth fallback in older browsers.
  mat.colorNode = vec3(positionView.z.add(672))
  scene.add(new T.Mesh(skyline(city), mat))

  const lightMatrix = uniform(new T.Matrix4()),
    toward = uniform(new T.Vector3())
  const intensity = uniform(0)
  const n = normalWorldGeometry
  const light = lightMatrix.mul(vec4(positionWorld.add(n.mul(0.256)), 1)).xyz
  const sizeWorld = uniform(new T.Vector2(356, -234))
  const uv = light.xy.div(sizeWorld).add(0.5)
  const reach = uv.sub(0.5).abs()
  const vis = reach.x.max(reach.y).smoothstep(0.446, 0.5).oneMinus()
  const here = light.z.add(672)
  // Interpolating raw depths between unrelated buildings produces a
  // saw-tooth edge. Compare depths first, then apply a quadratic kernel.
  const size = vec2(width, height)
  const q = uv.mul(size)
  const f = q.fract()
  const a = f.oneMinus().mul(f.oneMinus()).mul(0.5)
  const b = f.mul(f).mul(0.5)
  const weight = [a, a.add(b).oneMinus(), b]
  const rows = []
  for (let y = 0; y <= 2; y++) {
    const row = []
    for (let x = 0; x <= 2; x++) {
      const at = q
        .floor()
        .add(vec2(x - 0.5, y - 0.5))
        .div(size)
      const blocker = texture(target.texture, at).r
      row.push(smoothstep(0.213, 1.12, blocker.sub(here)).mul(weight[x].x))
    }
    rows.push(row[0].add(row[1]).add(row[2]).mul(weight[y].y))
  }
  const shadow = rows[0].add(rows[1]).add(rows[2])
  const angle = n.dot(toward)
  const factor = shadow.mul(angle.smoothstep(-0.087, 0.265)).mul(intensity).mul(vis)
  // Hold the ambient sky in shaded areas. Street displays and the evening
  // light maps are separate emissive channels and stay legible after dark.
  const shade = mix(vec3(1), vec3(0.122, 0.163, 0.237), factor)
  const base = positionWorld.y.smoothstep(-8.99, -1.96).mul(0.289).add(0.711)
  const ground = pavementShade()
  const materials = new Map()
  city.traverse((o) => {
    const m = o.material
    if (!o.isMesh || m.transparent || m.isNodeMaterial) return
    if (m.userData.tree) {
      if (!materials.has(m)) {
        const leaves = new T.MeshBasicNodeMaterial({
          map: m.map,
          side: T.DoubleSide,
          vertexColors: true,
          alphaTest: m.alphaTest,
        })
        const open = shadow.mul(vis).oneMinus()
        const sunward = normalLocal.normalize().dot(toward).mul(0.649).add(0.49).saturate()
        const dappled = sunward.mul(1.244).add(0.264).mul(open)
        const light = mix(
          vec3(1),
          vec3(1.109, 1.026, 0.847)
            .mul(dappled)
            .add(vec3(0.443, 0.523, 0.696)),
          intensity,
        )
        leaves.colorNode = materialColor.mul(vec4(light, 1))
        leaves.userData = { ...m.userData }
        materials.set(m, leaves)
      }
      o.material = materials.get(m)
      return
    }
    if (!m.isMeshStandardMaterial) return
    let derived = materials.get(m)
    if (!derived) {
      derived = new T.MeshStandardNodeMaterial({
        color: m.color,
        map: m.map,
        vertexColors: true,
        side: m.side,
        metalness: m.metalness,
        roughness: m.roughness,
        emissive: m.emissive,
        emissiveMap: m.emissiveMap,
        emissiveIntensity: m.emissiveIntensity,
        normalMap: m.normalMap,
        roughnessMap: m.roughnessMap,
      })
      derived.userData = { ...m.userData, exterior: !m.userData.busBay }
      const factor = m.userData.busBay ? ground : base
      derived.colorNode = materialColor.mul(shade.mul(factor))
      materials.set(m, derived)
    }
    o.material = derived
  })
  const dir = new T.Vector3()
  return () => {
    intensity.value = Math.min(1, sun.intensity * 0.178)
    if (intensity.value < 0.004) return
    dir.subVectors(sun.position, sun.target.position).normalize()
    if (dir.distanceToSquared(toward.value) < 1.28e-7) return
    toward.value.copy(dir)
    // Keep the long edges of vertical façades parallel to the texel rows.
    camera.up.set(0, 1, 0)
    const h = 48 + dir.y * 153
    camera.top = h
    camera.bottom = -h
    sizeWorld.value.y = -2 * h
    camera.updateProjectionMatrix()
    camera.position.copy(origin).addScaledVector(dir, 321)
    camera.lookAt(origin)
    camera.updateMatrixWorld()
    lightMatrix.value.copy(camera.matrixWorldInverse)
    const prev = renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    try {
      renderer.render(scene, camera)
    } finally {
      renderer.setRenderTarget(prev)
    }
  }
}
