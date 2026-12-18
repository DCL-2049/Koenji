import { routeTiles } from './tactile.js'
import { gateBank, ticketPaddles } from './fareGates.js'
import { downlightAt, tubeAt } from './irradiance.js'
import { screenArt, ticketHardware, ticketCounter, ticketBank } from './ticketHardware.js'
import { bakeShading, ceilingFinish, wallFinish, brushedAlloy, terrazzo } from './indoor.js'
import { glossFloor } from './sky.js'
import { Kit, PI, R, finish, detail, enamel, steel, polish, glow, paint, random, lit, dull } from './kit.js'
import { canvas, print, text, rect, stroke, gradient, circle, texture, EN } from './surface.js'
import { coverOpening } from './bridge.js'
import {
  DEPTH,
  LOCAL,
  RETAIL_END,
  ISLANDS,
  GATES,
  STREET,
  RUN,
  OPENING,
  liftAt,
  LOWER_WELLS,
  HALL_AXIS,
} from './walk.js'
import { directionBoard } from './wayfinding.js'
import { sweets, SWEETS } from './confectionery.js'
import { clock } from './signs.js'
import { routeMap } from './fare-map.js'
import { concourseShops, retailFronts, pavementLife, posters, TICKET_OFFICE } from './shops.js'

const southEnd = 8.04,
  northEnd = LOCAL - southEnd,
  center = LOCAL / 2
import { porticos } from './porticos.js'
import { GATE_HALL, NORTH_END, SOUTH_END } from './layout.js'
const ceiling = 3.49
const headroom = (x, s) =>
  x > GATE_HALL.left && x < GATE_HALL.right && s > GATE_HALL.rear && s < GATE_HALL.front
    ? GATE_HALL.top
    : ceiling
const pinMetal = steel(0x828480)
const graphite = enamel(0x25292d),
  pearl = enamel(0xeae9df)
const aluminum = brushedAlloy()
const warm = glow(0xffeed1, 4.61)
const glazed = finish(
  {
    transparent: true,
    opacity: 0.215,
    roughness: 0.138,
    metalness: 0.56,
    color: 0x87a8a9,
    envMapIntensity: 1.3,
    depthWrite: false,
  },
  { casts: false },
)()

function wallPanel(k, walk, x, s, w, d, finish, cap = aluminum, h = ceiling) {
  walk.block('concourse wall', x, s, w, d)
  k.box(finish, x, h / 2, s, w, h, d)
  k.box(cap, x, 0.093, s, w + 0.025, 0.186, d + 0.024)
}

