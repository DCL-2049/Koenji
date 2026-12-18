import * as T from 'three/webgpu'
import { Kit, PI, R, city, finish, glow } from './kit.js'
import { print, text, rect, stroke, circle, EN } from './surface.js'
import { headlights } from './streetLight.js'
import { behindParapet, busAt, routes, STREET_Y, WHEEL_RADIUS, FLEET } from './road.js'

// Coach coordinates: nose at -x, doors on -s, tyres on y=0.
// No shadow-map invalidation for vehicles in the streets below the railway.
const opt = { casts: false, receives: false }
const coach = finish({ metalness: 0.19, roughness: 0.366 }, opt)
coach().mat.userData.busBay = true
const metal = finish({ metalness: 0.67, roughness: 0.332 }, opt)
const glass = finish(
  {
    color: 0x7799ae,
    roughness: 0.118,
    metalness: 0.4,
    transparent: true,
    opacity: 0.41,
    depthWrite: false,
    envMapIntensity: 1.84,
    side: T.DoubleSide,
  },
  opt,
)()
const rubber = city(0x19191d),
  dark = coach(0x24252a),
  shade = city(0x393b40)
const cabin = finish({ roughness: 0.637, metalness: 0.052 }, opt)
cabin().mat.userData.busCabin = true
const rim = metal(0xb3b0aa),
  steel = metal(0x6c7178),
  post = cabin(0xf39639)
const white = coach(0xf6f2e9),
  amber = glow(0xff9139, 0.88),
  red = glow(0xff2711, 0.66)
const warm = glow(0xffecd3, 1.57),
  beam = glow(0xffefbe, 3.15)
const light = finish({ roughness: 0.91, emissive: 0xffe6bc, emissiveIntensity: 0 }, opt)()
light.mat.userData.windowLight = 0.075
const front = -2.72,
  rear = 3.1
const entry = -4.324,
  exit = 0.055

function decals(line, through) {
  const north = line.side > 0
  const destination = through ? '高円寺駅' : line.to
  const road = through ? 'Koenji Station' : line.en
  const color = north ? '#bc1e37' : '#243d88'
  return {
    led: print(
      'street led ' + line.route + road,
      630,
      139,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#111315')
        const color = '#ffb449'
        c.lineWidth = 4
        c.strokeStyle = '#ffa341'
        c.strokeRect(11, 11, 152, 116)
        text(c, line.route, 87, 74, 74, color, 780, 137)
        text(c, destination, 394, 54, 76, '#ffce75', 740, 422)
        text(c, road.toUpperCase(), 394, 113, 24, '#ffc769', 670, 415, EN)
        for (let x = 1; x < w; x += 5) rect(c, x, 3, 1, h, '#120f1570')
        for (let y = 0; y < h; y += 5) rect(c, 0, y, w, 1, '#120f1570')
      },
      -2.14,
    ),
    name: print(
      'bus company ' + line.side,
      432,
      112,
      (c, w, h) => {
        rect(c, 0, 0, w, h, north ? '#ebeae1' : '#263b83')
        text(c, north ? '関 東 バ ス' : 'KEIO   BUS', w / 2, h / 2, 72, north ? '#242b35' : '#fff', 770, 400)
      },
      0.095,
    ),
    plate: print(
      'bus plate ' + line.side + through,
      228,
      120,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#175142')
        text(c, north ? '練馬 200' : '杉並 200', 114, 29, 27, '#faf6df', 610)
        text(
          c,
          north ? (through ? 'か 21-68' : 'か 17-46') : through ? 'か 14-27' : 'か •• 51',
          114,
          81,
          49,
          '#fcfaf3',
          710,
          202,
        )
      },
      0.095,
    ),
    step: print(
      'bus low floor',
      432,
      72,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#e9e8e2')
        text(c, 'ノンステップバス', w / 2, h / 2, 45, '#24497c', 720, 420)
      },
      0.095,
    ),
    access: print(
      'bus seating',
      100,
      105,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#1467ad')
        circle(c, 41, 66, 27, null, 'white', 7)
        circle(c, 39, 15, 10, 'white')
        stroke(
          c,
          [
            [39, 29],
            [45, 55],
            [70, 55],
            [79, 81],
            [90, 77],
          ],
          'white',
          8,
        )
        rect(c, 43, 35, 23, 7, 'white')
      },
      -0.81,
    ),
    mark: print(
      'bus nose ' + line.side,
      413,
      134,
      (c, w, h) => {
        rect(c, 0, 0, w, h, north ? '#eee9dc' : color)
        if (north) {
          for (let j = 0; j < 6; j++) rect(c, j * 18, 13 + j * 18, w - j * 36, 13, j < 3 ? '#284d83' : color)
          circle(c, w / 2, 65, 55, '#f5f4df')
          circle(c, w / 2, 65, 43, color)
          circle(c, w / 2, 65, 26, null, 'white', 5)
          circle(c, w / 2, 65, 11, '#f6f0db')
        } else text(c, 'KEIO   BUS', w / 2, h / 2, 61, 'white', 810, 350, EN)
      },
      0.095,
    ),
    card: print(
      'bus boarding',
      270,
      90,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#f1efe7')
        rect(c, 0, 0, 90, 90, '#8cba39')
        text(c, 'IC', 45, 45, 48, '#fff', 830, 82, EN)
        text(c, '入口', 185, 45, 55, '#30343a', 805)
      },
      0.095,
    ),
  }
}

