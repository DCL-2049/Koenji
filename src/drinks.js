import * as T from 'three/webgpu'
import { Kit, PI, R, random, finish, detail, steel, polish, enamel, glow } from './kit.js'
import { canvas, texture, print, text, gradient, rect, stroke, circle, EN, JP, COND } from './surface.js'
import { DISPENSERS } from './walk.js'

const rand = random(644)
const charcoal = 0x191d21,
  ceramic = 0xf0f0df,
  teal = 0x087788
const chrome = steel(0xc7c4b7),
  gasket = detail(0x171c21)
const buttonLight = glow(0x62ecff, 1.651),
  warmButton = glow(0xfe5546, 1.354)
const glass = finish(
  {
    color: 0x85c7c9,
    metalness: 0.42,
    roughness: 0.13,
    transparent: true,
    opacity: 0.115,
    depthWrite: false,
    envMapIntensity: 2.7,
  },
  { casts: false, receives: false },
)()
glass.mat.userData.pane = 'drinks'
const bottle = finish(
  { metalness: 0.16, roughness: 0.22, emissive: 0xffe7cb, emissiveIntensity: 0.023 },
  { casts: false },
)
const products = [
  // Type, wrap, ink, brand, description, liquid and cap.
  ['pet', '#93c8da', '#12526e', 'aqua+', '天然水', 0xd9edf1, 0xfcfcf6],
  ['pet', '#82b132', '#fff7dd', '緑茶', '静岡茶 100%', 0xbd9a29, 0xf0f0e5],
  ['can', '#272422', '#ecdbab', 'BLACK', '無糖コーヒー', 0x252527, 0xaaaaaa],
  ['pet', '#f8f0de', '#6b422f', 'LATTE', 'カフェラテ', 0xc2894c, 0xfdfafa],
  ['can', '#b50b25', '#fff4e2', 'COLA', 'ORIGINAL', 0xac1427, 0xdedede],
  ['pet', '#f4d822', '#455c19', 'LEMON', 'レモン果汁', 0xffcb28, 0xe9eac5],
  ['pet', '#184989', '#fffdf7', 'SODA', '強炭酸水', 0xadccee, 0xfefefa],
  ['pet', '#076335', '#ffdf9b', 'お茶', '濃い緑茶', 0x7f9226, 0xcbd697],
  ['can', '#7a3519', '#ffdf92', '珈琲', '微糖 COFFEE', 0x7b4c2f, 0xeeeeee],
  ['pet', '#e54425', '#fff4d6', 'みかん', '国産果汁', 0xfda82d, 0xffd64d],
  ['pet', '#f3efe2', '#a72a20', '紅茶', '午後のひととき', 0xd48a32, 0xfaf6ec],
  ['can', '#f8efe0', '#623021', 'LATTE', 'カフェラテ', 0xe7d8ad, 0xe5e5dc],
  ['can', '#661d5d', '#fff4e2', 'GRAPE', 'グレープ', 0x742976, 0xeeeeee],
  ['pet', '#cceded', '#176e90', 'SPORT', 'ミネラル補給', 0xe3f3ee, 0x135991],
]