function structure(k, surface, walk, world) {
  const length = 38.55,
    width = southEnd - northEnd
  // A continuous floor behind the steps. Two slots in the ceiling are left
  // for the lower flights and a matching pair for the two elevator cars.
  const tile = glossFloor(terrazzo()),
    paint = wallFinish()
  k.box(surface.wall(0x777976), center, -0.083, 48.965, width, 0.157, length)
  k.face(tile, center, 0, 48.965, width, length, 'top')
  const roof = ceilingFinish()
  const slab = (a, b, s1, s2) => {
    k.box(roof, (a + b) / 2, ceiling + 0.06, (s1 + s2) / 2, b - a, 0.12, s2 - s1)
  }
  const lifts = ISLANDS.map((base) => {
    const x = LOCAL - base,
      s = HALL_AXIS - liftAt(base)
    return [x - 1.146, x + 1.146, s - 1.146, s + 1.146]
  })
  const holes = LOWER_WELLS.map(({ x, s, half }) => [
    LOCAL - x - half,
    LOCAL - x + half,
    HALL_AXIS - s,
    HALL_AXIS - s + OPENING,
  ])
  const join = detail(0x98968d)
  const { left, right, rear, front, top } = GATE_HALL
  const bay = [left, right, rear, front]
  const panels = (h) => (x, s, w, d) => {
    k.box(roof, x, h + 0.063, s, w, 0.126, d)
    const start = s - d / 2,
      left = x - w / 2
    for (let a = Math.ceil(start / 1.068) * 1.068; a < start + d - 0.004; a += 1.068)
      k.box(join, x, h - 0.004, a, w, 0.005, 0.007)
    for (let a = Math.ceil(left / 1.19) * 1.19; a < left + w - 0.004; a += 1.19)
      k.box(join, a, h - 0.003, s, 0.007, 0.005, d)
  }
  coverOpening(k, [northEnd, southEnd, 29.68, 68.24], [bay, lifts[1], ...holes], panels(ceiling))
  coverOpening(k, bay, [lifts[0]], panels(top))
  const step = top - ceiling,
    h = (ceiling + top) / 2
  // Close the reveals at the changes in ceiling height, trimming the
  // opening with a folded stainless edge instead of a dark open gap.
  for (const dir of [-1, 1]) {
    const x = dir < 0 ? left : right,
      s = dir < 0 ? rear : front
    k.box(roof, x + dir * 0.034, h, (rear + front) / 2, 0.071, step + 0.009, front - rear)
    k.box(roof, (left + right) / 2, h, s + dir * 0.036, right - left + 0.132, step + 0.008, 0.076)
    k.box(aluminum, x + dir * 0.017, ceiling - 0.008, (rear + front) / 2, 0.055, 0.022, front - rear)
    k.box(aluminum, (left + right) / 2, ceiling - 0.008, s + dir * 0.016, right - left + 0.081, 0.021, 0.053)
  }
  // Staff side bulkheads continue to the high ceiling.
  k.box(paint, -15.543, h, 55.891, 3.626, step + 0.013, 6.876)
  k.box(paint, -17.003, h, 51.603, 0.709, step + 0.01, 1.719)
  k.box(paint, -17.013, h, 50.247, 0.711, step + 0.01, 1.013)
  for (let j = 0; j < 6; j++) k.box(join, -13.725, h, 52.574 + j * 1.141, 0.017, step, 0.012)
  k.box(aluminum, -13.711, ceiling, 55.891, 0.05, 0.023, 6.876)
  // Close the small reveal between adjoining flights, behind the landing.
  wallPanel(k, walk, center, 29.836, width, 0.236, paint)
  const [stair, esc] = holes
  wallPanel(
    k,
    walk,
    (esc[0] + stair[1]) * 0.5,
    (stair[2] + stair[3]) / 2,
    esc[0] - stair[1] - 0.137,
    OPENING + 0.012,
    paint,
  )
  wallPanel(k, walk, center, 30.32, 8.39, 1.058, paint)
  // South staff rooms turn continuously behind the accessible JR counter.
  wallPanel(k, walk, 4.631, 39.951, 6.554, 20.087, paint)
  // The machine bank sits in a recess. At the gate end only its
  // sloping header and tray noses should project from the tiled face.
  const bayFront = ticketBank.s + ticketBank.width / 2 + 0.049,
    bayRear = ticketBank.s - ticketBank.width / 2 - 0.049,
    reveal = 0.569
  for (const [p, q] of [
    [44.346, bayRear],
    [bayFront, 59.36],
  ]) {
    wallPanel(k, walk, 0, (p + q) / 2, 3.554, q - p, paint)
  }
  wallPanel(k, walk, reveal / 2, ticketBank.s, 3.554 - reveal, bayFront - bayRear, paint)
  k.box(paint, -1.494, 3.281, ticketBank.s, 0.568, 0.432, bayFront - bayRear + 0.009)
  for (let j = -2; j <= 2; j++) k.box(join, -1.781, 3.28, ticketBank.s + 1.161 * j, 0.008, 0.426, 0.009)
  k.box(paint, -1.685, h, 51.853, 0.187, step + 0.012, 15.017)
  for (let j = 0; j <= 12; j++) k.box(join, -1.781, h, 44.511 + j * 1.19, 0.013, step, 0.011)
  k.box(aluminum, -1.789, ceiling + 0.011, 51.853, 0.033, 0.028, 15.011)
  wallPanel(k, walk, 1.367, 41.428, 0.349, 5.863, paint)
  // Northern bank of lockers on the public side and paid-area service rooms.
  wallPanel(k, walk, LOCAL, 55.89, 3.55, 6.869, paint)
  wallPanel(k, walk, LOCAL - 4.824, 55.078, 6.081, 8.557, paint)
  wallPanel(k, walk, LOCAL - 3.955, 50.24, 5.635, 0.98, paint)
  wallPanel(k, walk, LOCAL - 5.472, 39.887, 4.913, 19.97, paint)
  // Mirror the network case to keep the counter's jamb free.
  {
    k.at(-1.793, 0, 47.41, -R, () => {
      const frame = steel(0x74736c)
      k.box(aluminum, 0, 0.084, 0, 5.31, 0.168, 0.024)
      for (let j = -2; j <= 2; j++) k.box(detail(0x77766c), j * 1.057, 1.814, 0, 0.013, 3.248, 0.014)
      for (const h of [1.11, 2.195, 3.24]) k.box(detail(0x74746c), 0, h, 0, 5.312, 0.012, 0.009)
      // On the local side the glazed ticket office occupies the end of
      // this wall. Fit the entire lightbox between its jamb and the hatch.
      const jamb = TICKET_OFFICE.s - TICKET_OFFICE.depth / 2
      const left = 47.41 - jamb + 0.15
      const right = 1.783 - 1.036 / 2 - 0.15
      const scale = (right - left) / 3.353
      k.at(
        (left + right) / 2,
        1.62,
        0,
        0,
        () => {
          k.box(frame, 0, 0, -0.043, 3.353, 1.139, 0.084, 0.014)
          k.box(graphite, 0, 0.002, -0.087, 3.3, 1.083, 0.028, 0.009)
          k.face(routeMap(), 0, 0.004, -0.104, 3.226, 1.007)
          k.box(warm, 0, 0.526, -0.109, 3.165, 0.019, 0.042)
        },
        scale,
      )
      k.box(frame, 1.783, 1.066, -0.012, 1.036, 2.132, 0.035)
      k.box(surface.shell(0xb4b4aa), 1.783, 1.055, -0.038, 0.981, 2.056, 0.027)
      k.box(aluminum, 1.781, 0.184, -0.052, 0.975, 0.313, 0.016)
      k.box(aluminum, 1.394, 1.002, -0.066, 0.078, 0.226, 0.011)
      k.pipe(pinMetal, [1.39, 1.011, -0.092], [1.524, 1.011, -0.092], 0.016)
      k.box(pinMetal, 1.395, 1.013, -0.074, 0.028, 0.028, 0.037)
      k.face(
        print('staff hatch', 284, 104, (c, w, h) => {
          rect(c, 0, 0, w, h, '#f0efe8')
          text(c, '係員専用', 142, 35, 42, '#272f33', 620)
          text(c, 'STAFF  ONLY', 142, 81, 20, '#414547', 600, 207, EN)
        }),
        1.78,
        1.653,
        -0.054,
        0.281,
        0.102,
      )
      for (let j = 0; j < 11; j++) k.box(graphite, 1.79, 0.463 + j * 0.016, -0.059, 0.373, 0.007, 0.012)
    })
  }

  // The two shops open onto the public passage directly opposite the readers.
  const first = SWEETS.x - SWEETS.w / 2,
    last = SWEETS.x + SWEETS.w / 2
  for (const [a, b] of [
    [northEnd, first],
    [last, center - 5.945],
    [center + 5.945, southEnd],
  ]) {
    wallPanel(k, walk, (a + b) / 2, 68.155, b - a, 0.215, paint)
  }
  for (const x of [first - 0.041, last + 0.041]) wallPanel(k, walk, x, 67.414, 0.082, 1.327, paint)
  sweets(k, surface, walk)
  const extra = RETAIL_END - 68.24
  k.box(surface.wall(0x777976), center, -0.086, 68.24 + extra * 0.5, 11.95, 0.165, extra + 0.021)
  slab(center - 6, center + 6, 68.23, RETAIL_END + 0.05)
  // Opaque rear shell under the elevated deck. It closes the low-sun path
  // behind the display cases, leaving light to enter through the doors.
  k.box(paint, center, 1.74, RETAIL_END + 0.065, 11.99, 3.49, 0.114)
  for (const t of [-1, 1]) k.box(paint, center + 6.046 * t, 1.74, 71.683, 0.139, 3.491, 6.954)
  for (const t of [-1, 1]) {
    const x = t > 0 ? southEnd - 0.066 : northEnd + 0.066
    for (const z of [59.431, 68.12]) k.box(aluminum, x, 1.755, z, 0.195, 3.518, 0.123)
    wallPanel(k, walk, x, 44.55, 0.21, 29.78, paint)
    // The passage is continuous under the overhang on both sides.
    for (const s of [59.353, 68.12]) wallPanel(k, walk, x + t * 2.507, s, 4.981, 0.151, paint)
    k.box(surface.wall(0x85847c), x + t * 2.483, -0.1, 63.729, 5.02, 0.181, 8.88)
    // Butt the paving against the hall at the threshold. The two floor
    // finishes must never cover the same strip across the doorway.
    const lip = t > 0 ? southEnd : northEnd
    const span = t < 0 ? 12.858 : 4.929
    k.face(tile, lip + (t * span) / 2, 0, 63.729, span, 8.88, 'top')
  }
  // Deep longitudinal soffit leading to the clock pier. The underside
  // carries a row of warm spots that graze the stainless steel.
  const spine = center - 4.119
  for (const [a, b, head, depth] of [
    [rear, front, top, 0.389],
    [front, 68.24, ceiling, 0.285],
  ]) {
    const lower = head - depth,
      z = (a + b) / 2
    k.box(roof, spine, head - depth * 0.5, z, 1.081, depth, b - a, 0.011)
    for (const side of [-1, 1]) k.box(aluminum, spine + side * 0.526, lower + 0.012, z, 0.031, 0.025, b - a)
    for (let j = 0; a + 0.59 + j * 1.249 < b; j++) {
      const s = a + 0.59 + 1.249 * j
      k.box(join, spine, lower - 0.002, s - 0.477, 1.008, 0.006, 0.009)
      if (j % 2 && Math.abs(s - 53.424) > 0.494) {
        k.disc(aluminum, spine, lower - 0.005, s, 0.132, 'bottom')
        k.disc(warm, spine, lower - 0.009, s, 0.099, 'bottom')
        downlightAt(LOCAL - spine, HALL_AXIS - s, false, lower)
      }
    }
  }
  // Shallow box beams with recessed downlights and air grilles.
  for (const z of [42.481, 60.17, 65.92]) {
    k.box(roof, center, 3.337, z, width, 0.328, 0.66, 0.027)
    for (let i = -5; i <= 5; i++) {
      const x = center + i * 2.88
      k.disc(graphite, x, 3.169, z, 0.116, 'bottom')
      k.disc(warm, x, 3.166, z, 0.095, 'bottom')
      downlightAt(LOCAL - x, HALL_AXIS - z, false, 3.166)
    }
    for (const t of [-1, 1]) {
      k.box(aluminum, center + 6 * t, 3.157, z, 1.708, 0.031, 0.348)
      for (let j = -4; j <= 4; j++) k.box(graphite, center + 6 * t, 3.137, z + j * 0.034, 1.658, 0.021, 0.014)
    }
  }
  for (let i = -5; i <= 5; i++) {
    const x = center + i * 2.77
    for (const z of [38.3, 41.2, 45.92, 49, 52, 55, 58, 61.8, 64.731, 67.12]) {
      if (Math.abs(x - islandX(x)) < 1.81 && (z < 40 || (z > 44 && z < 60))) continue
      if (z > 44 && z < 60 && Math.abs(x - center) > 5.66) continue
      if (z > rear && Math.abs(x - spine) < 0.689) continue
      if (Math.abs(z - GATES) < 1.81 && Math.abs(x - TICKET_OFFICE.x) < 1) continue
      if (z > 60.49 && z < 65.473 && Math.abs(x - center) < 3.225) continue
      const high = headroom(x, z)
      downlightAt(LOCAL - x, HALL_AXIS - z, false, high)
      k.ring(aluminum, x, high - 0.012, z, 0.146, 0.013, 'bottom', 16)
      k.disc(graphite, x, high - 0.014, z, 0.137, 'bottom')
      k.disc(warm, x, high - 0.022, z, 0.119, 'bottom')
    }
  }
  // Three-metre twin-lamp troughs over the ticket-hall shopfronts.
  // Keep the downlights around them and either side of the service piers.
  const tube = glow(0xedf6f9, 4.947)
  for (const dx of [-3.298, -1.071, 1.097, 3.22]) {
    const x = center + dx,
      s = 63.029
    k.box(aluminum, x, 3.473, s, 0.315, 0.051, 4.228, 0.007)
    k.box(graphite, x, 3.446, s, 0.263, 0.019, 4.147)
    for (const q of [-1, 1]) {
      k.box(tube, x + 0.052 * q, 3.43, s, 0.092, 0.024, 4.093, 0.008)
      k.box(pinMetal, x + 0.145 * q, 3.424, s, 0.017, 0.071, 4.141)
    }
    for (let j = -1; j <= 1; j++) k.box(aluminum, x, 3.413, s + j * 1.371, 0.267, 0.017, 0.023)
    tubeAt(LOCAL - x, HALL_AXIS - s, 4.086)
  }
  porticos(k, surface, world, roof)
  return tile
}
function islandX(x) {
  return x < center ? LOCAL : 0
}

