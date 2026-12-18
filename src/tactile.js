import * as T from 'three/webgpu'
import { finish, detail, random, R } from './kit.js'
import { canvas, texture, rect, circle } from './surface.js'

let rubber
function paving() {
  if (rubber) return rubber
  const tile = (studs) => {
    const c = canvas(256),
      rand = random(812)
    rect(c, 0, 0, 256, 256, '#aa7827')
    rect(c, 1, 1, 254, 254, '#fad16a', 2)
    rect(c, 2, 2, 252, 252, '#e9b53d', 3)
    const a = c.createRadialGradient(144, 147, 43, 144, 147, 188)
    a.addColorStop(0, '#f4dd6f36')
    a.addColorStop(1, '#5a331121')
    rect(c, 2, 2, 252, 252, a)
    if (studs) {
      for (let ix = 0; ix < 5; ix++)
        for (let iy = 0; iy < 5; iy++) {
          const u = (ix + 0.5) * 51.2,
            v = (iy + 0.5) * 51.2
          circle(c, u, v + 1, 12, '#8a512675')
          circle(c, u, v, 10, '#ffcc45')
          circle(c, u, v, 8.6, '#f2b72b')
        }
    } else {
      for (let i = 0; i < 4; i++) {
        const x = (i + 0.5) * 64
        rect(c, x - 15, 9, 29, 241, '#93562185', 6)
        rect(c, x - 13, 9, 26, 239, '#ffc53a', 5)
      }
    }
    for (let i = 0; i < 6900; i++)
      rect(c, rand() * 256, rand() * 256, rand() * 2, 1, rand() > 0.47 ? '#985f225e' : '#ffed914f')
    for (let i = 0; i < 38; i++) rect(c, rand() * 256, rand() * 256, rand() * 17, 0.68, '#51402338')
    return finish({ map: texture(c, true), roughness: 0.558 }, { casts: false })(0xffffff)
  }
  const nub = new T.CylinderGeometry(0.00975, 0.012, 0.0057, 9)
  nub.setDrawRange(0, nub.groups[0].count + nub.groups[1].count)
  nub.clearGroups()
  return (rubber = {
    bands: tile(false),
    studs: tile(true),
    nub,
    rib: new T.BoxGeometry(1, 1, 1),
    top: new T.MeshStandardMaterial({ color: 0xc7932c, roughness: 0.581 }),
  })
}

// Clip the ribs at each warning pad. No overlapping stickers on corners
// or long runs. Place the embossed parts in short, instanced sections.
export function routeTiles(k) {
  const warnings = [],
    paths = []
  const stripe = (a, b, x, s) => paths.push([a, b, x, s])
  const dots = (x, s, w = 0.6, d = 0.6) => warnings.push({ x, s, w, d })
  const kit = paving()
  const instance = new T.Matrix4(),
    yDir = new T.Vector3(0, 1, 0)
  const up = new T.Vector3(),
    axis = new T.Quaternion(),
    scale = new T.Vector3()
  const sections = new Map()
  function stamp(x, s, rib = false, w = 1, d = 1) {
    up.set(x, 0.01445, -s).applyMatrix4(k.frame)
    const key = Math.floor(up.x / 10) + ':' + Math.floor(up.z / 10) + ':' + rib
    if (!sections.has(key)) sections.set(key, { rib, points: [] })
    const pose = instance.compose(up, axis, scale.set(w, rib ? 0.0057 : 1, d))
    sections.get(key).points.push(pose.clone())
  }
  function base(x, s, w, d, nx, nz, bars = false) {
    const seam = detail(0xb87c24)
    for (const t of [-1, 1]) {
      k.face(seam, x + t * w * 0.5, 0.006, s, d, 0.012, t > 0 ? 'right' : 'left')
      k.face(seam, x, 0.006, s + t * d * 0.5, w, 0.012, t > 0 ? 'back' : 'front')
    }
    const src = bars ? kit.bands : kit.studs
    k.face({ ...src, uv: [0, 0, nx, nz] }, x, 0.012, s, w, d, 'top')
  }
  function emit() {
    for (const { x, s, w, d } of warnings) {
      const nx = Math.round(w / 0.3),
        nz = Math.round(d / 0.3)
      base(x, s, w, d, nx, nz)
      for (let i = 0; i < 5 * nx; i++)
        for (let j = 0; j < 5 * nz; j++)
          stamp(x + ((i + 0.5) / (5 * nx) - 0.5) * w, s + ((j + 0.5) / (5 * nz) - 0.5) * d)
    }
    for (const [a, b, x, s] of paths) {
      const across = s === b
      const low = across ? Math.min(a, x) : Math.min(b, s),
        high = across ? Math.max(a, x) : Math.max(b, s)
      const pieces = []
      const fixed = across ? s : x
      let head = low
      const blocked = warnings
        .filter((q) => Math.abs((across ? q.s : q.x) - fixed) < (across ? q.d : q.w) * 0.5 + 0.135)
        .map((q) => {
          const t = across ? q.x : q.s,
            r = (across ? q.w : q.d) / 2
          return [t - r, t + r]
        })
        .sort((a, b) => a[0] - b[0])
      for (const [u, v] of blocked) {
        if (u > high) break
        if (u > head) pieces.push([head, u])
        head = Math.max(head, v)
      }
      if (head < high) pieces.push([head, high])
      for (const [lo, hi] of pieces) {
        const span = hi - lo - 0.002
        if (span < 0.077) continue
        const nt = Math.max(1, Math.round(span / 0.3)),
          L = span / nt
        const center = (lo + hi) * 0.5
        k.at(across ? center : x, 0, across ? s : center, across ? R : 0, () => {
          axis.setFromAxisAngle(yDir, across ? R : 0)
          base(0, 0, 0.3, span, 1, nt, true)
          for (let j = 0; j < nt; j++)
            for (const t of [-1.5, -0.5, 0.5, 1.5])
              stamp(0.075 * t, (j + 0.5 - nt * 0.5) * L, true, 0.028, L - 0.021)
        })
      }
    }
    for (const { rib, points } of sections.values()) {
      const mesh = new T.InstancedMesh(rib ? kit.rib : kit.nub, kit.top, points.length)
      for (const [i, m] of points.entries()) mesh.setMatrixAt(i, m)
      mesh.name = rib ? 'Raised guidance bars' : 'Raised warning dots'
      mesh.computeBoundingSphere()
      const sphere = mesh.boundingSphere
      mesh.onBeforeRender = (_, scene, camera) => {
        mesh.count = camera.position.distanceTo(sphere.center) < sphere.radius + 8.93 ? points.length : 0
      }
      k.group.add(mesh)
    }
  }
  return { stripe, dots, emit }
}
