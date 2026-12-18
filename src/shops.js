import * as T from 'three/webgpu'
import { diagram } from './stationMap.js'
import { accessibleEntrance } from './accessible.js'
import { R, PI, random, enamel, steel, detail, glow, paint, finish, polish, lit } from './kit.js'
import { print, rect, stroke, text, gradient, circle, EN } from './surface.js'
import { shopFittings, shopMetal, woodFinish, checkout } from './retail.js'
import { glazedEntry, storefronts } from './storefront.js'
import { vending, recycling } from './drinks.js'
import { LOCAL, GATES, STREET, NORTH_END, SOUTH_END, ARCADE } from './walk.js'

const dark = enamel(0x262b2c),
  light = enamel(0xe7e7da),
  metal = steel(0xbcb9b1)
const wood = paint(0xa87044),
  bronze = steel(0x846a47)
const ice = glow(0xf2fbff, 2.66),
  warm = glow(0xffe2aa, 2.31)
const pane = finish(
  {
    color: 0x81a9af,
    transparent: true,
    opacity: 0.16,
    metalness: 0.52,
    roughness: 0.11,
    envMapIntensity: 1.27,
    depthWrite: false,
  },
  { casts: false },
)()
pane.mat.userData.indoorPane = 'glazing'

export function placard(jp, en, bg = '#222b2c', fg = '#ffffff') {
  return print(
    'placard ' + jp + en + bg,
    896,
    201,
    (c, w, h) => {
      rect(c, 0, 0, w, h, bg)
      text(c, jp, w * 0.5, 64, 87, fg, 675, 840)
      text(c, en, w * 0.5, 154, 44, fg, 525, 828, EN)
    },
    -0.94,
  )
}

import { posters } from './posterArt.js'
export { posters }

function posterRack(k, x, s, count, direction, index = 0) {
  k.at(x, 1.602, s, direction, () => {
    const width = count * 0.844 + 0.156
    k.box(dark, 0, 0, 0, width, 1.346, 0.116, 0.021)
    k.box(metal, 0, 0, -0.054, width - 0.05, 1.29, 0.032)
    for (let i = 0; i < count; i++) {
      const dx = (i - (count - 1) / 2) * 0.844
      k.face(posters(index + i), dx, 0, -0.074, 0.782, 1.163)
    }
    k.box(ice, 0, 0.617, -0.072, width - 0.134, 0.027, 0.067)
    k.face(pane, 0, 0, -0.123, width - 0.081, 1.24)
  })
}

function lockers(k, surface, walk, x, s, cols, rot = 0) {
  const width = 0.453 * cols + 0.08
  const across = Math.abs(Math.sin(rot)) > 0.5
  walk.block('lockers', x, s, across ? 0.642 : width, across ? width : 0.642)
  k.at(x, 0, s, rot, () => {
    surface.contact(k, 0, 0, width, 0.631)
    k.box(dark, 0, 1.038, 0, width, 2.076, 0.589)
    k.box(metal, 0, 0.082, -0.299, width - 0.016, 0.15, 0.059)
    k.box(metal, 0, 2.075, 0, width + 0.026, 0.036, 0.66)
    for (let i = 0; i < cols; i++) {
      const dx = (i - (cols - 1) / 2) * 0.453
      const rows = i % 5 > 2 ? 3 : 4
      for (let j = 0; j < rows; j++) {
        const d = 1.902 / rows,
          y = 0.139 + (j + 0.5) * d
        k.box(enamel(i % 5 > 2 ? 0x939f9e : 0xbbc3be), dx, y, -0.298, 0.444, d - 0.009, 0.037, 0.007)
        k.box(dark, dx + 0.135, y, -0.328, 0.115, 0.195, 0.031, 0.004)
        k.box(metal, dx + 0.098, y, -0.355, 0.027, 0.148, 0.05, 0.007)
        k.box(glow(i % 3 ? 0x39ed77 : 0xff9b35, 1.7), dx + 0.15, y + 0.055, -0.345, 0.039, 0.012, 0.003)
        k.face(
          print(
            'locker ' + i + j,
            123,
            64,
            (c) => {
              rect(c, 0, 0, 123, 64, '#ebefe3')
              text(c, 101 + i * 4 + j, 61, 35, 47, '#233638', 700, 113, EN)
            },
            0.15,
          ),
          dx - 0.127,
          y + d * 0.32,
          -0.32,
          0.107,
          0.056,
        )
        for (const z of [-1, 1]) k.box(metal, dx - 0.221, y + z * d * 0.285, -0.324, 0.02, 0.041, 0.013)
      }
    }
    k.box(dark, 0, 2.306, 0, 2.113, 0.462, 0.166, 0.011)
    k.face(placard('コインロッカー', 'Coin lockers'), 0, 2.306, -0.088, 2.013, 0.43)
  })
}

function seating(k, surface, walk, x, s, n, rot = 0) {
  const width = n * 0.61
  const across = Math.abs(Math.sin(rot)) > 0.5
  walk.block('waiting seats', x, s, across ? 0.717 : width, across ? width : 0.717)
  k.at(x, 0, s, rot, () => {
    surface.contact(k, 0, 0, width, 0.68)
    for (const t of [-0.385, 0, 0.385]) {
      const a = width * t
      k.box(dark, a, 0.202, 0, 0.091, 0.391, 0.309)
      k.box(metal, a, 0.037, 0, 0.134, 0.073, 0.63, 0.009)
      k.beam(dark, [a, 0.335, 0.245], [a, 0.948, 0.348], 0.059, 0.045)
    }
    for (let i = 0; i < 8; i++) {
      k.box(paint(i % 2 ? 0xb88553 : 0xc49263), 0, 0.438, 0.234 - i * 0.076, width, 0.076, 0.068, 0.009)
      if (i < 6) k.box(wood, 0, 0.53 + i * 0.078, 0.276 + i * 0.014, width, 0.069, 0.073, 0.009)
    }
    for (let i = 0; i <= n; i += 2) {
      const a = -0.5 * width + 0.61 * i
      k.pipe(dark, [a, 0.422, -0.159], [a, 0.644, -0.148], 0.029)
      k.box(metal, a, 0.634, 0.042, 0.053, 0.047, 0.44, 0.014)
    }
  })
}

