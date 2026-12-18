import { downlightAt } from './irradiance.js'
import { Kit, R, PI, steel, enamel, detail, glow, random } from './kit.js'
import { print, text, EN, rect, gradient, stroke, circle } from './surface.js'
import { directionBoard, lineBand } from './wayfinding.js'
import { routeTiles } from './tactile.js'
import { terrazzo, wallFinish, ceilingFinish, bakeShading } from './indoor.js'
import { glossFloor } from './sky.js'
import { diagram } from './stationMap.js'
import { posters } from './shops.js'
import { clock } from './signs.js'
import { guidanceNote, lightbox, lineStrip, standby, timetable } from './transferArt.js'
import { BRIDGE, LOCAL, ISLANDS, MID, RUN, LOCAL_LIFT, wellsAt, LOWER_WELLS, OPENING } from './layout.js'

const ceiling = 2.483,
  edge = steel(0x8c8882),
  steelTrim = steel(0xbfc1b9),
  white = enamel(0xe3e2da),
  dark = detail(0x262728),
  lamp = glow(0xfff4da, 3.85),
  rubber = detail(0x484744)
const east = 34.838,
  west = 43.632,
  crossing = 39.308
const sides = [-1, 1]
const icon = (text1, text2, color = 0xffefd9) =>
  print(
    text1 + text2 + color,
    416,
    104,
    (c) => {
      rect(c, 0, 0, 416, 104, '#263334')
      text(c, text1, 208, 31, 37, '#fcfdfa', 640, 394)
      text(c, text2, 208, 80, 22, '#f8fff6', 640, 384, EN)
    },
    -0.95,
  )

