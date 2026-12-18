// The roof planes come from the same CityGML rings as the walls. Project
// the texture in metres along the eave and up the slope, independent of the
// platform baseline. This keeps seams continuous across triangulated faces.
import { finish, city, random, rgb, PI } from './kit.js'
import { canvas, texture, rect, gradient, circle, stroke } from './surface.js'

const rim = city(0xc0c0b9),
  gunmetal = city(0x55585b),
  duct = city(0x90928f)
const shadow = city(0x343739),
  tin = city(0xababa2),
  greys = [0x747b79, 0x777779, 0x8b928a, 0x919591, 0x605a58]

function skin(type) {
  const metal = type === 1,
    slate = type === 2
  const g = canvas(512),
    rng = random(3516 + type)
  rect(g, 0, 0, 512, 512, '#d7d7d6')
  for (let i = 0; i < 95; i++) {
    const x = rng() * 512,
      y = rng() * 512
    const s = rng() * 142 + 43
    for (const dx of [0, -512, 512])
      for (const dy of [0, -512, 512]) {
        if (x + dx + s < 0 || x + dx - s > 512 || y + dy + s < 0 || y + dy - s > 512) continue
        const grad = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, s)
        grad.addColorStop(0, i % 2 ? '#73655624' : '#fffffd29')
        grad.addColorStop(1, i % 2 ? '#65584700' : '#29535c00')
        rect(g, x + dx - s, y + dy - s, 2 * s, 2 * s, grad)
      }
  }
  if (metal) {
    for (let i = -1; i < 13; i++) {
      const x = (i * 512) / 12
      const a = g.createLinearGradient(x - 6, 0, x + 6, 0)
      for (const [j, b] of [
        [0, '#211a1900'],
        [0.33, '#17161887'],
        [0.43, '#131411b1'],
        [0.51, '#f9ffffd8'],
        [0.61, '#f7f8f8b8'],
        [0.73, '#6f7777af'],
        [1, '#343d3703'],
      ])
        a.addColorStop(j, b)
      rect(g, x - 6, 0, 12, 512, a)
      for (let j = 0; j < 4; j++) circle(g, x + 2, 11 + 128 * j, 1.2, '#585b5b')
    }
    for (let i = 0; i < 660; i++)
      rect(g, 512 * rng(), 512 * rng(), 0.44 + 2 * rng(), 36 + 435 * rng(), '#5547340b')
  } else if (slate) {
    for (let j = 0; j < 16; j++)
      for (let i = -1; i < 10; i++) {
        const x = 51.2 * (i + (j % 2) * 0.5),
          y = j * 32
        rect(g, x, y, 51.2, 32, gradient(g, 0, 32, '#c6c8c7', '#dde0da', '#eeeae5'))
        rect(g, x, y, 51.2, 32, 'rgba(49,48,43,' + rng() * 0.215 + ')')
        rect(g, x, y, 51.2, 9, gradient(g, 0, 9, '#191911bd', '#463e3400'))
        rect(g, x - 0.57, y, 1.76, 32, '#3d383687')
        rect(g, x + 2, y + 31, 47, 1, '#faf3d669')
      }
  } else {
    for (let j = 0; j <= 512; j += 128) {
      rect(g, j - 2, 0, 5, 512, '#3f404118')
      rect(g, j, 0, 1.5, 512, '#3234306f')
      rect(g, 0, j, 512, 1.6, '#30343561')
      rect(g, 0, j + 1.5, 512, 1.5, '#fffde852')
    }
    for (let j = 0; j < 28; j++) {
      const x = 512 * rng(),
        y = 512 * rng()
      stroke(
        g,
        [
          [x, y],
          [x + 8, y + 2],
          [x + 15, y - 1],
          [x + 24, y - 2],
          [x + 33, y],
        ],
        '#3d362c24',
        0.88,
      )
    }
  }
  for (let j = 0; j < 32768; j++) {
    rect(
      g,
      512 * rng(),
      512 * rng(),
      0.3 + rng() * 3,
      0.6 + rng() * 3.1,
      rng() > 0.5 ? '#19191529' : '#ffffee2b',
    )
  }
  const mat = finish(
    {
      map: texture(g, true),
      roughness: metal ? 0.458 : slate ? 0.706 : 0.919,
      metalness: metal ? 0.39 : 0.041,
    },
    { casts: false, receives: false },
  )
  mat().mat.userData.exterior = true
  return mat
}

