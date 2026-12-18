// The outer bays are the older butterfly section. Two sheets pitch
// towards a box gutter. The shallow transverse trusses span between the
// longitudinal girders. Keep the pitches in metres per metre throughout.
import { detail, glow, steel, random } from './kit.js'
import { columnName } from './signs.js'
const sides = [-1, 1]
const slope = 0.115
const angle = Math.atan(slope)
const clamp = steel(0x615e56),
  strap = detail(0x68645c)
const rust = detail(0x775843)
const lamp = glow(0xfffceb, 3.87)
const white = detail(0xdbd8c7)

// In the paired bays the columns are round, including two posts that
// start at the stone coping rather than going through the stair flight.
export function roundPosts(k, surface, walk, local, s, well) {
  const paint = surface.shell(0xece3cf),
    band = surface.shell(0x4f9b8f)
  const foot = well ? 1.028 : 0,
    hw = well ? well.half : 1.508
  for (const side of sides) {
    const x = side * hw
    if (!well) {
      walk.block('steel column', x, s, 0.301, 0.321)
      surface.contact(k, x, s, 0.464, 0.474)
      k.box(surface.wall(0x787268), x, 0.018, s, 0.316, 0.036, 0.333, 0.007)
      k.box(clamp, x, 0.048, s, 0.254, 0.041, 0.276)
      for (const j of sides)
        for (const a of sides)
          k.pipe(
            strap,
            [x + 0.097 * j, 0.066, s + 0.103 * a],
            [x + 0.097 * j, 0.081, s + 0.103 * a],
            0.016,
            6,
          )
    } else {
      k.box(steel(0xaaa59c), x, 1.06, s, 0.22, 0.055, 0.257, 0.009)
    }
    const col = (style, lo, hi, r, n = 18) => k.pipe(style, [x, lo, s], [x, hi, s], r, n)
    col(paint, foot + 0.024, 3.655, 0.0915)
    col(clamp, foot + 0.03, foot + 0.096, 0.102)
    col(band, 1.811, 1.896, 0.094)
    if (!well) {
      col(paint, 0.087, 0.293, 0.095)
      col(band, 0.663, 0.714, 0.095)
      col(band, 0.729, 0.753, 0.095)
      if ((s > 77 && s < 82) || (s > 109 && s < 114) || (s > 135 && s < 143) || (s < -29 && s > -37)) {
        col(clamp, 1.312, 1.335, 0.098)
        col(clamp, 2.251, 2.273, 0.098)
        k.box(steel(0x606462), x + side * 0.103, 1.794, s, 0.064, 1.159, 0.219, 0.009)
        k.face(columnName(local), x + side * 0.14, 1.794, s, 0.203, 1.134, side > 0 ? 'right' : 'left')
      }
    }
    for (const [y, h, w] of [
      [3.424, 0.041, 0.098],
      [3.504, 0.031, 0.113],
      [3.548, 0.04, 0.121],
      [3.58, 0.121, 0.139],
    ])
      col(paint, y, y + h, w)
    k.box(paint, x, 3.642, s, 0.246, 0.094, 0.38)
    for (const t of sides) {
      k.beam(paint, [x, 3.197, s], [x, 3.667, s + 0.527 * t], 0.084, 0.102)
      k.beam(paint, [x - 0.066, 3.213, s], [x - 0.066, 3.663, s + 0.544 * t], 0.017, 0.13)
      k.beam(paint, [x + 0.066, 3.213, s], [x + 0.066, 3.663, s + 0.544 * t], 0.017, 0.13)
    }
  }
}

