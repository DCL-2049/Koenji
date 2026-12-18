import { SphereGeometry, CatmullRomCurve3, TubeGeometry, Vector3 } from 'three/webgpu'
import { R, PI, random, detail, paint, steel, enamel, polish, finish, lit, glow } from './kit.js'
import { canvas, texture, print, rect, text, stroke, circle, gradient, EN } from './surface.js'
import { brushedAlloy } from './indoor.js'

const black = enamel(0x222222),
  binder = paint(0x342822),
  pale = enamel(0xfff3d9)
const amber = glow(0xffd493, 3.31),
  milk = glow(0xfffbdd, 2.3)
const steelSkin = brushedAlloy(),
  nickel = polish(0xc2c2ba),
  bronze = steel(0x9a7347)
export const caseGlass = finish(
  {
    color: 0xc5e9fb,
    transparent: true,
    opacity: 0.15,
    roughness: 0.081,
    metalness: 0.43,
    depthWrite: false,
    envMapIntensity: 1.727,
  },
  { casts: false },
)()
const glass = caseGlass
glass.mat.userData.indoorPane = 'case'

function sawnOak() {
  const c = canvas(512),
    rand = random(750)
  rect(c, 0, 0, 512, 512, '#dbc4a9')
  for (let i = 0; i < 2320; i++) {
    const x = rand() * 512,
      y = rand() * 512
    const u = 36 + rand() * 131,
      a = 5 * (rand() - 0.5)
    for (const t of [-512, 0]) {
      c.strokeStyle = rand() > 0.52 ? '#73513336' : '#ffeccc37'
      c.lineWidth = rand() * 1.7
      c.beginPath()
      c.moveTo(x + t, y)
      c.quadraticCurveTo(x + t + u * 0.5, y + a, x + t + u, y)
      c.stroke()
    }
  }
  return finish({ map: texture(c, true), roughness: 0.37, metalness: 0.071 }, { casts: false })
}
const timber = sawnOak(),
  oak = timber(0xd6965b, 1.28),
  walnut = timber(0x7b4e35, 0.968)
const chalk = '#fff7ea'
const goods = [
  ['デニッシュ', 'DENMARK', 260],
  ['塩バターパン', 'BUTTER ROLL', 180],
  ['シナモンロール', 'CINNAMON', 290],
  ['クロワッサン', 'CROISSANT', 230],
  ['フランスパン', 'BAGUETTE', 310],
  ['ミルクパン', 'MILK BUN', 210],
]
const titles = [
  [
    '珈琲',
    'COFFEE',
    [
      ['ブレンド', 340],
      ['カフェラテ', 430],
      ['エスプレッソ', 320],
      ['カプチーノ', 450],
    ],
  ],
  [
    'パニーニ',
    'PANINI',
    [
      ['ハム＆チーズ', 550],
      ['バジルチキン', 630],
      ['トマトと卵', 520],
      ['モーニングセット', 490],
    ],
  ],
  [
    'デザート',
    'DESSERT',
    [
      ['チーズケーキ', 430],
      ['シナモンロール', 310],
      ['焼きりんご', 420],
      ['季節のタルト', 550],
    ],
  ],
]

function coffee(c, x, y, r, beans = false) {
  const rand = random(43)
  c.save()
  c.translate(x, y)
  circle(c, 0, r * 0.12, r * 1.04, '#210f0a49')
  circle(c, 0, 0, r, gradient(c, 0, r, '#fdf2e1', '#fffdf5', '#cbc4b3'))
  circle(c, 0, 0, 0.81 * r, null, '#ab9487', r * 0.018)
  rect(c, 0.42 * r, -0.111 * r, 0.516 * r, 0.222 * r, '#fff8e6', 0.144 * r)
  circle(c, -0.066 * r, 0.053 * r, 0.688 * r, '#391a1041')
  circle(c, 0, 0, 0.659 * r, '#fffcef')
  circle(c, 0, 0, 0.59 * r, '#995027')
  circle(c, 0, 0, 0.535 * r, beans ? '#35180e' : '#ab693d')
  for (let j = 0; j < 75; j++) {
    const a = rand() * PI * 2,
      d = (0.47 + 0.09 * rand()) * r
    circle(c, d * Math.cos(a), d * Math.sin(a), 0.016 * r * rand(), rand() > 0.34 ? '#ffe4b67a' : '#2f160c89')
  }
  if (!beans) {
    c.scale(0.004 * r, 0.004 * r)
    c.rotate(0.62)
    for (let i = 0; i < 7; i++) {
      c.scale(0.8, 0.8)
      c.translate(0, -14)
      c.beginPath()
      c.moveTo(0, 124)
      c.bezierCurveTo(-242, -48, -59, -142, 0, -62)
      c.bezierCurveTo(59, -142, 242, -48, 0, 124)
      c.fillStyle = i % 2 ? '#bf8b56' : '#ffeadd'
      c.fill()
    }
  }
  c.restore()
}