function wheelset(bus) {
  const k = new Kit('Axle')
  const tyre = coach(0x222125)
  for (const side of [-1, 1]) {
    const face = side < 0 ? 'front' : 'back'
    k.pipe(tyre, [0, 0, side * 0.843], [0, 0, side * 1.188], WHEEL_RADIUS, 28)
    k.ring(tyre, 0, 0, side * 1.178, 0.385, 0.041, face, 28)
    k.disc(dark, 0, 0, side * 1.195, 0.324, face)
    k.ring(rim, 0, 0, side * 1.199, 0.288, 0.021, face)
    k.disc(steel, 0, 0, side * 1.201, 0.267, face)
    k.disc(rim, 0, 0, side * 1.208, 0.153, face)
    k.disc(shade, 0, 0, side * 1.217, 0.072, face)
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4,
        u = Math.cos(a),
        v = Math.sin(a)
      k.disc(rubber, u * 0.211, v * 0.211, side * 1.21, 0.034, face, 8)
      k.disc(dark, u * 0.106, v * 0.106, side * 1.218, 0.016, face, 7)
    }
  }
  const axle = k.finish(bus)
  axle.name = 'Front axle'
  axle.position.set(front, WHEEL_RADIUS, 0)
  const second = axle.clone()
  second.name = 'Rear axle'
  second.position.x = rear
  bus.add(second)
}

function interior(k, north) {
  const upholstery = cabin(north ? 0x366387 : 0x337671)
  k.box(cabin(0x6e757a), 0.04, 0.306, 0, 9.94, 0.133, 2.272)
  k.box(rubber, 0.38, 0.229, 0, 8.63, 0.093, 1.65)
  k.box(light, 0, 2.621, 0, 9.912, 0.046, 2.211)
  for (const t of [-1, 1]) {
    // Split ceiling lights low enough to read through the clerestory.
    for (const x of [-3.46, -1.02, 1.42, 3.86]) {
      k.box(cabin(0x8a8880), x, 2.543, t * 0.636, 2.109, 0.132, 0.174, 0.028)
      k.box(warm, x, 2.464, t * 0.636, 2.022, 0.039, 0.12, 0.014)
    }
    k.pipe(post, [-4.135, 2.135, t * 0.743], [4.619, 2.135, t * 0.743], 0.022, 8)
    for (let j = 0; j < 9; j++) {
      const x = -3.543 + j * 0.95 + (t < 0 && j === 5 ? 0.205 : 0)
      if (j % 3 === 0) k.pipe(post, [x, 0.374, t * 0.743], [x, 2.601, t * 0.743], 0.024)
      k.box(dark, x + 0.344, 2.032, t * 0.743, 0.034, 0.192, 0.022)
      k.ring(cabin(0xeae9df), x + 0.344, 1.887, t * 0.743, 0.067, 0.012, t < 0 ? 'front' : 'back', 9)
      if ((t < 0 && Math.abs(x) < 0.71) || x < -3.31) continue
      const level = x > 2 || x < -1.94 ? 1.03 : 0.802
      k.box(steel, x, (0.36 + level) / 2, t * 0.814, 0.109, level - 0.36, 0.181)
      k.box(cabin(0x666860), x + 0.068, level - 0.077, t * 0.823, 0.382, 0.064, 0.39, 0.012)
      k.box(upholstery, x, level, t * 0.822, 0.446, 0.104, 0.548, 0.036)
      k.box(upholstery, x + 0.194, level + 0.331, t * 0.822, 0.113, 0.665, 0.551, 0.049, [0, 0, -0.086])
      k.box(cabin(0xe7e4db), x + 0.215, level + 0.622, t * 0.822, 0.129, 0.067, 0.542, 0.025)
    }
    for (const x of [front, rear]) k.box(shade, x, 0.614, t * 0.884, 1.18, 0.632, 0.537, 0.108)
  }
  k.box(dark, -4.732, 1.104, 0.411, 0.472, 0.124, 1.376, 0.042)
  k.box(steel, -4.064, 1.013, 0.231, 0.067, 1.343, 1.698)
  k.ring(dark, -4.409, 1.349, 0.617, 0.213, 0.025, [-1, 0, R], 15)
  k.box(rubber, -3.814, 1.242, 0.636, 0.162, 0.795, 0.496, 0.059)
  k.pipe(post, [-3.62, 0.361, -0.43], [-3.62, 2.604, -0.43], 0.023)
  k.pipe(post, [0.664, 0.364, -0.58], [0.664, 2.59, -0.58], 0.023)
}

