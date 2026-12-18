// Landmarks visible across the bus islands. The survey supplies all wall
// planes. The 2023 and 2024 plaza photographs inform the window divisions,
// projecting frames and old tenant panels. Distances here are local metres
// with z measured outwards from the surveyed wall.
import { city, glow, R } from './kit.js'
import { text, EN, rect, circle, gradient, print, vertical } from './surface.js'
const ink = city(0x353534),
  alloy = city(0x797877),
  silver = city(0xc5c3bd)
const light = city(0xe8e6de),
  warm = glow(0xffdeb5, 1.64),
  cool = glow(0xe1f1ff, 1.931)
const signs = {
  ivory: ['#f3efe8', '#2c3134'],
  blue: ['#214375', '#fff9e4'],
  glass: ['#26568d', '#fffff3'],
  red: ['#ba3027', '#fffbf0'],
  black: ['#23262b', '#f0efea'],
  mint: ['#157050', '#fbfff0'],
  coffee: ['#38241f', '#ffebc6'],
  bare: ['#eff0ed', '#b52020'],
  pink: ['#ce3261', '#fffcf3'],
  orange: ['#d56732', '#ffffec'],
  white: ['#f1efeb', '#25615c'],
  yellow: ['#e7bc2c', '#301f11'],
}
const sides = [-1, 1]

function printed(name, tone, sub = '', tall = false, lit = false) {
  const [base, fg] = signs[tone]
  const [w, h] = tall ? [126, 475] : [419, 111]
  return print(
    'plaza bill ' + tone + ' ' + name + ' ' + sub,
    w,
    h,
    (c, w, h) => {
      rect(c, 0, 0, w, h, base)
      rect(c, 0, 0, w, h, gradient(c, w * 0.3, h, '#ffffff26', '#ffeecb03', '#170c001e'))
      if (tall) {
        const a = Math.min(97, 408 / name.length)
        vertical(c, name, w / 2, (h - name.length * a) * 0.5, a * 0.922, fg, a, 850)
      } else {
        text(c, name, w * 0.5, sub ? 38 : 54, sub ? 58 : 74, fg, 800, w * 0.914)
        if (sub) {
          rect(c, 12, 75, w - 24, 1.8, fg)
          text(c, sub, w * 0.5, 91, 22, fg, 710, w * 0.9)
        }
      }
    },
    lit ? -0.968 : 0.18,
  )
}