const bottles = [
  ['#176756', '#64a653', '#ffedb8', '緑茶', 'UJI   GREEN TEA', 147],
  ['#4089b2', '#61cfea', '#f8ffff', '天然水', 'aqua+   NATURAL', 119],
  ['#951f22', '#dd3032', '#fffce7', 'コーラ', 'KŌENJI   COLA', 158],
  ['#da4d12', '#ffa621', '#fff6db', 'みかん', '100%   MIKAN', 176],
  ['#b7d093', '#dfecc2', '#303f25', 'ほうじ茶', 'ROASTED   TEA', 142],
  ['#193d7a', '#2a65bb', '#f4fffc', 'ソーダ', 'SODA   LIME', 127],
  ['#f09924', '#f7d745', '#4c391a', 'レモン', 'FRESH   LEMON', 137],
  ['#2b201e', '#634338', '#ffebba', '珈琲', 'BLACK   COFFEE', 154],
]
const snacks = [
  ['#b54419', '#ec9822', '#fff5c9', 'ポテト', 'POTATO CHIPS', 198],
  ['#0b6856', '#58b9a4', '#f3ffc7', 'のり塩', 'SEAWEED', 165],
  ['#a91836', '#e36876', '#fffbe9', 'いちご', 'STRAWBERRY', 229],
  ['#6e2315', '#cb3525', '#fffbe2', 'おかき', 'RICE CRACKER', 190],
  ['#30352c', '#735635', '#f5d077', '黒糖', 'BROWN SUGAR', 167],
  ['#09387b', '#427ebe', '#ffefce', 'ビスケット', 'MILK BISCUITS', 187],
  ['#f1cf48', '#ffe984', '#4c3819', 'バター', 'BUTTER COOKIES', 204],
  ['#512530', '#aa5444', '#ffecd5', 'チョコ', 'CHOCOLATE', 236],
]
function grocery(family, i) {
  const [dark, base, ink, name, latin, price] = family[i]
  const fridge = family === bottles
  const art = print(
    'pack ' + latin,
    132,
    256,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, dark, base, dark))
      for (let j = 1; j < 6; j++) {
        stroke(
          c,
          [
            [0, 171 + j * 6],
            [72, 146 + j * 6],
            [132, 129 + j * 6],
          ],
          ink + '47',
          3,
        )
      }
      for (const y of [10, 238]) rect(c, 7, y, 118, 3, ink)
      text(c, latin, 66, 35, 13, ink, 710, 116, EN)
      const rng = random(434 + i)
      if (fridge) {
        text(c, name, 66, 98, 37, ink, 800, 123)
        circle(c, 65, 177, 25, ink + '4d', ink, 2)
        text(c, '500', 66, 175, 20, ink, 810, 48, EN)
        text(c, 'mL', 66, 193, 12, ink, 620, 46, EN)
      } else {
        text(c, name, 66, 86, 42, ink, 840, 121)
        for (let j = 0; j < 8; j++) {
          const x = 22 + rng() * 88,
            y = 134 + rng() * 59,
            r = rng() * 12 + 9
          circle(c, x, y, r, i === 7 ? '#773923' : '#f5c060', '#924720', 2)
          for (let n = 0; n < 7; n++)
            circle(c, x + rng() * r - r * 0.4, y + rng() * r - r * 0.4, 1.46, '#89462c')
        }
      }
      text(c, fridge ? '高円寺 天然工房' : 'こだわりのおいしさ', 66, 222, 10, ink, 610, 120)
      rect(c, 4, 10, 6, h - 20, '#fff2')
      rect(c, 111, 0, 17, h, '#1113')
    },
    0.24,
  )
  const label = print(
    'price ' + latin,
    173,
    71,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#ffffec')
      rect(c, 0, 0, w, 19, i % 3 ? '#12694b' : '#d64d25')
      text(c, name, 82, 7, 14, '#fffdf5', 670)
      text(c, '¥' + price, 83, 44, 37, '#262421', 820, 120, EN)
    },
    0.24,
  )
  return { art, label, color: detail(Number('0x' + base.slice(1))) }
}
const wrap = new T.CylinderGeometry(1, 1, 1, 8, 1, true, -1.347, 2.694)
function groceries(k, fridge, i, j, x, y) {
  const id = (Math.floor(i / 3) + j * 3) % 8
  const { art, label, color } = grocery(fridge ? bottles : snacks, id)
  const h = fridge ? [0.194, 0.212, 0.183, 0.215][id % 4] : 0.219 + 0.014 * (id % 3)
  if (i % 3 === 0) k.face(label, x + 0.046, y, -0.242, 0.105, 0.043)
  const foot = y + 0.017
  if (fridge) {
    for (const z of [-0.139, 0.001]) {
      k.pipe(color, [x, foot, z], [x, foot + h, z], 0.047, 9)
      k.pipe(color, [x, foot + h, z], [x, foot + h + 0.041, z], 0.047, 9, 0.023, true)
      k.pipe(id % 3 === 0 ? dark : light, [x, foot + h + 0.04, z], [x, foot + h + 0.069, z], 0.024, 7)
    }
    k.put(wrap, art, x, foot + h * 0.5, -0.139, 0.0479, h * 0.971, 0.0479)
  } else {
    k.box(color, x, foot + h / 2, -0.086, 0.111, h, 0.18, 0.009)
    k.face(art, x, foot + h / 2, -0.177, 0.106, h * 0.973)
    k.box(color, x, foot + h + 0.004, -0.112, 0.106, 0.013, 0.043)
  }
}

function productWall(k, pos, z, rot, n, fridge) {
  const rng = random(Math.floor(3769 + z * 713 + n))
  const w = n * 0.96,
    height = fridge ? 2.166 : 1.519
  k.at(pos, 0, z, rot, () => {
    k.box(fridge ? dark : metal, 0, height / 2, 0.205, w, height, 0.079)
    k.box(dark, 0, 0.106, 0, w, 0.212, 0.453, 0.012)
    k.box(light, 0, height, 0, w + 0.009, 0.099, 0.496)
    if (fridge) k.box(ice, 0, height - 0.069, -0.189, w - 0.03, 0.031, 0.077)
    const bins = fridge ? 5 : 4
    for (let j = 0; j < bins; j++) {
      const y = 0.222 + (j * (height - 0.2)) / bins
      k.box(light, 0, y, 0, w, 0.031, 0.44)
      k.box(enamel(0x469b73), 0, y, -0.225, w, 0.052, 0.024)
      for (let i = 0; i < n * 8; i++) {
        const x = -w / 2 + 0.061 + i * 0.12
        if (rng() < 0.086) continue
        groceries(k, fridge, i, j, x, y)
      }
    }
    for (let i = 0; i <= n; i++) {
      const dx = i * 0.96 - w / 2
      k.box(metal, dx, height * 0.5, 0, 0.028, height, 0.471)
      if (fridge && i < n) {
        k.face(pane, dx + 0.48, height * 0.5, -0.26, 0.951, height - 0.121)
        k.pipe(metal, [dx + 0.844, 0.77, -0.314], [dx + 0.844, 1.399, -0.314], 0.021)
      }
    }
  })
}