function doors(parent) {
  // A wide front leaf folds back beside the driver. The two narrower
  // leaves of the midship exit retract in opposite directions.
  for (const [name, x, w] of [
    ['Front L', entry - 0.261, 0.518],
    ['Front R', entry + 0.261, 0.518],
    ['Exit L', exit - 0.306, 0.608],
    ['Exit R', exit + 0.306, 0.608],
  ]) {
    const k = new Kit(name)
    for (const side of [-1, 1]) {
      k.box(dark, side * (w / 2 - 0.024), 1.413, 0, 0.048, 2.134, 0.071)
      k.box(dark, 0, 1.413 + side * 1.013, 0, w - 0.096, 0.108, 0.069)
    }
    k.box(dark, 0, 1.166, 0.001, w - 0.087, 0.035, 0.054)
    k.face(glass, 0, 1.414, 0, w - 0.09, 1.925)
    k.pipe(post, [w * 0.253, 0.758, 0.069], [w * 0.253, 1.553, 0.069], 0.017)
    k.box(white, 0, 1.5, -0.046, w * 0.746, 0.056, 0.016)
    k.box(metal(0xb7af9f), 0, 0.37, -0.04, w - 0.056, 0.045, 0.034)
    const panel = k.finish(parent)
    panel.position.set(x, 0, 1.162)
  }
}