// Every lightbox has its own metal chassis. Its front film stays more
// than 12 mm clear of the nearest solid face even at the far end.
function plate(k, style, u, v, z, w, h, d = 0.128) {
  k.box(ink, u, v, -z + d * 0.5 + 0.018, w + 0.064, h + 0.06, d)
  k.face(style, u, v, -z, w, h)
  for (const t of sides) k.box(alloy, u + t * (w * 0.5 + 0.018), v, -z + 0.052, 0.032, h + 0.048, 0.091)
}
function fascia(k, text, tone, x, y, z, w, h, sub = '', lit = false) {
  plate(k, printed(text, tone, sub, false, lit), x, y, z, w, h)
}
function blade(k, label, tone, x, y, d, w, h, lights = false) {
  plate(k, printed(label, tone, '', true, lights), x, y, d, w, h, 0.207)
  for (const t of sides) k.box(alloy, x, y + t * h * 0.36, -d * 0.504, 0.094, 0.101, d * 0.952)
}
function opening(k, pane, x, y, w, h, n, seed, glaze = 0xb3c8d4, color = alloy) {
  const dx = w / n
  k.box(ink, x, y, -0.051, w + 0.061, h + 0.088, 0.082)
  const glass = pane(seed % 15, true, glaze)
  k.face(glass, x, y, -0.143, w, h)
  for (const t of sides) {
    k.box(color, x + t * (w * 0.5 + 0.031), y, -0.176, 0.071, h + 0.142, 0.189)
    k.box(t > 0 ? color : silver, x, y + t * (h * 0.5 + 0.023), -0.171, w + 0.031, 0.056, 0.251)
  }
  for (let i = 1; i < n; i++) k.box(color, x + dx * (i - n * 0.5), y, -0.178, 0.037, h - 0.016, 0.047)
}
function strip(k, string, tone, u, v, width, height, cutback = 0.098) {
  const p = width / string.length
  for (const [i, glyph] of [...string].entries()) {
    if (glyph === '　') continue
    const col = signs[tone]
    const graphic = print(
      'window decal ' + glyph + tone,
      88,
      94,
      (c, w, h) => {
        rect(c, 0, 0, w, h, col[0])
        text(c, glyph, w * 0.5, h * 0.51, 67, col[1], 800, w * 0.863)
      },
      0.18,
    )
    k.face(graphic, u + p * (i - (string.length - 1) / 2), v, -0.231, p - cutback, height)
  }
}
function shopBase(k, pane, w, h, n, seed) {
  const step = (w - 0.233) / n
  for (let i = 0; i < n; i++) {
    const u = (i - (n - 1) / 2) * step
    opening(k, pane, u, h * 0.396, step - 0.136, h * 0.762, 2, i + seed)
    if (i === 1) for (const t of sides) k.box(silver, u + 0.103 * t, 1.034, -0.266, 0.044, 0.522, 0.128)
  }
  k.box(ink, 0, h - 0.145, -0.216, w - 0.015, 0.285, 0.466)
}
function fabric(k, x, y, w, shade) {
  k.box(city(shade), x, y, -0.903, w, 0.132, 1.68, 0, [-0.182, 0, 0])
  k.box(city(shade), x, y - 0.225, -1.713, w + 0.018, 0.238, 0.074)
  for (let j = -1; j <= 1; j++)
    k.beam(alloy, [x + w * 0.44 * j, y - 0.51, -0.21], [x + w * 0.44 * j, y - 0.24, -1.66], 0.047, 0.046)
}

