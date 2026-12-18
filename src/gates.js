import { Kit, R, PI, paint, enamel, detail, steel, polish, glow, finish, random } from './kit.js'
import { print, text, stroke, circle, rect, EN } from './surface.js'
import { limits, GATE, gateBays } from './walk.js'

const red = 0xea542b,
  gold = 0xf3c721
const black = 0x24272a
const sill = steel(0x928e85)
const jamb = paint(0x484542)
function warning() {
  return print('gate warning', 512, 112, (c, w, h) => {
    rect(c, 0, 0, w, h, '#f0ede0')
    c.fillStyle = '#181a1d'
    c.beginPath()
    c.moveTo(15, 93)
    c.lineTo(56, 14)
    c.lineTo(97, 93)
    c.fill()
    text(c, '!', 56, 69, 54, '#ffbd24', 900, 0, EN)
    text(c, 'ドアにご注意ください', 302, 35, 34, '#15151c', 700, 381)
    text(c, 'Please keep clear of the doors', 302, 82, 23, '#323334', 600, 375, EN)
  })
}
function keepOff() {
  return print('keep off', 144, 144, (c) => {
    rect(c, 0, 0, 144, 144, '#eeeae7')
    circle(c, 76, 34, 11, '#131615')
    stroke(
      c,
      [
        [91, 101],
        [80, 80],
        [70, 61],
        [44, 69],
      ],
      '#131615',
      14,
    )
    stroke(
      c,
      [
        [72, 82],
        [57, 108],
      ],
      '#131615',
      8,
    )
    stroke(
      c,
      [
        [32, 72],
        [99, 72],
      ],
      '#131615',
      7,
    )
    circle(c, 72, 72, 59, null, '#bd2931', 10)
    stroke(
      c,
      [
        [30, 29],
        [113, 115],
      ],
      '#bd2931',
      10,
    )
  })
}

// Kōenji uses the compact JR gate with a high slot in each white pocket.
// The moving rail is behind each cover, on two separate rails. The
// short side of each motor box carries the actual boarding position.
const chalk = 0xe9e8e2,
  silver = polish(0xb4b5b4)
