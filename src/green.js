import * as T from 'three/webgpu'
import { Kit, PI, R, finish, detail, steel, glow, random } from './kit.js'
import { canvas, print, text, rect, texture, circle, stroke, EN, gradient } from './surface.js'

const lower = -0.845,
  upper = 1.117,
  platform = 0.082,
  pitch = 0.903
const trim = steel(0xbbb9b5),
  gasket = detail(0x1a2026),
  ivory = detail(0xe1e3e1),
  smoke = detail(0x46494e),
  black = detail(0x282832),
  shadow = detail(0x151621),
  satin = steel(0x7c7d7b)
const sides = [-1, 1]
const clover = () =>
  print(
    'green car clover',
    226,
    226,
    (c) => {
      rect(c, 0, 0, 226, 226, gradient(c, 0, 226, '#d4d6d3', '#bdbdb9'))
      circle(c, 113, 113, 109, '#fafcf7')
      c.translate(113, 113)
      for (let j = 0; j < 4; j++) {
        c.rotate(R)
        c.beginPath()
        c.moveTo(0, -5)
        c.lineTo(69, -74)
        c.bezierCurveTo(32, -119, -34, -117, -69, -74)
        c.closePath()
        c.fillStyle = '#46af3b'
        c.fill()
      }
    },
    0.24,
  )

// The flank of the upper deck rolls into the roof. Build it as tangent
// strips, so the glass, reveals and satin pillars share the same edge.
function bend(k, style, z0, y0, z1, y1, u, w, thickness) {
  const angle = Math.atan2(z0 - z1, y1 - y0)
  k.box(style, u, (y0 + y1) / 2, (z0 + z1) / 2, w, Math.hypot(z1 - z0, y1 - y0) + 0.001, thickness, 0, [
    angle,
    0,
    0,
  ])
}
const arc = [
  [-0.056, 1.69],
  [-0.056, 2.196],
  [-0.025, 2.399],
  [0.058, 2.591],
  [0.17, 2.732],
]
const windowPitch = pitch * 2
function panoramic(k, skin, glass) {
  for (let j = -2; j <= 2; j++) {
    const u = j * windowPitch,
      w = windowPitch - 0.13
    const a = u - w / 2,
      b = u + w / 2
    // Lower row. Thick flush gaskets around a neighbouring seat pair.
    for (const v of [a, b]) {
      k.box(gasket, v, 0.148, -0.064, 0.058, 0.965, 0.039)
      k.box(skin, v + Math.sign(v - u) * 0.069, 0.149, -0.053, 0.106, 0.956, 0.047)
      k.box(ivory, v + Math.sign(v - u) * 0.073, 0.149, 0.023, 0.129, 0.965, 0.123)
    }
    for (const v of [-0.303, 0.601]) k.box(gasket, u, v, -0.053, w, 0.053, 0.033)
    // The seat-facing surfaces are clear between the two sills.
    k.face(glass, u, 0.149, -0.048, w - 0.048, 0.871)
    for (let l = 1; l < arc.length; l++) {
      const [z0, h0] = arc[l - 1],
        [z1, h1] = arc[l]
      const angle = Math.atan2(z0 - z1, h1 - h0)
      k.face(glass, u, (h0 + h1) / 2, (z0 + z1) / 2, w - 0.03, Math.hypot(h1 - h0, z1 - z0) + 0.0006, [
        angle,
        0,
        0,
      ])
      for (const v of [a, b]) {
        const t = Math.sign(v - u)
        bend(k, skin, z0, h0, z1, h1, v + t * 0.063, 0.135, 0.066)
        // Measure the lip perpendicular to the glass, even at the roof.
        const dz = 0.021 * Math.cos(angle),
          dy = 0.021 * Math.sin(angle)
        bend(k, gasket, z0 - dz, h0 - dy, z1 - dz, h1 - dy, v, 0.052, 0.047)
        bend(k, ivory, z0 + 0.061, h0, z1 + 0.061, h1, v + t * 0.061, 0.154, 0.117)
      }
    }
    k.box(gasket, u, 1.697, -0.063, w, 0.055, 0.041)
    k.box(trim, u, 1.673, -0.049, w, 0.024, 0.049)
  }
  for (const side of sides) {
    const length = 6.811 - 2.5 * windowPitch,
      u = side * (6.811 - length / 2)
    k.box(skin, u, 0.148, -0.051, length, 0.981, 0.051)
    for (let j = 1; j < arc.length; j++) bend(k, skin, ...arc[j - 1], ...arc[j], u, length, 0.043)
  }
}