function wrapLabel(n) {
  const [type, color, ink, brand, desc] = products[n]
  return print(
    'drink' + n,
    336,
    180,
    (c, w, h) => {
      rect(c, 0, 0, w, h, color)
      for (let i = 0; i < w; i += 8)
        stroke(
          c,
          [
            [i, 0],
            [i - 56, h],
          ],
          '#ffffff0b',
          4,
        )
      rect(c, 0, 8, w, 4, ink)
      rect(c, 0, h - 13, w, 4, ink)
      for (let i = 0; i < 7; i++) {
        const y = 25 + 13 * i
        rect(c, 6, y, 53 - 11 * rand(), 3, ink)
        rect(c, w - 64, y, 61 - 14 * rand(), 4, ink)
      }
      rect(c, 8, 125, 52, 29, '#ffffff')
      for (let i = 10; i < 58; i += 3) rect(c, i, 127, 1 + rand(), 25, '#111')
      if (n === 1 || n === 7) {
        for (let i = 0; i < 5; i++) {
          c.beginPath()
          c.fillStyle = '#b8d65282'
          c.ellipse(119 + rand() * 123, 24 + rand() * 114, 31, 7, rand() * PI, 0, PI * 2)
          c.fill()
        }
      }
      if ([5, 9, 12].includes(n)) {
        circle(c, 204, 52, 27, n === 12 ? '#a65098' : '#ffaa1f', '#fff5c1', 3)
        circle(c, 204, 52, 21, null, '#fff5c1', 2)
      }
      text(c, n === 2 || n === 8 ? '珈琲工房' : 'TOKYO', 168, 33, 12, ink, 650, 95)
      text(c, brand, 168, 83, brand.length < 4 ? 45 : 33, ink, 850, 136, /[A-Za-z]/.test(brand) ? COND : JP)
      text(c, desc, 168, 119, 15, ink, 620, 132)
      text(c, type === 'can' ? '280 ml' : '500 ml', 168, 147, 11, ink, 550, 86, EN)
    },
    0.345,
  )
}
const labelCylinder = new T.CylinderGeometry(1, 1, 1, 20, 1, true, -PI)
function lathe(profile, segments = 18) {
  return new T.LatheGeometry(
    profile.map(([r, y]) => new T.Vector2(r, y)),
    segments,
  )
}
// Profiles are in millimetres. Shaping the shoulder, foot and lid as one
// continuous surface avoids internal caps and faceted specular bands.
const pet = lathe([
  [0, 3],
  [25, 0],
  [29, 0.6],
  [33.5, 6],
  [34.5, 12],
  [34.5, 17],
  [33.3, 20],
  [34.5, 24],
  [34.5, 141],
  [33.2, 143],
  [34.3, 146],
  [33, 151],
  [30.5, 157],
  [24.3, 166],
  [16, 173],
  [13.7, 176],
  [13.7, 184],
])
const capShape = lathe(
  [
    [14.5, 178],
    [15.6, 179],
    [15.6, 182],
    [14.2, 182.6],
    [15.6, 184],
    [15.6, 201.7],
    [14.5, 203.5],
    [12, 204],
    [0, 204],
  ],
  16,
)
const ribs = canvas(256, 32)
rect(ribs, 0, 0, 256, 32, '#fcfcfc')
for (let i = 0; i < 256; i += 4) rect(ribs, i, 1, 1.2, 23, '#c3c3c3')
const capFinish = finish({ map: texture(ribs), roughness: 0.42 }, { casts: false })
const canBody = lathe([
  [0, 2],
  [31, 0],
  [34.9, 7],
  [35, 10],
  [35, 133],
  [31, 141],
])
const canLid = lathe([
  [35, 131.4],
  [34.9, 133],
  [31.2, 141],
  [32.3, 143.7],
  [32, 145],
  [30.2, 145],
  [29.1, 142.2],
  [27.2, 141],
  [0, 141],
])
const tab = new T.TorusGeometry(0.0051, 0.00145, 4, 10).rotateX(-R)
const button = lathe(
  [
    [0.915, 0],
    [1, 0.34],
    [0.974, 0.66],
    [0.826, 0.968],
    [0, 1],
  ],
  20,
).rotateX(R)
function product(k, x, y, s, n) {
  const [type, , , , , liquid, cap] = products[n]
  const can = type === 'can',
    radius = can ? 0.035 : 0.0345
  const style = bottle(liquid)
  const h = can ? 0.144 : 0.204
  k.put(can ? canBody : pet, style, x, y, s, 0.001, 0.001, 0.001)
  const labelH = can ? h - 0.021 : 0.113
  k.put(
    labelCylinder,
    wrapLabel(n),
    x,
    y + (can ? h * 0.487 : 0.083),
    s,
    radius + 0.0007,
    labelH,
    radius + 0.0007,
    (rand() - 0.5) * 0.31,
  )
  if (can) {
    k.put(canLid, chrome, x, y, s, 0.001, 0.001, 0.001)
    k.pipe(chrome, [x, y, s], [x, y + 0.0067, s], 0.033, 16)
    k.disc(detail(0x85817a), x, y + 0.1414, s - 0.011, 0.0096, 'top', 14)
    k.box(detail(0xd7d4cc), x, y + 0.1422, s - 0.002, 0.013, 0.0019, 0.009)
    k.put(tab, detail(0xd5d4cb), x, y + 0.1429, s + 0.008, 1, 1, 1.445)
  } else {
    k.put(capShape, capFinish(cap), x, y, s, 0.001, 0.001, 0.001)
  }
}