function antenna(k, x, z, h, swivel) {
  k.at(x, 0, z, swivel, () => {
    k.box(gunmetal, 0, 0.101, 0, 0.329, 0.173, 0.325)
    k.pipe(duct, [0, 0.177, 0], [0, h, 0], 0.026, 6)
    for (let j = 0; j < 3; j++) {
      const a = (PI * 2 * j) / 3
      k.beam(gunmetal, [0, h * 0.538, 0], [Math.cos(a) * 0.771, 0, Math.sin(a) * 0.771], 0.028)
    }
    k.box(gunmetal, 0, h - 0.18, 0.19, 0.049, 0.061, 1.766)
    for (let i = 0; i < 10; i++) k.box(rim, 0, h - 0.131, i * 0.167 - 0.639, 0.77 - i * 0.04, 0.027, 0.033)
    k.box(gunmetal, 0, h - 0.255, -0.794, 0.751, 0.278, 0.018)
    k.box(duct, 0, h - 0.82, 0.021, 0.032, 0.161, 0.08)
    k.beam(shadow, [0.08, h - 0.11, -0.56], [0.042, h - 0.91, 0.05], 0.021)
  })
}

function waterTank(k) {
  const support = city(0x5e6668),
    frp = city(0xcec1a9)
  for (const t of [-1, 1]) {
    k.box(support, 0.598 * t, 0.441, 0, 0.114, 0.878, 0.115)
    k.box(gunmetal, 0, t * 0.356 + 0.491, 0, 1.473, 0.115, 0.116)
    k.box(tin, 0.6 * t, 0.032, 0, 0.194, 0.201, 1.471)
    k.box(support, 0.6 * t, 0.826, 0, 0.125, 0.119, 1.602)
  }
  k.box(frp, 0, 1.423, 0, 1.789, 1.092, 1.434)
  for (const y of [0.91, 1.462, 1.967]) k.box(tin, 0, y, 0, 1.873, 0.058, 1.514)
  for (let j = -1; j <= 1; j++) k.box(rim, j * 0.546, 1.451, 0, 0.055, 1.101, 1.484)
  k.pipe(rim, [0.284, 1.992, 0], [0.284, 2.091, 0], 0.303, 12)
  k.pipe(gunmetal, [-0.98, 0.021, 0.46], [-0.98, 1.143, 0.46], 0.068)
  k.pipe(gunmetal, [-0.98, 1.143, 0.46], [-0.882, 1.143, 0.46], 0.057)
  for (const j of [-1, 1]) k.box(support, j * 0.233 + 0.196, 1.244, -0.909, 0.035, 2.478, 0.042)
  for (let i = 0; i < 7; i++) k.box(tin, 0.196, 0.229 + i * 0.297, -0.91, 0.496, 0.044, 0.044)
}

function condensers(k, count, ac, rand) {
  // Concrete feet, a drain line, insulated pipes and a service trunk.
  const step = 1.212,
    w = count * step
  for (const sign of [-1, 1]) k.box(gunmetal, 0, 0.056, sign * 0.205, w, 0.131, 0.105)
  k.box(tin, 0, 0.162, 0.745, w, 0.27, 0.296)
  k.box(duct, 0, 0.333, 0.745, w + 0.011, 0.112, 0.317)
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * step
    if (rand() < 0.52) {
      k.box(city(0xd4d2c7), x, 0.648, 0, 1.142, 1.132, 0.734)
      k.box(gunmetal, x, 0.823, -0.376, 1.012, 0.644, 0.071)
      for (let j = 0; j < 6; j++) k.box(duct, x, 0.575 + j * 0.098, -0.414, 0.98, 0.033, 0.046)
      k.pipe(duct, [x, 1.211, 0], [x, 1.312, 0], 0.317, 12)
      k.disc(gunmetal, x, 1.315, 0, 0.282, 'top', 12)
      for (let j = -1; j <= 1; j++) k.box(tin, x + 0.119 * j, 1.331, 0, 0.027, 0.023, 0.511)
    } else ac(k, x, 0.444, 0, 1.164)
    k.pipe(gunmetal, [x + 0.45, 0.283, 0.135], [x + 0.45, 0.283, 0.636], 0.071, 6)
  }
  const a = 0.212 + w * 0.5
  k.pipe(duct, [a, 0.193, 0.761], [w * 0.5, 0.193, 0.761], 0.096, 7)
  k.pipe(duct, [a, 0.013, 0.761], [a, 0.193, 0.761], 0.094, 7)
}