// The floor has three actual voids. Split only along the edges of each
// void so the rest of the tiling remains coplanar and shares one UV origin.
export function coverOpening(k, rect, holes, build) {
  const [l, r, a, b] = rect
  const z = [...new Set([a, b, ...holes.flatMap((h) => [h[2], h[3]])])]
    .filter((x) => x >= a && x <= b)
    .sort((x, y) => x - y)
  const piece = (a, b, c, d) => {
    if (b - a > 0.001 && d - c > 0.001) build((a + b) / 2, (c + d) / 2, b - a, d - c)
  }
  for (let j = 1; j < z.length; j++) {
    const c = z[j - 1],
      d = z[j],
      mid = (c + d) / 2
    let start = l
    for (const h of holes.filter((h) => mid > h[2] && mid < h[3]).sort((u, v) => u[0] - v[0])) {
      piece(start, Math.min(r, h[0]), c, d)
      start = Math.max(start, h[1])
    }
    piece(start, r, c, d)
  }
}
function structure(k, walk, surface) {
  const { left, right, near, far } = BRIDGE,
    bounds = [left, right, near, far]
  const floor = glossFloor(terrazzo(), false, true),
    stone = surface.wall(0x948c82)
  const lift = [LOCAL - 1.143, LOCAL + 1.143, LOCAL_LIFT - 1.143, LOCAL_LIFT + 1.143]
  const cut = ({ x, s, dir, half }) => [
    x - half,
    x + half,
    Math.min(s, s + dir * OPENING),
    Math.max(s, s + dir * OPENING),
  ]
  const upper = ISLANDS.flatMap((x) => wellsAt(x).map((w) => cut({ ...w, x })))
  coverOpening(k, bounds, [lift, ...LOWER_WELLS.map(cut)], (x, s, w, d) => {
    k.box(stone, x, -0.172, s, w, 0.31, d)
    k.face(floor, x, 0, s, w, d, 'top')
  })
  const panel = ceilingFinish(true),
    join = detail(0x615d50)
  coverOpening(k, bounds, [lift, ...upper], (x, s, w, d) => {
    k.box(panel, x, ceiling + 0.032, s, w, 0.064, d)
    const z = s - d / 2,
      l = x - w / 2
    for (let u = Math.floor(l / 0.92 + 1) * 0.92; u < l + w - 0.006; u += 0.92)
      k.box(join, u, ceiling - 0.002, s, 0.008, 0.005, d)
    for (let u = Math.floor(z / 1.06 + 1) * 1.06; u < z + d - 0.006; u += 1.06)
      k.box(join, x, ceiling - 0.002, u, w, 0.006, 0.007)
  })
  const pier = wallFinish(true)
  function wall(x, s, w, d) {
    walk.block('transfer wall', x, s, w, d)
    k.box(pier, x, ceiling / 2, s, w, ceiling + 0.012, d)
    k.box(edge, x, 0.067, s, w + 0.025, 0.144, d + 0.026)
    k.box(steelTrim, x, 0.155, s, w + 0.021, 0.034, d + 0.029)
    k.box(edge, x, ceiling - 0.045, s, w + 0.017, 0.081, d + 0.021)
  }
  const strip = (x, a, b, w = 0.151) => wall(x, (a + b) / 2, w, b - a)
  for (const x of ISLANDS) {
    const [a, b] = wellsAt(x)
    const start = a.s + RUN,
      stop = b.s - RUN
    const t = x ? -1 : 1
    strip(x + t * 3.018, start - 0.1, stop + 0.1)
    strip(x - t * 2.987, start, east)
    strip(x - t * 2.987, west, stop)
    for (const well of [a, b]) {
      const f = well.s + well.dir * (RUN - 0.077)
      // service cupboards on the flanks of each stair landing
      for (const side of sides) {
        const v = well.half + 0.059,
          w = 2.94 - v
        wall(x + side * (v + w * 0.5), f, w, 0.134)
        const at = x + side * (v + w / 2)
        k.at(at, 0, f + 0.07 * well.dir, well.dir < 0 ? 0 : PI, () => staffDoor(k, w))
      }
    }
  }
  // The back of the lower pair of flights is a continuous lined wall.
  // Close each side reveal up to the two longitudinal passages as well.
  const ledge = LOWER_WELLS[0].s - OPENING
  const localEdge = LOCAL + 3.067,
    rapidEdge = -3.068
  wall((localEdge + rapidEdge) / 2, ledge - 0.226, rapidEdge - localEdge, 0.151)
  for (const [x, s] of [
    [localEdge + 0.369, ledge],
    [rapidEdge - 0.441, ledge],
  ])
    wall(x, s + 3.344, x < -8 ? 0.724 : 0.86, 6.997)
  k.box(steelTrim, (rapidEdge + localEdge) / 2, 2.426, ledge - 0.135, rapidEdge - localEdge, 0.086, 0.052)
  const sw = -(LOCAL + 5.923)
  wall(LOCAL / 2, west + 0.006, sw, 0.16)
  const [stairs, esc] = LOWER_WELLS
  wall((stairs.x - stairs.half + esc.x + esc.half) / 2, 31.324, 0.301, OPENING)
  for (const [x, e] of [
    [-3.482, 1.008],
    [-12.166, 0.573],
  ])
    wall(x, east - 0.108, e, 0.191)
  // Lift bypass and the back of the walls at the base of the two decks.
  walk.block('lift shaft', LOCAL, LOCAL_LIFT, 2.314, 2.314)
  for (const a of sides) {
    k.box(edge, LOCAL + a * 1.154, 0.08, LOCAL_LIFT, 0.04, 0.178, 2.325)
    k.box(edge, LOCAL, 0.08, LOCAL_LIFT + a * 1.153, 2.341, 0.177, 0.047)
  }
  return floor
}
function staffDoor(k, w) {
  const width = Math.min(0.91, w - 0.167)
  k.box(edge, 0, 1.057, 0, width + 0.118, 2.12, 0.084, 0.008)
  k.box(dark, 0, 1.053, -0.044, width + 0.014, 2.062, 0.013)
  k.box(enamel(0xc2bbaa), 0, 1.051, -0.053, width, 2.043, 0.018)
  k.box(edge, 0, 0.12, -0.067, width - 0.042, 0.171, 0.013)
  for (let j = 0; j < 9; j++) k.box(rubber, 0, 0.313 + j * 0.02, -0.065, width * 0.632, 0.012, 0.009)
  k.box(edge, width * 0.37, 1.065, -0.075, 0.079, 0.154, 0.037, 0.006)
  k.pipe(steelTrim, [width * 0.37, 1.074, -0.093], [width * 0.37, 1.074, -0.131], 0.023)
  k.pipe(steelTrim, [width * 0.37, 1.074, -0.138], [width * 0.2, 1.074, -0.138], 0.019)
  k.face(icon('係員専用', 'Staff only'), 0, 1.521, -0.07, 0.335, 0.084)
}