function price(amount, warm) {
  return print(
    'price' + warm + amount,
    192,
    58,
    (c) => {
      rect(c, 0, 0, 192, 58, warm ? '#e43b37' : '#0566ad')
      rect(c, 4, 4, 124, 50, '#fffefa', 4)
      text(c, '¥' + amount, 66, 33, 42, '#172636', 700, 116, EN)
      text(c, warm ? 'あたた' : 'つめ', 160, 13, 17, '#fff', 800, 56)
      text(c, warm ? 'か～い' : 'た～い', 160, 38, 17, '#fff', 800, 56)
    },
    0.395,
  )
}
function aqua() {
  return print(
    'aqua',
    1024,
    116,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#faffff')
      text(c, 'aqua+', 460, 58, 98, '#2ea9b0', 800, 318, EN)
      text(c, 'いつでも、ひとやすみ。', 768, 53, 28, '#6b8383', 580, 267)
      rect(c, 915, 20, 72, 75, '#2a93ac', 4)
      text(c, 'IC', 951, 60, 47, '#fff', 650, 0, EN)
      rect(c, 1, 110, 1022, 6, '#2eafb3')
    },
    -1.446,
  )
}
function ad(water) {
  return print(
    'campaign' + water,
    720,
    368,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, w, h, '#04203d', '#00778a', '#68b4a9'))
      for (let i = 0; i < 80; i++)
        circle(c, rand() * w, rand() * h, 4 + rand() * 27, '#bce6ee0d', '#d0f4ef25', 2)
      text(c, 'aqua+', 93, 48, 46, '#d4f6ed', 800, 0, EN)
      text(c, water ? '水のふるさとへ。' : '東京、ひと休み。', 270, 162, 52, '#f5fffe', 670, 505)
      text(c, water ? '南アルプス天然水' : '高円寺から、毎日に。', 272, 241, 29, '#c9eae7', 560)
      text(c, 'NATURAL MINERAL WATER', 269, 288, 16, '#fff', 700, 0, EN)
      c.translate(603, 196)
      c.rotate(0.132)
      rect(c, -24, -166, 48, 34, '#d5ecee', 7)
      rect(c, -54, -128, 108, 274, '#c7e6ef', 29)
      rect(c, -56, -68, 112, 156, '#90cddd', 6)
      text(c, 'aqua+', 0, 0, 34, '#175676', 750, 99, EN)
      text(c, '天然水', 0, 42, 21, '#10546d')
      rect(c, -44, -110, 15, 231, '#ffffff80', 6)
    },
    0.123,
  )
}
function poster() {
  return print('coffee', 444, 565, (c, w, h) => {
    rect(c, 0, 0, w, h, gradient(c, w, 0, '#6e0d1a', '#cd1825', '#a0071e', '#b61522'))
    text(c, '香 る 、 深 い コ ク 。', 207, 60, 25, '#fff7e5', 660)
    c.save()
    c.translate(247, 272)
    c.rotate(0.213)
    rect(c, -98, -174, 196, 348, '#a4937a', 15)
    rect(c, -106, -162, 212, 324, gradient(c, 142, 25, '#28231f', '#151519', '#28252a', '#171718'), 12)
    text(c, '珈琲工房', 0, -85, 30, '#ece0c4', 710)
    text(c, 'BLACK', 0, 1, 68, '#f8f8fa', 900, 187, COND)
    text(c, '無 糖', 0, 78, 34, '#fbf5e0', 670)
    rect(c, -97, 115, 194, 4, '#cbb999')
    c.restore()
    rect(c, 0, 486, w, 79, '#14151a')
    text(c, 'AQUA+  COFFEE', 222, 533, 39, '#eadcc6', 720, 0, EN)
  })
}