function store(k, surface, walk, x, kind) {
  const cafe = kind === 'cafe'
  const s = cafe ? 59.354 : ARCADE
  const signX = cafe ? -1 : 1
  const local = (title, dx, z, width, depth) => walk.block(title, x + signX * dx, s + signX * z, width, depth)
  const width = 5.94
  const food = kind !== 'newdays'
  const frame = kind === 'bakery' ? woodFinish : dark
  let entry
  k.at(x, 0, s, cafe ? PI : 0, () => {
    k.box(light, 0, 1.67, 8.303, width, 3.34, 0.14)
    local('shop wall', 0, 8.303, width, 0.14)
    k.box(light, 0, 3.17, 4.157, width, 0.147, 8.39)
    k.box(cafe ? shopMetal : food ? light : dark, 0, 2.726, 0, width, 0.817, 0.283)
    if (cafe) k.box(shopMetal, 0, 3.313, 0.037, width, 0.36, 0.176)
    k.box(dark, 0, 2.235, 0, width - 0.017, 0.192, 0.23)
    entry = glazedEntry(k, x, s, kind)
    for (const d of [-1, 1]) {
      local('shop side', d * 2.945, 4.135, 0.149, 8.394)
      k.box(food ? surface.shell(0xe8dec9, 1.3) : light, d * 2.945, 1.705, 4.135, 0.149, 3.41, 8.394)
      k.box(frame, d * 2.013, 0.083, 0, 1.935, 0.166, 0.139)
      k.face(pane, d * 2.013, 1.137, 0, 1.845, 1.959)
      k.face(pane, d * 2.013, 1.137, 0.01, 1.845, 1.959, 'back')
      local('shop window', d * 2.013, 0, 1.935, 0.139)
      for (const a of [1.05, 2.01, 2.946]) k.box(frame, d * a, 1.14, 0, 0.069, 2.28, 0.131)
      for (const y of [0.172, 2.117]) k.box(frame, d * 2.01, y, 0, 1.934, 0.067, 0.111)
      for (const z of [1.174, 3.23, 5.36, 7.284]) {
        k.box(food ? warm : ice, d * 1.471, 3.077, z, food ? 0.149 : 0.154, 0.051, food ? 0.149 : 1.566)
      }
      if (!food) k.box(ice, d * 0.751, 3.064, 4.027, 0.123, 0.046, 7.106)
    }
    k.face(surface.shell(food ? 0xb39d88 : 0xe5e3d3, 2.32), 0, 0.005, 4.114, 5.846, 8.285, 'top')
    k.box(dark, 0, 0.021, 0, 2.026, 0.031, 0.62)
    if (!food) {
      productWall(k, 0, 7.952, 0, 5, true)
      local('chilled cabinets', 0, 7.952, 4.861, 0.548)
      for (const t of [-1, 1]) {
        productWall(k, t * 2.48, 4.22, -t * R, 5, true)
        local('shelves', t * 2.48, 4.22, 0.582, 4.82)
        productWall(k, t * 1.16, 4.412, t * R, 3, false)
        productWall(k, t * 0.75, 4.412, -t * R, 3, false)
        local('groceries', t * 0.955, 4.412, 0.883, 2.923)
        for (const d of [-1, 1]) {
          k.box(light, t * 0.955, 0.795, 4.412 + 1.442 * d, 0.897, 1.53, 0.042)
          k.face(
            posters(t > 0 ? 1 : 2),
            t * 0.955,
            0.908,
            4.412 + 1.468 * d,
            0.72,
            1.073,
            d < 0 ? 'front' : 'back',
          )
        }
      }
      k.box(enamel(0x97b661), -1.814, 0.499, 1.039, 1.8, 0.977, 0.565)
      k.box(light, -1.814, 1.012, 1.039, 1.87, 0.083, 0.647, 0.016)
      local('checkout', -1.814, 1.039, 1.894, 0.652)
      checkout(k, -1.819, 1.052, 0.991)
      k.at(-1.239, 1.054, 1.041, 0.292, () => checkout(k, 0, 0, 0))
      k.face(placard('お会計', 'CHECKOUT', '#158151'), -1.858, 2.484, 1.457, 1.258, 0.29)
    } else shopFittings(k, local, kind, surface)
  })
  return entry
}

export const TICKET_OFFICE = { x: -2.729, s: GATES, width: 1.78, depth: 3.56 }