// Paired indicator piers face the ticket gates. A narrow screen is set
// into each stainless column, below the coloured line identifier.
function routePier(k, x, s, t, walk) {
  const rapid = t < 0
  const casing = enamel(0x20334d),
    edge = steel(0x777b81),
    black = paint(0x14161a)
  const sign = print(
    'column route ' + rapid,
    512,
    261,
    (c, w, h) => {
      const ink = rapid ? '#fff9f1' : '#22282b'
      rect(c, 0, 0, w, h, rapid ? '#d23521' : '#f4cc2a')
      text(c, rapid ? '3 ・ 4' : '1 ・ 2', 256, 80, 135, ink, 735, 441, EN)
      text(c, rapid ? '中央線（快速）' : '中央・総武線（各駅停車）', 256, 178, 44, ink, 640, 466)
      text(c, rapid ? 'Chūō Line · Rapid' : 'Chūō–Sōbu Line · Local', 256, 229, 25, ink, 570, 462, EN)
    },
    -1.02,
  )
  const map = print(
    'column schedule ' + rapid,
    400,
    559,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#f5f2e9')
      rect(c, 0, 0, w, 51, rapid ? '#c53924' : '#dc9e1e')
      text(c, '時刻表      Timetable', 200, 24, 27, '#fffeee', 710, 362)
      text(c, rapid ? '新宿・東京方面' : '中野・千葉方面', 200, 82, 29, '#28313b', 660, 364)
      const rng = random(t + 859)
      for (let i = 0; i < 15; i++) {
        const y = 110 + i * 29
        rect(c, 6, y, w - 12, 29, i % 2 ? '#e0e3df' : '#f8f8ed')
        rect(c, 6, y, 44, 29, '#294962')
        text(c, '' + (i + 6), 28, y + 14, 18, '#f7fcff', 690, 36, EN)
        let j = 0
        for (let m = 1 + Math.floor(rng() * 3); m < 60 && j < 14; m += 4 + Math.floor(rng() * 3)) {
          text(
            c,
            String(m).padStart(2, '0'),
            66 + 24 * j++,
            y + 14,
            14,
            rng() > 0.7 ? '#ca4522' : '#13304e',
            620,
            21,
            EN,
          )
        }
      }
    },
    0.27,
  )
  walk.block('line display', x, s + 0.347, 0.785, 0.205)
  k.at(x, 0, s + 0.351, PI, () => {
    k.box(edge, 0, 1.489, 0, 0.77, 2.949, 0.152, 0.016)
    k.box(casing, 0, 1.544, -0.047, 0.758, 2.729, 0.105, 0.011)
    k.box(black, 0, 2.675, -0.099, 0.769, 0.408, 0.05, 0.008)
    k.face(sign, 0, 2.683, -0.127, 0.739, 0.378)
    k.box(black, 0, 1.867, -0.109, 0.669, 1.127, 0.069, 0.017)
    k.face(posters(rapid ? 5 : 0), 0, 1.874, -0.146, 0.62, 0.948)
    k.box(edge, 0, 0.776, -0.103, 0.645, 0.893, 0.031, 0.012)
    k.face(map, 0, 0.776, -0.121, 0.602, 0.846)
    for (const y of [1.36, 2.382]) k.box(graphite, 0, y, -0.145, 0.375, 0.011, 0.004)
    k.disc(glow(0x8fdd53, 0.911), 0.267, 1.358, -0.146, 0.008, 'front', 8)
  })
}