function menu(n) {
  const [jp, en, items] = titles[n]
  return print(
    'cafe menu ' + n,
    644,
    382,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#333733', '#1d292c'))
      text(c, en, 175, 52, 45, chalk, 630, 302, 'Georgia')
      text(c, jp, 462, 55, 25, '#f1c496', 590, 291)
      rect(c, 29, 98, w - 58, 1.5, '#efce9d')
      for (const [i, [item, cost]] of items.entries()) {
        const y = 143 + 58 * i
        text(c, item, 35, y, 26, chalk, 500, 254, undefined, 'left')
        text(c, '¥ ' + cost, 325, y, 29, '#ead8b4', 610, 99, EN)
      }
      if (n === 0) coffee(c, 499, 222, 112)
      else {
        circle(c, 498, 229, 117, '#eee7da')
        circle(c, 498, 229, 108, '#fff6e7')
        c.save()
        c.translate(499, 229)
        c.rotate(-0.51)
        if (n === 1) {
          for (const [i, col] of ['#ebbc65', '#85a249', '#f8f2be', '#c9654c', '#d0743a', '#edb667'].entries())
            rect(c, -91, -23 - i * 7, 183, 82, col, 22)
          for (let j = 0; j < 6; j++) rect(c, -70 + j * 26, -51, 6, 64, '#8c4225a1', 3)
        } else {
          circle(c, 0, 0, 84, '#b56835')
          circle(c, 0, 0, 77, '#ffe298')
          for (let j = 0; j < 12; j++)
            circle(c, 54 * Math.cos(j * 0.524), 54 * Math.sin(j * 0.524), 14, j % 2 ? '#bb2d26' : '#8c2333')
          circle(c, 0, 0, 29, '#fff9e7')
        }
        c.restore()
      }
    },
    -0.94,
  )
}

function cafeArt(n) {
  return print(
    'coffee special ' + n,
    396,
    565,
    (c, w, h) => {
      const white = n === 1
      const ink = white ? '#49392b' : chalk
      rect(c, 0, 0, w, h, white ? '#f8f2e6' : n === 2 ? '#275553' : '#894927')
      text(c, ['BREAKFAST', 'HOUSE BLEND', 'CAFFÈ LATTE'][n], 198, 52, 34, ink, 620, 356, 'Georgia')
      text(c, ['駅で、朝ごはん。', '深煎りブレンド', 'ミルクと、珈琲。'][n], 198, 113, 36, ink, 670, 351)
      coffee(c, 197, 305, 154, n !== 2)
      text(
        c,
        ['モーニングセット　¥490', 'コーヒー   ¥340', 'カフェラテ   ¥430'][n],
        198,
        491,
        25,
        ink,
        700,
        362,
      )
      text(c, "BECK'S   COFFEE   SHOP", 198, 535, 15, ink, 690, 307, EN)
    },
    0.221,
  )
}

function lettering(k, y, z, words, color, span) {
  const c = canvas(1484, 165)
  text(c, words, 742, 85, 128, '#ffffff', words === 'LITTLE MERMAID' ? 609 : 898, 1399, EN)
  const letters = finish({ map: texture(c), alphaTest: 0.33 }, { unlit: true })
  k.face(letters(0x181716), 0.025, y - 0.025, z, span, span * 0.111)
  k.face(letters(color.clone().multiplyScalar(1.757)), 0, y, z - 0.029, span, span * 0.111)
}