function sign(k, x, s, rot, w, h, material, back) {
  k.at(x, 0, s, rot, () => {
    const y = ceiling - 0.052 - h / 2
    k.box(dark, 0, y, 0, w + 0.064, h + 0.048, 0.143, 0.009)
    for (const t of sides) {
      k.box(steelTrim, t * w * 0.39, ceiling - 0.038, 0, 0.048, 0.096, 0.063)
      k.face(t > 0 ? back || material : material, 0, y, t * 0.078, w, h, t < 0 ? 'front' : 'back')
    }
  })
}
const fireExit = () =>
  print(
    'mezzanine egress',
    172,
    142,
    (c) => {
      rect(c, 0, 0, 172, 142, '#fffde8')
      rect(c, 13, 12, 66, 121, '#0c9068')
      stroke(
        c,
        [
          [51, 80],
          [48, 101],
          [24, 120],
        ],
        '#fffde8',
        12,
      )
      stroke(
        c,
        [
          [57, 52],
          [42, 83],
          [66, 89],
          [71, 117],
        ],
        '#fffde8',
        16,
      )
      circle(c, 66, 38, 10, '#fffde8')
      stroke(
        c,
        [
          [93, 69],
          [149, 69],
        ],
        '#1ab785',
        11,
      )
      stroke(
        c,
        [
          [125, 45],
          [149, 69],
          [125, 93],
        ],
        '#1ab785',
        11,
      )
    },
    -1.644,
  )
function downlight(k, x, s) {
  downlightAt(x, s, true)
  k.pipe(edge, [x, ceiling + 0.005, s], [x, ceiling - 0.017, s], 0.133, 20)
  k.disc(dark, x, ceiling - 0.018, s, 0.119, 'bottom')
  k.disc(lamp, x, ceiling - 0.021, s, 0.104, 'bottom')
  k.ring(white, x, ceiling - 0.021, s, 0.128, 0.008, 'bottom', 24)
}
function illumination(k) {
  for (const x of ISLANDS) {
    const [a, b] = wellsAt(x)
    for (let z = a.s + RUN + 1; z < b.s - RUN; z += 2.61) {
      for (const t of sides) downlight(k, x + t * 1.42, z)
      // The local shaft occupies one ventilation bay. Its side lights
      // stay over the bypass, but there is no ceiling over the car.
      if (x === LOCAL && Math.abs(z - LOCAL_LIFT) < 1.56) continue
      k.box(edge, x, ceiling - 0.004, z + 0.147, 0.512, 0.015, 0.391)
      for (let j = -6; j <= 6; j++)
        k.box(steelTrim, x, ceiling - 0.017, z + 0.147 + j * 0.028, 0.476, 0.015, 0.013)
      k.pipe(white, [x + 0.57, ceiling, z], [x + 0.57, ceiling - 0.052, z], 0.059, 10)
    }
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) downlight(k, LOCAL / 2 + (i - 1) * 2.664, crossing + (j - 1) * 2.883)
  for (const t of sides) {
    const x = LOCAL / 2 + t * 3.356
    k.at(x, ceiling - 0.094, 38.224, -t * R, () => {
      k.box(steelTrim, 0, 0.067, 0, 0.264, 0.062, 0.142)
      k.box(white, 0, -0.034, 0, 0.245, 0.176, 0.094, 0.006)
      k.face(fireExit(), 0, -0.036, -0.049, 0.227, 0.159)
      k.box(lamp, 0, -0.123, 0, 0.216, 0.008, 0.071)
      k.box(edge, 0, -0.041, 0.048, 0.212, 0.155, 0.013)
    })
    k.box(edge, x, ceiling - 0.067, 41.667, 0.145, 0.143, 0.184)
    for (let j = 0; j < 4; j++)
      k.box(dark, x, ceiling - 0.144, 41.667 + j * 0.028 - 0.044, 0.126, 0.018, 0.016)
  }
}

