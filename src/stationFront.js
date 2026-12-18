import { PI, R, city, detail, glow, random } from './kit.js'
import { rect, text, gradient, print, EN } from './surface.js'
import { placard, posters } from './shops.js'
import { LOCAL, DEPTH, PLAZA } from './layout.js'
import { lightPool } from './streetLight.js'

// The north entrance is an arcade under the nine-storey Hotel Mets.
// The platform side is a much plainer elevation, with high strip windows
// and a blank service wall at track height. Distances here are from 1F.
const iron = city(0x595958),
  silver = city(0xb5b4ae),
  trim = city(0x898680)
const black = city(0x212327),
  dark = city(0x3a3736)
const ice = glow(0xfffee7, 2.8)
const faces = [-1, 1]
const northEnd = 20.53,
  southEnd = 10.517,
  c = (northEnd + southEnd) * 0.5
const bays = [-11.8, -6.21, -2.552, 6.362, 14.508, 22.751, 31.593, 39.572, 46.359]
const a = bays[0],
  b = bays.at(-1),
  length = b - a,
  centre = (a + b) / 2
const frames = [
  ['JR  高円寺駅', 'Kōenji Station', '#eaeaea', '#167047'],
  ['JR-EAST', 'H O T E L    M E T S', '#eceae8', '#34363a'],
  ['Denny’s', 'デニーズ　２F', '#f6eed9', '#bf2515'],
  ['高円寺駅前交番', 'POLICE', '#172638', '#ffffff'],
]
function storeySign(k, i, x, y, z, w, h) {
  k.box(trim, x, y, z, w + 0.078, h + 0.079, 0.157)
  const label = print(
    'north portico' + i,
    648,
    168,
    (g, w, h) => {
      const [name, sub, base, ink] = frames[i]
      rect(g, 0, 0, w, h, gradient(g, 0, h, base, '#ffffff77', base))
      rect(g, 0, 0, w, h, base)
      text(g, name, w * 0.5, 59, 89, ink, 810, 567, i === 1 || i === 2 ? EN : undefined)
      text(g, sub, w * 0.5, 130, i === 1 ? 37 : 39, ink, 650, 510)
    },
    i === 0 ? 0.32 : 0.18,
  )
  k.face(label, x, y, z - 0.091, w, h)
}

// Dark inner reveal, a shallow sill below the pane, a pencil strip of
// reflected sky on the aluminum surround. The geometry stays behind the
// masonry piers even in oblique views along track four.
function casement(k, pane, x, y, w, h, rand, office = false, frost = false) {
  k.box(iron, x, y, 0.077, w + 0.1, h + 0.095, 0.215)
  k.box(black, x, y, -0.037, w + 0.02, h + 0.018, 0.043)
  k.face(
    frost ? city(0xabb1ad) : pane(Math.floor(rand() * 15), office, office ? 0xe3edf7 : 0xdde5f0),
    x,
    y,
    -0.064,
    w,
    h,
  )
  for (const t of faces) {
    k.box(silver, x + t * (w * 0.5 + 0.014), y, -0.073, 0.04, h + 0.073, 0.055)
    k.box(t < 0 ? trim : silver, x, y + t * (h * 0.5 + 0.027), -0.062, w + 0.064, 0.054, 0.084)
  }
  k.box(silver, x, y - 0.5 * h - 0.052, -0.071, w + 0.113, 0.037, 0.177)
}