// Window-card still life. The pores are drawn in plate coordinates so
// every slice has a slightly different crumb and crust.
function toastPlate(c, x, y, scale, seed) {
  const r = random(seed)
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  c.shadowBlur = 11 * scale
  c.shadowOffsetY = 9 * scale
  c.shadowColor = '#4d1d0a60'
  circle(c, 0, 0, 153, gradient(c, -155, 160, '#fffffd', '#dfdfd8', '#fafbf6'))
  c.shadowColor = 'transparent'
  circle(c, 0, 0, 125, null, '#dbd7ce', 3)
  for (let i = 0; i < 73; i++) {
    const a = r() * 1.8 + 0.74,
      d = r() * 47 + 54
    c.save()
    c.translate(d * Math.cos(a), d * Math.sin(a))
    c.rotate(6 * r())
    rect(
      c,
      -10,
      -6,
      20 + r() * 23,
      15,
      ['#539437', '#346921', '#59a438', '#9abf49', '#f7c42b', '#ed9921'][i % 6],
      7,
    )
    c.restore()
  }
  for (let i = 0; i < 5; i++) {
    const a = 1.67 + r() * 0.84,
      d = r() * 54 + 56
    const cx = d * Math.cos(a),
      cy = d * Math.sin(a)
    circle(c, cx, cy, 16, gradient(c, cy - 14, cy + 14, '#fc6f34', '#be1d0c', '#98201a'))
    circle(c, cx - 6, cy - 8, 3, '#ffcb88')
  }
  for (let i = 0; i < 2; i++) {
    c.save()
    c.translate(34 - i * 76, -46 + i * 18)
    c.rotate(0.454 - i * 0.13)
    c.shadowColor = '#7029096b'
    rect(c, -49, -57, 109, 147, '#883c14', 11)
    c.shadowColor = 'transparent'
    for (const [dy, col] of [
      [-3, '#e7ab54'],
      [-6, '#ee8757'],
      [-13, '#ffdb71'],
      [-18, '#ab5d20'],
    ])
      rect(c, -49, dy - 57, 109, 147, col, 11)
    rect(c, -41, -68, 93, 131, gradient(c, -68, 63, '#c36b23', '#f8d471', '#efb954', '#b46828'), 10)
    for (let j = 0; j < 1548; j++) {
      const u = r() * 87 - 39,
        v = r() * 123 - 64
      circle(c, u, v, 0.51 + r() * 2.9, j % 3 ? '#8b40192e' : '#ffedb25f')
    }
    c.restore()
  }
  c.restore()
}
function breadArt(n) {
  const morning = n === 3
  return print(
    'bakery board ' + n,
    424,
    650,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#fff4dc')
      rect(c, 0, 0, w, 135, '#932539')
      text(c, morning ? 'MORNING SET' : 'BAKERY CAFÉ', 212, 55, 44, '#fff8f8', 710, 387, 'Georgia')
      text(c, 'リトルマーメイド　高円寺店', 212, 102, 22, '#ffe3bf', 630, 370)
      toastPlate(c, morning ? 173 : 256, 321, 0.96, n * 173)
      coffee(c, morning ? 339 : 97, 351, 83, morning)
      text(c, morning ? 'トーストと珈琲' : 'パンと贅沢カフェラテ', 212, 498, 36, '#6b3227', 720, 361)
      rect(c, 74, 536, 276, 3, '#c4916b')
      text(c, morning ? '¥ 520' : '¥ 620', 212, 581, 53, '#9e1f30', 780, 347, 'Georgia')
      text(c, 'LITTLE  MERMAID', 212, 629, 17, '#583627', 570, 298, 'Georgia')
    },
    0.314,
  )
}

function cafeMorning() {
  return print(
    'breakfast toast',
    512,
    744,
    (c) => {
      rect(c, 0, 0, 512, 744, gradient(c, 0, 744, '#fff', '#fff8e9', '#e7e7de'))
      text(c, '朝を満たす、王道モーニング。', 256, 63, 31, '#201e1b', 760, 465)
      toastPlate(c, 193, 304, 1.27, 219)
      coffee(c, 438, 189, 88, true)
      circle(c, 386, 411, 102, '#ffd83c')
      text(c, 'MORNING  SET', 385, 368, 15, '#322719', 800, 153)
      text(c, 'モーニング', 386, 398, 26, '#1a1a1a', 730, 161)
      text(c, '¥ 490〜', 388, 451, 38, '#1a1a1a', 880, 156, EN)
      text(c, '厚切りトーストプレート', 155, 510, 21, '#1a1817', 730, 266)
      rect(c, 24, 539, 464, 2, '#ad8145')
      for (let j = 0; j < 3; j++) {
        toastPlate(c, 89 + 162 * j, 610, 0.368, 122 + j)
        text(c, ['ハム＆チーズ', 'バジルチキン', 'トマトと卵'][j], 89 + 162 * j, 680, 15, '#332211', 710, 145)
      }
      text(c, "BECK'S COFFEE SHOP", 256, 720, 19, '#3c2715', 710, 328, EN)
    },
    0.292,
  )
}

function softServe(k, local, surface) {
  const x = -2.359,
    z = -0.548
  local('ice cream sign', x, z, 0.403, 0.387)
  surface.contact(k, x, z, 0.388, 0.379)
  k.at(x, 0, z, 0, () => {
    const cone = enamel(0xf4a332),
      iceCream = glow(0xfff7e5, 1.26)
    k.pipe(black, [0, 0.006, 0], [0, 0.043, 0], 0.184, 24)
    k.pipe(nickel, [0, 0.04, 0], [0, 0.289, 0], 0.094, 18, 0.044)
    k.pipe(cone, [0, 0.238, 0], [0, 0.618, 0], 0.047, 24, 0.153)
    for (let j = 0; j < 16; j++) {
      const y = 0.28 + j * 0.021
      k.pipe(paint(0xe1842d), [0, y, 0], [0, y + 0.006, 0], 0.061 + j * 0.00592, 18)
    }
    k.pipe(cone, [0, 0.601, 0], [0, 0.652, 0], 0.184, 24, 0.181)
    // A single helix with a curled tip, like the illuminated pavement display.
    k.pipe(iceCream, [0, 0.649, 0], [0, 0.964, 0], 0.148, 24, 0.034)
    const pts = Array.from({ length: 84 }, (_, j) => {
      const t = j / 83,
        a = t * PI * 8.3,
        r = 0.121 * (1 - t ** 1.8)
      return new Vector3(r * Math.cos(a), 0.658 + 0.34 * t + 0.044 * t ** 16, r * Math.sin(a))
    })
    const spiral = new TubeGeometry(new CatmullRomCurve3(pts), 97, 0.059, 10)
    const attr = spiral.attributes.position
    for (let j = 79; j <= 97; j++) {
      const t = (j - 79) / 18
      for (let p = 0; p <= 10; p++) {
        const i = j * 11 + p
        const v = new Vector3().fromBufferAttribute(attr, i).lerp(pts[83], t * t)
        attr.setXYZ(i, v.x - 0.042 * t ** 3, v.y + 0.064 * t ** 3, v.z)
      }
    }
    spiral.computeVertexNormals()
    k.put(spiral, iceCream, 0, 0, 0)
  })
}

