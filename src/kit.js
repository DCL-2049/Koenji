import * as T from 'three/webgpu'

// Coordinates on the platform are in metres. The third coordinate (s) is distance
// along the tracks, increasing towards the sunset, i.e. world -Z.
export const PI = Math.PI
export const R = PI / 2
export function random(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const colors = new Map()
export function rgb(hex) {
  if (hex?.isColor) return hex
  if (!colors.has(hex)) colors.set(hex, new T.Color(hex))
  return colors.get(hex)
}

// A small collection of shared finishes. Color variation is stored in the vertices.
// This allows thousands of different parts to be submitted in a few static batches.
export function finish(opts = {}, { casts = true, receives = true, unlit = false } = {}) {
  const Mat = unlit ? T.MeshBasicMaterial : T.MeshStandardMaterial
  const m = new Mat({ vertexColors: true, ...opts })
  m.userData = { casts: casts && !unlit, receives: receives && !unlit }
  return (color = 0xffffff, tile = 0) => ({ mat: m, color, tile })
}

export const paint = finish({ roughness: 0.67, metalness: 0.085 })
export const dull = finish({ roughness: 0.95 })
export const enamel = finish({ roughness: 0.32, metalness: 0.21 })
export const steel = finish({ roughness: 0.33, metalness: 0.73 })
export const polish = finish({ roughness: 0.175, metalness: 0.8 })
export const detail = finish({ roughness: 0.57, metalness: 0.14 }, { casts: false })
export const city = finish({ roughness: 0.78, metalness: 0.05 }, { casts: false, receives: false })
export const lit = finish({}, { unlit: true })
export function glow(hex, strength) {
  return lit(rgb(hex).clone().multiplyScalar(strength))
}

const unitBox = new T.BoxGeometry()
const unitPlane = new T.PlaneGeometry()
const up = new T.Vector3(0, 1, 0)
const ident = new T.Quaternion()
const mat = new T.Matrix4()
const nmat = new T.Matrix3()
const q = new T.Quaternion()
const euler = new T.Euler()
const pos = new T.Vector3()
const dim = new T.Vector3()
const axis = new T.Vector3()
const planeDirs = {
  front: [0, 0, 0],
  back: [0, PI, 0],
  right: [0, R, 0],
  left: [0, -R, 0],
  top: [-R, 0, 0],
  bottom: [R, 0, 0],
}
function rotation(a) {
  if (a == null) return ident
  if (a.isQuaternion) return a
  if (typeof a === 'number') return q.setFromAxisAngle(up, a)
  return q.setFromEuler(euler.set(a[0], a[1], a[2], 'YXZ'))
}

// A one-chamfer box has flat panels, twelve thin highlight strips and eight
// clipped corners. Keep it indexed, with independent normals at the panel seams.
function chamferBox(w, h, d, amount) {
  const r = Math.min(w * 0.48, h * 0.48, d * 0.48, amount)
  const sizes = [w / 2, h / 2, d / 2]
  const inset = sizes.map((t) => t - r)
  const p = [],
    uv = [],
    ix = []
  function vertex(x, y, z, main) {
    const pt = [x * inset[0], y * inset[1], z * inset[2]]
    pt[main] = [x, y, z][main] * sizes[main]
    return pt
  }
  function polygon(corners) {
    const [a, b, c] = corners
    const u = new T.Vector3(...b).sub(new T.Vector3(...a))
    const v = new T.Vector3(...c).sub(new T.Vector3(...a))
    const rev = u.cross(v).dot(new T.Vector3(...a)) < 0
    const off = p.length / 3
    for (let i = 0; i < corners.length; i++) {
      p.push(...corners[i])
      uv.push(i === 1 || i === 2 ? 1 : 0, i >= 2 ? 1 : 0)
    }
    for (let i = 2; i < corners.length; i++) ix.push(off, off + i - (rev ? 0 : 1), off + i - (rev ? 1 : 0))
  }
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3,
      k = (i + 2) % 3
    function at(a, b, c, side) {
      const signs = []
      signs[i] = a
      signs[j] = b
      signs[k] = c
      return vertex(...signs, side)
    }
    for (const a of [-1, 1]) {
      polygon([at(a, -1, -1, i), at(a, 1, -1, i), at(a, 1, 1, i), at(a, -1, 1, i)])
      for (const b of [-1, 1]) {
        polygon([at(a, b, -1, i), at(a, b, 1, i), at(a, b, 1, j), at(a, b, -1, j)])
        if (i === 0)
          for (const c of [-1, 1]) {
            polygon([at(a, b, c, 0), at(a, b, c, 1), at(a, b, c, 2)])
          }
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}
const primitives = new Map()
function shape(name, create) {
  if (!primitives.has(name)) primitives.set(name, create())
  return primitives.get(name)
}

// The default bounding sphere for a whole run of railings can reach
// through two floors and a second island. Keep vertical and lateral
// bounds separate for both the eye and the sun camera.
const bounds = new T.Box3()
class StationMesh extends T.Mesh {
  intersectsFrustum(frustum) {
    if (!frustum.intersectsBox || !this.geometry.boundingBox) return super.intersectsFrustum(frustum)
    const m = this.matrixWorld.elements,
      b = this.geometry.boundingBox
    if (m[0] === 1 && m[5] === 1 && m[10] === 1) {
      bounds.min.set(b.min.x + m[12], b.min.y + m[13], b.min.z + m[14])
      bounds.max.set(b.max.x + m[12], b.max.y + m[13], b.max.z + m[14])
    } else bounds.copy(b).applyMatrix4(this.matrixWorld)
    return frustum.intersectsBox(bounds)
  }
}

class Batch {
  constructor(material) {
    this.m = material
    this.count = this.indexCount = 0
    this.v = new Float32Array(256 * 11)
    this.i = new Uint32Array(512)
    this.ranges = []
  }
  reserve(vertices, ic) {
    if ((this.count + vertices) * 11 > this.v.length) {
      const a = new Float32Array(Math.max(2 * this.v.length, (this.count + vertices) * 11))
      a.set(this.v)
      this.v = a
    }
    if (this.indexCount + ic > this.i.length) {
      const a = new Uint32Array(Math.max(2 * this.i.length, this.indexCount + ic))
      a.set(this.i)
      this.i = a
    }
  }
  append(part) {
    this.reserve(part.count, part.indexCount)
    this.v.set(part.v.subarray(0, part.count * 11), this.count * 11)
    for (const range of part.ranges) {
      range.offset += this.indexCount
      this.ranges.push(range)
    }
    for (let i = 0; i < part.indexCount; i++) this.i[this.indexCount++] = part.i[i] + this.count
    this.count += part.count
  }
  add(geo, matrix, style, w, h, d) {
    const { position, normal, uv, occlusion } = geo.attributes
    const origin = this.count
    const ic = geo.index?.count ?? position.count
    this.reserve(position.count, ic)
    const m = matrix.elements,
      n = nmat.getNormalMatrix(matrix).elements
    const col = rgb(style.color)
    const buf = this.v
    let v = origin * 11
    const tile = style.tile
    const [u0, v0, du, dv] = style.uv || [0, 0, 1, 1]
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        y = position.getY(i),
        z = position.getZ(i)
      buf[v++] = x * m[0] + y * m[4] + z * m[8] + m[12]
      buf[v++] = x * m[1] + y * m[5] + z * m[9] + m[13]
      buf[v++] = x * m[2] + y * m[6] + z * m[10] + m[14]
      const a = normal.getX(i),
        b = normal.getY(i),
        c = normal.getZ(i)
      const nx = a * n[0] + b * n[3] + c * n[6],
        ny = a * n[1] + b * n[4] + c * n[7],
        nz = a * n[2] + b * n[5] + c * n[8]
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz || 1)
      buf[v++] = nx * inv
      buf[v++] = ny * inv
      buf[v++] = nz * inv
      const shade = occlusion ? occlusion.getX(i) : 1
      buf[v++] = col.r * shade
      buf[v++] = col.g * shade
      buf[v++] = col.b * shade
      if (tile) {
        // Triplanar-style world alignment for flat surfaces, baked into UVs.
        const ax = Math.abs(nx),
          ay = Math.abs(ny),
          az = Math.abs(nz)
        buf[v] =
          (ax > az && ax > ay ? buf[v - 7] * -Math.sign(nx) : buf[v - 9] * (ay > az ? 1 : Math.sign(nz))) /
          tile
        buf[v + 1] = (ay > ax && ay > az ? -buf[v - 7] * Math.sign(ny) : buf[v - 8]) / tile
        v += 2
      } else {
        buf[v++] = u0 + du * (uv ? uv.getX(i) : 0)
        buf[v++] = v0 + dv * (uv ? uv.getY(i) : 0)
      }
    }
    const indices = geo.index?.array
    // Partition opaque triangles by physical size. Each reduced detail
    // level uses a shorter prefix of the same GPU index buffer.
    if (!this.m.transparent) {
      if (!geo.boundingBox) geo.computeBoundingBox()
      const { min, max } = geo.boundingBox
      const size = Math.max((max.x - min.x) * w, (max.y - min.y) * h, (max.z - min.z) * d)
      this.ranges.push({ offset: this.indexCount, count: ic, size })
    }
    for (let i = 0; i < ic; i++) this.i[this.indexCount++] = origin + (indices ? indices[i] : i)
    this.count += position.count
  }
  mesh() {
    const geo = new T.BufferGeometry()
    const buf = new T.InterleavedBuffer(this.v.slice(0, this.count * 11), 11)
    for (const [name, size, offset] of [
      ['position', 3, 0],
      ['normal', 3, 3],
      ['color', 3, 6],
      ['uv', 2, 9],
    ]) {
      geo.setAttribute(name, new T.InterleavedBufferAttribute(buf, size, offset))
    }
    const IndexType = this.count > 65534 ? Uint32Array : Uint16Array
    if (this.ranges.length > 1) {
      const ordered = new IndexType(this.indexCount)
      const levels = [0, 0, 0, 0, 0]
      let offset = 0
      for (const r of this.ranges.sort((a, b) => b.size - a.size)) {
        ordered.set(this.i.subarray(r.offset, r.offset + r.count), offset)
        offset += r.count
        levels[0] = offset
        if (r.size > 0.087) levels[1] = offset
        if (r.size > 0.169) levels[2] = offset
        if (r.size > 0.343) levels[3] = offset
        if (r.size > 0.621) levels[4] = offset
      }
      geo.setIndex(new T.BufferAttribute(ordered, 1))
      if (levels[4] !== levels[0]) {
        geo.userData.levels = levels
        geo.computeBoundingBox()
      }
    } else {
      geo.setIndex(new T.BufferAttribute(new IndexType(this.i.subarray(0, this.indexCount)), 1))
    }
    if (!geo.boundingBox) geo.computeBoundingBox()
    geo.computeBoundingSphere()
    const mesh = new StationMesh(geo, this.m)
    mesh.castShadow = this.m.userData.casts
    mesh.receiveShadow = this.m.userData.receives
    mesh.matrixAutoUpdate = false
    return mesh
  }
}

export class Kit {
  constructor(name, chunk = 0, splitAt = null) {
    this.group = new T.Group()
    this.group.name = name
    this.chunk = chunk
    this.splitAt = splitAt
    this.batches = new Map()
    this.frame = new T.Matrix4()
  }
  at(x, y, s, rot, fn, scale = 1) {
    const frame = this.frame
    const relative = new T.Matrix4().compose(
      pos.set(x, y, -s),
      rotation(rot),
      Array.isArray(scale) ? dim.fromArray(scale) : dim.setScalar(scale),
    )
    this.frame = new T.Matrix4().multiplyMatrices(frame, relative)
    fn()
    this.frame = frame
  }
  put(geo, p, x, y, s, w = 1, h = 1, d = 1, rot) {
    if (typeof p === 'number') p = paint(p)
    mat.compose(pos.set(x, y, -s), rotation(rot), dim.set(w, h, d)).premultiply(this.frame)
    const region = this.chunk ? Math.round(mat.elements[14] / this.chunk) : 0
    const key =
      p.mat.id * 1000 + region * 2 + (this.splitAt != null && mat.elements[12] > this.splitAt ? 1 : 0)
    let batch = this.batches.get(key)
    if (!batch) {
      batch = new Batch(p.mat)
      this.batches.set(key, batch)
    }
    batch.add(geo, mat, p, w, h, d)
  }
  box(p, x, y, s, w, h, d, bevel = 0, rot) {
    if (bevel) {
      const geo = shape([w, h, d, bevel].join(':'), () => chamferBox(w, h, d, bevel))
      this.put(geo, p, x, y, s, 1, 1, 1, rot)
    } else this.put(unitBox, p, x, y, s, w, h, d, rot)
  }
  face(p, x, y, s, w, h, side = 'front', roll = 0) {
    let a = typeof side === 'string' ? planeDirs[side] : side
    if (roll) a = [a[0], a[1], a[2] + roll]
    this.put(unitPlane, p, x, y, s, w, h, 1, a)
  }
  pipe(p, start, end, r, seg = 8, r2 = r, hollow = false) {
    const [x, y, s] = start
    axis.set(end[0] - x, end[1] - y, s - end[2])
    const len = axis.length()
    if (len < 0.00001) return
    const k = +(r2 / r).toFixed(5)
    const cyl = shape('c' + seg + '/' + k + hollow, () => new T.CylinderGeometry(k, 1, 1, seg, 1, hollow))
    q.setFromUnitVectors(up, axis.multiplyScalar(1 / len))
    this.put(cyl, p, (x + end[0]) * 0.5, (y + end[1]) * 0.5, (s + end[2]) * 0.5, r, len, r, q)
  }
  beam(p, start, end, w, d = w) {
    const [x, y, s] = start
    axis.set(end[0] - x, end[1] - y, s - end[2])
    const len = axis.length()
    q.setFromUnitVectors(up, axis.normalize())
    this.put(unitBox, p, (x + end[0]) * 0.5, (y + end[1]) * 0.5, (s + end[2]) * 0.5, w, len, d, q)
  }
  disc(p, x, y, s, radius, side = 'front', n = 24) {
    this.put(
      shape('disc' + n, () => new T.CircleGeometry(1, n)),
      p,
      x,
      y,
      s,
      radius,
      radius,
      1,
      planeDirs[side] || side,
    )
  }
  ring(p, x, y, s, radius, tube, side = 'front', n = 24, angle = 2 * PI) {
    const unit = shape(
      ['t', n, tube, radius, angle].join('/'),
      () => new T.TorusGeometry(radius, tube, 6, n, angle),
    )
    this.put(unit, p, x, y, s, 1, 1, 1, planeDirs[side] || side)
  }
  sphere(p, x, y, s, a, b = a, c = a, seg = 10) {
    const unit = shape('sphere' + seg, () => new T.SphereGeometry(1, seg, Math.max(5, seg / 2)))
    this.put(unit, p, x, y, s, a, b, c)
  }
  finish(parent) {
    // Join sparse runs of the same opaque finish. A few bolts should not
    // cost a draw per bay, while large sections still cull independently.
    // Preserve both the street split and the sorting of transparent glass.
    const runs = new Map()
    for (const [key, b] of [...this.batches].sort(([a], [b]) => a - b)) {
      if (b.m.transparent || !this.chunk) continue
      const id = 2 * b.m.id + (key & 1)
      const last = runs.get(id)
      if (last && last.indexCount + b.indexCount <= 36000) {
        last.append(b)
        this.batches.delete(key)
      } else {
        runs.set(id, b)
      }
    }
    for (const b of this.batches.values()) this.group.add(b.mesh())
    this.batches.clear()
    parent.add(this.group)
    return this.group
  }
}

export function clearPrimitives() {
  primitives.clear()
}

// Use the nearest edge of each static section, keeping every part available
// close up. Account for the train's translation in its local coordinates.
export function detailController(scene) {
  const sections = new Map()
  const local = new T.Vector3(),
    inverse = new T.Matrix4()
  scene.traverse((mesh) => {
    if (!mesh.geometry?.userData.levels) return
    const parent = mesh.parent
    if (!sections.has(parent)) {
      let root = parent
      while (root.parent && root.parent !== scene) root = root.parent
      sections.set(parent, { root, meshes: [] })
    }
    sections.get(parent).meshes.push(mesh)
  })
  const distances = { high: [34, 57, 84, 111], balanced: [17, 27, 46, 78], low: [8, 16, 32, 57] }
  return (eye, level) => {
    const [a, b, c, d] = distances[level]
    for (const [parent, { root, meshes }] of sections) {
      if (!root.visible || root.userData.offstage || !parent.visible) continue
      // Include grandparents too. The lifts, for example, translate and
      // rotate the entire cab including its subsidiary door groups.
      parent.updateWorldMatrix(true, false)
      local.copy(eye).applyMatrix4(inverse.copy(parent.matrixWorld).invert())
      for (const mesh of meshes) {
        const g = mesh.geometry,
          dist = g.boundingBox.distanceToPoint(local)
        const i = dist < a ? 0 : dist < b ? 1 : dist < c ? 2 : dist < d ? 3 : 4
        const count = g.userData.levels[i]
        mesh.visible = count !== 0
        g.setDrawRange(0, count)
      }
    }
  }
}
