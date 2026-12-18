import * as T from 'three/webgpu'
import { PI, R, finish, city, random } from './kit.js'
import { canvas, texture, rect, gradient, stroke, text, circle } from './surface.js'
import { PLAZA, LOCAL, DEPTH } from './layout.js'
import { stripPoint, STREET_Y, LANE_WIDTH, routes } from './road.js'
import { grade, sheet } from './district.js'

const asphaltY = STREET_Y
const curb = city(0x99979a)
const rand = random(5411)
const pearl = city(0xe3dfd4)
function paving(cross) {
  const c = canvas(768)
  const rows = cross ? 12 : 24,
    columns = cross ? 12 : 12
  const w = 768 / columns,
    h = 768 / rows
  rect(c, 0, 0, 768, 768, '#484342')
  for (let j = 0; j < rows; j++)
    for (let i = -1; i < columns; i++) {
      const x = w * (i + (!cross && j % 2 ? 0.5 : 0)),
        y = h * j
      const v = rand() * 31 + (cross ? 169 : 125)
      const q = cross ? [v, v - 3, v - 7] : rand() > 0.23 ? [v + 13, v - 13, v - 25] : [v, v, v - 3]
      rect(c, x + 1, y + 1, w - 1.29, h - 1.23, 'rgb(' + q.join(',') + ')')
      rect(c, x + 2, y + 1, w - 3, 0.871, '#fffeca45')
    }
  for (let i = 0; i < 91721; i++) {
    rect(c, rand() * 768, rand() * 768, rand() * 3, 1 + rand(), rand() > 0.5 ? '#33302149' : '#fef0cf38')
  }
  const mat = finish({ map: texture(c, true), roughness: 0.884 }, { casts: false })
  mat().mat.userData.busBay = true
  return mat(cross ? 0xaba99d : 0xd7d6cc, cross ? 3.6 : 2.59)
}

function roadPaint() {
  // The tire wear and the lane lines share one continuous, curved surface.
  // This also keeps thin white lines stable at long viewing distances.
  const g = canvas(896, 2048)
  rect(g, 0, 0, 896, 2048, '#393a3e')
  for (const x of [236, 660]) {
    for (const a of [-1, 1]) {
      const grad = g.createLinearGradient(x + a * 104 - 81, 0, x + a * 104 + 81, 0)
      grad.addColorStop(0, '#29272900')
      grad.addColorStop(0.5, '#201e235f')
      grad.addColorStop(1, '#29272900')
      rect(g, x + a * 104 - 81, 0, 162, 2048, grad)
      for (let i = 0; i < 35; i++) rect(g, x + a * 104 + rand() * 97 - 48, 0, rand() * 9, 2048, '#2423280a')
    }
    g.save()
    g.translate(x, 1059)
    g.rotate(x < 448 ? 0 : PI)
    stroke(
      g,
      [
        [0, 132],
        [0, -114],
      ],
      '#d3d2c7',
      18,
    )
    stroke(
      g,
      [
        [-44, 4],
        [0, -148],
        [44, 4],
        [0, -34],
      ],
      '#d3d2c7',
      6,
      true,
    )
    rect(g, -13, -79, 26, 65, '#d3d2c7')
    g.restore()
  }
  for (let j = 0; j < 2; j++) rect(g, 442, j * 1024 + 67, 12, 487, '#cdccc2')
  for (const x of [42, 839]) rect(g, x, 0, 14, 2048, '#cecfc9')
  for (let j = 0; j < 20; j++) {
    const y = rand() * 1959,
      x = rand() * 883
    stroke(
      g,
      [
        [x, y],
        [x + rand() * 51, y + 63],
        [x - 21, y + 138],
        [x - 5, y + 205],
        [x + 21, y + 253],
      ],
      '#1c1d211f',
      2,
    )
  }
  for (let j = 0; j < 5; j++) {
    const x = j % 2 ? 806 : 87,
      y = j * 389 + 88
    circle(g, x, y, 27, '#464444', '#222126', 2)
    circle(g, x, y, 19, '#313132', '#605f5f', 2)
    for (let i = -2; i <= 2; i++) rect(g, x - 9, y + i * 5, 18, 1.7, '#272626')
  }
  const pix = g.getImageData(0, 0, 896, 2048)
  const p = pix.data
  for (let i = 0; i < p.length; i += 4) {
    const grain = (rand() - 0.5) * 43 + (rand() > 0.972 ? rand() * 94 : 0)
    const fleck = p[i] > 148 && rand() < 0.13 ? -96 : 0
    for (let j = 0; j < 3; j++) p[i + j] += grain + fleck
  }
  g.putImageData(pix, 0, 0)
  const mat = finish({ map: texture(g, true), roughness: 0.916 }, { casts: false })
  mat().mat.userData.busBay = true
  return mat()
}