function menuBoard(k, local, x, n) {
  local('cafe menu', x, -0.494, 0.632, 0.534)
  k.at(x, 0, -0.494, -0.122, () => {
    for (const t of [-1, 1]) {
      for (const a of [-1, 1]) k.beam(black, [0.283 * a, 0, 0.221 * t], [0.283 * a, 1.084, 0], 0.027, 0.033)
    }
    k.at(0, 0.653, -0.099, [-0.2, 0, 0], () => {
      k.box(black, 0, 0, 0, 0.593, 0.862, 0.041, 0.012)
      k.face(n >= 3 ? breadArt(n) : cafeArt(n), 0, 0, -0.023, 0.553, 0.818)
    })
  })
}

export function checkout(k, x, y, z) {
  k.at(x, y, z, 0, () => {
    k.box(black, 0, 0.043, 0, 0.443, 0.089, 0.291, 0.016)
    k.box(steelSkin, 0, 0.152, 0.078, 0.094, 0.211, 0.063)
    k.box(black, 0, 0.269, 0.056, 0.426, 0.273, 0.058, 0.016, [-0.067, 0, 0])
    k.face(
      print(
        'register IC',
        297,
        163,
        (c, w, h) => {
          rect(c, 0, 0, w, h, '#153840')
          rect(c, 0, 0, w, 7, '#96d15d')
          text(c, 'いらっしゃいませ', 149, 60, 27, '#f6f9ee', 670, 274)
          text(c, 'IC    /    CREDIT    /    CASH', 149, 116, 16, '#baf8ea', 620, 244, EN)
        },
        -1.08,
      ),
      0,
      0.26,
      0.019,
      0.375,
      0.209,
      [-0.067, 0, 0],
    )
    k.box(black, 0.28, 0.073, -0.107, 0.132, 0.093, 0.172, 0.012, [-0.41, 0, 0])
    k.disc(glow(0x85e0ea, 0.93), 0.28, 0.119, -0.123, 0.049, [-R - 0.41, 0, 0])
  })
}