function stationOffice(k, surface, walk) {
  const { x, s, width, depth } = TICKET_OFFICE
  // The entrance face looks through a wide, single sliding leaf. On
  // the paid side the counter reaches all the way to the end jamb.
  const metal = finish({ metalness: 0.48, roughness: 0.284, emissive: 0x15161b })(0xd9d8d1)
  const jamb = steel(0x979c9c)
  const entry = print(
    'White ticket door',
    446,
    238,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#fffce9')
      rect(c, 7, 8, w - 14, h - 32, '#f5d441')
      text(c, 'トイレ利用・お見送り等', w / 2, 53, 36, '#582421', 730, 408)
      text(c, '駅構内のみのご利用は', w / 2, 108, 37, '#6e291e', 765, 408)
      text(c, '入場券をお求めください', w / 2, 160, 35, '#671714', 750, 402)
      text(c, 'Admission ticket required', w / 2, 201, 21, '#211b12', 706, 372, EN)
    },
    -0.98,
  )
  const auto = print(
    'sticker arrow',
    254,
    128,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#181d21', 11)
      rect(c, 11, 9, w - 22, h - 18, '#f0f4ee', 5)
      stroke(
        c,
        [
          [85, 65],
          [31, 65],
        ],
        '#1a1b21',
        13,
      )
      stroke(
        c,
        [
          [56, 40],
          [32, 65],
          [56, 89],
        ],
        '#1a1b21',
        11,
      )
      text(c, '自動ドア', 164, 48, 31, '#201e18', 718, 136)
      text(c, 'AUTOMATIC', 164, 85, 18, '#201e18', 706, 118, EN)
    },
    -1.08,
  )
  walk.block('ticket office', x, s, width, depth)
  const instructions = print(
    'office guidance',
    384,
    493,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#201e1c')
      text(c, 'お知らせ', 192, 58, 50, '#fff', 650, 320)
      for (const [i, t] of [
        '交通系',
        'IC カードで',
        '入場された',
        'お客さまは',
        '自動改札機を',
        'ご利用ください',
      ].entries()) {
        text(c, t, w / 2, 123 + i * 51, i === 1 ? 48 : 38, '#fff', 710, 320)
      }
      stroke(
        c,
        [
          [321, 439],
          [57, 439],
        ],
        '#fff',
        19,
      )
      stroke(
        c,
        [
          [111, 402],
          [58, 439],
          [111, 476],
        ],
        '#fff',
        19,
      )
    },
    0.21,
  )
  const caution = print(
    'office charge',
    338,
    460,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#ffdd2c')
      for (const [i, t] of ['改札口での', 'チャージは', 'できません', 'チャージは', '精算機へ'].entries())
        text(c, t, 169, 48 + 76 * i, 48, '#201e18', 800, 300)
      text(c, 'JR   高円寺駅', 220, 427, 22, '#282624', 690)
    },
    0.19,
  )
  const title = print(
    'white backed tickets',
    780,
    156,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#35383b')
      rect(c, 69, 15, 128, 125, '#eee', 7)
      rect(c, 75, 21, 116, 113, '#35383b')
      circle(c, 127, 92, 32, null, '#fff', 6)
      circle(c, 121, 44, 10, '#fff')
      stroke(
        c,
        [
          [121, 50],
          [127, 87],
          [156, 87],
          [171, 112],
          [183, 108],
        ],
        '#fff',
        7,
      )
      stroke(
        c,
        [
          [127, 68],
          [149, 68],
        ],
        '#fff',
        6,
      )
      text(c, 'うらが白色の', 386, 40, 41, '#fffef4', 650, 326)
      text(c, 'きっぷ', 304, 84, 41, '#fffef4', 650, 160)
      text(c, 'White Backed Tickets', 427, 128, 34, '#fffef4', 610, 421, EN)
    },
    -0.79,
  )
  k.at(x, 0, s, 0, () => {
    // Rolled aluminium hood, with a continuous radius between the wall
    // and the narrower end over the automatic sliding door.
    const profile = new T.Shape()
    profile.moveTo(-0.887, 2.786)
    profile.bezierCurveTo(-0.771, 3.408, -0.052, 3.901, 0.831, 3.946)
    profile.lineTo(0.893, 3.946)
    profile.lineTo(0.893, 2.786)
    profile.closePath()
    const arch = new T.ExtrudeGeometry(profile, {
      depth: 3.469,
      bevelSegments: 2,
      bevelSize: 0.009,
      bevelThickness: 0.006,
      curveSegments: 24,
    })
    k.put(arch, light, 0, 0, 1.7345)
    // Seat the dark housing 20 mm above the exposed soffit. Both are visible
    // through the office glazing from either side of the fare line.
    k.box(dark, 0, 2.46, 0, 1.796, 0.66, 3.43, 0.012)
    k.box(light, 0, 2.156, 0, 1.774, 0.092, 3.456)
    k.box(metal, -0.9, 2.555, 0, 0.015, 0.443, 3.542)
    for (const v of [-0.834, 0.321, 1.209]) {
      const a = [-0.884, 2.79]
      for (let i = 1; i <= 8; i++) {
        const q = profile.curves[0].getPoint(i / 8)
        k.pipe(metal, [a[0], a[1] + 0.014, v], [q.x, q.y + 0.014, v], 0.006)
        a[0] = q.x
        a[1] = q.y
      }
    }
    k.box(metal, 0.887, 1.084, 0, 0.041, 2.153, 3.47)
    k.box(light, 0.48, 0.523, -0.147, 0.769, 1.024, 3.154)
    k.box(metal, 0.474, 1.055, -0.147, 0.856, 0.071, 3.172, 0.012)
    k.box(metal, 0.48, 0.052, -0.147, 0.768, 0.098, 3.126)
    // Cabinet doors, ticket trays and the badge below the glass wicket.
    for (let i = 0; i < 5; i++) {
      const v = -1.388 + i * 0.616
      k.box(jamb, 0.091, 0.573, v, 0.019, 0.829, 0.603, 0.005)
      k.box(metal, 0.077, 0.566, v, 0.014, 0.794, 0.589, 0.004)
      k.box(dark, 0.065, 0.895, v + 0.212, 0.025, 0.067, 0.108, 0.002)
      k.pipe(metal, [0.053, 0.896, v + 0.177], [0.053, 0.896, v + 0.247], 0.006, 6)
      k.face(placard('きっぷ', 'TICKETS', '#217452'), 0.065, 0.742, v, 0.382, 0.076, 'left')
    }
    k.box(jamb, 0.475, 0.557, 1.443, 0.741, 0.949, 0.024, 0.004)
    k.box(metal, 0.48, 0.554, 1.462, 0.702, 0.901, 0.026, 0.004)
    k.box(dark, 0.467, 0.83, 1.487, 0.363, 0.082, 0.054, 0.009)
    k.box(jamb, 0.468, 0.829, 1.517, 0.324, 0.014, 0.018)
    k.face(placard('係員専用', 'Station staff', '#137353'), 0.491, 0.636, 1.477, 0.347, 0.081, 'back')
    // A glass wicket, with a low pass-through at the tray, running
    // between the desk sill and the two vertical jambs.
    k.box(metal, 0.082, 2.078, 0, 0.046, 0.071, 3.434)
    k.box(metal, 0.082, 1.58, 0, 0.044, 1.033, 0.095)
    k.box(light, 0.849, 1.615, 0, 0.037, 1.087, 3.376)
    k.box(metal, 0.806, 1.841, 0, 0.097, 0.052, 3.291)
    for (let j = 0; j < 18; j++) {
      const y = 1.917 + Math.abs(Math.cos(j * 0.66)) * 0.048
      const h = 2 * (y - 1.866)
      const s = -1.344 + j * 0.156
      k.box(j % 4 === 0 ? dark : j % 3 ? light : bronze, 0.762, y, s, 0.113, h, 0.104)
      k.box(metal, 0.702, y + 0.014, s, 0.013, h * 0.48, 0.082)
    }
    for (const t of [-1, 1]) {
      const x = 0.086
      const branch = t > 0 ? 1.415 : 1.571
      k.box(metal, x, 1.646, t * branch, 0.026, 1.13, 0.036)
      k.box(pane, x, 1.626, t * (branch / 2 + 0.026), 0.018, 0.891, branch - 0.085)
      k.box(metal, x, 1.178, t * (branch / 2 + 0.026), 0.041, 0.03, branch - 0.045)
      k.box(metal, x - 0.028, 1.118, t * 0.41, 0.155, 0.039, 0.526, 0.008)
      for (let j = 0; j < 4; j++) {
        k.box(light, x - 0.019, 1.212 + j * 0.087, t * 1.147, 0.014, 0.077, 0.404)
        k.box(j === 2 ? bronze : metal, x - 0.026, 1.241 + j * 0.087, t * 1.146, 0.021, 0.012, 0.411)
      }
      k.box(ice, -0.431, 2.092, t * 0.842, 0.064, 0.041, 1.536)
      k.box(ice, 0.497, 2.092, t * 0.843, 0.063, 0.043, 1.55)
      k.box(metal, 0.496, 1.178, t * 0.825, 0.076, 0.281, 0.142, 0.004)
      k.box(dark, 0.497, 1.365, t * 0.825, 0.531, 0.325, 0.065, 0.012)
      k.face(
        placard('ご案内', 'INFORMATION', '#107069'),
        0.497,
        1.384,
        t * 0.862,
        0.462,
        0.277,
        t === 1 ? 'back' : 'front',
      )
      k.box(dark, 0.471, 1.118, t * 1.221, 0.451, 0.043, 0.199, 0.009)
      for (let j = 0; j < 5; j++) k.box(metal, 0.476, 1.142, t * (1.151 + 0.037 * j), 0.421, 0.009, 0.021)
      k.box(pane, -0.874, 1.107, t * 0.838, 0.024, 2.184, 1.65)
      k.box(metal, -0.876, 1.097, t * 1.705, 0.073, 2.168, 0.074)
      k.at(0, 0, 0, t > 0 ? PI : 0, () => {
        const door = t > 0 ? 0 : -0.391,
          desk = 0.491
        k.box(metal, 0, 2.202, -1.735, 1.811, 0.286, 0.098, 0.005)
        k.box(dark, 0, 2.569, -1.732, 1.827, 0.448, 0.126, 0.011)
        k.face(title, 0, 2.57, -1.798, 1.783, 0.405)
        k.box(metal, 0, 2.796, -1.762, 1.82, 0.018, 0.081)
        k.pipe(jamb, [0.516 * t, 2.804, -1.752], [-0.311 * t, 3.852, -1.752], 0.007)
        k.box(metal, 0, 2.869, -1.768, 0.271, 0.134, 0.052, 0.014)
        k.box(dark, 0, 2.839, -1.79, 0.247, 0.076, 0.049, 0.01)
        k.box(dark, door, 2.182, -1.804, 0.281, 0.062, 0.044, 0.006)
        k.disc(ice, door + 0.087, 2.176, -1.83, 0.007, 'front', 8)
        k.box(metal, 0, 0.041, -1.728, 1.747, 0.058, 0.126)
        k.box(metal, 0, 2.06, -1.745, 1.736, 0.047, 0.061)
        k.box(ice, door, 2.033, -1.64, t > 0 ? 1.482 : 0.856, 0.038, 0.059)
        if (t > 0) {
          k.box(pane, 0, 1.075, -1.748, 1.491, 1.957, 0.018)
          k.box(metal, 0, 0.102, -1.752, 1.501, 0.086, 0.051, 0.004)
          k.box(jamb, 0, 0.055, -1.795, 1.526, 0.022, 0.012)
          for (const u of [-1, 1]) {
            k.box(metal, u * 0.807, 1.052, -1.74, 0.141, 2.086, 0.079, 0.006)
            k.box(jamb, u * 0.737, 1.074, -1.752, 0.027, 1.995, 0.056, 0.003)
            k.box(dark, u * 0.757, 1.392, -1.785, 0.028, 0.272, 0.015)
            k.box(enamel(0xffde40), u * 0.757, 1.391, -1.795, 0.016, 0.212, 0.008)
          }
          k.box(ice, 0, 2.182, -1.829, 0.224, 0.038, 0.009, 0.002)
          k.face(entry, -0.029, 1.531, -1.763, 0.435, 0.225)
          k.face(auto, 0.326, 0.838, -1.764, 0.239, 0.124)
          k.face(entry, 0.568, 0.947, -1.763, 0.194, 0.135)
          // Small triangular glass-awareness decal.
          for (let i = 0; i < 2; i++) {
            const h = i ? 0.055 : 0.079
            const tri = new T.CircleGeometry(h / 2, 3, Math.PI / 2)
            k.put(tri, i ? dark : light, 0.016, 1.246, -1.763 - i * 0.003)
          }
          k.box(enamel(0xffac37), 0.016, 1.252, -1.77, 0.004, 0.013, 0.003)
          return
        }
        // Transparent door alongside the desk, with a metal kick plate
        // and a sensor strip. The notices differ inside and outside.
        k.box(pane, door, 1.066, -1.748, 0.933, 2.034, 0.011)
        k.box(pane, desk, 1.59, -1.731, 0.715, 0.987, 0.019)
        k.box(metal, -t * 0.095, 1.086, -1.758, 0.04, 2.142, 0.043)
        k.box(metal, t * 0.855, 1.081, -1.755, 0.037, 2.128, 0.054)
        k.box(metal, door, 0.105, -1.752, 0.932, 0.087, 0.048)
        k.box(metal, desk, 1.092, -1.753, 0.755, 0.045, 0.065)
        k.box(metal, desk, 0.562, -1.755, 0.748, 1.01, 0.08)
        k.box(light, desk, 0.553, -1.794, 0.695, 0.897, 0.013)

        for (let i = 0; i < 12; i++) k.box(light, -t * 0.016, 1.086 + i * 0.03, -1.772, 0.013, 0.009, 0.008)
        k.face(caution, desk, 1.536, -1.76, 0.513, 0.705)
        k.face(instructions, door, 0.936, -1.766, 0.581, 0.749)
      })
    }
    k.box(metal, -0.874, 1.076, 0, 0.071, 2.146, 0.062)
    k.box(metal, -0.887, 0.926, 0, 0.063, 0.068, 3.4, 0.008)
    k.box(metal, -0.891, 0.096, 0, 0.043, 0.176, 3.398)
    // Tactile bars seen through the glass. End the route at the sills.
    k.box(enamel(0xd8a931), -0.386, 0.005, 0, 0.306, 0.009, 3.379)
    for (const dx of [-0.102, -0.034, 0.034, 0.102])
      k.box(detail(0xf2bb4c), -0.386 + dx, 0.013, 0, 0.027, 0.011, 3.37)
  })
  // Stainless rolling display on the public side of the staffed counter.
  const ix = -4.246,
    z = 51.947
  walk.block('service notice', ix, z, 0.758, 0.581)
  surface.contact(k, ix, z, 0.813, 0.56)
  k.at(ix, 0, z, PI, () => {
    const silver = steel(0xbac1c0)
    for (const t of [-1, 1]) {
      for (const a of [-1, 1]) {
        k.pipe(dark, [0.324 * t, 0.041, a * 0.222 - 0.021], [0.324 * t, 0.041, a * 0.222 + 0.021], 0.04, 12)
        k.box(silver, 0.324 * t, 0.077, a * 0.222, 0.036, 0.077, 0.051)
      }
      k.box(silver, 0.253 * t, 0.379, 0, 0.045, 0.561, 0.128, 0.006)
    }
    k.box(silver, 0, 0.118, 0, 0.751, 0.074, 0.577, 0.01)
    k.box(silver, 0, 0.389, 0.048, 0.556, 0.478, 0.048, 0.009)
    k.box(dark, 0, 1.227, 0, 0.737, 1.292, 0.079, 0.022)
    k.box(enamel(0x444447), 0, 1.279, 0.083, 0.672, 1.092, 0.11, 0.031)
    for (let i = 0; i < 11; i++) k.box(dark, 0, 1.559 + i * 0.019, 0.139, 0.498, 0.01, 0.007)
    k.box(silver, 0, 0.642, 0, 0.716, 0.052, 0.115)
    k.face(posters(11), 0, 1.319, -0.048, 0.694, 1.027)
    k.face(placard('ご案内', 'INFORMATION', '#18476b'), 0, 0.744, -0.048, 0.694, 0.134)
    k.face(pane, 0, 1.249, -0.052, 0.71, 1.188)
    k.box(warm, 0, 1.872, -0.012, 0.674, 0.006, 0.029)
    k.at(0, 0.239, -0.187, [-0.59, 0, 0], () => {
      k.box(silver, 0, 0, 0, 0.376, 0.192, 0.039, 0.004)
      k.face(
        placard('足元にご注意ください', 'Watch your step', '#f3db3f', '#19191a'),
        0,
        0,
        -0.025,
        0.356,
        0.158,
      )
    })
    k.face(placard('係員呼出', 'Call staff', '#313839'), 0, 1.197, 0.142, 0.256, 0.068, 'back')
  })
}