export function greenShell(k, skin, spec, number, { doorLeaf, windowPanel, glazing, carriageNo }) {
  const { line, panel } = spec,
    orange = detail(0xff9127),
    skirt = steel(0x85888b)
  k.box(skirt, 0, -0.956, 0, 2.723, 0.168, 9.766, 0.071)
  k.box(skin, 0, 3.116, 0, 1.701, 0.115, 14.621, 0.046)
  for (const t of sides) {
    k.at(t * 1.393, 0, 0, t * R, () => {
      // Sloping roof, orange belt and darker lower apron.
      bend(k, skin, 0.153, 2.712, 0.409, 2.951, 0, 13.62, 0.068)
      bend(k, skin, 0.409, 2.951, 0.603, 3.096, 0, 13.62, 0.082)
      k.box(skirt, 0, -0.624, 0.014, 9.931, 0.632, 0.17)
      k.box(skirt, 0, 0.869, -0.004, 13.626, 0.506, 0.127)
      k.box(skin, 0, 1.397, 0.002, 13.626, 0.574, 0.136)
      k.box(orange, 0, 1.322, -0.074, 13.622, 0.572, 0.019)
      k.box(trim, 0, 0.963, -0.078, 13.618, 0.016, 0.027)
      for (let j = 0; j < 3; j++) k.box(satin, 0, -0.626 - j * 0.066, -0.076, 9.82, 0.025, 0.019)
      panoramic(k, skin, glazing)
      for (const end of sides) {
        const x = end * 7.5
        const front = t === line.face
        for (const d of sides) {
          if (!front) doorLeaf(k, x, d, null)
          k.box(trim, x + d * 0.704, 1.116, -0.06, 0.056, 2.135, 0.055)
          k.box(gasket, x + d * 0.681, 1.116, -0.084, 0.029, 2.081, 0.025)
          k.box(trim, x + d * 0.704, 1.122, 0.131, 0.06, 2.132, 0.073)
        }
        k.box(trim, x, 0.048, -0.035, 1.377, 0.065, 0.304)
        for (let j = 0; j < 4; j++) k.box(black, x, 0.081, -0.128 + j * 0.024, 1.36, 0.003, 0.008)
        k.box(trim, x, 2.166, 0.01, 1.415, 0.065, 0.264)
        k.box(gasket, x, 2.131, -0.057, 1.39, 0.026, 0.049)
        k.box(skin, end * 8.334, 2.383, 0, 3.056, 0.389, 0.143)
        k.box(orange, end * 8.334, 2.396, -0.081, 3.052, 0.133, 0.021)
        k.box(skin, end * 9.03, 0.533, -0.066, 1.698, 1.004, 0.02)
        k.box(skirt, end * 9.03, 0.239, -0.08, 1.694, 0.381, 0.016)
        k.box(orange, end * 9.03, 0.725, -0.08, 1.694, 0.413, 0.017)
        k.box(skin, end * 9.03, 2.087, -0.069, 1.698, 0.208, 0.013)
        k.box(skin, end * 8.491, 1.53, -0.067, 0.62, 1.009, 0.023)
        k.box(skin, end * 9.712, 1.53, -0.067, 0.333, 1.009, 0.023)
        k.at(0, 0, -0.052, 0, () => windowPanel(k, end * 9.179, 1.523, 0.81, 1.043, false))
        k.face(carriageNo(number), x - end * 0.826, 1.869, -0.107, 0.159, 0.214)
        k.face(clover(), x - end * 1.131, 1.925, -0.105, 0.368, 0.368)
        k.box(gasket, x - end * 2.236, 2.18, -0.074, 1.229, 0.221, 0.044)
        k.face(panel, x - end * 2.236, 2.18, -0.101, 1.179, 0.199)
      }
    })
    k.box(skirt, 0, -0.088, t * 8.17, 2.803, 0.287, 3.43)
    k.box(skirt, 0, -0.944, t * 5.701, 2.719, 0.14, 1.596)
    k.box(skin, 0, 2.605, t * 8.35, 2.771, 0.237, 3.061, 0.071)
    k.box(satin, 0, 2.815, t * 8.182, 2.513, 0.289, 3.093, 0.073)
    k.box(skirt, 0, 3.008, t * 7.268, 2.016, 0.164, 1.023, 0.066)
    for (let i = 0; i < 11; i++) k.box(gasket, 0, 2.967, t * (7.903 + i * 0.133), 1.83, 0.021, 0.063)
  }
}