const panel = detail(0x787b7b)
function gateNumber(n, d, local) {
  return print('gate plate ' + n + '-' + d + local, 382, 340, (c) => {
    rect(c, 0, 0, 382, 340, '#eceee8')
    rect(c, 0, 0, 382, 174, '#33383a')
    rect(c, 0, 3, 11, 169, local ? '#ecd23c' : '#f36329')
    text(
      c,
      local ? '中央・総武線各駅停車' : '中央線 快速',
      36,
      25,
      28,
      '#ffffff',
      670,
      292,
      undefined,
      'left',
    )
    text(c, n, 76, 99, 92, '#ffffff', 680, 102, EN)
    text(c, '号車', 161, 111, 41, '#ffffff', 540)
    text(c, d, 240, 99, 85, '#ffffff', 690, 70, EN)
    text(c, '番ドア', 321, 111, 34, '#ffffff', 540)
    for (let j = 0; j < 4; j++) {
      const u = 55 + j * 91
      circle(c, u, 231, 33, '#f7f7f2', '#d52328', 5)
      stroke(
        c,
        [
          [u - 10, 251],
          [u + 1, 235],
          [u - 4, 226],
          [u + 16, 217],
        ],
        '#232728',
        8,
      )
      circle(c, u - 7, 217, 7, '#24262a')
      stroke(
        c,
        [
          [u - 23, 208],
          [u + 23, 254],
        ],
        '#d52328',
        5,
      )
    }
    text(c, 'ホームドアに手をふれないでください', 191, 284, 19, '#24272c', 620, 366)
    text(c, 'Keep clear of the platform doors', 191, 318, 19, '#454441', 570, 350, EN)
  })
}
function caution() {
  return print('gate caution', 308, 180, (c) => {
    rect(c, 0, 0, 308, 180, '#e4bd41')
    rect(c, 1, 84, 306, 95, '#21457a')
    stroke(
      c,
      [
        [17, 67],
        [43, 18],
        [69, 67],
      ],
      '#191d27',
      6,
      true,
    )
    text(c, '!', 44, 48, 29, '#171724', 880, 21, EN)
    text(c, 'ホームドアにご注意', 188, 23, 25, '#ad2623', 740, 211)
    text(c, 'かけこみ乗車はおやめください', 186, 56, 16, '#20232b', 630, 205)
    text(c, 'ホームドアが閉まります', 154, 106, 20, '#fff')
    text(c, 'Please stand clear of the gates.', 154, 145, 16, '#f6f9fd', 580, 274, EN)
  })
}
function door(k, surface, bay, next, local, stripe) {
  const skin = surface.shell(chalk, 1.1),
    lip = surface.shell(0xdcddd8),
    rand = random(bay.index * 4459 + 311)
  const wear = surface.wear
  // Stationary back and front plates. The leaves are only 70 mm thick.
  for (const q of [-1, 1]) {
    const z = q * 0.102
    k.box(skin, 0, 0.531, z, 1.862, 0.676, 0.038, 0.009)
    k.box(skin, 0, 1.207, z, 1.895, 0.142, 0.038, 0.008)
    k.box(detail(stripe), 0, 1.206, z + q * 0.021, 1.889, 0.072, 0.006)
    k.box(sill, 0, 1.139, z, 1.821, 0.01, 0.044)
    k.box(lip, 0, 0.877, z, 1.823, 0.021, 0.054)
    for (const t of [-1, 1]) k.box(skin, t * 0.887, 1.001, z, 0.065, 0.31, 0.041)
  }
  k.box(lip, 0, 1.28, 0, 1.88, 0.023, 0.247, 0.006)
  k.box(steel(0x858587), 0, 0.194, 0, 1.866, 0.024, 0.226)
  for (const t of [-1, 1]) {
    const x = t * 1.082,
      out = t * 1.275,
      slot = t === 1 ? bay : next
    const top = t > 0 ? 1.301 : 1.315
    k.box(sill, t * 1.133, 0.042, 0, 0.477, 0.05, 0.362, 0.009)
    k.box(0x9c9d9c, x, 0.652, 0, 0.345, 1.177, 0.297)
    k.box(lip, out, 0.425, 0, 0.176, 0.736, 0.314, 0.012)
    k.box(skin, x, 0.67, 0, 0.349, 1.25, 0.316, 0.01)
    k.box(skin, x, top, 0, 0.364, 0.042, 0.332, 0.009)
    k.box(skin, t * 1.129, 0.302, -0.163, 0.444, 0.517, 0.022, 0.007)
    k.box(panel, t * 1.13, 0.561, -0.158, 0.423, 0.004, 0.004)
    // separate faces for the lock plate, inspection hatch and warning decal
    const u = x - 0.021 * t
    k.box(panel, u, 1.113, -0.159, 0.246, 0.129, 0.009, 0.004)
    k.box(skin, u, 1.113, -0.164, 0.239, 0.123, 0.007)
    for (const [dx, y] of [
      [0.071, 1.111],
      [-0.051, 1.241],
      [0.031, 0.49],
    ]) {
      const a = x + dx * t
      k.disc(sill, a, y, -0.176, 0.033, 'front', 10)
      k.disc(silver, a, y, -0.177, 0.023, 'front', 10)
      k.box(detail(0x404240), a, y, -0.179, 0.005, 0.028, 0.006)
    }
    k.box(satinMetal, t * 1.361, 0.455, 0, 0.021, 0.65, 0.094, 0.007)
    k.box(black, t * 1.377, 0.441, 0, 0.028, 0.621, 0.076, 0.006)
    for (const y of [0.121, 0.764, 1.209])
      k.box(detail(0xf2c331), t * (y > 1 ? 1.264 : 1.367), y, 0, 0.054, 0.031, 0.128, 0.005)
    k.box(jamb, t * 1.27, 0.824, 0.001, 0.037, 0.078, 0.146, 0.011)
    k.box(glow(0xfcbb33, 1.18), t * 1.273, 0.824, -0.074, 0.027, 0.021, 0.018)
    if (slot?.openable && t > 0)
      k.face(gateNumber(slot.car, slot.door, local), u, 0.966, -0.172, 0.291, 0.259)
    else k.face(keepOff(), u, 0.992, -0.165, 0.098, 0.098)
    k.face(caution(), u, 0.682, -0.166, 0.194, 0.111)
    k.face(wear.rim, t * 1.123, 0.159, -0.176, 0.412, 0.179)
    k.face(wear.runoff, x + t * 0.113, 0.416, -0.176, 0.059, 0.208)
    k.face(wear.chips, x, 0.179, -0.177, 0.082 + rand() * 0.092, 0.087)
    k.face(warning(), x, 0.802, 0.165, 0.276, 0.063, 'back')
  }
}
const satinMetal = steel(0xababaa)
function slidingLeaf(k, pitch, t, skin, local) {
  const half = pitch * 0.5,
    width = half - 1.325,
    x = half + (t * width) / 2
  k.box(sill, x, 0.838, 0, width, 0.109, 0.069, 0.008)
  k.box(silver, x, 1.191, 0, width, 0.064, 0.074, 0.011)
  k.box(detail(0xf9ce34), x, 1.193, -0.04, width - 0.014, 0.024, 0.009)
  k.box(silver, x, 0.24, 0, width, 0.062, 0.074, 0.006)
  k.box(silver, half + t * 0.038, 0.713, 0, 0.063, 1.008, 0.085, 0.011)
  k.box(black, half + t * 0.006, 0.682, 0, 0.011, 0.933, 0.045)
  // The upright and this insert sit exactly 42.5 mm proud of the
  // centreline. Terminate the insert at the edge of the upright.
  const inner = 0.071,
    outer = 0.014
  k.box(skin, x + t * (inner - outer) * 0.5, 0.839, -0.036, width - inner - outer, 0.054, 0.013)
  k.face(keepOff(), half + t * 0.126, 0.841, -0.047, 0.054, 0.054)
  if (local) {
    for (const y of [0.39, 0.543, 0.69]) k.box(silver, x, y, 0.009, width - 0.022, 0.028, 0.041)
  } else {
    k.box(skin, x, 0.526, 0, width - 0.069, 0.529, 0.052, 0.008)
    k.face(warning(), x, 0.711, -0.028, 0.27, 0.061)
  }
}
// A closed span at either end, and between the vestibules of a double
// decker. No door numbers or animated leaves are fitted in these bays.
function fence(k, from, to, offset, side, stripe) {
  const a = Math.min(from, to),
    b = Math.max(from, to),
    len = b - a
  if (len < 0.025) return
  const n = Math.ceil(len / 1.54),
    x = offset + side * GATE
  for (const y of [0.244, 1.23]) k.box(enamel(chalk), x, y, (a + b) / 2, 0.117, 0.09, len)
  k.box(detail(stripe), x - side * 0.061, 1.234, (a + b) / 2, 0.01, 0.045, len)
  for (let j = 0; j < n; j++) {
    const l = len / n,
      d = a + l * j
    if (j) {
      k.box(sill, x, 0.626, d, 0.107, 1.255, 0.099)
      k.box(sill, x, 0.051, d, 0.264, 0.074, 0.229)
    }
    for (let i = 1; i <= 9; i++) k.box(enamel(0xc6c9c8), x, 0.714, d + (l * i) / 10, 0.034, 0.937, 0.031)
  }
}