function scissorGate(k, walk, x, z, t) {
  const span = 1.352,
    parts = 14
  walk.block('stacked barrier', x, z + (t * span) / 2, 0.465, span + 0.084)
  k.at(x, 0, z, t < 0 ? PI : 0, () => {
    for (let j = 0; j <= parts; j++) {
      const at = (span * j) / parts
      if (j % 7 === 0) {
        k.box(white, 0, 0.989, at, 0.076, 1.708, 0.046)
        k.box(rubber, 0, 0.124, at, 0.461, 0.044, 0.072)
        for (const a of sides) {
          const x = 0.166 * a
          k.pipe(rubber, [x - 0.021, 0.053, at], [x + 0.021, 0.053, at], 0.056, 12)
          k.pipe(steelTrim, [x - 0.024, 0.053, at], [x + 0.024, 0.053, at], 0.027, 10)
        }
      }
      if (j === parts) break
      for (const side of sides) {
        for (let i = 0; i < 3; i++) {
          const a = 0.204 + 0.522 * i,
            b = a + 0.522
          k.beam(
            white,
            [side * 0.031, side > 0 ? a : b, at],
            [side * 0.031, side > 0 ? b : a, at + span / parts],
            0.029,
            0.025,
          )
          k.pipe(edge, [-0.058, a, at], [0.058, a, at], 0.013, 6)
        }
      }
    }
    k.box(edge, 0, 1.111, span + 0.034, 0.112, 0.18, 0.06, 0.007)
    k.box(dark, 0, 1.141, span + 0.069, 0.084, 0.039, 0.013)
    k.box(white, 0, 1.825, span, 0.096, 0.059, 0.096, 0.011)
  })
}
const directions = (local, arrow = 'up') =>
  directionBoard(
    local ? '1・2   中央・総武線' : '3・4   中央線（快速）',
    local ? 'Chūō–Sōbu Line  /  Local' : 'Chūō Line  /  Rapid',
    arrow,
    local ? '#f7c92a' : '#ce3727',
    local ? '#222827' : '#fff8ee',
  )
const toExit = (arrow = 'up') => directionBoard('出口　北口・南口', 'Exit   North & South Gates', arrow)
function routes(k, walk) {
  const across = 39.339
  for (const side of sides) {
    const x = side > 0 ? -2.914 : LOCAL + 2.914,
      local = side < 0
    sign(k, x, across, side === 1 ? -R : R, 5.19, 0.409, lineBand(local, local), lineBand(!local, !local))
    const b = local ? LOCAL : 0
    sign(k, b, 36.104, 0, 1.856, 0.307, toExit(local ? 'right' : 'left'), directions(local))
    sign(k, b, 42.026, 0, 1.837, 0.307, directions(local), toExit(local ? 'left' : 'right'))
    for (const t of sides) {
      k.box(steelTrim, x, 1.212, across + t * 4.026, 0.419, 2.488, 0.424, 0.034)
      k.box(edge, x, 0.102, across + t * 4.026, 0.44, 0.216, 0.449, 0.013)
      walk.block('transfer abutment', x, across + t * 4.026, 0.457, 0.457)
    }
  }
  for (const t of sides) scissorGate(k, walk, -2.918, across + t * 3.84, -t)
  sign(
    k,
    LOCAL / 2,
    35.86,
    PI,
    2.28,
    0.34,
    toExit('down'),
    directionBoard('のりば　1・2　3・4', 'Platforms', 'up', '#20262b', '#fff'),
  )
}
function guidance(k) {
  const { stripe: bar, dots, emit } = routeTiles(k)
  const z = crossing
  bar(-15.51, z, 0, z)
  for (const x of ISLANDS) {
    const [a, b] = wellsAt(x)
    const first = a.s + RUN + 0.765,
      last = b.s - RUN - 0.793
    if (x === LOCAL) {
      bar(x, first, x, 25.405)
      bar(x, 25.405, x + 1.926, 25.405)
      bar(x + 1.926, 25.405, x + 1.926, 31.218)
      bar(x + 1.926, 31.218, x, 31.218)
      bar(x, 31.218, x, last)
      for (const u of [x, x + 1.926]) for (const s of [25.405, 31.218]) dots(u, s)
    } else bar(x, first, x, last)
    dots(x, first, 2 * a.half - 0.674, 0.603)
    dots(x, last, 2 * b.half - 0.688, 0.602)
    dots(x, z)
  }
  bar(-5.25, z, -5.25, 35.427)
  dots(-5.25, z)
  dots(-6.134, 35.427, 3.705, 0.602)
  dots(-10.19, 35.51, 2.785, 0.601)
  emit()
}
function displayPanel(k, x, s, r, width, poster) {
  k.at(x, 0, s, r, () => {
    k.box(edge, 0, 1.384, 0, width + 0.075, 1.119, 0.056, 0.011)
    k.box(dark, 0, 1.384, -0.039, width + 0.037, 1.075, 0.025)
    k.face(poster, 0, 1.384, -0.054, width, 1.042)
    k.box(lamp, 0, 1.936, -0.079, width, 0.018, 0.03)
    for (const a of sides) k.box(steelTrim, a * width * 0.49, 0.626, 0.009, 0.031, 0.413, 0.066)
  })
}