function restroom(k, surface, walk) {
  accessibleEntrance(k, surface, walk)
  const wall = surface.shell(0xd8d2bb)
  k.at(LOCAL - 2.947, 0, 41.249, R, () => {
    for (const q of [-1, 1]) {
      const at = q * 1.355
      k.box(enamel(0xbfb298), at, 1.136, 0, 2.518, 2.279, 0.176)
      k.box(dark, at, 1.116, -0.094, 1.44, 2.235, 0.067)
      k.box(surface.shell(0x847762), at, 1.135, -0.132, 1.401, 2.186, 0.033)
      k.box(wall, at + 0.7 * q, 1.123, -0.266, 0.509, 2.257, 0.532, 0.011)
      k.box(metal, at - 0.537 * q, 1.065, -0.174, 0.041, 0.67, 0.064, 0.014)
      k.box(metal, at, 2.288, -0.181, 2.534, 0.116, 0.461)
      k.box(ice, at, 2.23, -0.242, 1.415, 0.035, 0.135)
      k.face(
        placard(
          q > 0 ? 'お手洗い　女性' : 'お手洗い　男性',
          q > 0 ? 'Women' : 'Men',
          q > 0 ? '#b94650' : '#225eae',
        ),
        at,
        2.681,
        -0.08,
        1.97,
        0.43,
      )
    }
  })
  walk.block('restroom entrances', LOCAL - 2.71, 41.249, 0.642, 5.141)
}