// Speckled crust with a few lighter scoring marks.
// Toasted crust, butter seams and the darker rim where each roll rests on
// its tray. The strip runs bottom to top over the rounded dough.
function baked(type) {
  const c = canvas(256),
    rng = random(601 + type)
  const light = type === 5
  rect(
    c,
    0,
    0,
    256,
    256,
    gradient(
      c,
      0,
      256,
      light ? '#fff0c1' : '#ca6220',
      light ? '#e6a659' : '#f09531',
      '#ffe197',
      '#b45f23',
      '#542716',
    ),
  )
  if (type === 3 || type === 4 || type === 1) {
    const cycles = type === 3 ? 11 : 7
    for (let i = -2; i <= cycles + 1; i++) {
      for (const [w, color] of [
        [8, '#82410e63'],
        [4, '#ffd491af'],
        [1.5, '#ffe8c2'],
      ]) {
        c.lineWidth = w
        c.strokeStyle = color
        c.beginPath()
        const p = ((i + 0.36) * 256) / cycles,
          d = type === 3 ? 24 : 7
        c.moveTo(p - d, 57)
        c.bezierCurveTo(p - d, 79, p + d, 133, p + d, 171)
        c.stroke()
      }
    }
  }
  for (let i = 0; i < 11400; i++) {
    const x = rng() * 256,
      y = rng() * 256
    rect(c, x, y, 0.33 + rng() * 4, 0.41 + rng() * 3, i % 2 ? '#83331141' : '#fff6cf49')
  }
  const map = texture(c)
  const surface = finish(
    { map, roughness: 0.48, metalness: 0.026, bumpMap: map, bumpScale: 0.00069 },
    { casts: false },
  )
  const bread = new SphereGeometry(1, type === 3 ? 20 : 13, 8)
  const p = bread.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const crescent = type === 3
    const b = crescent ? 0.925 + 0.127 * Math.cos(PI * 6 * x) : 1 + 0.036 * Math.cos(7 * x + 6 * z)
    const bulge = type === 2 ? 1.265 : 1
    const a = bulge - bulge * Math.abs(y) * 0.064
    const height = crescent ? y * (1 - 0.61 * x * x) - 0.562 * x * x : y
    p.setXYZ(i, x * a, Math.max(-0.678, height * b), z * a * b + (crescent ? 1.042 * x * x : 0))
  }
  bread.computeVertexNormals()
  return { bread, surface }
}
const rolls = goods.map((_, type) => baked(type))
const cinnamon = print('cinnamon icing', 188, 188, (c, w, h) => {
  rect(c, 0, 0, w, h, '#ca6c2c')
  c.save()
  c.translate(94, 94)
  for (const [r, color, width] of [
    [1, '#78320f', 12],
    [7, '#f7c073', 8],
    [10, '#fff4cd', 4],
  ]) {
    c.beginPath()
    for (let a = 0.09; a < PI * 6; a += 0.064)
      c.lineTo(Math.cos(a) * (r + 4.6 * a), Math.sin(a) * (r + 4.6 * a))
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  c.restore()
})
const trayShade = print('bun shadow', 122, 122, (c) => {
  const g = c.createRadialGradient(61, 61, 5, 61, 61, 61)
  g.addColorStop(0, '#71462d')
  g.addColorStop(0.51, '#b4977c')
  g.addColorStop(1, '#e9decc')
  rect(c, 0, 0, 122, 122, g)
})
function bun(k, type, rand) {
  const { bread, surface } = rolls[type]
  const w = [0.068, 0.066, 0.057, 0.071, 0.099, 0.063][type]
  const d = [0.063, 0.053, 0.053, 0.048, 0.044, 0.06][type]
  const h = [0.038, 0.056, 0.051, 0.049, 0.047, 0.064][type]
  const c = 0.871 + rand() * 0.129
  const color = type === 3 ? 0xfbe6cb : 0xffffff
  k.face(trayShade, 0, -0.027, 0, w * 2.24, d * 2.33, 'top')
  const top = h * 1.678 - 0.031
  k.put(bread, surface(color), 0, h * 0.678 - 0.031, 0, w * c, h, d * c)
  if (type === 0) {
    k.pipe(pale, [0, top - 0.012, 0], [0, top + 0.001, 0], 0.043, 11, 0.032)
    for (let j = 0; j < 3; j++)
      k.sphere(
        detail(j === 0 ? 0x6a1641 : 0xa31f16),
        Math.cos(j * 2.133) * 0.014,
        top + 0.006,
        Math.sin(j * 2.133) * 0.014,
        0.013,
        0.013,
        0.014,
        6,
      )
  }
  if (type === 2) k.disc(cinnamon, 0, top + 0.0005, 0, 0.049, 'top', 16)
  if (type === 4 || type === 5) {
    for (let j = -1; j <= 1; j++)
      k.box(detail(0xffdb9e), w * 0.335 * j, top + 0.002 - Math.abs(j) * 0.004, 0, 0.006, 0.004, 0.034, 0, [
        -0.04,
        0.58,
        -0.25 * j,
      ])
  }
}

function pastryCase(k, x, y, s, n, levels, seed) {
  const width = n * 0.503,
    h = levels * 0.268 + 0.141
  const rand = random(seed + 151)
  k.at(x, y, s, 0, () => {
    k.box(binder, 0, 0.05, 0, width, 0.098, 0.538, 0.014)
    k.box(walnut, 0, h, 0, width + 0.031, 0.042, 0.537)
    k.box(amber, 0, h - 0.029, -0.182, width - 0.084, 0.019, 0.077)
    for (const d of [-1, 1]) {
      k.box(bronze, d * width * 0.5, h / 2, 0, 0.026, h, 0.514)
      k.box(black, d * (width / 2 - 0.02), (h + 0.012) / 2, -0.241, 0.02, h - 0.012, 0.026)
    }
    for (let j = 0; j < levels; j++) {
      const a = 0.117 + j * 0.268
      k.box(oak, 0, a, 0, width, 0.022, 0.5)
      k.box(walnut, 0, a, -0.25, width, 0.061, 0.028)
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 0.503
        const type = (j * n + i + seed) % goods.length
        k.box(pale, x, a + 0.025, 0, 0.463, 0.026, 0.38, 0.011)
        const count = type === 4 ? 2 : 3
        for (let r = 0; r < 2; r++)
          for (let m = 0; m < count; m++) {
            if (rand() < 0.103) continue
            const xx = x + (m - (count - 1) / 2) * (count === 3 ? 0.141 : 0.208) + (rand() - 0.5) * 0.013
            const u = (r - 0.5) * 0.17 + (rand() - 0.5) * 0.024
            const b = a + 0.067
            k.at(xx, b, u, (rand() - 0.5) * 0.235, () => bun(k, type, rand))
          }
        k.face(
          print(
            'pastry ' + type,
            228,
            94,
            (c, w, h) => {
              rect(c, 0, 0, w, h, '#fff9e7')
              text(c, goods[type][0], 113, 25, 26, '#49271b', 670, 216)
              text(c, '¥ ' + goods[type][2], 114, 65, 24, '#a43316', 740, 165, EN)
            },
            0.18,
          ),
          x,
          a + 0.003,
          -0.269,
          0.161,
          0.066,
        )
      }
    }
    k.face(glass, 0, 0.5 * h + 0.04, -0.28, width, h - 0.073)
    k.box(nickel, 0, h + 0.01, -0.269, width, 0.016, 0.018)
  })
}