// The two sliding barriers are stacked to the sides for a weekday service.
// Store the small trestle from the weekend closure beside the eastern stack.
function notices(k, walk, surface) {
  const sx = -2.396,
    z = 36.462
  walk.block('folded warning stand', sx, z, 0.321, 0.379)
  surface.contact(k, sx, z, 0.321, 0.327)
  k.at(sx, 0, z, -R, () => {
    const yellow = enamel(0xeaa914)
    for (const t of sides)
      k.at(0, 0.393, t * 0.066, [t * 0.172, 0, 0], () => {
        for (const u of sides) {
          k.box(yellow, u * 0.139, 0, 0, 0.045, 0.79, 0.019, 0.004)
          k.box(rubber, u * 0.139, -0.384, 0, 0.052, 0.019, 0.025, 0.003)
        }
        k.box(yellow, 0, -0.029, 0, 0.293, 0.552, 0.024, 0.006)
        k.box(yellow, 0, 0.329, 0, 0.277, 0.054, 0.024)
        if (t < 0) k.face(standby(), 0, -0.018, -0.015, 0.237, 0.473)
      })
    k.pipe(steelTrim, [-0.171, 0.769, 0], [0.171, 0.769, 0], 0.014)
    for (const t of sides) k.box(edge, t * 0.148, 0.276, 0, 0.012, 0.015, 0.185)
  })
  // The pocket at the left of the opening has a narrow staff door with
  // its own privacy screen and a pair of timetable panels.
  k.at(-3.995, 0, west - 0.079, 0, () => staffDoor(k, 1.063))
  displayPanel(k, -5.783, west - 0.102, 0, 1.931, diagram())
  displayPanel(k, -7.307, west - 0.102, 0, 0.722, posters(1))
  k.at(-8.947, 0, west - 0.113, 0, () => {
    k.box(edge, 0, 1.297, 0, 1.381, 1.149, 0.081, 0.011)
    k.box(white, 0, 1.296, -0.046, 1.335, 1.096, 0.014)
    k.face(timetable(false), 0, 1.294, -0.056, 1.29, 1.034)
    k.box(steelTrim, 0, 1.856, -0.062, 1.381, 0.057, 0.115, 0.005)
    k.box(lamp, 0, 1.824, -0.091, 1.267, 0.014, 0.026)
    // Rear of the clock is flush against the case above the schedule.
    k.box(enamel(0x6c6a5b), 0, 2.17, -0.022, 1.372, 0.498, 0.106, 0.014)
    k.at(0.363, 2.174, -0.109, PI, () => clock(k, 0, 0, 0, true), 0.697)
    k.face(icon('電車時刻表', 'Train timetable'), -0.272, 2.157, -0.079, 0.664, 0.166)
  })
  for (const t of sides) {
    const local = t < 0,
      x = (local ? LOCAL : 0) + t * 2.942
    k.at(x, 0, crossing, -t * R, () => {
      // Narrow light-coloured pilaster and colour-coded line number strip.
      k.box(white, 2.972, 1.226, -0.042, 0.774, 2.472, 0.084)
      k.box(steelTrim, 2.972, 0.091, -0.087, 0.787, 0.192, 0.028)
      k.face(lineStrip(local), 2.972, 1.301, -0.091, 0.655, 2.184)
      for (const j of sides) {
        const w = 0.619
        const u = j * (local && j === 1 ? 1.748 : 2.019)
        k.box(edge, u, 1.374, -0.026, w + 0.042, 0.948, 0.05, 0.007)
        k.face(guidanceNote(local, j), u, 1.373, -0.055, w, 0.903)
        for (const a of sides) k.box(steelTrim, u + a * 0.314, 1.375, -0.059, 0.016, 0.917, 0.017)
      }
    })
    k.at(local ? LOCAL + 2.884 : -2.884, 0, local ? 48.76 : 30.991, t * R, () => {
      k.box(edge, 0, 1.408, 0, 1.775, 1.443, 0.087, 0.019)
      k.box(dark, 0, 1.408, -0.046, 1.734, 1.406, 0.024, 0.007)
      k.face(timetable(local), 0, 1.408, -0.063, 1.687, 1.351)
      k.box(steelTrim, 0, 2.117, -0.052, 1.778, 0.067, 0.148, 0.011)
      k.box(lamp, 0, 2.081, -0.093, 1.642, 0.019, 0.037)
    })
  }
}