function endRail(k, s, side, stripe) {
  k.at(0, 0, s, side === -1 ? PI : 0, () => {
    for (const y of [0.191, 1.22]) k.box(enamel(0xc9c4bc), 0, y, 0, 7.96, 0.074, 0.09, 0.009)
    k.box(stripe, 0, 1.179, 0, 7.96, 0.064, 0.08)
    for (let i = -28; i <= 28; i++) {
      const primary = i % 7 === 0
      k.box(
        primary ? 0x7e807c : 0xa6a7a3,
        i * 0.141,
        primary ? 0.62 : 0.696,
        0,
        primary ? 0.064 : 0.028,
        primary ? 1.245 : 0.925,
        0.059,
      )
      if (primary) k.box(sill, i * 0.141, 0.027, 0, 0.22, 0.066, 0.215, 0.01)
    }
    k.box(0xe4decf, 0, 0.9, -0.056, 0.724, 0.29, 0.042, 0.008)
    k.face(
      print('end rail', 512, 192, (c, w, h) => {
        rect(c, 0, 0, w, h, '#fbf5eb')
        rect(c, 0, 0, w, 99, '#ac1826')
        text(c, '立入禁止', w / 2, 42, 68, '#fff', 700)
        text(c, 'No admittance', w / 2, 147, 51, '#252520', 700, 0, EN)
      }),
      0,
      0.9,
      -0.08,
      0.706,
      0.261,
    )
  })
}

export function buildGates(scene, surface, offset = 0) {
  const { start: START, end: END } = limits(offset)
  const stripe = offset ? gold : red
  const k = new Kit('Platform screen doors', 32)
  const banks = new Map()
  for (const side of [-1, 1]) {
    const leaves = [-1, 1].map((t) => new Kit('Sliding gates ' + side + ' · ' + t, 48))
    const bays = gateBays(side, !!offset),
      ss = bays.map((b) => b.s)
    fence(k, START + 0.65, Math.min(...ss) - 1.373, offset, side, stripe)
    fence(k, Math.max(...ss) + 1.373, END - 0.65, offset, side, stripe)
    for (const bay of bays) {
      const { s } = bay
      k.at(offset + side * GATE, 0, s, -side * R, () =>
        door(k, surface, bay, bays[bay.index + 1], !!offset, stripe),
      )
      if (bay.index && !bay.openable) fence(k, bay.boarding - 1.13, bay.boarding + 1.13, offset, side, stripe)
      if (bay.openable) {
        for (const [j, leaf] of leaves.entries()) {
          leaf.at(offset + side * GATE, 0, s, -side * R, () =>
            slidingLeaf(leaf, bay.pitch, j * 2 - 1, surface.shell(chalk), !!offset),
          )
        }
      }
      for (const t of [-1, 1]) surface.contact(k, offset + GATE * side, s + t * 1.13, 0.44, 0.461, 0.021)
    }
    banks.set(
      (offset ? 1 : 3) + (side > 0 ? 1 : 0),
      leaves.map((leaf) => leaf.finish(scene)),
    )
    for (const s of [START + 0.32, END - 0.32]) {
      k.box(0x64666a, offset + side * GATE, 0.606, s, 0.325, 1.212, 0.671)
      k.box(0xc7c1b2, offset + side * GATE, 1.217, s, 0.328, 0.07, 0.678, 0.009)
    }
  }
  k.at(offset, 0, 0, 0, () => {
    endRail(k, START + 0.09, -1, stripe)
    endRail(k, END - 0.09, 1, stripe)
  })
  k.finish(scene)
  return (platform, open) => {
    if (!banks.has(platform)) return
    const side = platform % 2 === 0 ? 1 : -1
    const [a, b] = banks.get(platform)
    a.position.z = -side * open * 1.155
    b.position.z = side * open * 1.155
  }
}