// Build the body out of open window frames and wheel arches. There is no
// solid backing behind the glass or the passages visible from the curb.
function flanks(k, north, accent, base, trim, art) {
  for (const sign of [-1, 1]) {
    const curb = sign < 0
    k.at(0, 0, 0, curb ? 0 : PI, () => {
      const a = -sign
      const longSide = (m, x0, x1, y, width, h, depth) =>
        k.box(m, (a * (x0 + x1)) / 2, y, -depth, x1 - x0, h, width)
      const section = (x0, x1, axle) => {
        const panel = (l, r, paint) => {
          longSide(paint, l, r, 0.622, 0.089, 0.742, 1.137)
          longSide(trim, l + 0.005, r - 0.005, 0.336, 0.016, 0.067, 1.192)
          longSide(rim, l + 0.002, r - 0.002, 0.496, 0.012, 0.025, 1.186)
          for (const x of [l + 0.072, r - 0.072]) k.box(steel, a * x, 0.663, -1.188, 0.012, 0.483, 0.014)
        }
        if (axle == null) panel(x0, x1, accent)
        else {
          panel(x0, axle - 0.536, north && axle === front ? base : accent)
          panel(axle + 0.536, x1, north && axle === rear ? base : accent)
          // Surround the tyre with sheet metal above a semicircular opening.
          for (let j = -8; j <= 8; j++) {
            const u = j * 0.063
            const bottom = WHEEL_RADIUS + Math.sqrt(0.53 * 0.53 - u * u)
            k.box(
              axle === front ? base : accent,
              a * (axle + u),
              (bottom + 1) / 2,
              -1.135,
              0.063,
              1 - bottom,
              0.076,
            )
          }
          k.ring(dark, a * axle, WHEEL_RADIUS, -1.175, 0.513, 0.036, 'front', 22, PI)
          for (const t of [-1, 1]) k.box(dark, a * axle + t * 0.514, 0.358, -1.164, 0.06, 0.185, 0.076)
        }
        longSide(base, x0, x1, 1.1, 0.113, 0.214, 1.128)
        longSide(north ? coach(0x265374) : accent, x0, x1, 1.181, 0.022, 0.032, 1.196)
        longSide(trim, x0, x1, 1.066, 0.022, 0.048, 1.196)
        longSide(dark, x0 - 0.004, x1 + 0.004, 1.236, 0.108, 0.066, 1.133)
        longSide(dark, x0 - 0.002, x1 + 0.002, 2.566, 0.113, 0.108, 1.134)
        const count = Math.round((x1 - x0) / 1.414),
          span = (x1 - x0) / count
        for (let i = 0; i < count; i++) {
          const x = a * (x0 + (i + 0.5) * span)
          k.face(glass, x, 1.893, -1.157, span - 0.046, 1.264)
          k.box(dark, x, 2.147, -1.181, span - 0.037, 0.036, 0.044)
          if (i) k.box(dark, a * (x0 + i * span), 1.903, -1.16, 0.063, 1.264, 0.081)
          k.box(rim, x - 0.267, 2.181, -1.192, 0.102, 0.025, 0.034)
        }
      }
      if (curb) {
        section(-3.764, -0.604, front)
        section(0.715, 5.004, rear)
        for (const [x, w] of [
          [entry, 1.104],
          [exit, 1.321],
        ]) {
          k.box(shade, x, 0.318, -1.126, w, 0.083, 0.218)
          k.box(rim, x, 0.365, -1.173, w - 0.024, 0.026, 0.177)
          k.box(x === entry ? base : accent, x, 2.557, -1.143, w, 0.155, 0.082)
          for (const t of [-1, 1]) k.box(dark, x + (t * w) / 2, 1.401, -1.158, 0.061, 2.164, 0.088)
        }
        k.box(white, -4.951, 1.481, -1.134, 0.143, 2.334, 0.089)
        k.box(dark, -3.034, 2.23, -1.186, 1.392, 0.517, 0.061)
        k.face(art.led, -3.034, 2.234, -1.222, 1.323, 0.333)
        k.face(art.card, -3.312, 1.118, -1.215, 0.744, 0.233)
        k.face(art.access, -2.788, 1.103, -1.216, 0.223, 0.224)
      } else {
        section(-4.983, -0.132, front)
        section(-0.132, 5.004, rear)
        for (const x of [-4.944, -0.132]) k.box(dark, x, 1.883, -1.147, 0.111, 1.294, 0.093)
        k.face(art.step, 0.51, 0.788, -1.193, 1.528, 0.231)
      }
      longSide(base, -5.017, 5.007, 2.699, 0.117, 0.179, 1.123)
      longSide(accent, -4.978, 4.964, 2.701, 0.027, 0.099, 1.19)
      for (let i = 0; i < 10; i++) k.box(dark, a * 4.466, 0.57 + i * 0.042, -1.192, 0.794, 0.022, 0.016)
      k.box(base, a * 4.958, 1.925, -1.129, 0.136, 1.451, 0.102)
      k.box(rim, a * 4.87, 1.916, -1.183, 0.043, 1.324, 0.035)
      k.face(art.name, a * 4.251, 1.09, -1.223, 1.312, 0.329)
      for (const x of [-3.54, -1.767, 1.965, 3.836])
        k.box(amber, a * x, 0.437, -1.206, 0.136, 0.058, 0.018, 0.008)
      for (const x of [-3.98, -2.17, 0.41, 3.66, 4.696])
        k.box(white, a * x, 2.699, -1.211, 0.305, 0.102, 0.016)
    })
  }
}