// Two angled planes, one central pier and the large open-backed
// blue steel sign on the roof of the exam school.
function school(k, pane, wall) {
  const { w, h } = wall,
    east = wall.sn < -0.19
  const step = h / 7,
    glass = w * (east ? 0.776 : 0.71),
    u = w * (east ? -0.043 : 0.049)
  const color = city(0x54493e)
  k.box(city(0x93816b), east ? w * 0.438 : -w * 0.43, h * 0.5, -0.173, w * 0.145, h, 0.379)
  shopBase(k, pane, w, step, 2, 5)
  fascia(k, east ? '駅前案内所' : '学生募集', 'bare', 0, 2.758, 0.648, w - 0.218, 0.94)
  for (let i = 1; i < 7; i++) {
    const y = (i + 0.488) * step
    const n = east ? 3 : 4
    opening(k, pane, u, y, glass, step * 0.452, n, 3 * i, 0x8093a6, color)
    if ((i + Number(east)) % 4 !== 1) {
      const tag = (
        east
          ? ['　', '受　験', '　', '個別塾', '校　舎', '学　院', '中　央']
          : ['　', '不動産　', '大学受験', 'アカデミ', '個別教室', '　　校舎', 'ゼ　ミ　']
      )[i]
      strip(k, tag, i === 3 ? 'white' : 'blue', u, y, glass, step * 0.39)
    }
    for (let j = 0; j <= n; j++) {
      const q = u + ((j - n * 0.5) * glass) / n
      k.box(color, q, y - step * 0.509, -0.097, 0.039, step * 0.475, 0.131)
    }
    k.box(color, 0, i * step, -0.072, w - 0.097, 0.032, 0.078)
  }
  for (const t of sides) k.box(color, t * (w * 0.5 - 0.053), h * 0.505, -0.143, 0.092, h * 0.989, 0.278)
  if (!east) blade(k, '早稲田アカデミー', 'blue', w * 0.5 - 0.137, h * 0.504, 0.65, 0.664, 7.397)
  k.box(city(0xa18f74), 0, h - 0.048, -0.25, w, 0.34, 0.533)
}
function schoolRoof(k, y) {
  // Registered to the long roof edge across both facets, once per block.
  const lattice = city(0x465e79)
  k.at(-74.938, y + 24.561, 31.29, R - 0.012, () => {
    for (const u of [-5.45, -3.63, -1.824, 0, 1.825, 3.628, 5.452]) {
      k.box(lattice, u, 3.186, 0.001, 0.094, 6.77, 0.123)
      k.beam(alloy, [u, 0.055, 1.014], [u, 6.38, 0.097], 0.053)
    }
    for (let i = 0; i <= 24; i++) k.box(lattice, 0, i * 0.257 + 0.245, -0.041, 11.026, 0.07, 0.073)
    for (let j = -1; j <= 1; j++)
      k.beam(lattice, [-1.798 + 3.631 * j, 0.387, 0.107], [1.746 + 3.631 * j, 6.432, 0.107], 0.066)
    const slats = print(
      'west facade school',
      912,
      296,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#8195ac')
        for (let i = 0; i < h; i += 13) rect(c, 0, i, w, 5, '#364f70')
        c.shadowColor = '#162638'
        c.shadowBlur = 5
        c.shadowOffsetY = 5
        text(c, '大学編入　大学院入試', w * 0.5, 52, 68, '#efede9', 850, 728)
        c.lineJoin = 'round'
        c.strokeStyle = '#eee6cd'
        c.lineWidth = 6
        const s = '中央ゼミ'
        text(c, s, w * 0.5, 194, 174, '#fff9e6', 900, 832)
        c.shadowColor = 'transparent'
        c.strokeText(s, w * 0.5, 194, 832)
        text(c, s, w * 0.5, 194, 174, '#be1726', 900, 832)
      },
      0.21,
    )
    plate(k, slats, 0, 4.778, 0.235, 10.844, 3.472)
    fascia(k, 'すぐそこ', 'bare', -3.777, 1.735, 0.2, 3.018, 1.847, '高 円 寺')
    fascia(k, '経営 情報 文化', 'ivory', 2.947, 1.617, 0.229, 4.424, 2.253, '大学編入 ・ 大学院 ・ 社会人')
    for (const a of [-4.266, -1.485, 1.486, 4.265]) {
      k.box(alloy, a, 0.373, -0.757, 0.071, 0.062, 1.541)
      k.box(silver, a, 0.462, -1.513, 0.612, 0.352, 0.254, 0, [0.58, 0, 0])
      k.box(warm, a, 0.593, -1.411, 0.5, 0.19, 0.04, 0, [0.58, 0, 0])
    }
  })
}

// White end of the row with window vinyl and the recessed stair landing.
function corner(k, pane, wall) {
  const { w, h } = wall,
    rise = h / 7,
    a = wall.xn > 0.9
  shopBase(k, pane, w, rise, 2, 11)
  for (let i = 1; i <= 6; i++) {
    const y = (i + 0.539) * rise
    opening(k, pane, 0.095, y, w * 0.812, rise * 0.482, a ? 3 : 2, 4 + i, 0xa9c7cd)
    if (i >= 5)
      strip(
        k,
        i === 6 ? (a ? '物件数' : '駅前') : a ? '賃貸専' : '門店',
        'mint',
        0.095,
        y,
        w * 0.812,
        rise * 0.438,
      )
    if (i === 3) strip(k, a ? '教室案' : '内　', 'blue', 0.095, y, w * 0.812, rise * 0.387)
    k.box(city(0xadafae), 0, rise * i, -0.034, w - 0.037, 0.051, 0.087)
  }
  if (a) {
    fascia(k, 'LIVE HOME', 'mint', -0.193, 17.165, 0.416, w * 0.891, 0.945, '', true)
    fascia(k, 'ホームメイト', 'pink', 0.041, 9.034, 0.4, w * 0.902, 1.024)
    fascia(k, '賃貸　売買', 'pink', -0.128, 7.639, 0.371, w * 0.84, 1.288)
    blade(k, '物件情報', 'glass', -1.617, 5.873, 0.442, 0.843, 3.407)
    fascia(k, '大　将', 'ivory', 0, 2.94, 0.472, w * 0.95, 0.855, 'やきとり')
    k.box(ink, 0, 3.324, -0.736, w - 0.339, 0.107, 0.743)
    for (let j = 0; j < 7; j++)
      k.pipe(warm, [j * 0.471 - 1.413, 3.064, -0.943], [j * 0.471 - 1.413, 3.27, -0.943], 0.097, 8)
  } else {
    fascia(k, '高円寺', 'pink', 0, 8.872, 0.437, w * 0.891, 1.094)
    blade(k, '賃貸情報', 'red', w * 0.406, 10.689, 0.492, 0.616, 4.22)
    fabric(k, 0, 3.136, w - 0.018, 0xbe4645)
  }
}