const productsByShelf = [
  [9, 5, 8, 4, 13, 10, 0, 1, 1, 6, 2, 3],
  [12, 11, 2, 3, 9, 5, 8, 4, 13, 10, 1, 7],
  [0, 1, 7, 6, 2, 11, 4, 5, 8, 3, 4, 10],
]
function shelves(k, blue, surface) {
  const back = detail(0x6a6d65)
  k.box(back, 0, 1.298, -0.286, 1.176, 0.946, 0.02)
  k.box(gasket, 0, 1.29, -0.296, 1.177, 0.92, 0.009)
  for (let j = 0; j < 3; j++) {
    const y = 1.51 - j * 0.294
    const warm = blue && j === 2
    k.box(enamel(0xe5e2cf), 0, y - 0.021, -0.361, 1.165, 0.042, 0.133, 0.004)
    k.box(chrome, 0, y - 0.054, -0.402, 1.166, 0.029, 0.054, 0.004)
    k.box(glow(0xfff8df, 2), 0, y + 0.218, -0.361, 1.151, 0.007, 0.009)
    for (let i = 0; i < 12; i++) {
      const x = (i - 5.5) * 0.0954,
        n = productsByShelf[j][(i + (blue ? 3 : 0)) % 12]
      product(k, x, y, -0.354, n)
      surface.contact(k, x, -0.354, 0.054, 0.05, y + 0.0006, 0)
      k.face(price([140, 160, 150, 170, 130][n % 5], warm), x, y - 0.019, -0.429, 0.094, 0.032)
      k.put(button, gasket, x, y - 0.054, -0.426, 0.033, 0.013, 0.019)
      k.put(button, warm ? warmButton : buttonLight, x, y - 0.053, -0.444, 0.024, 0.0086, 0.007)
    }
  }
  for (let j = 0; j < 3; j++) k.face(glass, 0, 1.616 - j * 0.294, -0.416, 1.155, 0.213)
}

function payment(k) {
  k.box(chrome, 0.325, 0.625, -0.451, 0.303, 0.403, 0.095, 0.014)
  k.box(gasket, 0.325, 0.637, -0.499, 0.265, 0.362, 0.04, 0.014)
  k.face(
    print(
      'ic display',
      248,
      314,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#171922')
        rect(c, 22, 17, 204, 78, '#64b8d5', 3)
        text(c, 'タッチしてください', 124, 51, 22, '#0b2c42', 750, 190)
        rect(c, 34, 117, 180, 138, '#1f98b7', 11)
        text(c, 'IC', 122, 193, 104, '#fff', 750, 0, EN)
        text(c, '交通系 IC カード', 124, 284, 18, '#f8fbff', 600, 223)
      },
      -1.23,
    ),
    0.325,
    0.64,
    -0.522,
    0.232,
    0.317,
  )
  k.box(charcoal, 0.333, 0.379, -0.46, 0.254, 0.081, 0.06, 0.011)
  k.face(glow(0xf7a962, 0.85), 0.339, 0.391, -0.491, 0.211, 0.009)
  k.box(chrome, 0.33, 0.353, -0.492, 0.234, 0.019, 0.035)
  k.pipe(chrome, [0.529, 0.731, -0.437], [0.529, 0.731, -0.478], 0.072, 20)
  k.box(gasket, 0.529, 0.731, -0.48, 0.012, 0.094, 0.013)
  k.pipe(enamel(0xc77528), [0.533, 0.574, -0.442], [0.533, 0.574, -0.501], 0.047, 18)
  k.box(enamel(0xffbb36), 0.562, 0.574, -0.509, 0.109, 0.031, 0.025, 0.006)
  k.pipe(chrome, [0.532, 0.291, -0.431], [0.532, 0.291, -0.456], 0.029, 12)
  k.box(gasket, 0.532, 0.291, -0.459, 0.006, 0.034, 0.007)
  k.box(steel(0x615f5e), 0.367, 0.231, -0.449, 0.302, 0.178, 0.03, 0.011)
  k.box(gasket, 0.367, 0.231, -0.465, 0.256, 0.151, 0.029, 0.008)
  k.box(chrome, 0.366, 0.197, -0.482, 0.248, 0.062, 0.023, 0.009)
  k.face(
    print('cash', 330, 88, (c) => {
      rect(c, 0, 0, 330, 88, '#282627')
      text(c, '1000円札', 122, 42, 49, '#fff', 700)
      text(c, '▼', 272, 40, 47, '#ed9c29', 700)
    }),
    0.328,
    0.425,
    -0.496,
    0.195,
    0.044,
  )
}