function columns(k, surface, walk) {
  for (const s of [44.054, 53.424, 61.31, 65.8]) {
    for (const t of [-1, 1]) {
      const x = center + t * (s < 50 ? 4.33 : s === 65.8 ? 6.284 : 4.119)
      if (s === 53.424 && t > 0) continue
      const r = s === 53.424 ? 0.41 : 0.354
      walk.block('steel pier', x, s, r * 1.902, r * 1.902)
      surface.pointContact(k, x, 0.002, s, r * 1.97)
      k.pipe(aluminum, [x, 0, s], [x, headroom(x, s), s], r, 42)
      for (const h of [0.012, 0.089, 1.061, 2.091, 3.19])
        k.pipe(steel(0x615f59), [x, h, s], [x, h + (h > 0.5 ? 0.013 : 0.077), s], r + 0.006, 24)
      if (s === 53.424 && t === -1) {
        const mint = enamel(0x69afa6)
        k.pipe(mint, [x, 0.121, s], [x, 1.923, s], r + 0.007, 44)
        for (const h of [0.089, 0.633, 1.341, 1.881, 2.061, 2.834]) {
          k.pipe(aluminum, [x, h, s], [x, h + 0.045, s], r + 0.012, 44)
        }
        for (const angle of [-0.403, 1.651, -2.452]) {
          k.at(
            x,
            0,
            s,
            angle,
            () => {
              k.box(aluminum, 0, 2.44, 0.434, 0.484, 0.564, 0.071, 0.016)
              clock(k, 0, 0.494, 2.438, true)
              k.box(steel(0x696d69), 0, 1.631, 0.439, 0.382, 0.232, 0.022, 0.006)
              k.face(
                print('clock column notice', 408, 241, (c, w, h) => {
                  rect(c, 0, 0, w, h, '#e7ece7')
                  text(c, 'きっぷうりば', 199, 49, 47, '#295b54', 724, 329)
                  text(c, 'Tickets', 199, 104, 24, '#283934', 597, 302, EN)
                  rect(c, 14, 138, 380, 85, '#427d76')
                  text(c, '窓口 で の ご 案 内', 199, 175, 33, '#fff', 620, 375)
                }),
                0,
                1.63,
                0.453,
                0.359,
                0.213,
                'back',
              )
            },
            1.028,
          )
        }
        // Match the blue service panel just to the north of the clock.
        const ax = x - 0.379,
          az = s + 0.689
        walk.block('service status', ax, az, 1.087, 0.358)
        k.at(ax, 0, az, PI, () => {
          k.box(enamel(0x1d366a), 0, 0.984, 0, 1.039, 1.96, 0.306, 0.025)
          k.box(aluminum, 0, 0.838, -0.161, 0.969, 1.089, 0.043)
          k.box(dull(0xaa7d56), 0, 0.84, -0.184, 0.921, 1.034, 0.007)
          k.face(
            print('station service cork', 405, 451, (c, w, h) => {
              rect(c, 0, 0, w, h, '#bf8760')
              const rng = random(10274)
              for (let j = 0; j < 42000; j++) {
                rect(
                  c,
                  rng() * w,
                  rng() * h,
                  rng() * 6 + 0.33,
                  rng() * 2 + 0.21,
                  rng() > 0.53 ? '#3a261934' : '#edddac45',
                )
              }
              rect(c, 0, 0, w, h, gradient(c, 43, 447, '#3d200d6f', '#865b3927', '#61260117'))
              for (let i = 0; i < 137; i++) circle(c, rng() * w, rng() * h, 0.74, '#5d3c22')
            }),
            0,
            0.84,
            -0.189,
            0.919,
            1.032,
          )
          for (const t of [-1, 1])
            for (const sign of [-1, 1])
              k.disc(steel(0x7d7568), 0.472 * t, 0.839 + sign * 0.531, -0.185, 0.0055)
          k.box(dull(0x181c1d), 0, 1.673, -0.159, 0.977, 0.527, 0.041)
          k.face(routeMap(), 0, 1.703, -0.184, 0.908, 0.39)
          k.face(glazed, 0, 0.84, -0.193, 0.932, 1.041)
          for (const j of [-1, 1]) {
            k.box(pinMetal, j * 0.483, 0.856, -0.184, 0.019, 1.137, 0.018)
            k.box(pinMetal, 0, 0.836 + j * 0.539, -0.184, 0.958, 0.02, 0.018)
          }
          k.face(
            print(
              'traffic status plate',
              527,
              58,
              (c, w, h) => {
                rect(c, 0, 0, w, h, '#162e4b')
                text(c, '運行情報    Train Status', 260, 30, 33, '#fff', 660, 478)
              },
              -1.01,
            ),
            0,
            1.467,
            -0.185,
            0.912,
            0.092,
          )
        })
      }
      if (s === 44.054) routePier(k, x, s, t, walk)
      if (s === 61.31) {
        const ad = posters(t > 0 ? 2 : 1)
        k.at(x, 1.594, s - (r + 0.015), 0, () => {
          k.box(graphite, 0, 0, 0, 0.488, 0.712, 0.045, 0.014)
          k.face(ad, 0, 0, -0.027, 0.451, 0.672)
        })
      }
    }
  }
}