function paidSide(k, surface, walk, signs) {
  restroom(k, surface, walk)
  const oldX = LOCAL - 2.943
  lockers(k, surface, walk, oldX + 0.259, 35.425, 9, R)
  posterRack(k, 1.289, 33.288, 6, -R, 4)
  seating(k, surface, walk, 0.855, 33.293, 7, -R)
  // Fare adjustment machines, inside the barriers by the staffed lane.
  k.at(1.135, 0, 43.272, -R, () => {
    for (const side of [-1, 1]) {
      const x = side * 0.439
      k.box(surface.shell(0x9c9d98), x, 1.219, -0.21, 0.863, 2.442, 0.539, 0.032)
      k.box(enamel(0x203b35), x, 1.21, -0.485, 0.833, 1.281, 0.083, 0.011)
      k.box(metal, x, 0.721, -0.53, 0.794, 0.106, 0.234, 0.015)
      k.box(dark, x, 1.25, -0.536, 0.665, 0.407, 0.083, 0.018)
      k.face(
        print(
          'fare adjust display',
          410,
          223,
          (c) => {
            rect(c, 0, 0, 410, 223, '#f0fff2')
            rect(c, 0, 0, 410, 41, '#0e7166')
            text(c, 'ご案内', 205, 21, 23, 'white', 640)
            text(c, 'きっぷ または ICカードを', 205, 89, 23, '#13283e', 720)
            text(c, '入れてください', 205, 129, 24, '#13283e', 710)
            rect(c, 12, 174, 151, 32, '#285b91', 7)
            text(c, 'English', 91, 189, 20, '#ffffff', 520, 129, EN)
          },
          -1.126,
        ),
        x,
        1.243,
        -0.581,
        0.583,
        0.336,
      )
      k.box(metal, x, 1.62, -0.553, 0.754, 0.21, 0.067)
      for (const t of [-1, 1]) {
        k.box(dark, x + t * 0.163, 1.639, -0.594, 0.231, 0.061, 0.042)
        k.box(glow(0x96ff95, 2), x + t * 0.163, 1.646, -0.619, 0.186, 0.012, 0.009)
        k.box(metal, x + t * 0.188, 0.919, -0.548, 0.343, 0.188, 0.051)
        k.box(dark, x + t * 0.188, 0.921, -0.575, 0.299, 0.104, 0.041)
      }
      k.face(
        placard('のりこし精算機', 'Fare Adjustment', '#edac22', '#252527'),
        x,
        2.094,
        -0.491,
        0.81,
        0.317,
      )
    }
    k.box(ice, 0, 2.459, -0.27, 1.691, 0.033, 0.227)
  })
  walk.block('fare adjustment', 0.871, 43.272, 0.739, 1.817)
  const ids = [4, 3, 2, 1]
  // Hang the departure bank on the cross beam, several metres before
  // the two stair headers. Leave an unobstructed view from the gate line.
  const bar = 42.481
  for (let i = 0; i < 4; i++) {
    const u = LOCAL / 2 + (i - 1.5) * 1.861
    k.box(dark, u, 2.824, bar, 1.858, 0.556, 0.159, 0.019)
    k.face(signs[ids[i]].panel, u, 2.824, bar + 0.086, 1.789, 0.508, 'back')
    for (const t of [-1, 1]) {
      k.box(metal, u + t * 0.581, 3.139, bar, 0.044, 0.141, 0.059)
      k.box(metal, u + t * 0.581, 3.161, bar, 0.108, 0.025, 0.137)
    }
    k.box(metal, u, 2.819, bar - 0.088, 1.717, 0.441, 0.025, 0.009)
    for (let j = -3; j <= 3; j++) {
      k.box(dark, u, 2.832 + j * 0.044, bar - 0.105, 1.285, 0.017, 0.015)
    }
  }
  k.box(metal, LOCAL / 2, 3.107, bar, 7.448, 0.029, 0.184)
}