function rooms(k, tile, pane, side, rand) {
  const base = tile(side > 0 ? 0xdccdb9 : 0xe0dac9, 2.504)
  const face = side > 0 ? northEnd : southEnd
  const cols =
    side > 0
      ? [0.044, 0.114, 0.237, 0.305, 0.374, 0.445, 0.516, 0.591, 0.714, 0.781, 0.863, 0.928]
      : [0.054, 0.122, 0.33, 0.407, 0.486, 0.562, 0.638, 0.854, 0.926]
  k.at(face, 0, 0, side * R, () => {
    const m = side * centre
    k.box(base, m, 22.809, 0.416, length, 20.922, 0.832)
    for (let j = 0; j < 6; j++) {
      const y = 14.202 + j * 3.221
      k.box(silver, m, y - 1.426, -0.028, length, 0.057, 0.073)
      k.box(trim, m, y - 1.378, -0.02, length, 0.023, 0.049)
      for (const z of cols) {
        if (side > 0 && !j && z > 0.66 && z < 0.84) continue
        const x = (a + z * length) * side
        casement(k, pane, x, y, 1.185, 1.453, rand)
      }
      if (!j && side > 0)
        for (let t = 0; t < 6; t++)
          casement(k, pane, a + length * 0.677 + 1.463 * t, y, 1.391, 1.511, rand, true)
    }
    for (let j = 1; j < 20; j++) {
      const z = a + (length * j) / 20
      if (!cols.some((v) => Math.abs(v - j / 20) < 0.014))
        k.box(city(0xa79e91), z * side, 22.86, -0.012, 0.021, 20.8, 0.037)
    }
    k.box(dark, m, 33.329, -0.066, length + 0.056, 0.165, 0.218)
    k.box(silver, m, 33.421, -0.09, length + 0.079, 0.05, 0.275)
    const shaft = tile(side === 1 ? 0xb9a088 : 0xe5e3da, 2.3)
    k.box(shaft, m, 10.073, 0.399, length, 4.611, 0.798)
    k.box(iron, m, 12.26, -0.126, length + 0.068, 0.222, 0.301)
    k.box(dark, m, 12.092, -0.044, length, 0.178, 0.115)
    k.box(trim, m, 12.397, -0.157, length + 0.085, 0.087, 0.377)
    if (side > 0) {
      for (let j = 0; j < 27; j++)
        casement(k, pane, a + 1.884 + j * 2.087, 10.163, 1.04, 1.64, rand, false, true)
    } else {
      for (let j = 0; j < 24; j++) {
        const x = -(a + (length * (j + 0.5)) / 24)
        k.box(city(0xb8b3aa), x - length / 48, 10.01, -0.02, 0.026, 4.286, 0.052)
        k.box(silver, x, 9.167, -0.018, length / 24, 0.075, 0.091)
        if (j % 6 === 2) {
          k.box(tile(0xd6d5ce, 1.55), x, 9.853, -0.059, 1.427, 1.375, 0.147)
          for (let i = 0; i < 2; i++) k.box(trim, x + 0.389 - i * 0.778, 9.806, -0.153, 0.031, 0.246, 0.047)
          for (let t = 0; t < 5; t++) k.box(iron, x, 10.288 - t * 0.044, -0.142, 0.957, 0.017, 0.029)
        } else if (j % 6 === 4 || j === 1) {
          k.box(dark, x, 9.857, -0.067, 0.973, 0.712, 0.156)
          for (let i = -4; i <= 4; i++) k.box(silver, x, 9.868 + i * 0.072, -0.163, 0.942, 0.049, 0.047)
        }
        if (j % 4 === 0) {
          k.pipe(trim, [x, 6.87, -0.143], [x, 11.931, -0.143], 0.062, 8)
          for (const y of [8.264, 10.178, 11.692]) k.box(iron, x, y, -0.098, 0.146, 0.041, 0.237)
        }
      }
    }
    k.box(shaft, m, 5.654, 0.452, length, 4.271, 0.904)
    for (const s of bays) {
      k.box(shaft, side * s, 5.687, 0.112, 0.831, 4.575, 0.734)
      k.box(silver, side * s, 5.684, -0.268, 0.043, 4.602, 0.056)
    }
    for (let j = 1; j < bays.length; j++) {
      const start = bays[j - 1] + 0.583,
        span = bays[j] - start - 0.583
      const n = Math.max(1, Math.round(span / 1.358))
      const w = span / n
      for (let i = 0; i < n; i++) {
        const x = side * (start + (i + 0.5) * w)
        casement(k, pane, x, 6.497, w - 0.082, 1.898, rand, true)
      }
      k.box(tile(0xf3f1ed, 2.133), side * (start + span * 0.5), 4.445, -0.063, span + 0.299, 2.017, 0.155)
      k.box(silver, side * (start + span * 0.5), 5.381, -0.16, span + 0.296, 0.119, 0.16)
    }
    if (side === 1) {
      storeySign(k, 0, 1.88, 4.442, -0.232, 3.634, 0.938)
      storeySign(k, 1, 27.197, 4.402, -0.232, 3.113, 0.841)
      storeySign(k, 2, 35.618, 4.443, -0.232, 3.171, 0.824)
    }
  })
}