const inset = 2.38
const back = LANE_WIDTH + inset
function lanes(k, mat, side, start, end) {
  const v = [],
    uv = [],
    indices = []
  let distance = 0,
    a
  for (let i = 0; i <= (end - start) * 2; i++) {
    const u = start + i * 0.5
    const b = stripPoint(side, u, LANE_WIDTH * 0.5)
    if (a) distance += Math.hypot(b.x - a.x, b.s - a.s)
    a = b
    for (const d of [-inset, back]) {
      const p = stripPoint(side, u, d)
      v.push(p.x, 0, -p.s)
      uv.push(side > 0 ? Number(d > 0) : Number(d < 0), distance / 20.48)
    }
    if (!i) continue
    const j = 2 * i - 2
    if (side > 0) indices.push(j, j + 1, j + 2, j + 2, j + 1, j + 3)
    else indices.push(j, j + 2, j + 1, j + 2, j + 3, j + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  k.put(g, mat, 0, asphaltY, 0)
}
function slab(k, style, points, y = -DEPTH) {
  sheet(k, style, [points.map((p) => [p[0], p[1], y - grade])], [0, 0, 1])
}
function curbStone(k, points, y = -DEPTH) {
  let a = points[0]
  for (const b of points.slice(1)) {
    const dx = b[0] - a[0],
      ds = b[1] - a[1]
    const l = Math.hypot(dx, ds)
    if (l < 0.04) continue
    k.box(
      curb,
      (a[0] + b[0]) / 2,
      y - 0.09,
      (a[1] + b[1]) / 2,
      l + 0.007,
      0.187,
      0.199,
      0,
      Math.atan2(ds, dx),
    )
    a = b
  }
}
function walkways(k, side, brick, stone) {
  const north = side > 0
  const u0 = north ? -17 : -5,
    u1 = north ? 51 : 56
  const edge = []
  for (let u = u0; u <= u1; u++) {
    const { x, s } = stripPoint(side, u, -inset)
    edge.push([x, s])
  }
  const junction = (north ? 0 : LOCAL) + side * 12.969
  const lip = north ? 20.898 : junction
  const last = edge.at(-1)
  const path = north
    ? [
        ...edge,
        [20.51, 48.732],
        [20.51, 46.3],
        [13.821, 46.3],
        [13.821, 6.311],
        [junction, 6.311],
        [junction, -2.569],
        [13.814, -2.569],
        [13.814, -11.8],
        [16, -13.67],
      ]
    : [
        ...edge,
        [-31.473, last[1]],
        [-24.14, 49.716],
        [-24.14, 6.311],
        [junction, 6.311],
        [junction, -2.569],
        [-24.14, -2.569],
        [-24.14, -5.26],
        [-33.7, -5.26],
      ]
  slab(k, brick, path, -DEPTH - 0.008)
  curbStone(k, edge)
  // The interior approach is a flush band of granite with a tactile lead-in.
  const far = north ? 20.898 : -31.325
  if (!north) {
    const w = Math.abs(far - junction)
    const x = (junction + far) * 0.5
    k.face(stone, x, -DEPTH, 1.871, w, 8.874, 'top')
    for (let i = -2; i <= 2; i++) k.face(city(0x797a75), x, -DEPTH + 0.004, 1.874 + 1.86 * i, w, 0.303, 'top')
  }
  const guide = north ? 22.456 : -32.653
  const l = Math.abs(guide - lip)
  for (let i = -2; i <= 2; i++)
    k.face(
      city(i % 2 ? 0xd0a330 : 0xe4b636),
      (lip + guide) * 0.5,
      -DEPTH + 0.012,
      PLAZA + 0.06 * i,
      l,
      0.06,
      'top',
    )
  const v0 = north ? -8.379 : -2.765,
    v1 = north ? 37.696 : 43.36
  k.face(city(0xd8ab34), guide, -DEPTH + 0.009, (v0 + v1) * 0.5, 0.304, v1 - v0, 'top')
  const stop = north ? 6.517 : 10.991
  const toe = side * (north ? 24.556 : 34.711)
  k.face(city(0xe4b334), (guide + toe) * 0.5, -DEPTH + 0.011, stop, Math.abs(toe - guide), 0.302, 'top')
  for (const s of [PLAZA, stop]) k.face(city(0xf3c04b), guide, -DEPTH + 0.014, s, 0.584, 0.592, 'top')
  k.face(city(0xe3ad3c), toe, -DEPTH + 0.012, stop, 0.377, 1.474, 'top')
  for (let j = 0; j < 8; j++) {
    const u = north ? 33.855 : 33.448
    const p = stripPoint(side, u, j * 1.134 - 1.795)
    k.face(pearl, p.x, asphaltY + 0.009, p.s, 0.538, 3.845, 'top')
  }
  // A second crossing where the through road runs away from the station.
  const u = north ? 68 : 77
  for (let j = 0; j < 8; j++) {
    const p = stripPoint(side, u, j * 1.128 - 1.782)
    k.face(pearl, p.x, asphaltY + 0.009, p.s, 4.058, 0.518, 'top', north ? -0.057 : 0)
  }
}

// These returns follow the bus path even where it reverses around the taxi
// rank. Keep the walk and the roadway separate meshes to preserve the curb.
function returns(k, side, brick, stone) {
  const north = side > 0
  const point = (u, d) => {
    const { x, s } = stripPoint(side, u, d)
    return [x, s]
  }
  const edge = (a, b, offset) => {
    const points = []
    for (let u = a; u <= b; u++) points.push(point(u, offset))
    return points
  }
  const paving = (a, b, lip, far, material) => {
    const curb = edge(a, b, lip)
    const path = Array.isArray(far) ? far : edge(a, b, far).reverse()
    slab(k, material, [...curb, ...path], -DEPTH - 0.007)
    curbStone(k, curb)
  }
  if (north) {
    paving(
      51,
      96,
      -inset,
      [
        [71.761, 38.684],
        [72.297, 43.919],
        [68.08, 51.58],
        [59.355, 59.5],
        [48.443, 62.116],
        [40.236, 61.57],
        [35.941, 59.983],
        [24.83, 54.557],
        [21.907, 53.367],
        [20.51, 48.732],
      ],
      brick,
    )
    // Sidewalk under the tracks, and the angled shop row across the loop.
    const row = [
      [10.491, 81.812],
      [20.542, 78.254],
      [34.623, 71.449],
      [45, 66.859],
      [51.6, 65.277],
      [59.7, 62.384],
      [69.565, 57.615],
    ]
    const rowRear = [
      [76.19, 59.16],
      [62.221, 66.141],
      [45.595, 73.314],
      [27.478, 81.31],
      [10.491, 86],
    ]
    slab(k, stone, [...row, ...rowRear], -DEPTH - 0.016)
    curbStone(k, row, -DEPTH - 0.012)
    const arcade = [
      [20.51, 46.475],
      [20.51, 48.732],
      [21.907, 53.367],
      [21.971, 64.738],
      [20.401, 67.624],
      [20.204, 70.828],
      [16.292, 74.45],
      [10.297, 76.469],
      [8.829, 76.511],
      [8.829, 46.475],
    ]
    slab(k, stone, arcade, -DEPTH - 0.012)
    curbStone(k, arcade.slice(2, 8), -DEPTH - 0.009)
    for (let j = 0; j < 7; j++) {
      // Cross the service road at the arcade.
      k.face(pearl, 22.406 + j * 0.414, asphaltY - 0.011, 69.71 + j * 0.876, 3.216, 0.438, 'top', -0.434)
    }
    const hatch = [...edge(50, 81, back + 0.122), [55.49, 43.356], [48.005, 42.68], [38.237, 43.918]]
    slab(k, city(0x454548), hatch, asphaltY - 0.007)
    for (let j = 0; j <= 11; j++) {
      const x = 40.688 + j * 1.196,
        l = 5.372 - ((x - 47) * 0.192) ** 2
      k.face(pearl, x, asphaltY + 0.013, 43.003 + 0.435 * l, 0.163, l, 'top', 0.437)
    }
    for (let i = 0; i <= 16; i++) {
      const [x, s] = point(54 + i * 1.648, back + 0.528)
      k.face(pearl, x, asphaltY + 0.008, s, 1.114, 0.124, 'top', (67.067 - 54 - i * 1.648) / 20)
    }
  } else {
    paving(
      56,
      246,
      -inset,
      [
        [-233.425, 66.785],
        [-162.173, 66.33],
        [-141.425, 65.464],
        [-73.012, 65.047],
        [-51.137, 65.122],
        [-40.413, 63.576],
        [-31.473, point(56, -inset)[1]],
      ],
      brick,
    )
    paving(
      82,
      246,
      back,
      [
        [-233.425, 48.639],
        [-164.3, 47.667],
        [-141.425, 46.139],
        [-77.246, 44.269],
        [-73.412, 44.226],
        [-71.642, 45.753],
        [-69.433, 48.074],
      ],
      stone,
    )
    // Crossings at the two surveyed side-road openings. The offset
    // lane and paving edges use the same path as the bus front axles.
    for (const x of [-157.941, -212.543]) {
      for (let i = 0; i < 9; i++) k.face(pearl, x, asphaltY + 0.009, 51.71 + 0.972 * i, 3.731, 0.413, 'top')
      for (const t of [-1, 1])
        k.face(pearl, x + t * 4.667, asphaltY + 0.009, 55.56 - t * 2.151, 0.285, 3.756, 'top')
    }
    const corner = [
      [-73.295, 25.414],
      [-70.488, 25.5],
      [-70.5, 42.418],
      [-69.13, 45.811],
      [-69.391, 47.826],
      [-71.67, 45.681],
      [-73.437, 44.14],
      [-74.365, 43.24],
    ]
    slab(k, brick, corner, -DEPTH - 0.009)
    curbStone(k, corner.slice(1, 5))
    // Setback on the exit from the taxi queue. Leave a dropped curb for
    // the diagonally aligned pedestrian crossing by the island.
    for (let j = 0; j < 7; j++) {
      k.face(pearl, -69.016 + j * 1.021, asphaltY + 0.009, 45.467 + j * 0.628, 0.503, 3.328, 'top', 0.553)
    }
  }
  for (const d of [-1, 1]) {
    const [x, s] = point((north ? 68 : 77) + d * 4.623 * side, LANE_WIDTH / 2 + d * 1.923)
    k.face(pearl, x, asphaltY + 0.008, s, 0.396, 3.748, 'top', north ? -0.047 - d * 0.229 : 0)
  }
}

function rotary(k, side, stone) {
  const north = side > 0
  const road = city(0x494a50)
  const x = north ? 49.267 : -58.339,
    z = north ? 16.719 : 24.077
  // Inner taxi circulation and loading lane.
  k.face(road, x, asphaltY - 0.021, z, north ? 28.598 : 28.122, north ? 60.777 : 42.971, 'top')
  for (const t of [-1, 1]) {
    const offset = north ? 10.551 : 11.872
    for (let i = -3; i <= 3; i++)
      k.face(pearl, x + offset * t, asphaltY + 0.013, z + i * 5.55, 0.133, 2.691, 'top')
    for (let j = 0; j < 3; j++) {
      const s = z - 10 + j * 10
      const xx = x + (offset - 1.577) * t
      k.face(pearl, xx, asphaltY + 0.011, s, 2.796, 0.077, 'top')
      k.face(pearl, xx - 1.417 * t, asphaltY + 0.011, s + 4.989, 0.079, 9.976, 'top')
    }
  }
  const r = north ? 8.93 : 6.157
  const rz = north ? 12.993 : 10.804
  const path = []
  for (const t of [-1, 1])
    for (let j = 0; j <= 12; j++) {
      const a = PI * (j / 12 + (t < 0 ? 1 : 0))
      path.push([x + Math.cos(a) * r, z + t * rz + Math.sin(a) * r * 0.91])
    }
  path.push(path[0])
  slab(k, stone, path.slice(0, -1))
  curbStone(k, path)
  for (const t of [-1, 1]) {
    // Pale bollards with reflector rings.
    for (let j = -3; j <= 3; j++) {
      const px = x + t * (r - 0.474),
        s = z + 3.57 * j
      k.pipe(curb, [px, -DEPTH, s], [px, -DEPTH + 0.681, s], 0.159, 9, 0.106)
      k.pipe(pearl, [px, -DEPTH + 0.461, s], [px, -DEPTH + 0.56, s], 0.133)
    }
  }
  return { x, z, r, rz }
}

export function pavedPlazas(k) {
  const road = roadPaint(),
    brick = paving(false),
    stone = paving(true)
  for (const { side } of routes) {
    lanes(k, road, side, side < 0 ? -191 : -264, side < 0 ? 302 : 272)
    walkways(k, side, brick, stone)
    rotary(k, side, stone)
    returns(k, side, brick, stone)
  }
}