// Variable sections make the wings and eased edges of each seat. Positive Z
// is the side a passenger is facing. The table is attached to the hard back.
function cushion(rings, expo = 0.42) {
  const g = new T.BufferGeometry(),
    p = [],
    ix = [],
    uv = [],
    ao = [],
    div = 24
  const f = (x) => Math.sign(x) * Math.abs(x) ** expo
  rings.forEach(([y, w, z, depth, curve = 0], i) => {
    for (let j = 0; j <= div; j++) {
      const a = (j * 2 * PI) / div,
        d = f(Math.sin(a))
      p.push(w * d, y, z + depth * f(Math.cos(a)) + curve * d * d)
      uv.push(j / div, i / (rings.length - 1))
      const seam = Math.max(0.57, 1.0 - 0.485 * Math.pow(Math.abs(d), 4))
      const lift = Math.max(0, Math.min(1, (y - 0.346) * 1.264))
      ao.push(seam * (0.41 + 0.67 * lift) * (i === 0 ? 0.54 : 1))
      if (i && j) {
        const k = i * (div + 1) + j
        ix.push(k - div - 2, k - div - 1, k, k, k - 1, k - div - 2)
      }
    }
  })
  for (let j = 2; j < div; j++) {
    const k = (rings.length - 1) * (div + 1)
    ix.push(0, j, j - 1, k, k + j - 1, k + j)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('occlusion', new T.Float32BufferAttribute(ao, 1))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}
function tooling() {
  const c = canvas(512),
    rng = random(7526)
  rect(c, 0, 0, 512, 512, '#dddce5')
  for (let j = 0; j < 4200; j++) {
    const x = rng() * 512,
      y = rng() * 512
    stroke(
      c,
      [
        [x, y],
        [x + 28 * rng(), y - 14],
        [x + 12, y - 19],
      ],
      ['#ffffff36', '#8d67ae26', '#73445933', '#fff4bb48', '#65439140'][j % 5],
      rng() * 11,
    )
  }
  for (let j = 0; j < 43000; j++)
    rect(c, rng() * 512, rng() * 512, 1.1, 3.8, j % 2 ? '#ffffff87' : '#170f1930')
  const fabric = finish({ map: texture(c, true), roughness: 0.95 }, { casts: false })
  return {
    cloth: fabric(0x883466, 0.419),
    tweed: fabric(0xb7c3cf, 0.277),
    napkin: fabric(0xfffffe, 0.094),
    rug: fabric(0x99473e, 0.342),
    bottom: cushion([
      [0.338, 0.196, -0.01, 0.161],
      [0.364, 0.218, 0.01, 0.202],
      [0.41, 0.225, 0.025, 0.234],
      [0.45, 0.225, 0.036, 0.229],
      [0.484, 0.217, 0.031, 0.204],
      [0.488, 0.178, 0.032, 0.186],
    ]),
    lumbar: cushion([
      [0.423, 0.201, -0.156, 0.065],
      [0.512, 0.223, -0.166, 0.08],
      [0.599, 0.218, -0.16, 0.065, 0.021],
      [0.697, 0.208, -0.169, 0.051, 0.027],
      [0.718, 0.197, -0.181, 0.051, 0.026],
    ]),
    back: cushion([
      [0.701, 0.211, -0.18, 0.057, 0.016],
      [0.762, 0.217, -0.202, 0.061, 0.024],
      [1, 0.228, -0.241, 0.059, 0.037],
      [1.119, 0.232, -0.25, 0.068, 0.036],
      [1.162, 0.22, -0.256, 0.063, 0.024],
      [1.183, 0.19, -0.254, 0.049, 0.021],
      [1.185, 0.155, -0.254, 0.042, 0.016],
    ]),
    head: cushion([
      [0.969, 0.132, -0.177, 0.007, 0.022],
      [1.06, 0.14, -0.174, 0.014, 0.02],
      [1.15, 0.141, -0.187, 0.012, 0.015],
      [1.182, 0.14, -0.228, 0.036, 0.007],
      [1.194, 0.136, -0.244, 0.04, 0.008],
    ]),
    base: cushion([
      [0.22, 0.145, -0.14, 0.04],
      [0.385, 0.202, -0.21, 0.056],
      [0.639, 0.205, -0.231, 0.049],
      [1.014, 0.214, -0.287, 0.044],
      [1.124, 0.208, -0.308, 0.03],
      [1.135, 0.184, -0.307, 0.02],
    ]),
  }
}
const seam = detail(0x878a8c),
  wool = detail(0x48444b),
  plastic = detail(0xaba6a2)
const label = () =>
  print(
    'carriage • table',
    282,
    113,
    (c) => {
      rect(c, 0, 0, 282, 113, '#282c33')
      rect(c, 0, 0, 282, 8, '#439f65')
      text(c, 'グリーン車をご利用のお客さまへ', 141, 31, 15, '#ffffff', 670, 258)
      text(c, 'Suica を読取部にタッチしてください', 141, 64, 14, '#cae8d6', 500, 242)
      text(c, 'Touch your IC card to the reader above.', 141, 91, 12, '#c4c5c8', 510, 263, EN)
    },
    0.24,
  )
function chair(k, d, m, x, z, direction) {
  const yaw = direction > 0 ? PI : 0
  const group = (kit, fn) => kit.at(x, 0, z, yaw, fn)
  group(k, () => {
    k.put(m.base, wool, 0, 0, 0)
    k.put(m.bottom, m.cloth, 0, 0, 0)
    k.put(m.lumbar, m.cloth, 0, 0, 0)
    k.put(m.back, m.tweed, 0, 0, 0)
    k.put(m.head, m.napkin, 0, 0, 0)
    k.box(black, 0, 0.311, 0.013, 0.417, 0.086, 0.375, 0.025)
    k.box(plastic, 0, 0.811, 0.329, 0.362, 0.261, 0.024, 0.011, [0.107, 0, 0])
  })
  group(d, () => {
    d.box(black, 0, 0.971, 0.346, 0.058, 0.04, 0.025, 0.008)
    d.box(smoke, 0, 0.973, 0.361, 0.078, 0.019, 0.012, 0.004)
    d.face(label(), 0, 0.831, 0.346, 0.242, 0.096, [-0.111, PI, 0])
    d.box(black, 0, 0.536, 0.291, 0.318, 0.19, 0.051, 0.011)
    for (let j = -6; j <= 6; j++) d.box(wool, j * 0.021, 0.548, 0.32, 0.008, 0.144, 0.005)
    for (let j = 0; j < 6; j++) d.box(wool, 0, 0.491 + j * 0.023, 0.321, 0.305, 0.006, 0.004)
    d.box(satin, 0, 0.627, 0.319, 0.321, 0.014, 0.013)
    for (const a of sides) {
      d.box(seam, a * 0.168, 0.697, 0.323, 0.025, 0.04, 0.019)
      d.box(wool, a * 0.133, 0.319, 0.013, 0.019, 0.029, 0.377)
    }
  })
}
const rowSticker = (n, a) =>
  print(
    'green row ' + n + ' ' + a,
    320,
    81,
    (c) => {
      rect(c, 0, 0, 320, 81, '#c9c6c2')
      text(
        c,
        n + (a ? 'A' : 'D') + '   窓側　通路側   ' + n + (a ? 'B' : 'C'),
        160,
        36,
        34,
        '#192434',
        700,
        302,
      )
    },
    0.24,
  )
const reader = () =>
  print(
    'green touch',
    176,
    201,
    (c) => {
      rect(c, 0, 0, 176, 201, '#28292b')
      circle(c, 88, 82, 63, '#232828', '#93d6ac', 6)
      rect(c, 50, 56, 74, 49, '#c4dfd1', 6)
      text(c, 'IC', 86, 80, 36, '#436a58', 810, 63, EN)
      text(c, 'タッチ', 88, 174, 22, '#fbfbfd', 700, 150)
    },
    0.24,
  )
function row(k, fine, m, j, up, dir) {
  const z = (j - 4) * pitch
  for (const t of sides) {
    const xc = 0.811 * t
    k.box(black, xc, 0.155, z, 0.159, 0.293, 0.408)
    k.box(smoke, xc, 0.219, z, 0.84, 0.11, 0.164)
    for (const side of sides) chair(k, fine, m, xc + (side * 0.489) / 2, z, dir)
    for (const q of [-1, 0, 1]) {
      const x = xc + q * 0.49
      k.box(black, x, 0.634, z, 0.052, 0.075, 0.46, 0.018)
      fine.box(seam, x, 0.598, z, 0.041, 0.014, 0.439)
      fine.beam(smoke, [x, 0.343, z - 0.097 * dir], [x, 0.607, z + 0.024 * dir], 0.041, 0.108)
      fine.disc(
        trim,
        x + (q === -t ? -t : t) * 0.028,
        0.58,
        z - 0.181 * dir,
        0.017,
        t < 0 ? 'right' : 'left',
        12,
      )
    }
    const tagY = up ? 1.549 : 1.625
    fine.at(t * (up ? 1.055 : 1.285), tagY, z, -t * R, () => {
      fine.face(rowSticker(j + (up ? 11 : 1), t < 0), 0, 0, -0.01, 0.244, 0.061)
    })
    for (const q of [-1, 1]) {
      const x = t * (0.74 + q * 0.107)
      const y = up ? 1.704 : 1.741
      fine.box(smoke, x, y, z, 0.093, 0.027, 0.119, 0.009)
      fine.face(reader(), x, y - 0.015, z, 0.082, 0.099, 'bottom')
      fine.disc(glow(0xff3518, 2.9), x, y - 0.016, z + 0.074, 0.009, 'bottom', 8)
    }
  }
}

const stairsPanel = (up) =>
  print(
    'green deck ' + up,
    336,
    126,
    (c) => {
      rect(c, 0, 0, 336, 126, '#1f242b')
      rect(c, 0, 0, 11, 126, '#56aa35')
      text(c, up ? '↗' : '↘', 64, 51, 65, '#e6f4ce', 700)
      text(c, up ? '2 階席' : '1 階席', 211, 38, 48, '#f8f8ee', 760)
      text(c, up ? 'Upper deck' : 'Lower deck', 212, 91, 32, '#ecede8', 540, 213, EN)
    },
    0.24,
  )
function passage(k, fine, m, sign) {
  const mid = sign * 5.6,
    z = sign * 4.746
  k.box(smoke, 0, 0.032, 8.127 * sign, 2.702, 0.099, 3.39)
  k.box(detail(0x606164), 0, platform, 8.1 * sign, 2.681, 0.004, 3.32)
  k.box(black, 0, 2.538, 6.693 * sign, 2.678, 0.09, 0.333)
  k.box(ivory, 0, 2.46, 8.234 * sign, 2.628, 0.11, 3.138)
  k.box(glow(0xfffcf7, 2.31), 0, 2.399, 8.226 * sign, 0.542, 0.025, 1.744)
  k.box(ivory, 0, 2.957, mid, 1.085, 0.124, 2.273)
  k.box(smoke, 0, 0.976, mid, 0.083, 3.687, 1.775, 0.027)
  k.box(trim, 0, 1.104, sign * 6.501, 0.085, 2.141, 0.04, 0.012)
  for (const t of sides) {
    k.box(t < 0 ? ivory : detail(0xdad7d4), t * 1.289, 1.039, mid, 0.143, 3.72, 1.868)
    k.box(ivory, t * 1.298, 1.24, sign * 6.637, 0.114, 2.312, 0.387)
    k.box(ivory, t * 1.298, 2.291, sign * 7.521, 0.114, 0.27, 1.39)
    for (const q of [8.52, 9.675])
      k.box(ivory, t * 1.298, 1.225, sign * q, 0.114, 2.344, q < 9 ? 0.681 : 0.278)
    k.box(ivory, t * 1.298, 0.517, sign * 9.18, 0.114, 0.889, 0.827)
    k.box(ivory, t * 1.298, 2.215, sign * 9.18, 0.114, 0.46, 0.827)
    k.box(gasket, t * 1.303, 1.026, sign * 9.188, 0.123, 0.091, 0.851)
    k.box(detail(0xffba13), t * 1.164, 0.086, sign * 7.503, 0.19, 0.004, 1.37)
    for (let j = 0; j < 7; j++)
      fine.box(smoke, t * 1.173, 0.089, sign * (6.917 + j * 0.194), 0.139, 0.003, 0.009)
    const level = t < 0 ? lower : upper
    const off = t * 0.639
    // On the other floor this is a complete bulkhead. It prevents a
    // sightline between a high-back seat and the underside of the stairs.
    k.box(smoke, -off, level + 0.961, z, 1.263, 1.935, 0.055, 0.016)
    k.face(
      stairsPanel(t > 0),
      -off,
      level + 1.335,
      z - sign * 0.033,
      0.407,
      0.154,
      sign > 0 ? 'front' : 'back',
    )
    for (let i = 0; i < 6; i++) {
      const u = (i + 0.5) / 6
      const a = sign * (6.44 - u * 1.68)
      const levelY = platform + ((level - platform) * (i + 1)) / 6
      k.box(black, off, levelY - 0.113, a, 1.156, 0.207, 0.288)
      k.box(detail(0x544c49), off, levelY - 0.018, a, 1.141, 0.036, 0.28)
      k.box(detail(0xe5b646), off, levelY + 0.002, a + sign * t * 0.112, 1.131, 0.005, 0.032)
      fine.box(trim, off, levelY - 0.012, a + sign * t * 0.139, 1.128, 0.027, 0.008)
      fine.box(
        glow(0xf4e9c6, 1.66),
        off + t * 0.444,
        levelY - 0.091,
        a + sign * t * 0.145,
        0.103,
        0.017,
        0.007,
      )
    }
    for (const a of [0.101, 1.112]) {
      const l = t * a
      const rail = [
        [l, level + 0.744, sign * 4.704],
        [l, level + 0.875, sign * 4.73],
        [l, platform + 0.875, sign * 6.462],
        [l, platform + 0.747, sign * 6.502],
      ]
      for (let i = 1; i < 4; i++) {
        k.pipe(trim, rail[i - 1], rail[i], 0.021, 10)
        k.sphere(trim, ...rail[i], 0.021)
      }
      for (const i of [0, 3])
        fine.pipe(trim, rail[i], [t * (a < 0.4 ? 0.034 : 1.26), rail[i][1], rail[i][2]], 0.017, 8)
    }
    k.box(smoke, off, 2.283, sign * 6.476, 1.192, 0.354, 0.194, 0.022)
    k.face(stairsPanel(t > 0), off, 2.257, sign * 6.578, 0.493, 0.185, sign > 0 ? 'back' : 'front')
  }
}
function deck(k, fine, m, up, dir) {
  const h = up ? 1.901 : 1.865,
    carpet = up ? m.rug : detail(0x342f32)
  k.box(smoke, 0, -0.059, 0, 2.684, 0.117, 9.512)
  k.box(detail(0x544644), 0, -0.001, 0, 2.666, 0.006, 9.479)
  k.box(carpet, 0, 0.0035, 0, 0.618, 0.006, 9.449)
  k.box(ivory, 0, h, 0, 1.076, 0.055, 9.508)
  for (const t of sides) {
    k.box(black, t * 0.833, 0.007, 0, 0.993, 0.009, 8.206)
    k.box(up ? satin : detail(0xf1c83e), t * 0.319, 0.007, 0, 0.02, 0.008, 8.219)
    k.box(black, t * 1.327, 0.258, 0, 0.067, 0.503, 9.586)
    k.box(trim, t * 1.319, 0.042, 0, 0.078, 0.033, 9.515)
    k.box(ivory, t * 1.321, 0.54, 0, 0.11, 0.08, 9.467)
    k.box(black, t * 1.297, 0.49, 0, 0.106, 0.069, 9.453)
    k.box(
      ivory,
      t * (up ? 1.145 : 1.338),
      up ? 1.642 : 1.685,
      0,
      up ? 0.187 : 0.099,
      up ? 0.232 : 0.387,
      9.594,
      0.013,
    )
    k.box(ivory, t * 0.818, h - 0.096, 0, 0.657, 0.091, 9.495, 0.012, [0, 0, -t * 0.235])
    k.box(satin, t * 0.517, h - 0.061, 0, 0.218, 0.065, 9.521, 0.01, [0, 0, -t * 0.13])
    for (let j = -2; j <= 2; j++) {
      const z = 1.893 * j
      k.box(glow(0xfffdf4, 2.36), t * 0.512, h - 0.103, z, 0.167, 0.034, 1.849, 0.012, [0, 0, -t * 0.13])
      fine.box(smoke, t * 0.347, h - 0.037, z, 0.069, 0.025, 1.182)
      for (let l = -8; l <= 8; l++) fine.box(ivory, t * 0.347, h - 0.049, z + l * 0.067, 0.076, 0.013, 0.022)
    }
    for (let j = -4; j <= 4; j++) {
      const v = pitch * j
      fine.box(seam, t * 0.803, h - 0.169, v, 0.43, 0.016, 0.029)
      fine.box(satin, t * (up ? 1.053 : 1.285), up ? 1.555 : 1.63, v + 0.334, 0.022, 0.114, 0.126)
      for (let q = -2; q <= 2; q++)
        fine.box(
          black,
          t * (up ? 1.04 : 1.272),
          (up ? 1.555 : 1.63) + 0.017 * q,
          v + 0.334,
          0.008,
          0.009,
          0.101,
        )
    }
  }
  for (let i = 0; i < 9; i++) row(k, fine, m, i, up, dir)
}
let tools
export function greenInterior(direction) {
  const k = new Kit('二階建て · Green Car'),
    d = new Kit('Seat hardware and stair lights')
  const m = (tools ??= tooling())
  for (const t of sides) {
    const y = t > 0 ? upper : lower
    k.at(0, y, 0, 0, () => d.at(0, y, 0, 0, () => deck(k, d, m, t > 0, direction)))
    passage(k, d, m, t)
  }
  const group = new T.Group()
  for (const kit of [k, d])
    for (const o of kit.finish(group).children) {
      o.castShadow = false
      delete o.geometry.userData.levels
    }
  return group
}
