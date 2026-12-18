// The north arcade is much deeper. Its outermost bay runs through Hotel
// Mets with the flower shop on the west side. The larger signs seen from
// the street and the yellow guides inside hang on opposite sides of a box.
import { LOCAL, PLAZA, HALL_AXIS, NORTH_END, SOUTH_END } from './layout.js'
import { steel, detail, glow, paint, enamel, R, PI } from './kit.js'
import { print, rect, text, stroke, circle, EN, gradient } from './surface.js'
import { downlightAt } from './irradiance.js'
import { clock } from './signs.js'
import { posters } from './shops.js'
import { diagram } from './stationMap.js'
import { routes } from './road.js'
import { florist } from './florist.js'

const silver = steel(0xa19e97),
  dark = enamel(0x262627),
  navy = enamel(0x192544)
const linen = paint(0xd8d6cc),
  joint = detail(0x817c74),
  lamp = glow(0xfffcf1, 4.12)
const both = [-1, 1]
const black = '#1a2022'
const white = '#fefefb'

function entrance(side) {
  const north = side > 0
  return print(
    'entrance panel ' + side,
    1584,
    149,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#cacbc2', white, white, white, '#d8dbce'))
      rect(c, 0, 0, 671, h, gradient(c, 0, h, '#085837', '#149454', '#159355', '#006641'))
      // Geometric rail monogram
      stroke(
        c,
        [
          [526, 69],
          [534, 79],
          [552, 79],
          [561, 70],
          [561, 29],
          [630, 29],
          [637, 36],
          [637, 46],
          [631, 53],
          [586, 53],
          [586, 35],
        ],
        white,
        15,
      )
      stroke(
        c,
        [
          [586, 47],
          [586, 87],
        ],
        white,
        15,
      )
      stroke(
        c,
        [
          [608, 54],
          [642, 85],
        ],
        white,
        16,
      )
      text(c, 'JR東日本', 582, 111, 25, white, 770, 122)
      text(c, '高円寺駅', 799, 49, 58, black, 810, 221)
      text(c, 'Kōenji Station', 801, 105, 36, black, 589, 216, EN)
      text(c, north ? '北口' : '南口', 1014, 41, 38, black, 678, 171)
      text(c, north ? 'North Entrance' : 'South Entrance', 1076, 80, 25, black, 580, 198, EN)
      text(c, north ? '北入口　 북쪽 입구' : '南入口　 남쪽 입구', 1067, 111, 20, black, 540, 179)
    },
    -1.39,
  )
}

function direction(side) {
  const north = side > 0
  return print(
    'way out ' + side,
    1424,
    141,
    (g, w, h) => {
      rect(g, 0, 0, w, h, '#ffcf19')
      rect(g, 1118, 0, 306, h, '#faf9f2')
      text(g, north ? '北 口' : '南 口', 958, 47, 59, black, 814, 183)
      text(g, north ? 'North Exit' : 'South Exit', 958, 108, 34, black, 562, 172, EN)
      text(
        g,
        north ? '高円寺純情商店街　庚申通り　バスのりば' : '高円寺パル商店街　新高円寺駅　バスのりば',
        414,
        49,
        44,
        black,
        682,
        774,
      )
      text(
        g,
        north
          ? 'Junjō Shopping Street      Kōshin-dōri     Buses'
          : 'PAL Shopping Street      Shin-kōenji Station      Buses',
        416,
        105,
        27,
        black,
        540,
        756,
        EN,
      )
      text(g, 'タクシー', 1235, 46, 38, black, 678, 181)
      text(g, 'Taxis', 1235, 97, 28, black, 600, 161, EN)
      for (const x of [1061, 1362]) {
        stroke(
          g,
          [
            [x, 117],
            [x, 26],
          ],
          black,
          16,
        )
        stroke(
          g,
          [
            [x - 38, 65],
            [x, 25],
            [x + 38, 65],
          ],
          black,
          16,
        )
      }
    },
    -1.18,
  )
}