function coffee(k, pane, wall) {
  const { w } = wall
  const slate = city(0x664637)
  shopBase(k, pane, w, 3.882, 8, 2)
  for (let i = -3; i <= 3; i++) {
    const q = i * 3.694
    opening(k, pane, q, 5.287, 3.57, 2.357, 3, i + 19, 0x788594, slate)
    k.box(slate, q - 1.82, 2.114, -0.28, 0.126, 4.08, 0.463)
  }
  // Interior lamp over a continuous two-storey coffee-shop fascia.
  const coffee = print(
    'long DOUTOR',
    972,
    136,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#352422')
      rect(c, 0, 0, w, 7, '#988478')
      text(c, 'SPECIALTY COFFEE', 196, 76, 43, '#fff5eb', 800, 351, EN)
      text(c, 'ドトール珈琲店', 654, 74, 78, '#fff8ed', 800, 561)
      rect(c, 403, 60, 51, 15, '#fabb26', 7)
    },
    -1.351,
  )
  plate(k, coffee, -5.57, 7.071, 0.714, 14.893, 1.337, 0.656)
  k.box(slate, -5.57, 6.329, -0.568, 15.027, 0.117, 0.973)
  for (let j = 0; j < 9; j++) k.box(warm, -12.403 + j * 1.704, 6.244, -0.894, 0.277, 0.052, 0.148)
  fabric(k, -7.617, 3.547, 10.651, 0x933137)
  fascia(k, 'カラオケ', 'red', 6.911, 6.214, 0.697, 8.833, 1.742, '高円寺駅前', true)
  k.box(city(0x784d44), 0, 8.147, -0.184, w, 0.2, 0.444)
}

// The high block behind the coffee shop has a rust-coloured return and a
// recessed upper strip which follows the kink of the parcel boundary.
export function steppedShops(k, o, wall, w, rise, rows, pane) {
  if (o.id !== 719 || wall.sn > -0.87 || w < 4.4 || rows < 4) return false
  const iron = city(0x754936),
    n = Math.max(2, Math.floor(w / 3))
  const d = (w - 0.25) / n
  for (let j = 0; j < rows; j++) {
    const v = (j + 0.54) * rise
    for (let i = 0; i < n; i++) {
      const x = (i - n / 2 + 0.5) * d
      opening(k, pane, x, v, d - 0.133, rise * 0.484, 2, 11 + i + j * n, 0x64909c, iron)
    }
    if (w > 6.91 && w < 9.311) {
      if (j === 0) fascia(k, '3F    HAIR   SALON', 'ivory', 0, v, 0.268, w * 0.723, rise * 0.442)
      if (j === 1) fascia(k, '高円寺駅前　クリニック', 'mint', 0.137, v, 0.289, w * 0.666, rise * 0.4)
      if (j === 2) fascia(k, '賃貸　ミニミニ', 'glass', 0.032, v, 0.276, w * 0.743, rise * 0.421, 'minimini')
    }
    k.box(iron, 0, (j + 0.017) * rise, -0.064, w - 0.071, 0.047, 0.172)
  }
  for (const t of sides)
    k.box(iron, t * (w * 0.5 - 0.083), rise * rows * 0.5, -0.109, 0.156, rise * rows - 0.1, 0.264)
  return true
}