export function vending(k, surface, walk, x, s, direction, blue) {
  const skin = surface.shell(blue ? teal : ceramic)
  const side = surface.shell(blue ? 0x327984 : 0xddd8cb)
  const frame = enamel(blue ? 0xc7cecc : 0xe7e1d3)
  walk.block('drinks', x + direction * 0.034, s, 0.958, 1.27)
  k.at(x, 0, s, direction * R, () => {
    surface.contact(k, 0, 0, 1.41, 0.965)
    for (const t of [-1, 1]) {
      k.box(steel(0x54524d), t * 0.471, 0.019, 0, 0.226, 0.037, 0.921, 0.007)
      for (const z of [-0.292, 0.292]) k.pipe(gasket, [t * 0.47, 0.036, z], [t * 0.47, 0.137, z], 0.051)
    }
    k.box(side, 0, 0.998, 0.066, 1.248, 1.806, 0.723, 0.031)
    k.box(gasket, 0, 1.038, -0.305, 1.233, 1.705, 0.026)
    k.box(skin, 0, 0.482, -0.354, 1.251, 0.749, 0.178, 0.022)
    for (const t of [-1, 1]) {
      k.box(frame, t * 0.606, 1.362, -0.359, 0.068, 1.086, 0.169, 0.013)
      k.box(detail(0x747772), t * 0.565, 1.297, -0.34, 0.019, 0.939, 0.087)
      k.box(steel(0x716d67), t * 0.624, 1.002, -0.279, 0.008, 1.751, 0.014)
      for (const y of [0.258, 0.923, 1.611]) k.box(detail(0xa4a69c), t * 0.63, y, -0.292, 0.019, 0.114, 0.047)
    }
    k.box(skin, 0, 1.829, -0.336, 1.281, 0.172, 0.226, 0.021)
    k.box(frame, 0, 1.826, -0.443, 1.241, 0.148, 0.022)
    k.face(aqua(), 0, 1.829, -0.456, 1.195, 0.138)
    shelves(k, blue, surface)
    k.face(ad(!blue), -0.207, 0.628, -0.445, 0.69, 0.341)
    k.box(chrome, -0.201, 0.305, -0.458, 0.724, 0.234, 0.039, 0.011)
    k.box(gasket, -0.201, 0.302, -0.478, 0.664, 0.199, 0.032, 0.017)
    k.box(enamel(0x283335), -0.201, 0.304, -0.492, 0.625, 0.172, 0.029, 0.008)
    k.box(polish(0xbab7ac), -0.201, 0.379, -0.508, 0.618, 0.009, 0.021)
    k.box(detail(0x12191d), -0.201, 0.21, -0.509, 0.623, 0.016, 0.025)
    payment(k)
    const grill = print('grille', 648, 64, (c, w, h) => {
      rect(c, 0, 0, w, h, '#444949')
      for (let j = 0; j < 6; j++)
        for (let a = 3; a < w - 4; a += 9) {
          circle(c, a + (j % 2) * 3, j * 10 + 8, 3.2, '#161718', '#70736f')
        }
    })
    k.face(grill, -0.2, 0.143, -0.445, 0.663, 0.072)
    for (const t of [-1, 1]) {
      k.face(grill, t * 0.626, 0.298, 0.122, 0.395, 0.126, t === 1 ? 'right' : 'left')
      k.face(grill, t * 0.626, 0.446, 0.122, 0.395, 0.112, t === 1 ? 'right' : 'left')
    }
    k.box(detail(0x564d45), -0.626, 1.406, 0.046, 0.021, 0.817, 0.684, 0.004)
    k.face(poster(), -0.639, 1.405, 0.046, 0.658, 0.782, 'left')
    k.box(detail(0x585c57), 0.043, 0.565, 0.428, 0.996, 0.681, 0.016)
    for (let i = 0; i < 7; i++) k.face(grill, 0.043, 0.292 + i * 0.087, 0.439, 0.95, 0.069, 'back')
    k.face(aqua(), 0, 1.762, 0.43, 1.023, 0.115, 'back')
    for (const x of [-0.526, 0.526])
      for (const y of [0.219, 0.999, 1.704]) k.disc(gasket, x, y, 0.431, 0.011, 'back', 8)
    k.pipe(gasket, [0.518, 0.277, 0.452], [0.488, 0.055, 0.483], 0.012)
    k.pipe(gasket, [0.488, 0.055, 0.483], [0.202, 0.025, 0.512], 0.012)
  })
}

