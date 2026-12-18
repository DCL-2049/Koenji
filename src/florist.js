// Corner shop in the Hotel Mets passage. Plants are small double-sided
// meshes, with darker vertices inside the corolla and along the stems.
// The whorls and folded leaves all share the same material and batch.
import { BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three/webgpu'
import { detail, steel, paint, finish, enamel, random, glow, PI, R } from './kit.js'
import { print, rect, text, stroke, circle, gradient, EN } from './surface.js'

const iron = enamel(0x262628),
  carbon = detail(0x1e1d1b),
  ink = paint(0x111215)
const pewter = steel(0x9e9280),
  brassy = steel(0xc39045)
const wood = paint(0x765238)
const plant = finish({ side: DoubleSide, roughness: 0.632 }, { casts: false })
const stem = [0x174a27, 0x35642c, 0x4c7438, 0x63833f, 0x284529, 0x48604a].map((h) => plant(h))
const pots = [0x434341, 0x403f3c, 0x393939, 0x464d48, 0x796e5c, 0x62594b].map((h) => detail(h))
const labels = ['バラ', 'ガーベラ', 'ラナンキュラス', 'スプレーバラ', 'トルコキキョウ', 'ダリア', 'グリーン']
const types = [
  [0xd52833, 0xb61b2a, 0xe42d42, 0xff4c4c],
  [0xffcd47, 0xf79815, 0xf47922, 0xfeab14],
  [0xffaba1, 0xf68984, 0xffc0ae, 0xf6585e],
  [0xdbc7b2, 0xfef1e0, 0xfff8f1, 0xe9dcc1],
  [0xb98cbe, 0x834f89, 0x67508a, 0xf6cdd6],
  [0xffefd9, 0xff6b29, 0xf7806c, 0xff632e],
  [0x66913c, 0x59863f, 0x52ae55, 0x62993e],
].map((list) => list.map((hex) => plant(hex)))

function shape(make) {
  const p = [],
    index = [],
    shade = []
  const add = (x, y, z, ao) => {
    p.push(x, y, z)
    shade.push(ao)
    return shade.length - 1
  }
  make(add, index)
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(p, 3))
  g.setAttribute('occlusion', new Float32BufferAttribute(shade, 1))
  g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(shade.length * 2), 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
const leaves = shape((vertex, index) => {
  // The ridge is raised over a pair of slightly drooping lobes.
  vertex(0, 0, 0, 0.23)
  vertex(-0.478, 0.391, 0.069, 0.619)
  vertex(0, 0.44, 0.316, 0.694)
  vertex(0.385, 0.394, 0.068, 0.566)
  vertex(-0.396, 0.739, 0.126, 0.798)
  vertex(0.045, 0.705, 0.374, 0.924)
  vertex(0.41, 0.694, 0.105, 0.753)
  vertex(0.13, 1, -0.021, 1)
  index.push(0, 2, 1, 0, 3, 2, 1, 2, 4, 4, 2, 5, 2, 3, 5, 5, 3, 6, 4, 5, 7, 5, 6, 7)
})
const bloom = (n, layers, tall, seed) =>
  shape((vertex, index) => {
    const rand = random(seed)
    for (let layer = 0; layer < layers; layer++) {
      const amount = n - Math.floor((layer * n) / (layers + 1))
      for (let i = 0; i < amount; i++) {
        const angle = ((i + rand() * 0.21 + layer * 0.371) * 2 * PI) / amount
        const h = tall * (1 + layer * 0.213) * (0.716 + 0.381 * rand())
        const reach = (1 - (layer / layers) * 0.836) * (0.881 + 0.198 * rand())
        const rad = reach * Math.sin(PI / amount) * (layer === 0 && n > 10 ? 0.931 : 1.27)
        const v = (x, z, y, a) =>
          vertex(
            reach * z * Math.cos(angle) - x * rad * Math.sin(angle),
            h * y,
            reach * z * Math.sin(angle) + x * rad * Math.cos(angle),
            a,
          )
        const centre = v(0, 0, layer * 0.091, 0.21)
        v(-0.895, 0.476, 0.64, 0.605)
        v(0.011, 0.511, 0.429, 0.49)
        v(0.919, 0.536, 0.62, 0.687)
        v(-0.72, 0.899, 0.891, 0.919)
        v(0.014, 0.997, 1.025, 1)
        v(0.77, 0.906, 1.083, 0.892)
        for (const j of [0, 1, 2, 0, 2, 3, 2, 1, 4, 2, 4, 5, 2, 5, 6, 2, 6, 3]) index.push(centre + j)
      }
    }
  })
const roses = [
  bloom(8, 4, 1.12, 531),
  bloom(15, 2, 0.491, 468),
  bloom(8, 3, 1.004, 811),
  bloom(6, 3, 1.11, 20),
  bloom(6, 2, 0.984, 619),
  bloom(14, 3, 0.771, 816),
]
const card = (n) =>
  print(
    'flower price card' + n,
    172,
    102,
    (g, w, h) => {
      rect(g, 0, 0, w, h, '#1f2424')
      text(g, labels[n], 85, 27, 23, '#f0eade', 694, 154)
      rect(g, 16, 49, 139, 1, '#fff8ddaf')
      text(
        g,
        ['¥550', '¥330', '¥660', '¥550', '¥660', '¥880', '¥330'][n],
        88,
        75,
        37,
        '#ffffff',
        543,
        135,
        'Georgia',
      )
    },
    0.28,
  )

function sprig(k, x, y, s, height, family, seed, rand, wrapped) {
  const angle = seed * 2.39996 + rand() * 0.317,
    len = (0.085 + 0.124 * rand()) * (wrapped ? 0.692 : 1)
  const dx = Math.cos(angle) * len,
    ds = Math.sin(angle) * len
  const ex = x + dx,
    ez = s + ds,
    ey = y + height
  k.pipe(
    stem[3],
    [x + dx * 0.188, y, s + ds * 0.188],
    [ex, ey + 0.003, ez],
    0.004 + rand() * 0.002,
    4,
    0.0037,
    true,
  )
  const count = family === 6 ? 7 : 3
  for (let q = 0; q < count; q++) {
    const t = 0.241 + (0.681 * q) / count + rand() * 0.064
    const a = 0.067 + rand() * 0.121
    k.put(
      leaves,
      stem[Math.floor(rand() * 6)],
      x + dx * (0.18 + 0.812 * t),
      y + t * height,
      s + ds * (0.18 + 0.812 * t),
      a * (family === 6 ? 0.572 : 0.481),
      a,
      0.064,
      [0.64 + 0.902 * rand(), q * 2.19 + angle, 0.21 * rand() - 0.106],
    )
  }
  if (family === 6) return
  const colors = types[family]
  const r = (family === 3 ? 0.028 : family === 5 ? 0.059 : 0.041) + rand() * 0.027
  k.at(ex, ey, ez, [0.397 + rand() * 0.924, angle - R + rand() * 0.498 - 0.255, rand() - 0.51], () => {
    k.put(roses[family], colors[Math.floor(rand() * 4)], 0, 0, 0, r, r, r)
    if (family === 1 || family === 5)
      k.pipe(
        family === 1 ? detail(0x612a13) : detail(0xe98f25),
        [0, r * 0.134, 0],
        [0, r * 0.485, 0],
        r * 0.29,
        9,
        r * 0.211,
      )
  })
}

function bunch(k, surface, x, y, s, type, rand, scale = 1, wrap = false) {
  const shaded = type === 6
  const vessel = wrap ? pewter : pots[Math.floor(rand() * 6)]
  const size = 0.129 * scale,
    h = 0.283 * scale
  k.pipe(vessel, [x, y, s], [x, y + h, s], size * 0.737, 16, size)
  k.pipe(ink, [x, y + h - 0.006, s], [x, y + h + 0.006, s], size * 0.971, 16)
  k.ring(vessel, x, y + h + 0.003, s, size, 0.009, 'top', 16)
  surface.pointContact(k, x, y + 0.002, s, size * 1.16)
  if (wrap)
    k.pipe(
      detail(rand() > 0.51 ? 0xe8cdb3 : 0xdad5c9),
      [x, y + h * 0.813, s],
      [x, y + h + 0.188, s],
      0.066,
      10,
      0.18,
      true,
    )
  const n = shaded ? 9 : type === 3 ? 15 : 12
  const height = (0.204 + rand() * 0.146 + (wrap ? 0.169 : 0)) * scale
  for (let j = 0; j < n; j++) sprig(k, x, y + h - 0.029, s, height + rand() * 0.153, type, j, rand, wrap)
  if (rand() > 0.42) {
    k.pipe(iron, [x, y + 0.126, s - size * 0.91], [x, y + h + 0.066, s - size - 0.017], 0.0044, 5)
    k.box(iron, x, y + h + 0.076, s - size - 0.025, 0.113, 0.081, 0.007, 0, [-0.255, 0, 0])
    k.face(card(type), x, y + h + 0.078, s - size - 0.031, 0.106, 0.068, [-0.255, 0, 0])
  }
}

function blackboard(k, surface, x, s) {
  const chalk = print('florist chalk', 374, 754, (g, w, h) => {
    rect(g, 0, 0, w, h, gradient(g, w, h, '#252724', '#2b302b', '#1d211f'))
    const rand = random(223)
    const write = (t, y, z, c = '#eceae1', a = -0.078) => {
      g.save()
      g.translate(w * 0.5, y)
      g.rotate(a)
      text(g, t, 0, 0, z, c, 547, w - 43, '"Yu Mincho", "Noto Sans JP Variable", serif')
      g.restore()
    }
    write('Rose fair', 63, 63, '#eeaab4')
    write('バ ラ の', 145, 66)
    write('花飾り', 226, 65)
    stroke(
      g,
      [
        [51, 305],
        [128, 295],
        [205, 298],
        [269, 282],
        [325, 288],
      ],
      '#b9d78a',
      6,
    )
    write('季節のおすすめ', 361, 39, '#efe7b5')
    write('深い赤、やわらかなピンク。', 429, 24)
    write('お部屋で楽しむ', 473, 27)
    write('香りのブーケ', 514, 29)
    write('¥1,650 〜', 583, 46, '#faaccb')
    write('Life with flowers', 674, 37, '#eff8df')
    for (let i = 0; i < 34081; i++)
      rect(
        g,
        rand() * w,
        rand() * h,
        0.586 + rand() * 2,
        rand() * 2,
        rand() > 0.7 ? '#decfb21d' : '#09140a39',
      )
    for (let j = 0; j < 18; j++) circle(g, 74 + rand() * 228, 606 + rand() * 27, rand() * 2.33, '#fffdd8c2')
  })
  k.at(x, 0, s, -0.376, () => {
    k.at(0, 0.592, 0, [-0.224, 0, 0], () => {
      k.box(ink, 0, 0, 0, 0.506, 1.192, 0.061, 0.008)
      k.face(chalk, 0, 0, -0.034, 0.47, 1.139)
    })
    for (const t of [-1, 1]) {
      k.beam(carbon, [t * 0.198, 0.015, 0.308], [t * 0.198, 1.102, 0.14], 0.031)
      k.disc(pewter, t * 0.209, 1.063, 0.072, 0.014, 'front', 8)
    }
    surface.contact(k, 0, 0.088, 0.522, 0.389)
  })
}

function canopy(k) {
  const light = glow(0xffda9f, 3.64)
  const x = 15.625
  k.box(iron, x, 2.988, 5.881, 5.064, 0.889, 1.249)
  k.box(ink, x, 2.541, 5.642, 5.181, 0.136, 1.284)
  k.box(iron, x, 2.861, 5.118, 5.171, 0.631, 0.256)
  k.face(
    print(
      'aoyama marquee',
      1146,
      124,
      (g, w, h) => {
        rect(g, 0, 0, w, h, gradient(g, 0, h, '#1b1917', '#2a2321', '#231f1c'))
        g.shadowColor = '#bd4e36'
        g.shadowBlur = 4
        text(g, 'Aoyama Flower Market', 545, 64, 88, '#ed6045', 553, 930, 'Georgia,serif')
      },
      -1.254,
    ),
    x,
    2.866,
    4.986,
    5.093,
    0.547,
  )
  for (let j = 0; j < 2; j++) {
    k.box(iron, x, 2.429, 5.102 + 0.718 * j, 4.274, 0.066, 0.062)
    for (let i = -4; i <= 4; i++) {
      const x1 = x + 0.492 * i
      k.pipe(blackMetal, [x1, 2.371, 5.121 + 0.718 * j], [x1, 2.454, 5.115 + 0.718 * j], 0.015)
      k.at(x1, 2.314, 5.106 + 0.718 * j, [0.293, -0.095 * i, 0.037 * i], () => {
        k.pipe(iron, [0, -0.082, 0], [0, 0.082, 0], 0.057, 12)
        k.disc(light, 0, -0.084, 0, 0.049, 'bottom')
      })
    }
  }
  const sx = 18.024
  k.box(iron, sx, 1.735, 5.612, 0.493, 3.481, 1.452, 0.009)
  k.box(iron, 13.14, 1.735, 5.751, 0.341, 3.481, 1.387)
  for (const v of [13.14, sx])
    for (const y of [0.853, 1.718, 2.531]) k.box(ink, v, y, 4.884, v === sx ? 0.48 : 0.33, 0.01, 0.01)
  k.face(
    print(
      'slogan pillar',
      145,
      980,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#212123')
        c.translate(72, 491)
        c.rotate(R)
        text(c, 'Living With Flowers Every Day', 0, 0, 54, '#d4d4d1', 530, 944, EN)
      },
      0.242,
    ),
    sx,
    1.826,
    4.881,
    0.484,
    2.873,
  )
  k.box(iron, 18.812, 2.967, 5.487, 1.208, 0.965, 1.021)
  k.face(
    print(
      'florist shingle',
      173,
      178,
      (g, w, h) => {
        rect(g, 0, 0, w, h, '#9c3725')
        for (const [j, label] of ['Aoyama', 'Flower', 'Market'].entries())
          text(g, label, 88, 56 + 33 * j, 32, '#f8dfb3', 562, 159, 'Georgia,serif')
        for (const t of [24, 151])
          stroke(
            g,
            [
              [28, t],
              [144, t],
            ],
            '#dbbc94',
            3,
          )
      },
      -0.852,
    ),
    18.832,
    2.936,
    4.971,
    0.555,
    0.57,
  )
  k.box(ink, 19.253, 1.724, 5.541, 0.308, 3.491, 1.191)
}
const blackMetal = steel(0x373634)
export function florist(k, surface, world) {
  const rand = random(797)
  const block = (x0, x1, s0, s1) =>
    world.block('flower display', (x0 + x1) * 0.5, (s0 + s1) * 0.5, x1 - x0, s1 - s0, true)
  block(12.659, 17.8, 4.847, 6.466)
  block(17.761, 18.264, 4.291, 6.493)
  block(18.236, 20.024, 4.736, 6.442)
  k.box(carbon, 16.209, 1.704, 6.241, 6.711, 3.441, 0.198)
  k.box(ink, 12.889, 1.703, 5.586, 0.203, 3.428, 1.338)
  canopy(k)
  for (let j = 0; j < 10; j++) {
    k.box(j % 2 ? wood : paint(0x59402b), 15.532, 0.66 + j * 0.157, 6.117, 4.292, 0.149, 0.062)
  }
  const rows = [
    [6, 2, 3, 4, 0, 1, 6, 0, 2, 4, 6],
    [4, 3, 0, 1, 0, 0, 1, 3, 2, 0, 0],
    [6, 2, 1, 3, 2, 5, 0, 1, 6, 5, 2],
    [6, 3, 6, 5, 0, 4, 6, 5, 2, 3, 6],
  ]
  for (let j = 0; j < 4; j++) {
    const v = 5.024 + j * 0.286
    const top = 0.061 + j * 0.372
    k.box(carbon, 15.529, top / 2, v, 4.393, top, 0.298)
    k.box(iron, 15.529, top, v, 4.427, 0.056, 0.333, 0.008)
    for (let i = 0; i < 11; i++) {
      const x = 13.544 + i * 0.394 + 0.031 * rand()
      const y = top + 0.028,
        v1 = v - 0.041 + rand() * 0.076
      const size = 0.81 + rand() * 0.319
      bunch(k, surface, x, y, v1, rows[j][i], rand, size, i > 8 && j === 1)
    }
  }
  // Basket bench at the outer corner and a freestanding chalk menu.
  k.box(iron, 18.671, 0.387, 5.31, 0.713, 0.759, 0.604)
  k.box(wood, 18.671, 0.743, 5.31, 0.735, 0.071, 0.621)
  for (let j = 0; j < 2; j++) {
    const x = 18.472 + j * 0.342
    bunch(k, surface, x, 0.781, 5.284, j ? 2 : 1, rand, 0.964)
    k.pipe(brassy, [x, 0.782, 5.118], [x, 0.996, 5.118], 0.057, 12, 0.076)
  }
  blackboard(k, surface, 17.988, 4.568)
}