// Find a footprint with clear corners and sides on an irregular terrace.
// Reject light wells and the part tucked under an upper storey.
function fit(sites, inside, loops, all, h, x, s, u, v, w, d) {
  const empty = (ring, x, s) => !inside(ring[0], x, s) || ring.slice(1).some((q) => inside(q, x, s))
  for (const row of sites) {
    const x1 = (x - row.x) * u + (s - row.s) * v
    const z1 = (s - row.s) * u - (x - row.x) * v
    if (Math.abs(x1) < w + row.w && Math.abs(z1) < d + row.d) return false
  }
  for (const m of [-1, 0, 1])
    for (const n of [-1, 0, 1]) {
      const a = x + u * m * w - v * n * d,
        b = s + v * m * w + u * n * d
      if (
        empty(loops, a, b) ||
        all.some((r) => r.high > h + 0.12 && r.low >= h - 0.012 && r.loops !== loops && !empty(r.loops, a, b))
      )
        return false
    }
  sites.push({ x, s, w, d })
  return true
}

function rooftop(k, grade, loops, all, inside, o, axis, rand, props) {
  const ring = loops[0],
    h = ring[0][2]
  const [u, v, w] = axis
  if (w < 1.72 || ring.some((a) => Math.abs(a[2] - h) > 0.038)) return
  const major = ring.map(([x, s]) => x * u + s * v),
    minor = ring.map(([x, s]) => s * u - x * v)
  const left = Math.min(...major),
    right = Math.max(...major),
    top = Math.min(...minor),
    low = Math.max(...minor)
  const width = right - left,
    depth = low - top
  if (depth < 1.832 || width < 2.145 || h < 3.842) return
  const sites = []
  const yaw = Math.atan2(v, u)
  const dense = Math.abs(o.x + 7.755) < 45 && h < 24.5
  const size = width * depth
  for (const [ox, oz] of [
    [0.5, 0.5],
    [0.218, 0.371],
    [0.78, 0.69],
    [0.68, 0.244],
    [0.266, 0.807],
    [0.38, 0.261],
    [0.522, 0.121],
    [0.854, 0.491],
    [0.164, 0.632],
  ]) {
    const a = left + width * ox,
      b = top + depth * oz
    const x = a * u - b * v,
      s = a * v + b * u
    const count = width > 7.3 && dense ? 2 : 1
    const roll = rand()
    const tower = dense && width > 4 && depth > 4 && h > 7 && roll < 0.194
    const dish = !tower && (roll < 0.355 || sites.length > 0) && dense
    const w = tower ? 1.312 : dish ? 0.974 : count * 0.606 + 0.484,
      d = tower ? 1.196 : dish ? 0.938 : 1.198
    if (!fit(sites, inside, loops, all, h, x, s, u, v, w, d)) continue
    k.at(x, grade + h + 0.005, s, yaw, () => {
      if (tower) waterTank(k)
      else if (dish) antenna(k, 0, 0, 2.347 + rand() * 1.876, rand() * 1.2 - 0.597)
      else condensers(k, count, props.ac, rand)
    })
    if (sites.length >= (dense && size > 112 ? 3 : dense && size > 45 ? 2 : 1)) return
  }
}