function transit(side) {
  const route = routes.find((r) => r.side === side)
  return print(
    'bus information ' + side,
    408,
    672,
    (c, w, h) => {
      const blue = side > 0 ? '#134775' : '#243668'
      rect(c, 0, 0, w, h, '#f1f2ec')
      rect(c, 0, 0, w, 97, blue)
      text(c, 'バスのりば', 204, 34, 43, white, 771, 360)
      text(c, 'Bus stop information', 204, 76, 21, white, 592, 345, EN)
      rect(c, 21, 121, 80, 80, blue, 6)
      text(c, '' + route.bay, 61, 160, 63, white, 681, 76, EN)
      text(c, route.route + '  ' + route.to, 252, 144, 35, blue, 737, 253)
      text(c, route.en, 251, 183, 22, blue, 617, 251, EN)
      // A diagram, not a dated timetable.
      rect(c, 21, 221, 366, 273, '#e2e6d8')
      stroke(
        c,
        [
          [50, 294],
          [50, 443],
          [353, 443],
          [353, 294],
          [50, 294],
        ],
        white,
        45,
      )
      stroke(
        c,
        [
          [52, 246],
          [52, 290],
          [355, 290],
          [355, 251],
        ],
        white,
        32,
      )
      rect(c, 124, 328, 157, 76, '#b7d4a1', 16)
      for (const i of [100, 201, 302])
        for (const y of [275, 457]) rect(c, i - 23, y - 9, 46, 18, '#8399a2', 4)
      circle(c, 203, 453, 27, '#dc5632', '#fff', 4)
      text(c, '' + route.bay, 203, 452, 34, white, 700, 39, EN)
      rect(c, 123, 492, 158, 43, blue)
      text(c, '高円寺駅', 201, 513, 26, white, 680, 138)
      text(c, side > 0 ? '関東バス' : '京王バス', 204, 579, 31, blue, 696, 347)
      text(c, 'バスのりばで時刻表をご確認ください', 204, 633, 19, black, 542, 354)
    },
    -0.945,
  )
}

function panels(k, x, s, side, ad) {
  k.at(x, 0, s, side * R, () => {
    k.box(navy, 0, 1.701, 0, 1.079, 3.46, 0.848, 0.012)
    k.box(silver, 0, 0.087, 0, 1.101, 0.174, 0.88, 0.008)
    for (const j of [0.166, 1.386, 2.654]) k.box(dark, 0, j, 0, 1.082, 0.009, 0.852)
    for (const t of both) {
      k.box(joint, t * 0.515, 1.7, -0.426, 0.012, 3.29, 0.007)
      k.box(silver, 0, 1.472, t * 0.433, 0.807, 1.31, 0.048, 0.008)
      k.box(dark, 0, 1.472, t * 0.458, 0.784, 1.283, 0.025, 0.007)
      k.face(
        t > 0 && ad % 2 ? transit(side) : posters((ad * 2 + (t > 0 ? 1 : 0) + (side > 0 ? 3 : 0)) % 11),
        0,
        1.472,
        t * 0.474,
        0.751,
        1.239,
        t < 0 ? 'front' : 'back',
      )
      k.box(silver, 0, 0.748, t * 0.433, 0.729, 0.067, 0.036)
      k.face(
        print('blue pier notice', 329, 36, (g, w, h) => {
          rect(g, 0, 0, w, h, '#f9f7ed')
          circle(g, 22, 18, 14, '#d53927')
          rect(g, 14, 16, 16, 4, white)
          text(g, '駅構内は禁煙です    No Smoking', 182, 18, 19, black, 670, 269)
        }),
        0,
        0.748,
        t * 0.455,
        0.686,
        0.056,
        t < 0 ? 'front' : 'back',
      )
    }
  })
}

function lid(k, start, end, roof) {
  const w = end - start,
    x = (start + end) / 2,
    z = 1.851
  k.box(roof, x, 3.485, z, w, 0.168, 8.829)
  const n = Math.round(w / 1.058)
  for (let j = 0; j < n; j++) {
    const v = start + ((j + 0.5) * w) / n
    k.box(joint, v - w / (2 * n), 3.399, z, 0.013, 0.006, 8.807)
    if (j % 2 !== 0) continue
    for (const s of [-0.832, 1.846, 4.562]) {
      k.disc(silver, v, 3.393, s, 0.158, 'bottom')
      k.disc(dark, v, 3.391, s, 0.134, 'bottom')
      k.disc(lamp, v, 3.383, s, 0.104, 'bottom')
      downlightAt(v, s, false, 3.391)
    }
  }
  for (let j = -3; j <= 3; j++) {
    const s = 1.193 + j * 1.258
    k.box(joint, x, 3.397, s, w + 0.002, 0.008, 0.012)
    if (j !== -1 && j !== 2) continue
    k.box(silver, x, 3.389, s, w, 0.021, 0.199)
    for (let l = -2; l <= 2; l++) k.box(dark, x, 3.376, s + 0.037 * l, w, 0.018, 0.018)
  }
}