function passage(k, tile, pane, rand) {
  for (const z of bays) {
    k.box(tile(0xc5ab8e, 1.74), 20.155, 1.715, z, 1.326, 3.66, 0.83)
    k.box(iron, 20.157, 0.082, z, 1.351, 0.165, 0.874)
    k.box(silver, 20.837, 1.867, z, 0.035, 3.69, 0.037)
  }
  for (const i of [1, 2, 4, 5, 6, 7, 8]) {
    const start = bays[i - 1],
      w = bays[i] - start
    const s = start + w / 2
    k.box(tile(0xb5aa99, 2.5), 14.933, 1.752, s, 8.795, 3.54, w - 0.033)
    if (i === 6) {
      k.box(dark, 19.343, 1.73, s, 0.06, 3.481, w - 0.651)
      k.box(black, 19.596, 3.141, s, 0.873, 0.688, w - 0.71)
    }
    const count = Math.max(1, Math.floor(w / 1.625))
    const dx = (w - 0.919) / count
    for (let j = 0; j < count; j++) {
      const v = start + 0.458 + dx * (j + 0.5)
      k.box(iron, 19.396, 1.475, v, 0.1, 2.909, dx - 0.032)
      k.face(pane((i * 7 + j) % 15, true), 19.451, 1.485, v, dx - 0.109, 2.815, 'right')
      k.box(silver, 19.48, 1.269, v + dx * 0.44, 0.071, 0.652, 0.033)
      if (i === 6) k.box(ice, 19.444, 3.108, v, 0.159, 0.046, 0.63)
    }
    if (i === 1) k.at(19.729, 0, s, R, () => storeySign(k, 3, 0, 3.032, -0.049, 2.51, 0.632))
  }
}

function buildingTop(k, tile, ac) {
  const upper = tile(0xe6d8c4, 2.649)
  k.box(upper, c, 18.356, centre, 8.486, 29.691, length)
  for (const t of faces) {
    const z = t === 1 ? b : a
    k.box(silver, c, 33.379, z, 10.416, 0.139, 0.25)
    k.box(upper, c, 17.917, z, 10.01, 30.96, 0.198)
    k.box(trim, c, 12.3, z, 10.067, 0.216, 0.259)
    for (let j = 1; j < 7; j++) k.box(silver, c, 12.783 + 3.224 * j, z, 10.11, 0.071, 0.246)
  }
  k.box(trim, c, 33.304, centre, 9.983, 0.183, length)
  k.box(upper, c, 35.416, 32.089, 6.8, 4.342, 9.294)
  k.box(silver, c, 37.601, 32.089, 6.988, 0.154, 9.436)
  for (let j = 0; j < 8; j++) {
    const s = -9.1 + j * 4.543
    if (j === 4 || j === 3) continue
    for (const t of faces)
      k.at(c + 2.486 * t, 33.426, s, t * R, () => {
        for (const x of [-0.59, 0.59]) ac(k, x, 0.411, 0, 1.114)
        k.box(dark, 0, 0.024, 0, 2.984, 0.149, 1.193)
      })
  }
  k.box(upper, c, 34.96, 5.943, 7.492, 3.191, 7.177)
  k.box(silver, c, 36.601, 5.943, 7.672, 0.1, 7.332)
  for (const x of [12.438, 18.605]) k.pipe(iron, [x, 33.42, -9.682], [x, 38.273, -9.682], 0.049)
}