function neighborhood(local) {
  const ink = local ? '#315050' : '#292c53'
  return print(
    'Koenji plaza ' + local,
    1520,
    563,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, local ? '#d1eced' : '#d6d0fa', '#fffadb', '#fad092'))
      const rng = random(139)
      circle(c, 1285, 156, 90, local ? '#ffd180' : '#f07360')
      for (let j = 0; j < 4; j++) {
        let x = -20
        while (x < w) {
          const width = 21 + 67 * rng(),
            y = 329 + j * 57 - rng() * 127
          const col = ['#b0c7cd', '#728a9f', '#4c627e', ink][j]
          rect(c, x, y, width, h - y, col)
          for (let a = x + 7; a < x + width - 9; a += 12)
            for (let b = y + 9; b < h; b += 17) rect(c, a, b, 7, 10, rng() > 0.67 ? '#f9ebbe' : '#43607a87')
          if (rng() > 0.6) rect(c, x + width * 0.56, y - 36, width * 0.24, 39, col)
          x += width + 2
        }
      }
      for (let i = 0; i < 8; i++) {
        const x = 198 * i - 24
        rect(c, x, 318, 193, 85, '#ebe8dc', 8)
        rect(c, x, 368, 193, 18, '#f37b22')
        for (let j = 0; j < 6; j++) rect(c, x + 8 + 30 * j, 334, 26, 26, '#495968', 2)
        rect(c, x + 51, 394, 91, 33, ink)
        rect(c, x, 419, 218, 34, ink)
      }
      rect(c, 0, 430, w, 133, ink)
      rect(c, 37, 34, 512, 211, '#fffdeeef')
      text(c, '高円寺さんぽ', 290, 105, 72, ink, 820, 451)
      text(c, 'KŌENJI   /   WALKING GUIDE', 293, 190, 29, '#ae463e', 700, 452, EN)
      text(
        c,
        local ? '古着と音楽のまち' : '東京高円寺阿波おどり',
        64,
        488,
        51,
        '#feefd1',
        620,
        684,
        undefined,
        'left',
      )
      text(c, 'SUGINAMI     TOKYO', 1437, 493, 33, '#ffefdb', 650, 519, EN, 'right')
    },
    -1.26,
  )
}
function bank(k, walk, surface) {
  const x = -11.087,
    z = 43.019
  walk.block('ATM booth', x, z, 1.672, 1.126)
  surface.contact(k, x, z, 1.618, 1.285)
  k.at(x, 0, z, 0, () => {
    const blue = enamel(0x152858),
      plastic = enamel(0xdfded9)
    k.box(blue, 0, 1.233, 0.283, 1.593, 2.456, 0.487, 0.022)
    for (const d of sides) {
      k.box(blue, d * 0.762, 1.094, -0.176, 0.085, 2.203, 0.705, 0.024)
      k.box(steelTrim, d * 0.713, 1.084, -0.117, 0.023, 2.057, 0.593)
      k.box(steelTrim, d * 0.555, 1.007, -0.039, 0.18, 0.732, 0.208)
    }
    k.box(blue, 0, 2.217, -0.211, 1.625, 0.327, 0.761, 0.013)
    k.face(
      print(
        'atm marquee',
        829,
        155,
        (c) => {
          rect(c, 0, 0, 829, 155, '#102856')
          stroke(
            c,
            [
              [35, 44],
              [92, 18],
              [225, 26],
              [278, 43],
            ],
            '#ed3540',
            7,
          )
          text(c, 'MIZUHO', 159, 85, 54, '#fafbfb', 680, 256, EN)
          text(c, 'みずほ銀行', 438, 81, 44, '#fafbfb', 590)
          text(c, 'ATM', 686, 79, 71, '#fff', 610, 161, EN)
        },
        -1.33,
      ),
      0,
      2.232,
      -0.6,
      1.505,
      0.273,
    )
    k.box(lamp, 0, 2.039, -0.296, 1.294, 0.033, 0.134)
    k.box(blue, 0, 0.604, -0.104, 0.954, 1.187, 0.637, 0.039)
    k.box(plastic, 0, 1.27, -0.11, 0.937, 0.649, 0.35, 0.037)
    k.box(steelTrim, 0, 0.96, -0.407, 1.001, 0.149, 0.451, 0.022)
    k.box(innerScreen(), 0, 1.184, -0.372, 0.44, 0.262, 0.047, 0.014, [-0.616, 0, 0])
    k.face(
      print(
        'atm display',
        490,
        252,
        (c) => {
          rect(c, 0, 0, 490, 252, '#effbfd')
          rect(c, 0, 0, 490, 43, '#224986')
          text(c, 'お取引をお選びください', 237, 21, 24, 'white', 680)
          ;['お引出し', 'お預入れ', 'お振込み', '残高照会', '通帳記入', 'その他'].forEach((str, i) => {
            const x = 21 + 154 * (i % 3),
              y = 61 + 85 * Math.floor(i / 3)
            rect(c, x, y, 136, 65, i === 0 ? '#e47160' : '#517caf', 8)
            text(c, str, x + 68, y + 31, 22, 'white', 650)
          })
        },
        -1.26,
      ),
      0,
      1.205,
      -0.406,
      0.398,
      0.22,
      [-0.616, 0, 0],
    )
    k.box(dark, 0, 0.511, -0.426, 0.921, 0.724, 0.055)
    k.box(blue, 0, 0.511, -0.454, 0.903, 0.704, 0.015)
    for (const t of sides) {
      k.box(dark, 0.305 * t, 1.428, -0.299, 0.259, 0.069, 0.036, 0.006)
      k.box(glow(0x71d78b, 2.91), 0.305 * t, 1.428, -0.318, 0.226, 0.018, 0.007)
      for (let a = 0; a < 4; a++) k.box(edge, t * 0.343, 0.842, -0.481 + a * 0.028, 0.107, 0.013, 0.026)
    }
  })
}
function innerScreen() {
  return detail(0x252a35)
}