function boxLight(k, x, side) {
  k.at(x, 0, PLAZA, side * R, () => {
    for (const sign of both) {
      k.box(silver, 2.415 * sign, 3.151, 0, 0.025, 0.482, 0.034)
      k.box(linen, 2.415 * sign, 3.381, 0, 0.156, 0.042, 0.126)
    }
    k.box(dark, 0, 2.799, 0, 5.457, 0.543, 0.142, 0.009)
    k.face(entrance(side), 0, 2.8, -0.074, 5.395, 0.487)
    k.face(direction(side), 0, 2.8, 0.074, 5.384, 0.483, 'back')
    k.box(silver, 0, 2.523, 0, 5.438, 0.023, 0.161)
  })
}

function clockPier(k, x, s) {
  k.pipe(silver, [x, 0.008, s], [x, 3.472, s], 0.368, 42)
  k.pipe(enamel(0x689ca4), [x, 0.147, s], [x, 1.924, s], 0.373, 40)
  for (const y of [0.052, 0.121, 1.065, 1.934, 2.931, 3.321]) {
    k.pipe(silver, [x, y, s], [x, y + 0.058, s], 0.379, 40)
  }
  for (const a of [-R, PI, R])
    k.at(
      x,
      0,
      s,
      a,
      () => {
        k.box(silver, 0, 2.438, 0.393, 0.564, 0.639, 0.092, 0.023)
        clock(k, 0, 0.491, 2.441, true)
      },
      0.999,
    )
}

function westWall(k, sign, x) {
  k.at(x, 0, sign > 0 ? 6.171 : -2.444, sign > 0 ? 0 : PI, () => {
    k.box(silver, 0, 1.512, -0.049, 2.652, 1.652, 0.077, 0.018)
    k.box(dark, 0, 1.516, -0.089, 2.601, 1.593, 0.065, 0.012)
    k.face(diagram(), 0, 1.516, -0.127, 2.549, 1.361)
    k.box(lamp, 0, 2.28, -0.142, 2.572, 0.027, 0.066)
    for (const y of [0.66, 2.338]) k.box(joint, 0, y, -0.062, 2.611, 0.02, 0.15)
  })
}

function cabinet(k, world, x, width) {
  const z = -1.557
  world.block('arcade display', x, z, width, 1.815, true)
  k.at(x, 0, z, PI, () => {
    k.box(paint(0xb8b6af), 0, 1.69, 0, width, 3.426, 1.759)
    k.box(silver, 0, 0.082, -0.901, width, 0.167, 0.089)
    for (let j = -3; j <= 3; j++) {
      const u = (width / 7) * (j + 0.5)
      k.box(joint, u, 1.771, -0.884, 0.016, 3.283, 0.019)
      k.box(joint, 0, 0.225 + (j + 3) * 0.524, -0.883, width - 0.002, 0.013, 0.011)
    }
    for (const t of both) {
      const dx = t * 2.577
      k.box(silver, dx, 1.267, -0.899, 0.907, 2.487, 0.056)
      k.box(linen, dx, 1.259, -0.935, 0.847, 2.421, 0.048)
      k.box(dark, dx - 0.301, 1.102, -0.964, 0.059, 0.192, 0.011)
      k.pipe(silver, [dx - 0.301, 1.112, -0.978], [dx - 0.146, 1.112, -0.978], 0.015, 10)
      for (const y of [0.162, 1.941])
        for (let j = 0; j < 5; j++) k.box(joint, dx, y + j * 0.024, -0.962, 0.385, 0.012, 0.007)
    }
    for (const j of [-1, 0, 1]) {
      const a = j * 1.226
      k.box(dark, a, 1.561, -0.945, 1.113, 1.608, 0.138, 0.017)
      k.box(silver, a, 1.564, -1.013, 1.049, 1.562, 0.044, 0.01)
      k.face(j === 1 ? transit(1) : posters(j === 0 ? 3 : 5), a, 1.562, -1.041, 0.989, 1.499)
      k.box(dark, a, 2.359, -1.092, 1.179, 0.083, 0.29, 0.004)
      k.box(lamp, a, 2.311, -1.154, 0.992, 0.014, 0.05)
    }
    k.box(navy, 0, 2.674, -0.967, 3.719, 0.409, 0.163)
    k.face(
      print(
        'north cabinet',
        826,
        74,
        (g, w, h) => {
          rect(g, 0, 0, w, h, '#132c4c')
          text(g, '高円寺駅 周辺案内', 216, 37, 39, white, 705, 381)
          text(g, 'Kōenji Station Area', 612, 40, 30, white, 593, 328, EN)
        },
        -1.065,
      ),
      0,
      2.674,
      -1.054,
      3.656,
      0.347,
    )
  })
}