function theatre(k, pane, wall, id) {
  const { w, h } = wall
  const n = 6,
    step = h / n
  const color = city(0x423d3b)
  shopBase(k, pane, w, step, Math.round(w / 2.11), id % 14)
  for (let j = 1; j < n; j++) {
    const y = (j + 0.446) * step
    if (id === 965) {
      // Deep open stair landings between the brick stair core and
      // the roof-level billboards at the next address.
      k.box(ink, -w * 0.238, y, -0.042, w * 0.383, step * 0.872, 0.126)
      k.box(light, -w * 0.233, y - 0.741, -0.251, w * 0.403, 0.753, 0.454)
      for (let a = -2; a <= 2; a++)
        k.box(alloy, -w * 0.235 + a * 0.306, y + 0.178, -0.306, 0.039, 0.979, 0.068)
      k.box(alloy, -w * 0.235, y + 0.681, -0.293, w * 0.421, 0.054, 0.123)
      k.box(city(0x493e39), w * 0.186, y, -0.162, w * 0.526, step - 0.036, 0.319)
      k.box(color, w * 0.199, y - step * 0.462, -0.354, w * 0.553, 0.231, 0.217)
    } else {
      opening(k, pane, 0, y, w - 0.429, step * 0.54, 5, j + 5, 0x7593a6, color)
      k.box(color, 0, j * step, -0.056, w - 0.047, 0.086, 0.181)
    }
  }
  if (id === 965) {
    fascia(k, 'ドトール珈琲店', 'coffee', 0, 3.159, 0.604, w - 0.147, 1.237, 'DOUTOR', true)
    blade(k, '福丸ビル', 'ivory', -0.039, h - 1.421, 0.648, 0.886, 3.569)
  } else {
    plate(k, printed('店舗　事務所', 'white'), 1.855, h + 1.981, 0.311, 4.697, 2.731)
    plate(k, printed('広告　募集', 'bare'), 1.821, h - 0.917, 0.394, 4.829, 2.461)
    for (const x of [0.293, 3.554]) k.box(alloy, x, h + 1, 0.111, 0.111, 5.32, 0.198)
    for (const [x, label, tone] of [
      [-4.14, 'カラオケ', 'bare'],
      [-2.938, 'ゲーム', 'blue'],
      [0.841, 'リサイクル', 'red'],
      [3.924, '駅前歯科', 'white'],
    ])
      blade(k, label, tone, x, x > 0 ? 11.693 : 7.651, 0.615, 0.947, 6.187, true)
    fascia(k, 'CINEMA', 'black', -1.335, 10.141, 0.872, 5.846, 1.397)
    fascia(k, 'くすり', 'yellow', -2.495, 3.056, 0.528, 4.241, 1.014, '薬局', true)
    fascia(k, '駅前店', 'red', 2.511, 3.127, 0.541, 3.692, 0.961)
  }
}