// The shop arcade west of the hotel. The strip glazing and pale profiled
// metal cladding are visible over the north rotary. Its back is the girder
// wall under the rapid tracks, separate from the hotel podium.
function westArcade(k, tile, pane, rand) {
  const origin = 46.802
  const pitch = 7.678,
    span = 5 * pitch
  const ribbed = tile(0xebebe7, 3.38),
    pier = city(0xc29778)
  const wall = city(0xccc4bd),
    warm = glow(0xffc879, 3.47)
  const arches = print(
    'underpass restaurant',
    179,
    166,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#ab1e12', '#d92614', '#a4160f'))
      c.strokeStyle = '#ffcd14'
      c.lineWidth = 18
      c.beginPath()
      c.moveTo(26, 145)
      c.bezierCurveTo(27, -11, 90, -27, 90, 133)
      c.bezierCurveTo(90, -27, 152, -11, 153, 145)
      c.stroke()
    },
    -1.321,
  )
  const lettering = print(
    'the viaduct',
    617,
    155,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#4c3e30')
      text(c, 'McDonald’s', w * 0.5, h * 0.517, 101, '#fff4be', 770, 570, EN)
    },
    -1.439,
  )
  const street = print(
    'retail under tracks',
    656,
    121,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#262924')
      text(c, '高円寺ストリート', w * 0.5, h * 0.5, 77, '#fff1d3', 760, 577)
    },
    -1.033,
  )
  k.at(9.601, 0, origin, R, () => {
    k.box(ribbed, span / 2, 6.913, 0.697, span, 4.713, 1.402)
    k.box(iron, span / 2, 9.304, 0.746, span + 0.133, 0.133, 1.737)
    k.box(wall, span / 2, 9.4, 0.758, span + 0.053, 0.074, 1.59)
    k.box(wall, span / 2, 4.308, 0.408, span, 0.861, 1.871)
    k.box(dark, span / 2, 3.854, 0.408, span, 0.12, 2.07)
    k.box(silver, span / 2, 4.787, -0.036, span, 0.099, 0.23)
    for (let j = 0; j <= 5; j++) {
      const u = j * pitch
      k.box(pier, u, 1.913, -0.361, 0.525, 4, 0.484)
      k.box(iron, u, 0.332, -0.356, 0.544, 0.689, 0.518)
      for (const side of faces)
        k.beam(pier, [u, 3.221, -0.357], [u + side * 0.672, 3.883, -0.357], 0.342, 0.443)
      k.box(silver, u, 6.937, -0.047, 0.062, 4.243, 0.086)
      if (j === 5) break
      const m = u + pitch / 2
      const name = j === 2 || j === 3
      const lower = name ? city(0x483a30) : dark
      k.box(lower, m, 1.955, 0.789, pitch - 0.111, 4.071, 0.75)
      k.box(lower, m, 3.034, 0.381, pitch - 0.235, 1.117, 0.282)
      k.box(iron, m, 2.511, 0.099, pitch - 0.341, 0.113, 0.531)
      k.box(iron, m, 0.142, 0.085, pitch - 0.264, 0.398, 0.661)
      for (let i = 0; i < 5; i++) {
        const q = m + 1.333 * (i - 2)
        k.box(black, q, 1.355, 0.146, 1.337, 2.362, 0.186)
        k.face(pane((j * 3 + i + 2) % 15, true, name ? 0xf2ca8f : 0xd8d7cf), q, 1.35, 0.034, 1.282, 2.254)
        k.box(iron, q, 2.095, 0.014, 1.312, 0.047, 0.054)
        k.box(iron, q - 0.661, 1.351, 0.009, 0.059, 2.283, 0.051)
        if (i === 1 || i === 2)
          k.box(silver, q + (i === 1 ? 0.536 : -0.536), 1.114, -0.018, 0.047, 0.621, 0.046)
        if ((j + i) % 6 === 1) k.face(posters((i + j) % 5), q, 1.31, -0.009, 0.862, 1.175)
        k.box(warm, q, 3.783, -0.244, 0.142, 0.039, 0.128)
      }
      if (j === 2) {
        k.box(black, m - 2.064, 3.07, 0.149, 1.209, 1.147, 0.407)
        k.face(arches, m - 2.064, 3.074, -0.068, 1.144, 1.082)
        k.box(lower, m + 0.637, 3.051, 0.133, 3.958, 0.944, 0.288)
        k.face(lettering, m + 0.637, 3.045, -0.036, 3.926, 0.907)
      } else if (j === 4) {
        k.box(iron, m, 3.117, 0.174, 5.432, 1.071, 0.37)
        k.face(street, m, 3.117, -0.035, 5.358, 1.012)
      }
      for (let t = 0; t < 32; t++)
        k.box(city(0xd4d3cd), u + ((t + 0.5) * pitch) / 32, 7.039, -0.021, 0.033, 4.416, 0.043)
      k.box(iron, m, 6.704, -0.01, 4.813, 1.988, 0.083)
      for (let i = -2; i <= 2; i++) {
        const x = m + 0.929 * i
        casement(k, pane, x, 6.7, 0.852, 1.833, rand, true)
        k.box(black, x, 6.704, -0.121, 0.89, 0.065, 0.081)
      }
      k.box(trim, m, 5.71, -0.153, 4.869, 0.084, 0.232)
      lightPool(
        10.474,
        origin + m,
        9.643,
        9.398,
        name ? 5.991 : 3.412,
        name ? [1, 0.422, 0.126] : [1, 0.826, 0.689],
      )
    }
    for (const s of [8.581, 30.444]) {
      for (const t of faces) k.box(trim, s + t * 0.19, 7.298, -0.551, 0.062, 7.086, 0.067)
      for (let j = 0; j < 16; j++) {
        const u = s + (j % 2 ? 0.19 : -0.19),
          v = 3.871 + 0.43 * j
        k.beam(silver, [u, v, -0.555], [2 * s - u, v + 0.43, -0.555], 0.045)
      }
    }
    for (const h of [4.965, 5.132]) {
      k.pipe(dark, [0, h, -0.49], [span, h, -0.49], 0.028, 6)
      for (let t = 0; t < 5; t++) k.box(iron, (t + 0.595) * pitch, h, -0.224, 0.058, 0.057, 0.562)
    }
  })
}