// Poster cases and paid-area ATM. The floor stays open across the
// full transfer route, including the turn to the central down flight.
export function buildBridge(scene, surface, world) {
  const walk = world.zone(0, 'mezz')
  const k = new Kit('中二階 · transfer passage', 13)
  k.at(0, -MID, 0, 0, () => {
    const floor = structure(k, walk, surface)
    illumination(k)
    routes(k, walk)
    guidance(k)
    for (const t of sides) {
      const local = t < 0,
        x = (local ? LOCAL : 0) + t * 2.908
      displayPanel(k, x, crossing, -t * R, local ? 2.689 : 3.131, local ? neighborhood(local) : lightbox())
      const spots = local
        ? [22.1, 23.04, 32.1, 33.04, 45.9, 46.84, 47.78]
        : [30.1, 31.04, 32, 47.1, 48.04, 48.98, 54.1, 55.04]
      for (const [j, z] of spots.entries())
        displayPanel(k, x, z, -t * R, 0.722, posters((j * 3 + Math.floor(j / 3) + (local ? 5 : 0)) % 11))
      for (const z of local ? [24.821, 35.71, 49.08] : [33.1, 45.952, 52.65]) {
        k.box(steelTrim, x - t * 0.158, 1.251, z, 0.424, 2.548, 0.705, 0.059)
        k.box(edge, x - t * 0.164, 0.125, z, 0.439, 0.268, 0.722, 0.031)
        walk.block('wall pier', x - t * 0.165, z, 0.451, 0.728)
        k.at(x - t * 0.378, 0, z, -t * R, () => {
          k.face(
            icon(local ? '1・2  各駅停車' : '3・4  快速', local ? 'Local' : 'Rapid'),
            0,
            1.637,
            -0.012,
            0.561,
            0.153,
          )
        })
      }
    }
    notices(k, walk, surface)
    bank(k, walk, surface)
    bakeShading(floor, world.bridge, 15.5)
  })
  return k.finish(scene)
}