function mug(k, x, y, z, paper = false) {
  const tone = paper ? paint(0xefe0c1) : pale
  k.at(x, y, z, 0, () => {
    if (!paper) {
      k.pipe(pale, [0, 0, 0], [0, 0.009, 0], 0.073, 12, 0.088)
      k.ring(pale, 0.052, 0.047, 0, 0.022, 0.006, 'front', 11)
    }
    const h = paper ? 0.115 : 0.086
    k.pipe(tone, [0, 0.009, 0], [0, h, 0], 0.036, 12, 0.048)
    k.pipe(paint(0x431a0e), [0, h, 0], [0, h + 0.002, 0], 0.045, 14)
    k.ring(pale, 0, h + 0.003, 0, 0.046, 0.002, 'top', 14)
    if (paper) k.pipe(walnut, [0, 0.022, 0], [0, 0.073, 0], 0.039, 12, 0.046)
  })
}

function espresso(k, x, y, z) {
  k.at(x, y, z, 0, () => {
    k.box(black, 0, 0.057, 0, 1.11, 0.101, 0.566, 0.02)
    k.box(steelSkin, 0, 0.267, 0.153, 1.084, 0.475, 0.226, 0.038)
    k.box(steelSkin, 0, 0.415, 0, 1.165, 0.192, 0.579, 0.045)
    k.box(black, 0, 0.423, -0.292, 1.04, 0.094, 0.021, 0.009)
    for (let i = -17; i <= 17; i++) k.box(nickel, i * 0.027, 0.112, -0.106, 0.011, 0.009, 0.275)
    for (let i = -1; i <= 1; i++) {
      const a = i * 0.335
      k.pipe(nickel, [a, 0.246, -0.131], [a, 0.342, -0.131], 0.064, 12)
      k.pipe(black, [a, 0.25, -0.174], [a + 0.116, 0.246, -0.38], 0.018, 8, 0.022)
      k.disc(nickel, a - 0.085, 0.416, -0.311, 0.046, 'front', 14)
      k.disc(lit(0xfff3df), a - 0.085, 0.416, -0.313, 0.036, 'front', 14)
      for (let j = 0; j < 4; j++)
        k.disc(j === 0 ? amber : nickel, a + 0.037 * j, 0.415, -0.311, 0.013, 'front', 8)
      if (i !== -1) mug(k, a, 0.114, -0.148)
      for (let j = -1; j <= 1; j++)
        for (let r = 0; r < 1 + Math.abs(i); r++) mug(k, a + j * 0.097, 0.511 + 0.044 * r, 0.089, true)
    }
    for (const d of [-1, 1]) {
      k.box(black, d * 0.511, 0.23, -0.112, 0.046, 0.261, 0.324)
      k.pipe(steelSkin, [d * 0.445, 0.331, -0.05], [d * 0.483, 0.172, -0.28], 0.008)
    }
  })
}