function ends(k, north, base, accent, art) {
  // Front destination, windscreen, wiper arms, mirrors on stalks.
  k.box(base, -4.954, 0.801, 0, 0.156, 0.605, 2.327, 0.061)
  k.box(dark, -4.982, 0.409, 0, 0.213, 0.395, 2.389, 0.069)
  k.box(dark, -4.952, 2.566, 0, 0.133, 0.417, 2.322, 0.058)
  k.face(art.led, -5.024, 2.561, 0, 1.644, 0.347, 'left')
  k.face(art.access, -5.026, 2.572, 0.979, 0.242, 0.255, 'left')
  k.face(glass, -4.987, 1.707, 0, 2.223, 1.364, 'left')
  k.box(dark, -4.995, 1.087, 0, 0.079, 0.063, 2.224)
  k.face(art.mark, -5.037, 0.865, 0, 1.065, 0.349, 'left')
  k.face(art.step, -5.04, 0.717, -0.74, 0.628, 0.115, 'left')
  k.face(art.plate, -5.094, 0.396, 0, 0.519, 0.251, 'left')
  for (const t of [-1, 1]) {
    k.box(dark, -4.987, 1.717, t * 1.112, 0.094, 1.371, 0.091)
    k.box(dark, -5.088, 0.451, t * 0.865, 0.081, 0.241, 0.52, 0.034)
    k.box(beam, -5.133, 0.472, t * 0.876, 0.021, 0.113, 0.255, 0.009)
    k.box(amber, -5.116, 0.483, t * 1.071, 0.036, 0.098, 0.062)
    k.box(warm, -5.094, 0.297, t * 0.763, 0.029, 0.05, 0.109)
    k.pipe(rubber, [-5.04, 1.103, t * 0.785], [-5.04, 1.47, t * 0.187], 0.015, 7)
    k.pipe(dark, [-5.059, 1.27, t * 0.481], [-5.059, 1.77, -t * 0.152], 0.019, 7)
    k.pipe(rim, [-4.805, 2.637, t * 1.138], [-5.244, 2.585, t * 1.407], 0.027)
    k.pipe(rim, [-5.244, 2.585, t * 1.407], [-5.244, 2.213, t * 1.407], 0.026)
    k.box(base, -5.249, 2.19, t * 1.381, 0.113, 0.335, 0.196, 0.048)
    k.box(steel, -5.188, 2.189, t * 1.381, 0.019, 0.297, 0.167, 0.009)
    k.disc(base, -5.258, 2.482, t * 1.164, 0.136, 'left', 12)
  }

  // Rear hatch, lights, grille and registration plate.
  k.box(base, 4.943, 1.512, 0, 0.157, 2.471, 2.359, 0.058)
  k.box(north ? dark : accent, 5.012, 0.352, 0, 0.147, 0.242, 2.337, 0.059)
  k.box(north ? dark : accent, 5.024, 2.145, 0, 0.053, 1.036, 2.118, 0.021)
  k.box(steel, 5.046, 2.29, 0, 0.024, 0.672, 1.881)
  k.face(art.led, 5.067, 2.316, 0, 1.52, 0.321, 'right')
  k.face(art.name, 5.06, 1.797, 0, 1.168, 0.29, 'right')
  k.face(art.plate, 5.029, 0.807, 0, 0.468, 0.228, 'right')
  k.face(art.access, 5.028, 0.854, 0.686, 0.255, 0.25, 'right')
  for (const t of [-1, 1]) {
    k.box(shade, 5.022, 0.916, t * 1.016, 0.042, 0.826, 0.168, 0.02)
    for (let j = 0; j < 4; j++)
      k.disc(j === 3 ? amber : j === 1 ? rim : red, 5.049, 0.644 + j * 0.185, t * 1.019, 0.061, 'right', 12)
    for (let j = 0; j < 4; j++) k.box(dark, 5.023, 1.17 + j * 0.061, t * 0.332, 0.025, 0.033, 0.537)
  }
}