export function retailFronts(k, surface, walk) {
  const sites = [
    store(k, surface, walk, 4.848, 'cafe'),
    store(k, surface, walk, LOCAL / 2 + 2.975, 'newdays'),
    store(k, surface, walk, LOCAL / 2 - 2.975, 'bakery'),
  ]
  return (parent) => storefronts(parent, pane, sites)
}

function publicPassage(k, surface, walk) {
  const c = LOCAL * 0.5
  // Blue tenant lightboxes above the green shop ribbon. The separating
  // pier also carries the vertical ads and the small Dila plaque.
  for (const j of [-1, 1]) {
    const x = c + 2.976 + 1.248 * j
    k.box(metal, x, 3.296, ARCADE - 1.153, 2.43, 0.343, 0.148, 0.012)
    k.face(
      print(
        'tenant ' + j,
        671,
        87,
        (c) => {
          rect(
            c,
            0,
            0,
            671,
            87,
            gradient(c, 0, 87, j < 0 ? '#349aca' : '#155695', j < 0 ? '#0084b9' : '#16316e'),
          )
          text(c, j > 0 ? 'アパマンショップ' : '東急リバブル', 213, 38, 45, 'white', 740, 339)
          text(c, '高円寺駅前', 486, 23, 25, '#fff', 600, 155)
          text(c, '高円寺北口　徒歩１分', 482, 61, 21, '#fff', 520, 159)
          rect(c, 580, 13, 65, 62, '#fff')
          text(c, '駅前', 612, 40, 22, '#c13039', 720, 59)
        },
        -1.21,
      ),
      x,
      3.293,
      ARCADE - 1.237,
      2.36,
      0.302,
    )
  }
  walk.block('Dila lightbox', c, ARCADE - 0.189, 0.81, 0.424)
  k.box(enamel(0x18263a), c, 1.739, ARCADE - 0.209, 0.768, 3.479, 0.407, 0.016)
  for (let j = 0; j < 2; j++) {
    const y = 0.789 + j * 1.235
    k.box(metal, c, y, ARCADE - 0.43, 0.711, 1.163, 0.058, 0.007)
    k.face(posters(2 + 2 * j), c, y, ARCADE - 0.463, 0.656, 1.102)
  }
  k.face(placard('Dila   高円寺', 'KŌENJI', '#eee8de', '#a32328'), c, 2.982, ARCADE - 0.419, 0.667, 0.248)
  // The merchandise rack faces the concourse, leaving the sliding doors free.
  const x = c + 1.382,
    s = ARCADE - 0.72
  walk.block('newspaper rack', x, s, 0.973, 0.531)
  surface.contact(k, x, s, 0.999, 0.51)
  k.at(x, 0, s, 0, () => {
    k.box(metal, 0, 0.603, 0, 0.93, 1.113, 0.34, 0.016)
    const rng = random(7212)
    for (let j = 0; j < 4; j++) {
      const y = 0.144 + j * 0.232
      k.box(steel(0xbab8b5), 0, y, -0.081, 0.977, 0.033, 0.432)
      for (let a = -2; a <= 2; a++)
        k.face(posters(Math.floor(rng() * 10)), a * 0.184, y + 0.127, -0.218, 0.17, 0.24, [0.18, 0, 0])
      k.box(metal, 0, y + 0.039, -0.257, 0.975, 0.032, 0.029)
      k.box(steel(0xb9b5a9), 0, y + 0.147, -0.255, 0.98, 0.012, 0.019)
    }
    k.face(placard('新聞・雑誌', 'NEWSPAPERS', '#239351'), 0, 1.082, -0.176, 0.897, 0.116)
    for (const t of [-1, 1]) k.pipe(dark, [0.368 * t, 0.062, -0.157], [0.368 * t, 0.062, -0.121], 0.059, 9)
  })
  lockers(k, surface, walk, LOCAL - 4.76, 59.669, 12, PI)
  const metro = LOCAL + 1.884
  for (let i = 1; i < 3; i++) {
    k.at(metro, 0, 53.616 + i * 1.899, R, () => {
      k.box(dark, 0, 1.62, 0.039, 1.709, 1.022, 0.088, 0.016)
      k.box(metal, 0, 1.618, -0.009, 1.66, 0.954, 0.039)
      k.box(ice, 0, 2.081, -0.046, 1.555, 0.021, 0.066)
      k.face(
        i === 1 ? placard('ホテルメッツ　高円寺', 'JR-EAST HOTEL METS', '#f6f1ea', '#324335') : diagram(),
        0,
        1.618,
        -0.032,
        1.592,
        i === 1 ? 0.453 : 0.856,
      )
    })
  }
  seating(k, surface, walk, 1.911, 67.122, 8)
  posterRack(k, -15.271, 67.946, 3, 0, 7)
  posterRack(k, 1.911, 67.945, 6, 0)
  vending(k, surface, walk, 5.667, 66.896, -1, false)
}
export function concourseShops(k, surface, walk, signs) {
  const c = LOCAL * 0.5
  stationOffice(k, surface, walk)
  paidSide(k, surface, walk, signs)
  publicPassage(k, surface, walk)
  k.box(metal, c, 3.302, ARCADE, 11.967, 0.348, 0.343)
}