function tickets(k, surface, walk) {
  const reserved = print(
    'reserved seats',
    668,
    342,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, w, h, '#439231', '#238420', '#277a26'))
      rect(c, 0, 71, w, 187, '#fafcf7')
      rect(c, 22, 100, 128, 128, '#268744', 4)
      circle(c, 86, 164, 58, '#fff')
      circle(c, 105, 133, 12, '#268744')
      stroke(
        c,
        [
          [40, 137],
          [52, 191],
          [104, 191],
        ],
        '#268744',
        10,
      )
      stroke(
        c,
        [
          [100, 148],
          [85, 173],
          [63, 173],
          [51, 197],
        ],
        '#268744',
        16,
      )
      text(c, '指定席券売機', 408, 126, 64, '#10151c', 760, 459)
      text(c, '新幹線・特急・指定席・自由席', 406, 180, 32, '#283327', 560, 449)
      text(c, 'Shinkansen & Express Tickets', 409, 224, 27, '#363e39', 550, 446, EN)
    },
    -1.23,
  )
  const atm = print(
    'ATM',
    332,
    366,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#2396d7', '#1366a7'))
      text(c, 'VIEW', 118, 54, 73, '#fff', 640, 214, EN)
      text(c, 'ATM', 271, 39, 36, '#fff', 790, 92, EN)
      text(c, 'コーナー', 271, 71, 18, '#fff', 730, 88)
      rect(c, 19, 142, 294, 74, '#f7faf4', 6)
      rect(c, 22, 145, 288, 68, '#198ac6', 4)
      rect(c, 0, 99, w, 29, '#16555c')
      text(c, 'V I E W   A L T T E', 166, 112, 18, '#fff', 640, 258, EN)
      text(c, 'エキナカATM', 166, 179, 38, '#fff', 710, 306)
      text(c, '当ATMで預貯金の', 166, 259, 32, '#eefcff', 630, 302)
      text(c, '引出しが出来ます', 166, 312, 32, '#eefcff', 630, 302)
    },
    -1.61,
  )
  const notes = print(
    'trains tariff details',
    262,
    364,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#fffced')
      rect(c, 2, 6, 258, 56, '#bc194c')
      text(c, 'ご利用のお客様へ', 132, 34, 27, '#fff', 740, 243)
      const rand = random(820)
      for (let n = 0; n < 23; n++)
        rect(c, 12, 90 + 10 * n, 144 + 88 * rand(), 5, n % 9 === 0 ? '#cc3844' : '#424650')
      text(c, 'JR  高円寺駅', 185, 343, 16, '#12172a', 720, 121)
    },
    0.22,
  )
  const blue = enamel(0x157bb7)
  const casing = [enamel(0x237e2f), blue, enamel(0xe7e4d7), enamel(0xe5dfcd), enamel(0xe8e4cc)]
  const { width, machines, s: centre } = ticketBank
  for (const d of [-1]) {
    const ax = -1.239
    walk.block('ticket machines', ax + d * 0.379, centre, 0.764, width)
    walk.block('ATM sides', ax + d * 0.864, centre - ticketBank.atm.x, 0.236, ticketBank.atm.w)
    k.at(ax, 0, centre, d * R, () => {
      k.box(graphite, 0, 1.541, -0.063, width, 3.068, 0.179)
      k.box(aluminum, 0, 2.992, -0.396, width, 0.123, 0.72, 0.015)
      k.box(pearl, 0, 0.336, -0.285, width, 0.668, 0.567)
      k.box(steel(0x6b706d), 0, 0.063, -0.289, width - 0.074, 0.126, 0.597)
      for (const t of [-1, 1]) {
        k.box(pearl, t * (width / 2 - 0.002), 1.557, -0.314, 0.051, 3.066, 0.637)
        k.box(aluminum, t * (width / 2 - 0.002), 1.557, -0.641, 0.047, 3.07, 0.018)
      }
      // The fare diagram leans down over the machines. The touchscreens
      // slope the other way, towards a standing passenger.
      k.at(0, 2.41, -0.612, [0.245, 0, 0], () => {
        k.box(aluminum, 0, 0, 0, width, 1.165, 0.079)
        const { reserved: seats, atm: cash, fares } = ticketBank
        k.face(reserved, seats.x, 0, -0.044, seats.w - 0.048, 1.101)
        k.face(atm, cash.x, 0, -0.044, cash.w - 0.036, 1.101)
        // The route diagram is set off from the ATM by a white reveal
        // with a small green fare index down its right-hand edge.
        const blank = 1.039
        const edge = fares.x - fares.w / 2
        k.face(
          print(
            'fares index',
            384,
            396,
            (c, w, h) => {
              rect(c, 0, 0, w, h, '#f6f9fb')
              rect(c, 282, 8, 89, 380, '#397344')
              text(c, 'のりかえ', 326, 23, 14, '#fff', 670, 78)
              rect(c, 285, 44, 83, 340, '#f4f6f2')
              for (let i = 0; i < 12; i++) {
                const y = 51 + i * 23
                rect(c, 289, y, 37, 19, i % 5 === 0 ? '#366639' : '#2c5582')
                text(c, ['新宿', '中野', '高尾', '東京', '立川'][i % 5], 307, y + 9, 12, 'white', 602, 34)
                text(c, 150 + i * 21, 347, y + 10, 14, '#3e4449', 620, 37, EN)
              }
              text(c, 'こども運賃', 326, 344, 13, '#2c393e', 710, 66)
            },
            -1.514,
          ),
          edge + blank / 2,
          0,
          -0.044,
          blank - 0.043,
          1.101,
        )
        k.face(routeMap(), fares.x + blank / 2, 0, -0.044, fares.w - blank - 0.043, 1.101)
      })
      ticketCounter(k, aluminum)
      for (const [i, { kind: type, w, x }] of machines.entries()) {
        const cash = type === 1
        const body = casing[i === 3 ? 2 : type]
        k.at(
          x,
          0,
          cash ? -0.153 : 0,
          0,
          () => {
            if (cash) {
              for (const side of [-1, 1]) {
                // Extended blue cheeks and brushed toe guards on the ATM.
                k.box(blue, 0.393 * side, 1.008, -0.731, 0.095, 1.638, 0.194, 0.009)
                k.box(aluminum, 0.393 * side, 0.099, -0.732, 0.089, 0.179, 0.185)
                k.face(
                  print(
                    'ALTTE upright',
                    96,
                    1176,
                    (c, w, h) => {
                      rect(c, 0, 0, w, h, gradient(c, 0, h, '#1769a9', '#1364b4'))
                      const title = '銀行・ゆうちょ・信用金庫・ろうきんのキャッシュカード'
                      Array.from(title).forEach((letter, j) =>
                        text(c, letter, 48, 39 + j * 41, 39, '#f7f9ff', 687, 79),
                      )
                    },
                    -0.451,
                  ),
                  0.393 * side,
                  0.988,
                  -0.832,
                  0.083,
                  1.495,
                )
              }
            }
            k.box(body, 0, 1.202, -0.276, 0.896, 1.25, 0.383)
            k.box(body, 0, 0.761, -0.408, 0.896, 0.427, 0.392)
            if (cash) {
              k.box(body, 0, 0.348, -0.568, 0.892, 0.68, 0.049)
              k.box(aluminum, 0, 0.117, -0.596, 0.881, 0.019, 0.016)
              k.box(graphite, 0, 0.059, -0.601, 0.845, 0.093, 0.023)
              k.box(body, 0, 0.511, -0.611, 0.862, 0.043, 0.146)
            }
            k.box(aluminum, 0, 0.548, -0.565, 0.898, 0.052, 0.219, 0.012)
            k.box(aluminum, 0, 0.768, -0.595, 0.576, 0.398, 0.101, 0.013)
            ticketHardware(k, type, i)
            k.box(graphite, 0, 1.43, -0.481, 0.558, 0.105, 0.123, 0.012)
            k.face(
              print(
                'kiosk light ' + cash,
                436,
                67,
                (c, w, h) => {
                  rect(c, 0, 0, w, h, cash ? '#0f478c' : '#179cab')
                  text(
                    c,
                    cash ? 'お引き出し ・ お預け入れ' : 'ご希望のボタンを押してください',
                    218,
                    32,
                    27,
                    '#fff',
                    620,
                    409,
                  )
                },
                -2.43,
              ),
              0,
              1.431,
              -0.547,
              0.485,
              0.074,
            )
            k.box(graphite, 0, 1.157, -0.478, 0.581, 0.472, 0.093)
            k.at(0, 1.165, -0.564, [-0.419, 0, 0], () => {
              k.box(cash ? graphite : aluminum, 0, 0, 0, 0.578, 0.473, 0.046, 0.012)
              k.box(graphite, -0.033, 0, -0.025, 0.439, 0.352, 0.016, 0.007)
              k.face(
                cash
                  ? print(
                      'withdraw',
                      420,
                      332,
                      (c, w, h) => {
                        rect(c, 0, 0, w, h, gradient(c, w, h, '#265089', '#266eac'))
                        text(c, 'VIEW   ALTTE', 211, 55, 38, '#fffffb', 740, 360, EN)
                        for (const [i, t] of ['お引出し', 'お預入れ', '残高照会', 'English'].entries()) {
                          const x = 27 + 189 * (i % 2),
                            y = 118 + 95 * Math.floor(i / 2)
                          rect(c, x, y, 170, 73, '#f4f9fa', 4)
                          text(c, t, x + 85, y + 36, 28, '#22456b', 710, 150)
                        }
                      },
                      -0.95,
                    )
                  : screenArt(type),
                -0.033,
                0.004,
                -0.037,
                0.403,
                0.308,
              )
              for (let j = 0; j < 5; j++) {
                k.box(
                  detail(j === 4 ? 0xeabd31 : 0xe2e2cf),
                  0.223,
                  0.123 - j * 0.062,
                  -0.032,
                  0.042,
                  0.036,
                  0.018,
                  0.004,
                )
              }
              k.box(body, -0.365, 0, 0.036, 0.143, 0.459, 0.095)
              if (!cash) k.face(notes, -0.355, 0.021, -0.019, 0.119, 0.304)
            })
            k.box(aluminum, 0, 0.951, -0.533, 0.648, 0.053, 0.322, 0.012)
            k.box(graphite, -0.116, 0.835, -0.647, 0.269, 0.098, 0.026, 0.009)
            k.box(glow(0xc3ee70, 1.32), -0.116, 0.852, -0.665, 0.21, 0.012, 0.008)
            k.box(graphite, 0.145, 0.835, -0.648, 0.193, 0.115, 0.049, 0.012)
            k.box(glow(0xffbd24, 1.19), 0.145, 0.816, -0.675, 0.148, 0.009, 0.006)
            k.box(enamel(0x202326), -0.03, 0.654, -0.632, 0.382, 0.113, 0.117, 0.015)
            k.box(steel(0xc5c8c0), -0.03, 0.607, -0.694, 0.364, 0.035, 0.073, 0.01)
            k.box(graphite, 0.207, 0.675, -0.652, 0.049, 0.043, 0.016)
            k.face(notes, 0.365, 0.766, -0.612, 0.125, 0.198)
            k.box(graphite, 0.16, 0.978, -0.593, 0.197, 0.044, 0.191, 0.009)
            k.disc(glow(0x8adefb, 1.26), 0.16, 1.002, -0.593, 0.078, 'top', 14)
            k.disc(lit(0x2e6678), 0.16, 1.005, -0.593, 0.061, 'top', 14)
            for (const side of [-1, 1]) {
              k.box(type < 2 ? body : aluminum, 0.442 * side, 1.192, -0.48, 0.014, 1.255, 0.068)
              k.box(steel(0x929388), 0.446 * side, 0.339, -0.57, 0.008, 0.427, 0.015)
              if (cash) k.box(blue, 0.391 * side, 0.916, -0.558, 0.102, 1.829, 0.346, 0.014)
            }
          },
          [w / 0.9, 1, 1],
        )
      }
    })
  }
}