// World axes and station ground level. Counters and the blue piers close
// off the wings on both sides, leaving the full width of the folding screen.
export function porticos(k, surface, world, roof) {
  k.at(LOCAL, 0, HALL_AXIS, PI, () => {
    for (const t of both) {
      const north = t > 0,
        point = (u) => (north ? u : LOCAL - u)
      const limit = north ? NORTH_END : SOUTH_END
      const full = point(north ? 20.579 : 12.659)
      const edge = point(8.04)
      lid(k, Math.min(edge, full), Math.max(edge, full), roof)
      boxLight(k, point(9.281), t)
      for (const [i, u] of (north ? [8.052, 12.469] : [8.052, 12.104]).entries()) {
        for (const j of both) {
          const v = PLAZA + j * 3.126
          const x = point(u)
          panels(k, x, v, t, i + (j > 0 ? 1 : 4) + (north ? 0 : 2))
          world.block('blue pier', x, v, 0.965, 1.11, true)
          // Side returns, including the extra reach to the east wall.
          const end = j > 0 ? 6.219 : -2.483
          const lo = v + j * 0.528,
            w = Math.abs(end - lo),
            s = (lo + end) / 2
          k.box(roof, x, 1.735, s, 0.481, 3.479, w + 0.056)
          k.box(silver, x, 0.08, s, 0.49, 0.161, w + 0.075)
          world.block('pier return', x, s, 0.514, w + 0.028, true)
        }
        k.box(linen, point(u), 3.259, 1.814, 0.736, 0.391, 8.673)
        k.box(silver, point(u), 3.056, 1.814, 0.74, 0.023, 8.678)
      }
      for (const j of both) {
        const x = point(limit)
        const end = j === 1 ? 6.344 : -2.558
        const start = PLAZA + j * 2.584
        const s = (start + end) * 0.5,
          h = Math.abs(start - end)
        world.block('portal partition', x, s, 0.204, h, true)
        k.box({ ...roof, color: north ? 0x282829 : 0x172040 }, x, 1.707, s, 0.197, 3.416, h)
        k.box(silver, x, 0.064, s, 0.215, 0.133, h)
        k.box(silver, x, 1.683, start, 0.231, 3.39, 0.046, 0.006)
      }
      westWall(k, north ? -1 : 1, point(10.122))
      // Street information on the return side.
      const x = point(10.256)
      for (let j = -1; j <= 1; j++) {
        const v = x + j * 0.929,
          s = north ? 6.171 : -2.444
        k.box(dark, v, 1.522, s - 0.04 * t, 0.879, 1.262, 0.091, 0.014)
        k.face(
          j ? posters(north ? 3 + j : 2 + j) : transit(t),
          v,
          1.522,
          s - 0.089 * t,
          0.816,
          1.197,
          north ? 'front' : 'back',
        )
      }
      for (const j of both) {
        const s = j > 0 ? 6.173 : -2.449
        world.block('passage lightbox', point(10.188), s, 2.744, 0.208, true)
      }
    }
    clockPier(k, 8.027, 4.309)
    world.block('clock pier', 8.027, 4.309, 0.757, 0.757, true)
    // Cast from the masonry behind the bays. The detailed bouquets and
    // slats never enter the depth pass for the full elevated railway.
    k.box(roof, 16.448, 1.671, 6.233, 7.23, 3.412, 0.09)
    k.box(roof, 16.448, 1.671, -2.184, 7.23, 3.412, 0.092)
    cabinet(k, world, 16.472, 7.59)
    florist(k, surface, world)
  })
}