export function recycling(k, surface, walk, x, s, direction) {
  const slate = surface.shell(0x343538)
  const label = print(
    'recycle',
    196,
    225,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#dbd6c3')
      rect(c, 7, 7, w - 14, h - 14, '#274435')
      text(c, '資源回収', w / 2, 30, 29, '#e7e3cf', 600)
      text(c, '♻', w / 2, 112, 106, '#dddac5', 500, 151, 'Arial, sans-serif')
      text(c, 'リサイクル', w / 2, 180, 24, '#e7e3cf', 600)
    },
    0.07,
  )
  walk.block('recycling', x, s, 0.697, 0.683)
  k.at(x, 0, s, direction * R, () => {
    surface.contact(k, 0, 0, 0.841, 0.779)
    k.box(gasket, 0, 0.054, 0, 0.586, 0.098, 0.588)
    k.box(slate, 0, 0.587, 0, 0.659, 1.065, 0.65, 0.023)
    k.box(0x27282a, 0, 1.121, 0, 0.692, 0.076, 0.682, 0.014)
    k.box(slate, 0, 0.877, -0.307, 0.671, 0.411, 0.069, 0.009)
    for (const t of [-1, 1]) {
      k.disc(detail(0x07080a), 0.162 * t, 0.913, -0.344, 0.116)
      k.ring(steel(0xd3cbb4), 0.162 * t, 0.913, -0.354, 0.118, 0.014)
      k.face(label, 0.332 * t, 0.816, 0, 0.234, 0.273, t > 0 ? 'right' : 'left')
    }
    k.box(chrome, 0, 0.693, -0.343, 0.635, 0.087, 0.011)
    k.face(
      print('bin label', 576, 74, (c) => {
        rect(c, 0, 0, 576, 74, '#e3ddca')
        text(c, 'カン・びん', 144, 35, 36, '#346147', 750)
        text(c, 'ペットボトル', 430, 35, 32, '#315c74', 750)
      }),
      0,
      0.693,
      -0.351,
      0.604,
      0.065,
    )
    k.box(detail(0x222528), 0, 0.394, -0.331, 0.597, 0.511, 0.021)
    k.box(slate, 0, 0.394, -0.344, 0.576, 0.491, 0.016)
    k.disc(chrome, 0.237, 0.551, -0.354, 0.021)
  })
}

export function buildDrinks(scene, surface, world, offset = 0) {
  const k = new Kit('Drink displays and recycling', 32),
    walk = world.zone(offset)
  const s = offset ? -24.7 : DISPENSERS[0],
    side = offset ? -1 : 1
  k.at(offset, 0, 0, 0, () => {
    vending(k, surface, walk, 0.242 * side, s - 0.667, side, false)
    vending(k, surface, walk, 0.242 * side, s + 0.667, side, true)
    recycling(k, surface, walk, 0.164 * side, s - 1.849, side)
    const another = offset ? 6.78 : DISPENSERS[1]
    vending(k, surface, walk, -0.037 * side, another, -side, true)
    recycling(k, surface, walk, -0.022 * side, another + 1.026, -side)
  })
  k.finish(scene)
}