// The west side of the north rotary, including the narrow stepped tower,
// low connecting shop and lightboxes visible above the buses at night.
function northRow(k, pane, wall, id) {
  const { w, h } = wall
  const line = city(0x433e37)
  shopBase(k, pane, w, 3.212, Math.max(2, Math.round(w / 2.41)), id % 15)
  if (id === 396) {
    for (const x of [-3.784, 0.866, 3.787]) k.box(silver, x, 8.437, -0.164, 0.194, 16.105, 0.269)
    for (let j = 0; j < 4; j++) {
      const y = 4.82 + j * 3.197
      opening(k, pane, -1.438, y, 4.332, 2.25, 3, 7 + j, 0xb6ccd8)
      k.box(city(0xe0dedd), -1.439, y - 1.493, -0.271, 4.61, 0.416, 0.516)
      if (j < 3) k.box(cool, -1.449, y + 0.916, -0.276, 3.983, 0.07, 0.038)
    }
    // The tall illuminated box is anchored on the 3.10 m return,
    // independently of the projecting vertical directory underneath.
    const key = print(
      'tachibana high',
      322,
      434,
      (c, w, h) => {
        rect(c, 0, 0, w, h, gradient(c, 0, h, '#dddde7', '#fff1f6', '#dccbc3'))
        text(c, 'C.STAND', 161, 62, 56, '#342733', 500, 288, EN)
        circle(c, 161, 186, 87, '#372b38')
        circle(c, 161, 186, 79, '#f8e7e7')
        text(c, 'CS', 160, 190, 89, '#2f2238', 700, 136, EN)
        text(c, 'SHISHA', 161, 302, 56, '#302339', 730, 257, EN)
        text(c, 'CAFE & BAR', 161, 358, 43, '#302339', 710, 279, EN)
        rect(c, 5, h - 44, w - 10, 39, '#8c3429')
        text(c, '4F', 161, 410, 31, '#fff1dc', 720, 91, EN)
      },
      -2.32,
    )
    plate(k, key, 2.337, 21.48, 0.542, 3.015, 4.047, 0.472)
    for (const x of [0.887, 3.781]) k.box(silver, x, 18.556, -0.167, 0.104, 2.108, 0.271)
    const c = print(
      'directory tachibana',
      142,
      1005,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#f9f3ef')
        const ads = [
          ['5F', '英会話'],
          ['4F', '高円寺'],
          ['3F', '不動産'],
          ['2F', 'カフェ'],
          ['1F', '駅前店'],
          ['B1', 'バー'],
        ]
        for (let j = 0; j < ads.length; j++) {
          const y = 4 + j * 166,
            color = ['#264576', '#ba3933', '#246495', '#ae6334', '#7c332b', '#343640'][j]
          rect(c, 6, y, w - 12, 33, color)
          text(c, ads[j][0], w * 0.5, y + 18, 28, 'white', 650, 95, EN)
          vertical(c, ads[j][1], w * 0.5, y + 39, 34, color, 38, 780)
        }
      },
      -1.167,
    )
    plate(k, c, 3.15, 10.936, 0.63, 1.046, 14.237, 0.514)
    fascia(k, 'C. STAND', 'ivory', -0.778, 11.965, 0.733, 5.816, 1.022, '', true)
    fascia(k, 'カフェ　4F', 'orange', -1.274, 10.591, 0.61, 4.363, 0.826, '', true)
    fascia(k, 'お部屋探し', 'bare', -1.07, 8.886, 0.644, 4.975, 1.061, '', true)
    for (const x of [-3.614, -2.06, -0.572, 0.923, 2.364]) {
      k.box(ink, x, 10.497, -0.344, 0.094, 11.952, 0.168)
      k.box(silver, x, 10.497, -0.435, 0.063, 11.933, 0.028)
    }
    for (const y of [17.037, 17.604]) {
      k.box(alloy, -1.529, y, 0.107, 4.516, 0.052, 0.066)
    }
    for (let i = 0; i < 11; i++) k.box(silver, -3.71 + i * 0.437, 17.182, 0.107, 0.03, 0.875, 0.028)
    fascia(k, 'ほけん案内', 'white', -1.41, 2.879, 0.701, 4.621, 0.883, '', true)
    for (const x of [-3.108, -1.413, 0.282]) {
      k.box(alloy, x, 12.685, -0.577, 0.053, 0.044, 1.017)
      k.box(cool, x, 12.611, -1.01, 0.315, 0.191, 0.188, 0, [-0.316, 0, 0])
    }
  } else if (id === 960) {
    for (const y of [5.383, 8.698]) opening(k, pane, 0, y, w - 0.469, 1.788, 3, 5)
    for (let j = -6; j <= 6; j++) k.box(city(0x445345), j * 0.38, 9.844, -0.187, 0.073, 0.945, 0.254)
    k.box(city(0x34443e), 0, 9.952, -0.051, w - 0.271, 0.898, 0.09)
    for (const t of sides) k.box(line, t * 2.417, 5.35, -0.136, 0.109, 10.543, 0.225)
    k.box(city(0x3b4842), 0, 6.665, -0.369, w, 1.113, 0.546)
    const round = print(
      'circle monja',
      262,
      237,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#39231e')
        circle(c, 131, 124, 112, '#ae2722')
        circle(c, 131, 124, 105, '#df432d')
        text(c, '月 島', 131, 84, 45, '#fff2bf', 790, 183)
        text(c, 'もんじゃ', 131, 155, 42, '#fff2bf', 870, 201)
      },
      -1.627,
    )
    plate(k, round, 0.013, 5.728, 0.787, 2.343, 2.086)
    fabric(k, 0.01, 3.47, w - 0.182, 0x854429)
    for (let i = -2; i <= 2; i++)
      k.pipe(warm, [i * 0.719, 2.547, -1.341], [i * 0.719, 3.071, -1.341], 0.185, 9, 0.142)
  } else if (id === 395) {
    for (let j = 0; j < 2; j++) {
      opening(k, pane, 0, 5.06 + 3.047 * j, w - 0.67, 1.674, 5, j + 4, 0x8da9bf)
      k.box(line, 0, 6.485 + 3.047 * j, -0.105, w, 0.094, 0.133)
    }
    // The dental sign at roof height is part of the supplied opening shot.
    for (const y of [12.834, 15.561]) opening(k, pane, 2.318, y, 2.602, 1.511, 2, 2)
    blade(k, 'お部屋探し', 'blue', 2.651, 12.184, 0.618, 1.396, 4.869, true)
    blade(k, '賃貸', 'red', 3.554, 12.184, 0.611, 0.38, 4.753, true)
    for (let j = 0; j < 4; j++) {
      const colors = ['orange', 'mint', 'red', 'coffee']
      const labels = ['駅前案内', '高円寺店', '居酒屋', '焼き鳥']
      fascia(k, labels[j], colors[j], 2.365, 4.461 + j * 1.385, 0.551, 2.014, 0.976, '', true)
    }
    blade(k, '賃貸', 'red', 1.476, 11.737, 0.611, 0.739, 4.539, true)
    fascia(k, '駅前商店街', 'yellow', -1.737, 2.95, 0.638, 3.517, 1.072, '', true)
    fascia(k, '高円寺', 'mint', 1.997, 3.077, 0.631, 3.391, 0.916, '', true)
    for (const x of [-3.284, 3.258]) k.pipe(line, [x, 0.2, -0.254], [x, 10.927, -0.254], 0.068, 7)
  } else if (id === 454) {
    for (const t of sides) {
      const x = 0.748 * t
      opening(k, pane, x, 5.915, 0.955, 1.486, 2, 7)
      k.disc(city(0x9698a3), x, 6.651, -0.174, 0.519)
      k.ring(light, x, 6.651, -0.19, 0.521, 0.073, 'front', 14, Math.PI)
      k.box(silver, x, 6.62, -0.284, 0.053, 1.123, 0.047)
      k.box(silver, x, 6.62, -0.281, 1.023, 0.054, 0.052)
    }
    fascia(k, 'カラオケ', 'pink', 0, 3.364, 0.541, w - 0.148, 0.95, '高円寺 コーナー', true)
  } else if (id === 400) {
    opening(k, pane, 0, 5.706, w - 0.464, 1.733, 3, 6)
    for (let j = -7; j <= 7; j++) k.box(light, j * 0.214, 5.019, -0.594, 0.031, 0.943, 0.04)
    k.box(silver, 0, 5.49, -0.598, 3.116, 0.069, 0.061)
    k.box(silver, 0, 4.549, -0.598, 3.116, 0.104, 0.12)
    k.box(line, 0, 4.451, -0.247, w, 0.218, 0.903)
    fascia(k, '青  果', 'mint', 0.093, 3.481, 0.831, w - 0.351, 1.219, '', true)
  }
}

export function landmark(k, o, wall, pane, props) {
  const { xn, sn, w } = wall,
    id = o.id
  if (id === 785 && xn > 0.87) {
    school(k, pane, wall)
  } else if (id === 905 && xn > 0.68) {
    corner(k, pane, wall)
  } else if (id === 719 && sn < -0.985 && w > 22) {
    coffee(k, pane, wall)
  } else if ((id === 965 || id === 721) && sn < -0.91) {
    theatre(k, pane, wall, id)
  } else if ([395, 396, 960, 454, 400].includes(id) && sn < -0.81 && w > 3) {
    northRow(k, pane, wall, id)
    if (id === 395) props.bill(k, o, wall, wall.h / 3, 3)
  } else return false
  return true
}
export function rooftopLandmark(k, o, grade) {
  if (o.id === 785) schoolRoof(k, grade)
}