function buildBus(line, through, surface) {
  const north = line.side > 0
  const bus = new T.Group()
  bus.name = (north ? 'North' : 'South') + (through ? ' inbound' : ' curbside')
  const k = new Kit('Coach')
  const base = coach(north ? 0xf0ebdb : 0xfbf9f2)
  const accent = coach(north ? 0xb21a32 : 0x213979)
  const trim = coach(north ? 0xe9e7e0 : 0xd6aa66)
  const art = decals(line, through)
  surface.contact(k, 0, 0, 9.761, 2.144, 0.019)
  for (const x of [front, rear]) for (const t of [-1, 1]) surface.contact(k, x, t * 1.024, 0.789, 0.49, 0.023)
  k.box(base, 0, 2.74, 0, 10.053, 0.296, 2.388, 0.12)
  k.box(white, 1.64, 2.993, 0, 3.067, 0.32, 1.583, 0.106)
  for (const x of [0.93, 2.346]) {
    k.disc(shade, x, 3.159, 0, 0.562, 'top')
    for (let j = -4; j <= 4; j++) k.box(rim, x + j * 0.106, 3.17, 0, 0.036, 0.026, 1.02)
  }
  for (const t of [-1, 1])
    for (let j = 0; j < 17; j++) k.box(steel, 1.97 + j * 0.051, 2.99, t * 0.793, 0.026, 0.136, 0.018)
  ends(k, north, base, accent, art)
  flanks(k, north, accent, base, trim, art)
  k.finish(bus)
  const seats = new Kit('Saloon')
  interior(seats, north)
  seats.finish(bus)
  doors(bus)
  wheelset(bus)
  if (!through) {
    const stop = new Kit('Stop lamps')
    const brake = glow(0xff1710, 3.7)
    for (const t of [-1, 1]) stop.disc(brake, 5.056, 1.014, t * 1.019, 0.062, 'right', 12)
    stop.box(brake, 5.071, 2.021, 0, 0.021, 0.043, 0.729)
    stop.finish(bus)
  }
  return bus
}

function vehicle(bus, line, through, slot) {
  const child = (name) => bus.getObjectByName(name)
  const frontAxle = child('Front axle'),
    rearAxle = child('Rear axle')
  const left = child('Exit L'),
    right = child('Exit R')
  const foldA = child('Front L'),
    foldB = child('Front R')
  const brake = child('Stop lamps'),
    seats = child('Saloon')
  return (seconds, eye, visible) => {
    const state = busAt(line, through, slot, seconds)
    const { x, s, yaw, doors, distance } = state
    bus.position.set(x, STREET_Y, -s)
    const d = bus.position.distanceToSquared(eye)
    // A hidden coach can still throw headlight beams onto an open road.
    bus.rotation.y = yaw
    bus.userData.inRange = visible && d < 165 ** 2
    bus.visible = bus.userData.inRange && !behindParapet(eye, line.side, x, yaw)
    if (!bus.visible) return false
    seats.visible = d < 68 ** 2
    frontAxle.rotation.z = rearAxle.rotation.z = distance / WHEEL_RADIUS
    if (brake) {
      brake.visible = state.braking
      const angle = doors * 1.413
      const dx = 0.261 * Math.cos(angle)
      foldA.position.x = entry - 0.522 + dx
      foldB.position.x = entry - 0.522 + 3 * dx
      foldA.position.z = foldB.position.z = 1.162 - 0.261 * Math.sin(angle)
      foldA.rotation.y = angle
      foldB.rotation.y = -angle
      left.position.x = exit - 0.306 - doors * 0.622
      right.position.x = exit + 0.306 + doors * 0.622
      left.position.z = right.position.z = 1.162 - 0.128 * Math.min(1, doors * 5)
    }
    return d < 39 ** 2
  }
}

export function buildBuses(scene, surface) {
  const street = new T.Group()
  street.name = 'Street buses'
  // Omit the moving coaches from the static platform reflection.
  street.visible = false
  scene.add(street)
  const vehicles = []
  for (const line of routes)
    for (const through of [false, true]) {
      const model = buildBus(line, through, surface)
      for (let i = 0; i < FLEET; i++) {
        const bus = i ? model.clone() : model
        street.add(bus)
        vehicles.push(vehicle(bus, line, through, i))
      }
    }
  return (seconds, eye, visible, night = 0) => {
    street.visible = visible
    let nearby = false
    if (visible) for (const move of vehicles) if (move(seconds, eye, visible)) nearby = true
    headlights(street, seconds, night)
    return nearby
  }
}