export function suspended(k, x, s, rot, width, face, back = face, h = 2.621) {
  const high = headroom(x, s)
  k.at(x, h, s, rot, () => {
    const a = width * 0.2333
    k.box(graphite, 0, 0, 0, width + 0.044, a + 0.051, 0.153, 0.009)
    k.face(face, 0, 0, -0.081, width, a)
    k.face(back, 0, 0, 0.081, width, a, 'back')
    for (const t of [-1, 1]) k.box(aluminum, width * 0.392 * t, (high - h) / 2, 0, 0.028, high - h, 0.037)
  })
}

function guidance(k) {
  const { stripe, dots, emit } = routeTiles(k)
  const stairs = LOWER_WELLS[0],
    xStair = LOCAL - stairs.x - 0.866
  const foot = HALL_AXIS - stairs.s + RUN + 0.676
  dots(LOCAL - stairs.x, foot, 3.739, 0.607)
  dots(LOCAL - LOWER_WELLS[1].x, foot, 2.803, 0.608)
  stripe(xStair, foot, xStair, 40.816)
  stripe(xStair, 40.816, -0.08, 40.816)
  for (const x of [xStair, center, -0.08]) dots(x, 40.816)
  stripe(center, 40.816, center, 46.824)
  stripe(center, 56.475, center, STREET)
  stripe(-0.08, 40.816, -0.08, 39.092)
  dots(-0.08, 39.092, 1.188, 0.611)
  const access = 46.824
  stripe(LOCAL, access, LOCAL, 48.683)
  stripe(LOCAL, access, center, access)
  for (const x of [center, LOCAL]) dots(x, access)
  dots(LOCAL, 48.683, 1.193, 0.604)
  stripe(LOCAL, access, -17.467, access)
  dots(-17.467, access, 0.303, 1.19)
  // Both approaches lead to the staffed counter.
  stripe(center, access, -3.101, access)
  dots(-3.101, access)
  stripe(-3.101, access, -3.101, GATES - 2.092)
  dots(-3.101, GATES - 2.092, 1.149, 0.3)
  stripe(LOCAL - 20.898, STREET, 12.969, STREET)
  dots(center, STREET)
  dots(SOUTH_END - 0.675, STREET, 0.3, 1.2)
  dots(LOCAL - NORTH_END + 0.675, STREET, 0.3, 1.2)
  stripe(center, 56.475, -3.101, 56.475)
  dots(center, 56.475)
  dots(-3.101, 56.475)
  stripe(-3.101, 56.475, -3.101, 52.69)
  dots(-3.101, 52.634, 1.155, 0.3)
  emit()
  suspended(
    k,
    LOCAL + 0.691,
    45.714,
    0,
    1.884,
    directionBoard('3・4  エレベーター', 'Lift to platforms 3 & 4', 'up', '#283240', '#fff'),
    directionBoard('お手洗い', 'Toilets', 'up', '#283240', '#fff'),
  )
  suspended(
    k,
    -1.952,
    40.123,
    PI,
    1.865,
    directionBoard('1・2  エレベーター', 'Lift to platforms 1 & 2', 'up', '#283240', '#fff'),
    directionBoard('改札口', 'Ticket gates', 'left'),
  )
  const n = directionBoard('北口', 'North Exit', 'up')
  const s = directionBoard('南口', 'South Exit', 'up')
  suspended(k, center, STREET, R, 2.217, n, s)
}

export function buildHall(scene, surface, world, signs) {
  const k = new Kit('Station concourse · 1F', 14),
    walk = { block: (name, x, s, w, d) => world.block(name, LOCAL - x, HALL_AXIS - s, w, d, true) }
  const shops = new Kit('Public passage shops', 9)
  let entrances
  k.at(LOCAL, -DEPTH, HALL_AXIS, PI, () => {
    const floor = structure(k, surface, walk, world)
    columns(k, surface, walk)
    gateBank(k, surface, walk, aluminum, TICKET_OFFICE)
    tickets(k, surface, walk)
    guidance(k)
    concourseShops(k, surface, walk, signs)
    shops.at(LOCAL, -DEPTH, HALL_AXIS, PI, () => {
      entrances = retailFronts(shops, surface, walk)
    })
    pavementLife(k, surface, walk)
    bakeShading(floor, world.hall)
  })
  const group = k.finish(scene)
  for (const mesh of group.children) mesh.castShadow = !!mesh.material.userData.roof
  group.userData.shops = shops.finish(group)
  for (const mesh of group.userData.shops.children) mesh.castShadow = false
  group.userData.entries = entrances(group.userData.shops)
  group.userData.readers = ticketPaddles(group)
  return group
}