// Two nested scissor gates on individual rubber casters. Their axes run along
// the opening. Only the steel crossbars are opaque, so daylight still gets in.
function foldingGate(k, surface, walk, side) {
  const x = side > 0 ? SOUTH_END : LOCAL - NORTH_END
  const s = STREET
  const ivory = enamel(0xdcd9c8)
  const pin = steel(0x827f72)
  const rubber = detail(0x222426)
  const wheel = (u, z) => {
    k.box(pin, u, 0.123, z, 0.027, 0.103, 0.032)
    k.pipe(rubber, [u, 0.05, z - 0.021], [u, 0.05, z + 0.021], 0.048, 16)
    for (const a of [-1, 1]) k.disc(metal, u, 0.05, z + 0.022 * a, 0.019, a < 0 ? 'front' : 'back', 10)
  }
  walk.block('folding exit gate', x, s, 0.142, 5.221)
  k.at(x, 0, s, -side * R, () => {
    for (const d of [-1, 1]) {
      const u = (n) => d * (0.028 + n * 0.253)
      const y = (n) => 0.203 + n * 0.375
      for (let i = 0; i < 10; i++) {
        for (let j = 0; j < 3; j++) {
          k.beam(ivory, [u(i), y(j), -0.012], [u(i + 1), y(j + 1), -0.012], 0.022, 0.024)
          k.beam(ivory, [u(i), y(j + 1), 0.012], [u(i + 1), y(j), 0.012], 0.022, 0.024)
          const a = (u(i) + u(i + 1)) * 0.5
          k.disc(pin, a, y(j) + 0.1875, -0.026, 0.011, 'front', 8)
        }
        for (let j = 0; j <= 3; j++) {
          const z = y(j)
          k.pipe(pin, [u(i), z, -0.03], [u(i), z, 0.03], 0.012, 8)
        }
      }
      for (const j of [0, 5, 10]) {
        const a = u(j)
        k.box(ivory, a, 0.737, 0, 0.036, 1.228, 0.066, 0.005)
        k.box(ivory, a, 0.161, 0, 0.043, 0.045, 0.433, 0.006)
        for (const t of [-1, 1]) {
          wheel(a, 0.17 * t)
          k.beam(metal, [a, 0.442, 0], [a, 0.178, 0.159 * t], 0.014, 0.014)
          surface.contact(k, a, 0.17 * t, 0.073, 0.044, 0.005)
        }
        k.box(pin, a, 1.351, 0, 0.042, 0.028, 0.069)
      }
      k.box(metal, d * 0.064, 0.91, -0.062, 0.026, 0.275, 0.037, 0.007)
      k.box(pin, d * 0.064, 0.863, -0.075, 0.043, 0.061, 0.023, 0.006)
    }
    k.box(metal, 0, 1.01, -0.049, 0.162, 0.057, 0.023)
    k.box(bronze, 0.028, 0.947, -0.08, 0.047, 0.082, 0.024, 0.006)
    // Small notice clipped to one fold.
    k.box(dark, -1.754, 0.957, -0.053, 0.585, 0.278, 0.031, 0.008)
    k.face(
      print(
        'passage closed',
        592,
        270,
        (c, w, h) => {
          rect(c, 0, 0, w, h, '#fbfaf6')
          rect(c, 0, 0, w, 17, '#e73626')
          circle(c, 94, 132, 64, '#df3524')
          rect(c, 45, 118, 98, 28, '#fff', 6)
          text(c, '通行止め', 368, 102, 80, '#1a2025', 760, 352)
          text(c, 'NO THROUGH ACCESS', 367, 197, 32, '#372b28', 740, 351, EN)
        },
        0.2,
      ),
      -1.754,
      0.957,
      -0.071,
      0.565,
      0.263,
    )
    surface.contact(k, 0, 0, 5.21, 0.045, 0.006, 0.18)
  })
}

export function pavementLife(k, surface, walk) {
  const stone = surface.wall(0xbcb7b0)
  for (const [side, pos] of [
    [1, 8.076],
    [-1, LOCAL - 8.076],
  ]) {
    foldingGate(k, surface, walk, side)
    const face = side > 0 ? 'right' : 'left'
    const width = side > 0 ? 4.57 : 4.938
    const front = pos + side * width
    // Continuous tiled side of the viaduct, with an opening under the station name.
    for (const z of [43.956, 83.65]) {
      k.box(stone, pos, 1.778, z, 0.264, 3.616, 30.872)
      for (let i = -7; i <= 7; i++) {
        k.box(metal, pos + side * 0.154, 1.831, z + i * 2, 0.037, 3.642, 0.028)
        k.box(dark, pos + side * 0.151, 0.171, z + i * 2, 0.082, 0.339, 1.989)
      }
    }
    if (side > 0) {
      k.box(surface.shell(0xebe9db), front, 3.721, 63.75, 0.266, 1.011, 9.353)
      k.box(enamel(0x336941), front + 0.148 * side, 3.252, 63.75, 0.051, 0.127, 9.343)
      k.face(
        placard('JR  高円寺駅', 'Kōenji Station', '#f6f3ed', '#197347'),
        front + side * 0.14,
        3.783,
        63.75,
        3.362,
        0.731,
        face,
      )
    }
    if (side > 0)
      k.face(
        placard('南口', 'South Exit', '#efce3e', '#1b201d'),
        front + side * 0.143,
        3.782,
        61.092,
        1.768,
        0.416,
        face,
      )
  }
}