function southWall(k, tile, pane, rand) {
  const surface = tile(0xf0f1ed, 2.61)
  const x = LOCAL - 8.192
  k.at(x, 0, 0, -R, () => {
    k.box(surface, 0, 5.829, 0.278, 153, 4.422, 0.557)
    k.box(silver, 0, 8.016, 0.107, 153, 0.208, 0.737)
    k.box(iron, 0, 4.891, -0.057, 153, 0.129, 0.168)
    for (let j = -14; j <= 14; j++) {
      const v = 1.893 + j * 5.36
      const w = 5.35
      if (Math.abs(j) > 1) {
        k.box(surface, v, 1.757, 0.442, w, 3.753, 0.528)
        k.box(iron, v, 3.996, -0.033, w - 0.12, 0.421, 0.121)
        k.box(black, v, 3.036, 0.113, w - 0.126, 0.961, 0.188)
        if (j % 3 === 2 || j % 3 === -1) {
          k.face(placard('高円寺', 'KŌENJI', '#ebebe5', '#23704a'), v, 3.059, -0.017, 2.394, 0.693)
        }
        for (let i = -1; i <= 1; i++) {
          const u = v + 1.515 * i
          k.box(iron, u, 1.305, 0.126, 1.508, 2.526, 0.154)
          k.face(pane((i + Math.abs(j) + 1) % 15, true), u, 1.332, 0.034, 1.437, 2.406)
          if (!i) k.face(posters(Math.abs(j) % 6), u, 1.434, 0.023, 0.583, 0.815)
        }
      }
      k.box(trim, v - w / 2, 5.824, -0.008, 0.038, 4.381, 0.029)
      if (j % 4 === 0)
        for (let i = -4; i <= 4; i++) {
          k.box(black, v, 4.459 + i * 0.086, -0.046, w - 0.027, 0.049, 0.083)
        }
    }
  })
}
export function stationFront(k, { tile, pane, ac }) {
  const rand = random(1123)
  k.at(0, -DEPTH, 0, 0, () => {
    for (const t of faces) rooms(k, tile, pane, t, rand)
    buildingTop(k, tile, ac)
    passage(k, tile, pane, rand)
    southWall(k, tile, pane, rand)
    westArcade(k, tile, pane, rand)
  })
}