function cafe(k, local, surface) {
  lettering(k, 2.693, -0.17, "BECK'S COFFEE", glow(0xf5f8ff, 1).color, 4.432)
  k.box(detail(0x363333), 0, 2.692, -0.15, 5.876, 0.565, 0.03)
  for (const y of [2.456, 2.963]) k.box(black, 0, y, -0.149, 5.809, 0.009, 0.016)
  for (let z = 1; z < 8; z += 0.99) k.box(detail(0x918572), 0, 3.088, z, 5.747, 0.011, 0.015)
  for (const d of [-1, 1]) {
    // Olive banquettes opposite bentwood chairs.
    const olive = surface.shell(0x728149, 0.423)
    k.box(walnut, d * 2.79, 0.63, 3.47, 0.167, 1.26, 6.879)
    k.box(binder, d * 2.48, 0.221, 3.431, 0.681, 0.411, 4.485)
    k.box(olive, d * 2.677, 0.807, 3.43, 0.154, 0.748, 4.542, 0.051, [0, 0, -d * 0.095])
    for (let j = 0; j < 4; j++) k.box(olive, d * 2.419, 0.448, 1.73 + j * 1.14, 0.536, 0.144, 1.138, 0.037)
    for (const z of [1.76, 3.445, 5.13]) {
      k.at(d * 1.721, 0, z, 0, () => {
        k.box(binder, 0, 0.711, 0, 0.769, 0.045, 0.753, 0.01)
        k.box(oak, 0, 0.744, 0, 0.772, 0.04, 0.761, 0.013)
        k.pipe(steelSkin, [0, 0.023, 0], [0, 0.729, 0], 0.05, 12)
        k.pipe(black, [0, 0.009, 0], [0, 0.029, 0], 0.292, 16, 0.237)
        surface.contact(k, 0, 0, 0.426, 0.424, 0.009, 0.126)
        if (z !== 3.445 || d > 0) mug(k, d * 0.162, 0.766, 0.099, z === 1.76)
        if (z === 3.445 || d < 0) {
          k.box(binder, d * 0.22, 0.841, 0.264, 0.161, 0.159, 0.081, 0.013)
          k.box(pale, d * 0.22, 0.906, 0.264, 0.102, 0.072, 0.028, 0.009)
        }
        k.box(binder, -d * 0.65, 0.423, 0, 0.449, 0.098, 0.445, 0.032)
        k.box(pale, -d * 0.65, 0.48, 0, 0.412, 0.074, 0.406, 0.027)
        for (const a of [-1, 1]) {
          for (const b of [-1, 1]) {
            k.pipe(
              nickel,
              [-d * 0.65 + a * 0.191, 0.01, b * 0.188],
              [-d * 0.65 + a * 0.166, 0.425, b * 0.166],
              0.017,
            )
          }
          k.pipe(nickel, [-d * 0.825, 0.455, a * 0.174], [-d * 0.885, 0.883, a * 0.174], 0.015)
        }
        k.box(oak, -d * 0.884, 0.798, 0, 0.065, 0.218, 0.431, 0.019, [0, 0, d * 0.132])
        for (const a of [-1, 1])
          for (const b of [-1, 1])
            surface.contact(k, -d * 0.65 + a * 0.19, b * 0.19, 0.053, 0.055, 0.01, 0.191)
        // Warm pools below individual pendant shades.
        k.pipe(black, [0, 2.29, 0], [0, 3.17, 0], 0.009)
        k.pipe(bronze, [0, 2.231, 0], [0, 2.315, 0], 0.043)
        k.pipe(black, [0, 2.006, 0], [0, 2.247, 0], 0.178, 16, 0.096, true)
        k.pipe(amber, [0, 2.004, 0], [0, 2.121, 0], 0.14, 14, 0.108)
        k.disc(milk, 0, 2, 0, 0.108, 'bottom')
      })
      const n = Math.round(z / 1.68) + (d > 0 ? 1 : 0)
      k.box(walnut, d * 2.812, 1.936, z, 0.079, 0.982, 0.718, 0.015)
      k.face(cafeArt(n % 3), d * 2.766, 1.941, z, 0.63, 0.884, d > 0 ? 'left' : 'right')
      k.box(oak, d * 2.686, 1.284, z, 0.245, 0.042, 1.68)
      k.pipe(black, [d * 2.434, 3.032, z], [d * 2.434, 3.113, z], 0.063)
      k.disc(milk, d * 2.434, 3.028, z, 0.049, 'bottom')
    }
    local('cafe seats', d * 1.774, 3.465, 2.146, 4.674)
  }
  k.box(walnut, 0, 1.56, 8.109, 5.726, 3.114, 0.169)
  k.box(black, 0, 0.541, 6.754, 5.732, 1.071, 0.774)
  k.box(oak, 0, 1.073, 6.754, 5.764, 0.087, 0.948, 0.014)
  k.box(steelSkin, 0, 0.149, 6.341, 5.664, 0.182, 0.101)
  for (let i = -24; i <= 24; i++) k.box(walnut, i * 0.115, 0.613, 6.349, 0.099, 0.838, 0.068)
  k.box(amber, 0, 1.029, 6.311, 5.663, 0.015, 0.055)
  surface.contact(k, 0, 6.624, 5.791, 0.77, 0.009)
  local('cafe till', 0, 7.214, 5.831, 1.918)
  k.box(steelSkin, 0, 0.686, 7.878, 5.699, 1.39, 0.431)
  for (let i = -1; i <= 1; i++) {
    k.box(black, 1.706 * i, 2.291, 7.951, 1.708, 1.049, 0.089, 0.014)
    k.face(menu(i + 1), 1.706 * i, 2.291, 7.902, 1.663, 0.986)
  }
  checkout(k, 0, 1.114, 6.561)
  espresso(k, -1.652, 1.116, 6.776)
  pastryCase(k, 1.619, 1.118, 6.685, 3, 2, 5)
  for (let i = 0; i < 7; i++) mug(k, -0.739, 1.104 + 0.024 * i, 6.47, true)
  menuBoard(k, local, 1.425, 0)
  menuBoard(k, local, 2.134, 1)
  k.face(cafeMorning(), -2.363, 1.355, -0.095, 0.746, 1.083)
}