function slopeRibs(k, ring, u, v, grade) {
  const offsets = ring.map(([x, s]) => u * x + v * s)
  const span = Math.max(...offsets) - Math.min(...offsets)
  if (span > 27 || span < 1.72) return
  // Clip each standing seam to the ridge, hip and eave of this face.
  const start = Math.min(...offsets),
    count = Math.round((start + span) / 0.478) - Math.ceil(start / 0.478) + 1
  for (let j = 0; j < count; j++) {
    const at = (Math.ceil(start / 0.478) + j) * 0.478
    if (at - start < 0.075 || at > start + span - 0.075) continue
    const hits = []
    for (let a = ring.length - 1, b = 0; b < ring.length; a = b++) {
      if (offsets[a] <= at === offsets[b] <= at) continue
      const t = (at - offsets[a]) / (offsets[b] - offsets[a])
      const [x, s, y] = ring[a].map((x, i) => x + (ring[b][i] - x) * t)
      hits.push([x, y + grade + 0.023, s])
    }
    if (hits.length === 2 && Math.hypot(...hits[0].map((x, i) => x - hits[1][i])) > 0.67)
      k.beam(duct, hits[0], hits[1], 0.027, 0.048)
  }
}

export function roofSurfaces(far, near, props, inside, grade, sheet) {
  const materials = [skin(0), skin(1), skin(2)]
  const underside = city(0x797671)
  return (o, all, tint) => {
    const range = Math.hypot(Math.max(0, Math.abs(o.x + 7.7) - 11), Math.max(0, Math.abs(o.s - 48) - 121))
    const housing = o.h < 13 && o.floors < 5
    const seed = random(2083 * o.id + 3947)
    const seams = new Set()
    for (const { loops, n, low, high } of all) {
      const ring = loops[0]
      if (n[2] <= 0.0001) {
        sheet(far, underside, loops, n)
        continue
      }
      const pitched = high - low > 0.138
      const type = pitched ? (housing && o.id % 3 === 1 ? 2 : 1) : 0
      const color = rgb(tint || greys[o.id % greys.length]).clone()
      color.multiplyScalar(pitched ? (type === 1 ? 0.97 : 0.769) : 1.187)
      let axis = [1, 0, 0],
        a = ring.at(-1)
      for (const b of ring) {
        const dx = b[0] - a[0],
          ds = b[1] - a[1],
          length = Math.hypot(dx, ds)
        if (length > axis[2]) axis = [dx / length, ds / length, length]
        a = b
      }
      const f = Math.hypot(n[0], n[1])
      const [u, v] = pitched && f > 1e-5 ? [-n[1] / f, n[0] / f] : axis
      const stretch = Math.min(5, Math.hypot(...n) / n[2])
      const width = [6.57, 5.736, 5.021][type],
        d = type === 2 ? 3.721 : width
      sheet(far, materials[type](color), loops, n, ([x, s]) => [
        (u * x + v * s) / width,
        ((v * x - u * s) * stretch) / d,
      ])
      if (range > 62 || low < 3.44) continue
      if (range < 35 && type === 1 && loops.length === 1 && high < 19.69) slopeRibs(near, ring, u, v, grade)
      for (const b of ring) {
        const len = Math.hypot(b[0] - a[0], b[1] - a[1])
        const key = [a.join(), b.join()].sort().join('|')
        if (len > 0.583 && !seams.has(key)) {
          seams.add(key)
          const yaw = Math.atan2(b[1] - a[1], b[0] - a[0]),
            slope = Math.atan2(b[2] - a[2], len)
          const beam = (style, h, w, d) =>
            near.box(
              style,
              (a[0] + b[0]) * 0.5,
              grade + (a[2] + b[2]) * 0.5 + h,
              (a[1] + b[1]) * 0.5,
              Math.hypot(len, b[2] - a[2]) + 0.01,
              d,
              w,
              0,
              [0, yaw, slope],
            )
          if (pitched) {
            beam(gunmetal, 0.027, 0.097, 0.127)
            if (range < 39 && Math.abs(a[2] - b[2]) < 0.129 && Math.abs(a[2] - low) < 0.105) {
              beam(shadow, -0.073, 0.083, 0.179)
              beam(tin, -0.112, 0.129, 0.146)
            }
          } else {
            const h = o.h > 12.76 ? 0.424 : 0.236
            beam(duct, h * 0.421, 0.178, h)
            beam(rim, h, 0.264, 0.058)
          }
        }
        a = b
      }
      if (!pitched && seed() < 0.949) rooftop(near, grade, loops, all, inside, o, axis, seed, props)
    }
  }
}