// Aged paint under each flange. Distribute the chips along the lips and
// at the plate joints, where water actually collects.
function rivets(k, surface, x, y, s, depth, t) {
  k.box(white, x, y, s, 0.048, 0.277, depth + 0.047)
  for (const j of sides)
    for (const d of sides) {
      k.pipe(
        clamp,
        [x - 0.012, y + j * 0.086, s + d * 0.048],
        [x + t * 0.041, y + j * 0.086, s + d * 0.048],
        0.015,
        6,
      )
    }
  k.face(surface.wear.chips, x + t * 0.027, y, s, 0.166, 0.242, t > 0 ? 'right' : 'left')
}
export function butterfly(k, surface, columns, start, end, local) {
  const len = end - start,
    mid = (start + end) * 0.5
  const rand = random(9034 + Math.round(start))
  const old = surface.shell(local ? 0xeee3c9 : 0xe5dac5, 1.087)
  const joint = surface.shell(0xaea390)
  const sheet = surface.shell(local ? 0xe5dfd8 : 0x9d8979, 2.1)
  const fold = surface.shell(local ? 0xafa89d : 0x726558)
  const central = surface.shell(0xccbead)
  const shadow = detail(0x615a54)
  for (const t of sides) {
    const tilt = [0, 0, t * angle],
      cos = Math.cos(angle)
    const roofY = 4.03
    k.box(sheet, t * 2.172, roofY + 2.172 * slope, mid, 3.914 / cos, 0.087, len, 0, tilt)
    // Underside of the cladding. Rolled seams meet the eave.
    const n = Math.ceil(len / (local ? 0.471 : 0.139)),
      pitch = len / n
    for (let j = 0; j < n; j++) {
      const s = start + (j + 0.5) * pitch
      k.box(
        fold,
        t * 2.172,
        roofY + 2.172 * slope - 0.051,
        s,
        3.897 / cos,
        0.033,
        local ? 0.047 : 0.052,
        0,
        tilt,
      )
    }
    for (const x of [0.28, 0.847, 1.534, 2.234, 3.113, 3.956]) {
      const y = roofY + x * slope
      k.box(old, t * x, y - 0.131, mid, 0.032, 0.177, len - 0.023, 0, tilt)
      k.box(old, t * x, y - 0.213, mid, 0.097, 0.026, len - 0.019, 0, tilt)
      k.box(joint, t * x, y - 0.072, mid, 0.075, 0.019, len - 0.038, 0, tilt)
    }
    k.box(surface.wall(local ? 0xabb6b3 : 0xa2a193), 4.103 * t, 4.329, mid, 0.121, 0.398, len - 0.018)
    k.box(old, 4.123 * t, 4.14, mid, 0.162, 0.03, len - 0.009)
    k.box(clamp, 4.124 * t, 4.527, mid, 0.172, 0.025, len - 0.014)
    // Plate girder over the line of columns.
    k.box(old, t * 1.51, 3.8, mid, 0.039, 0.34, len - 0.092)
    k.box(old, t * 1.51, 3.632, mid, 0.227, 0.039, len - 0.036)
    k.box(joint, t * 1.51, 3.953, mid, 0.231, 0.025, len - 0.048)
    for (let s = start + 1; s < end - 0.2; s += 0.613) {
      const u = 1.515 + (rand() - 0.5) * 0.093
      if (rand() < 0.42) k.face(surface.wear.chips, t * u, 3.609, s, 0.107, 0.088 + 0.369 * rand(), 'bottom')
    }
  }
  k.box(central, 0, 3.961, mid, 0.448, 0.194, len - 0.042)
  k.box(shadow, 0, 3.873, mid, 0.402, 0.041, len - 0.055)
  k.box(old, 0, 3.862, mid, 0.351, 0.021, len - 0.047)
  for (let s = start + 0.71; s < end - 0.091; s += 0.898)
    for (const t of sides) k.box(rand() < 0.2 ? rust : strap, t * 0.188, 3.851, s, 0.019, 0.02, 0.045)

  // Two parallel saddles carry cables on the track side. Opposite the
  // tray the old cable hooks and a single rubber feeder remain visible.
  for (const i of sides) k.box(steel(0x666563), 2.147 + i * 0.14, 3.764, mid, 0.027, 0.105, len - 0.06)
  for (let s = start + 0.2; s < end; s += 0.317) k.box(strap, 2.147, 3.724, s, 0.277, 0.021, 0.035)
  for (const i of [-1, 0, 1])
    k.pipe(0x24242a, [2.144 + i * 0.069, 3.778, start], [2.144 + i * 0.069, 3.778, end], 0.031, 7)
  for (const i of [-1, 0, 1])
    k.pipe(0x484139, [-3.34 + i * 0.077, 3.898, start], [-3.34 + i * 0.077, 3.898, end], 0.022, 7)
  if (local) {
    k.pipe(central, [0.049, 3.501, start], [0.049, 3.501, end], 0.079, 14)
    for (let s = start + 0.69; s < end - 0.089; s += 3.03) {
      k.pipe(joint, [0.049, 3.501, s], [0.049, 3.501, s + 0.069], 0.088, 14)
      k.box(clamp, 0.049, 3.656, s, 0.039, 0.338, 0.026)
    }
  }

  const frames = columns.filter((s) => s >= start && s < end)
  for (const [index, s] of frames.entries()) {
    const next = frames[index + 1] ?? end
    for (const t of sides) {
      rivets(k, surface, t * 1.547, 3.784, s, 0.144, t)
      const y = 3.751
      k.box(old, t * 2.059, y + 2.059 * slope, s, 4.113 / Math.cos(angle), 0.143, 0.046, 0, [0, 0, t * angle])
      for (const a of sides)
        k.box(old, t * 2.061, y + 2.061 * slope + a * 0.076, s, 4.12 / Math.cos(angle), 0.019, 0.123, 0, [
          0,
          0,
          t * angle,
        ])
      k.box(strap, t * 3.34, 3.856, s, 0.33, 0.033, 0.087)
      k.box(joint, t * 3.47, 4.005, s, 0.018, 0.301, 0.054)
      if (next - s > 3.5) {
        const z = (s + next) / 2
        k.box(old, t * 2.055, y + 2.055 * slope, z, 4.096 / Math.cos(angle), 0.097, 0.043, 0, [
          0,
          0,
          t * angle,
        ])
        k.box(old, t * 2.058, y + 2.058 * slope - 0.048, z, 4.091 / Math.cos(angle), 0.019, 0.122, 0, [
          0,
          0,
          t * angle,
        ])
        for (const q of sides)
          k.beam(old, [t * 1.51, 3.69, z], [t * (1.51 + q * 1.385), 3.71 + (q + 1) * 0.169, z], 0.049, 0.078)
      }
      for (const i of [-1, 1]) {
        const x = t * 1.508 + i * 0.05
        k.pipe(clamp, [x, 3.587, s - 0.084], [x, 3.631, s - 0.084], 0.017, 6)
        k.pipe(clamp, [x, 3.587, s + 0.084], [x, 3.631, s + 0.084], 0.017, 6)
      }
      if (s < end - 1.4) k.beam(joint, [t * 2.421, 3.982, s], [t * 3.312, 4.093, s + 1.347], 0.021, 0.044)
    }
    // Period transverse fluorescent housings face across the platform.
    if (s > start + 0.619) {
      for (const t of sides) {
        const x = 0.878 * t
        for (const j of sides) k.box(clamp, x + j * 0.452, 3.586, s - 0.188, 0.021, 0.351, 0.023)
        k.box(joint, x, 3.435, s - 0.188, 1.302, 0.086, 0.159, 0.009)
        k.box(white, x, 3.398, s - 0.188, 1.269, 0.027, 0.172)
        for (const j of sides) {
          k.pipe(
            lamp,
            [x - 0.578, 3.368, s - 0.188 + j * 0.045],
            [x + 0.578, 3.368, s - 0.188 + j * 0.045],
            0.017,
            9,
          )
          k.box(white, x + j * 0.599, 3.374, s - 0.188, 0.05, 0.065, 0.164, 0.005)
        }
      }
    }
  }
  // Side tubes under the eaves serve the boarding lanes.
  for (const t of sides)
    for (let s = start + 2.129; s < end - 1.34; s += 4.58) {
      const x = t * 3.581
      k.box(joint, x, 3.785, s, 0.151, 0.067, 2.418)
      for (const q of sides) {
        k.box(clamp, x, 3.973, s + q * 0.904, 0.022, 0.354, 0.041)
        k.box(white, x, 3.724, s + q * 1.174, 0.149, 0.062, 0.06)
      }
      k.pipe(lamp, [x, 3.724, s - 1.164], [x, 3.724, s + 1.164], 0.018, 8)
    }
}