function bakery(k, local, surface) {
  k.at(-0.206, 0, 0, 0, () => {
    k.box(timber(0x816143, 1.812), 0, 2.795, -0.157, 5.469, 0.571, 0.056)
    for (const y of [2.492, 3.101]) k.box(steelSkin, 0, y, -0.133, 5.478, 0.052, 0.131)
    lettering(k, 2.794, -0.196, 'LITTLE MERMAID', glow(0xfffdf2, 1).color, 4.681)
    for (const i of [-2, -1, 0, 1, 2]) {
      k.box(milk, i * 1.089, 2.385, -0.156, 1.051, 0.129, 0.011)
      k.box(woodFinish, i * 1.089 + 0.537, 2.374, -0.161, 0.031, 0.19, 0.041)
    }
  })
  menuBoard(k, local, -1.733, 3)
  menuBoard(k, local, 1.654, 4)
  softServe(k, local, surface)
  k.box(walnut, 0, 1.571, 8.127, 5.788, 3.125, 0.107)
  for (let i = -1; i <= 1; i++) {
    k.box(oak, i * 1.822, 0.542, 7.701, 1.818, 1.081, 0.566)
    pastryCase(k, i * 1.822, 1.078, 7.701, 3, 4, i + 4)
  }
  local('bread shelves', 0, 7.756, 5.679, 0.918)
  for (const d of [-1, 1]) {
    local('baked goods', d * 2.466, 4.035, 0.762, 4.607)
    k.at(d * 2.466, 0, 4.035, -d * R, () => {
      k.box(walnut, 0, 0.458, 0, 4.544, 0.915, 0.703)
      k.box(oak, 0, 0.938, 0, 4.556, 0.069, 0.794, 0.023)
      for (const t of [-1, 1]) pastryCase(k, t * 1.114, 0.964, 0.01, 4, 3, d + 3 + 2 * t)
      surface.contact(k, 0, 0, 4.54, 0.743, 0.009)
    })
    for (let z = 1; z < 8; z += 1.38) {
      k.pipe(bronze, [d * 1.874, 2.818, z], [d * 1.874, 3.1, z], 0.067, 12)
      k.disc(amber, d * 1.874, 2.813, z, 0.058, 'bottom')
    }
  }
  local('pastry island', 0, 4.446, 1.25, 2.71)
  k.box(binder, 0, 0.498, 4.446, 1.178, 0.918, 2.493, 0.021)
  k.box(oak, 0, 0.943, 4.446, 1.254, 0.082, 2.717, 0.019)
  for (const t of [-1, 1]) k.at(t * 0.291, 0.982, 4.446, t * R, () => pastryCase(k, 0, 0, 0, 5, 2, t + 7))
  surface.contact(k, 0, 4.446, 1.226, 2.579, 0.01)
  for (const t of [-1, 1]) {
    const z = 4.446 + t * 1.292
    k.box(oak, 0, 1.271, z, 1.223, 0.575, 0.082, 0.01)
    k.face(
      print(
        'bread special',
        604,
        262,
        (c, w, h) => {
          rect(c, 0, 0, w, h, '#fff5e3')
          text(c, '焼 き た て の パ ン', 302, 79, 47, '#672b1f', 710, 544)
          rect(c, 69, 129, 466, 3, '#c12921')
          text(c, 'FRESH FROM THE OVEN', 302, 187, 29, '#aa382d', 570, 514, 'Georgia')
        },
        0.24,
      ),
      0,
      1.283,
      z + t * 0.047,
      1.062,
      0.463,
      t < 0 ? 'front' : 'back',
    )
  }
  local('bread display', -1.949, 0.786, 1.792, 1.061)
  k.box(oak, -1.973, 0.476, 0.664, 1.752, 0.951, 0.798)
  pastryCase(k, -1.971, 0.955, 0.634, 3, 3, 8)
  local('bakery till', 1.853, 0.838, 1.894, 0.911)
  k.box(walnut, 1.877, 0.525, 0.852, 1.851, 1.032, 0.841)
  k.box(oak, 1.877, 1.038, 0.851, 1.91, 0.087, 0.909, 0.016)
  checkout(k, 1.672, 1.082, 0.819)
  k.face(
    print(
      'morning promotion',
      414,
      583,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#f6edda')
        rect(c, 23, 25, 368, 529, '#fff7ee')
        text(c, '朝 の パ ン', 207, 92, 48, '#ab3924', 704, 342)
        text(c, 'BREAKFAST  SET', 207, 149, 28, '#67431e', 620, 353, 'Georgia')
        coffee(c, 220, 306, 134, true)
        text(c, 'モーニング   ¥520', 207, 487, 33, '#733826', 600, 331)
      },
      0.26,
    ),
    2.015,
    1.418,
    -0.085,
    0.736,
    1.059,
  )
}

export function shopFittings(k, local, kind, surface) {
  if (kind === 'cafe') cafe(k, local, surface)
  else bakery(k, local, surface)
}

export const shopMetal = steelSkin,
  woodFinish = timber(0xf9e9cd, 2.4)
