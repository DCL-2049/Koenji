// Reference for the case dimensions and five-part fascia
// https://omise.ekinaka-saiji.com/search/322
import { R, PI, random, detail, enamel, steel, paint, glow } from './kit.js'
import { print, rect, text, gradient, circle, EN } from './surface.js'
import { checkout, caseGlass, shopMetal, woodFinish } from './retail.js'

const ink = enamel(0x262124),
  edge = steel(0x9f8978),
  rib = paint(0xe0dacb)
const light = glow(0xffebbe, 3.541),
  beam = glow(0xfff6eb, 2.133)
const berryRed = '#be2540',
  ivory = '#fffbef',
  burgundy = '#5e1426'
const counterFace = () =>
  print(
    'Kore sign',
    1106,
    176,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#a39e91', '#eeeae1', '#ebe8e0', '#a5a298'))
      for (let j = 0; j < 8; j++) {
        rect(c, 0, j * 23, w, 21, gradientAt(c, j * 23, 21, '#928c85', '#f5f2e6'))
        rect(c, 0, j * 23 + 20, w, 3, '#55524e')
      }
      c.lineWidth = 7
      c.strokeStyle = ivory
      c.shadowColor = '#b9d9fb'
      c.shadowBlur = 19
      c.beginPath()
      c.moveTo(344, 20)
      c.lineTo(903, 20)
      c.arc(903, 88, 68, -R, R)
      c.lineTo(344, 156)
      c.stroke()
      c.shadowColor = '#fff'
      c.shadowBlur = 9
      const navy = '#102c74'
      circle(c, 201, 89, 79, ivory, navy, 5)
      circle(c, 201, 89, 60, null, navy, 2.3)
      text(c, '味', 201, 81, 71, '#b41932', 790)
      text(c, 'コレ', 445, 84, 65, berryRed, 780, 158)
      text(c, 'もう食べた？', 716, 84, 65, navy, 720, 414)
      c.shadowBlur = 0
    },
    0.48,
  )
function gradientAt(c, y, h, a, b) {
  const value = c.createLinearGradient(0, y, 0, y + h)
  value.addColorStop(0, a)
  value.addColorStop(1, b)
  return value
}

function daifuku(c, x, y, r, cut) {
  const rand = random(33281)
  c.save()
  c.translate(x, y)
  c.scale(r / 100, r / 100)
  function glaze(x, y, r, ...colors) {
    let shade = c.createRadialGradient(x, y, 1, x, y, r)
    colors.forEach((color, i) => shade.addColorStop(i / (colors.length - 1), color))
    return shade
  }
  function oval(x, y, a, b, fill) {
    c.beginPath()
    c.ellipse(x, y, a, b, 0, 0, 2 * PI)
    c.fillStyle = fill
    c.fill()
  }
  oval(3, 47, 119, 62, glaze(0, 42, 112, '#260d0eb9', '#250e1190', '#290e1300'))
  oval(0, 0, 106, 89, glaze(-27, -51, 156, '#fffcf2', '#feece3', '#e7cabe', '#9e6358'))
  for (let j = 0; j < 483; j++) {
    const x = rand() * 203 - 101,
      y = rand() * 166 - 83
    if ((x / 105) ** 2 + (y / 88) ** 2 < 1)
      circle(c, x, y, rand() * 1.39, rand() > 0.3 ? '#fffef163' : '#a267542b')
  }
  if (cut) {
    oval(-6, 1, 91, 74, glaze(-26, -43, 136, '#ffe5c5', '#ffc7b1', '#eda599'))
    oval(-6, 2, 84, 70, glaze(-28, -44, 136, '#833e44', '#511d26', '#461523'))
    for (let j = 0; j < 136; j++) {
      const x = rand() * 140 - 70,
        y = rand() * 130 - 64
      if ((x / 82) ** 2 + (y / 66) ** 2 < 1) oval(x - 6, y + 2, rand() * 3.76, rand() * 2.79, '#ffc0a734')
    }
    c.beginPath()
    c.moveTo(-60, -4)
    c.bezierCurveTo(-75, 70, 55, 62, 44, -4)
    c.bezierCurveTo(39, -27, 8, -59, -8, -59)
    c.bezierCurveTo(-25, -59, -51, -32, -60, -4)
    c.fillStyle = glaze(-12, 4, 64, '#ffe5c3', '#fe916d', '#f1342e', '#a40719')
    c.fill()
    for (let j = 0; j < 21; j++) {
      c.beginPath()
      c.moveTo(-13 + rand() * 6, 5)
      c.lineTo(-12 + 42 * Math.cos(j * 0.3), 44 * Math.sin(j * 0.3))
      c.strokeStyle = '#ffedd54c'
      c.lineWidth = rand() * 3
      c.stroke()
    }
  }
  c.restore()
}
function advertising(poster = false) {
  return print(
    'Seasonal strawberries ' + poster,
    poster ? 435 : 1584,
    poster ? 997 : 190,
    (c, w, h) => {
      const box = gradient(c, w, h, burgundy, '#270e1b', '#191220')
      rect(c, 0, 0, w, h, box)
      const rand = random(2523)
      for (let i = 0; i < 114; i++) {
        const x = rand() * w,
          y = rand() * h
        const l = c.createRadialGradient(x, y, 1, x, y, 6 + 46 * rand())
        l.addColorStop(0, '#fff2c121')
        l.addColorStop(1, '#fff3be00')
        rect(c, x - 54, y - 54, 108, 108, l)
      }
      if (poster) {
        rect(c, 0, 0, w, 64, berryRed)
        text(c, '今 月 の お す す め', w / 2, 31, 27, ivory, 540)
        text(c, '苺 の 季 節', w / 2, 154, 73, ivory, 560, 377)
        text(c, 'いちご大福', w / 2, 237, 47, '#ffe5a8', 440)
        daifuku(c, 248, 444, 145, false)
        daifuku(c, 177, 568, 137, true)
        rect(c, 0, 747, w, 254, '#a62735')
        text(c, 'とちおとめ使用', w / 2, 793, 36, ivory, 600)
        text(c, '季節限定', w / 2, 871, 58, ivory, 710)
        text(c, '一個　税込  380 円', w / 2, 944, 34, '#ffeda9', 660)
      } else {
        rect(c, 0, 0, w * 0.2, h, '#f9ece1')
        text(c, '季 節 の 和 菓 子', 158, 44, 28, burgundy, 500, 275)
        text(c, '苺 大 福', 158, 117, 72, burgundy, 615, 276)
        rect(c, w * 0.8, 0, w * 0.2, h, '#a42630')
        text(c, '高円寺', 1427, 73, 59, ivory, 540)
        text(c, '期間限定販売', 1427, 140, 33, ivory, 430)
        daifuku(c, 905, 107, 94, false)
        daifuku(c, 749, 125, 117, true)
        for (let i = 0; i < 23; i++) {
          const j = i < 11 ? i : i - 10
          c.save()
          c.translate(i < 11 ? 333 + j * 29 : w - 340 - 25 * j, Math.sin(i * 4) * 32 + (i < 11 ? 39 : 136))
          for (let n = 0; n < 5; n++) {
            c.rotate(PI * 0.4)
            c.beginPath()
            c.ellipse(0, 10, 6 + rand() * 3, 12, 0, 0, 2 * PI)
            c.fillStyle = rand() > 0.6 ? '#f8cbcfb8' : '#ffa2accc'
            c.fill()
          }
          c.restore()
        }
      }
    },
    poster ? 0.35 : -1.09,
  )
}

const varieties = [
  ['いちご大福', 380, '#bf3543', 0xfff1dd],
  ['抹茶大福', 320, '#62763e', 0xa1b467],
  ['桜もち', 280, '#cd6b76', 0xffcabb],
  ['栗まんじゅう', 320, '#975631', 0xd9903d],
]
const productCard = (i) =>
  print(
    'daifuku flavour ' + i,
    214,
    129,
    (c, w, h) => {
      const [item, price, colour] = varieties[i]
      rect(c, 0, 0, w, h, '#fff9e5')
      rect(c, 0, 0, w, 48, colour)
      text(c, item, 107, 23, 24, ivory, 660, 192)
      text(c, '税込', 35, 80, 17, '#6f453d', 600)
      text(c, '¥ ' + price, 129, 84, 37, '#342721', 640, 126, EN)
      text(c, 'ひとつずつ、ていねいに。', 106, 114, 11, colour, 590)
    },
    0.285,
  )

// Two 1.2 × .75 × 1.1 m cabinets, each with two chilled shelves.
// A low card sits ahead of the first row of each flavour.
function cabinet(k, x, id) {
  const lightwell = paint(0xbeb6a3),
    reflector = detail(0xece6d5)
  k.at(x, 0, 0, 0, () => {
    k.box(lightwell, 0, 0.792, 0.723, 1.199, 0.615, 0.029)
    k.box(shopMetal, 0, 1.085, 0.374, 1.198, 0.03, 0.745)
    k.face(caseGlass, 0, 0.799, 0.003, 1.176, 0.561)
    for (const t of [-1, 1]) {
      k.box(shopMetal, t * 0.586, 0.793, 0.019, 0.016, 0.574, 0.032)
      k.face(caseGlass, t * 0.596, 0.798, 0.373, 0.678, 0.556, t > 0 ? 'right' : 'left')
    }
    for (let j = 0; j < 2; j++) {
      const y = 0.532 + 0.277 * j
      k.box(shopMetal, 0, y, 0.377, 1.198, 0.028, 0.741)
      k.box(beam, 0, y + 0.245, 0.094, 1.145, 0.012, 0.015)
      k.box(light, 0, y + 0.258, 0.682, 1.152, 0.021, 0.026)
      for (const side of [-1, 1]) {
        const i = id * 2 + j,
          tint = varieties[i][3]
        const cx = side * 0.288
        k.box(reflector, cx, y + 0.029, 0.37, 0.564, 0.021, 0.59)
        k.box(detail(0x9f7337), cx, y + 0.043, 0.37, 0.542, 0.011, 0.552)
        for (let col = 0; col < 4; col++)
          for (let row = 0; row < 3; row++) {
            const xx = cx + (col - 1.5) * 0.131,
              z = 0.197 + row * 0.171
            const hue = detail(tint)
            k.pipe(detail(0xfffbeb), [xx, y + 0.048, z], [xx, y + 0.067, z], 0.054, 9, 0.063)
            k.sphere(hue, xx, y + 0.083, z, 0.053, 0.04, 0.054, 7)
            if (!i) {
              k.pipe(enamel(0xc63431), [xx, y + 0.107, z], [xx, y + 0.151, z], 0.022, 7, 0.009)
              k.sphere(detail(0x5e782d), xx - 0.017, y + 0.12, z, 0.023, 0.005, 0.014, 5)
            } else if (i === 2) {
              k.box(detail(0x7d6d32), xx, y + 0.118, z, 0.036, 0.008, 0.089, 0, [0, 0.18, 0.055])
            }
            k.box(detail(0xfff9e5), xx, y + 0.079, z - 0.056, 0.047, 0.047, 0.002)
            k.box(
              detail([0xd04938, 0x729f60, 0xde9698, 0xad7023][i]),
              xx,
              y + 0.088,
              z - 0.058,
              0.035,
              0.015,
              0.002,
            )
          }
        k.box(edge, cx, y + 0.048, 0.06, 0.153, 0.033, 0.036)
        k.face(productCard(i), cx, y + 0.092, 0.041, 0.158, 0.096, [-0.129, 0, 0])
      }
    }
  })
}
function looseGoods(k, x, y, z, n) {
  for (let i = 0; i < n; i++) {
    const dx = x + (i - (n - 1) * 0.5) * 0.178
    k.box(paint(i % 2 ? 0x902736 : 0xf3d8a4), dx, y + 0.043, z, 0.171, 0.083, 0.171, 0.005)
    k.box(detail(0xf0eee4), dx, y + 0.064, z, 0.174, 0.016, 0.173)
    k.box(detail(0xd4b173), dx, y + 0.087, z, 0.062, 0.004, 0.172)
  }
}
function casework(k) {
  k.at(-2.411, 0, 0.279, 0, () => {
    const end = 3.801
    k.box(ink, end / 2, 0.065, 0.404, end - 0.063, 0.13, 0.64)
    k.box(rib, end / 2, 0.319, 0.377, end, 0.392, 0.751, 0.009)
    k.box(detail(0xab9274), end / 2, 0.318, -0.004, end - 0.112, 0.309, 0.01)
    for (let i = 0; i < 10; i++) k.box(rib, end / 2, 0.195 + 0.027 * i, -0.019, end - 0.16, 0.017, 0.029)
    for (const y of [0.18, 0.46]) k.box(light, end / 2, y, -0.025, end - 0.14, 0.013, 0.017)
    // Register front, including a backlit 570 × 460 graphic.
    k.box(shopMetal, 0.349, 0.807, 0.375, 0.681, 0.585, 0.75, 0.009)
    k.box(ink, 0.349, 0.802, -0.011, 0.605, 0.496, 0.022, 0.004)
    k.face(
      print(
        'Seasonal maker',
        382,
        312,
        (c, w, h) => {
          rect(c, 0, 0, w, h, gradient(c, w, h, '#de5240', '#a51131'))
          circle(c, w / 2, 119, 93, null, ivory, 4)
          circle(c, w / 2, 119, 87, null, ivory, 1.4)
          text(c, '苺', w / 2, 115, 105, ivory, 530)
          text(c, '季節の和菓子', w / 2, 260, 33, ivory, 650)
        },
        -1.025,
      ),
      0.349,
      0.802,
      -0.025,
      0.57,
      0.46,
    )
    checkout(k, 0.26, 1.1, 0.405)
    cabinet(k, 1.299, 0)
    cabinet(k, 2.499, 1)
    k.box(woodFinish, 3.45, 0.583, 0.388, 0.693, 0.126, 0.711)
    for (let j = 0; j < 3; j++) {
      const depth = 0.138 + j * 0.221
      k.box(woodFinish, 3.45, 0.622 + j * 0.087, depth, 0.672, 0.07, 0.233)
      looseGoods(k, 3.45, 0.657 + j * 0.087, depth, 3)
    }
    k.box(woodFinish, 3.45, 0.871, 0.723, 0.694, 0.448, 0.051)
    for (const [j, x] of [1.012, 1.575, 2.255, 2.867].entries()) {
      k.box(shopMetal, x, 1.105, 0.139, 0.189, 0.011, 0.087)
      k.box(rib, x, 1.178, 0.174, 0.168, 0.147, 0.008, 0, [-0.12, 0, 0])
      k.face(productCard(j), x, 1.189, 0.167, 0.16, 0.106, [-0.12, 0, 0])
    }
    looseGoods(k, 1.385, 1.101, 0.422, 3)
    looseGoods(k, 2.447, 1.101, 0.422, 4)
  })
}

function bay(k, surface) {
  const concrete = surface.wall(0xbaa589)
  const head = counterFace(),
    menu = advertising(),
    poster = advertising(true)
  const sideWall = print(
    'Kiosk spotlight plaster',
    384,
    479,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, w, h, '#7f4b25', '#d5ae85', '#7f5e39'))
      const pool = c.createRadialGradient(172, -36, 55, 172, -23, 250)
      pool.addColorStop(0, '#ffffdfff')
      pool.addColorStop(1, '#ffb75b00')
      rect(c, 0, 0, w, h, pool)
      const rand = random(7764)
      for (let j = 0; j < 26122; j++)
        rect(c, rand() * w, rand() * h, rand() * 3, 1 + rand() * 2, rand() > 0.5 ? '#482b1233' : '#ffdac253')
    },
    0.264,
  )
  k.box(woodFinish, 0, -0.058, 2.951, 5.012, 0.132, 5.902)
  k.box(shopMetal, 0, 0.008, 0, 5.009, 0.02, 0.071)
  for (let i = 1; i <= 14; i++) k.box(detail(0x694430), -2.504 + i * 0.334, 0.009, 2.956, 0.004, 0.015, 5.827)
  k.box(concrete, 0, 1.37, 5.76, 5.004, 2.74, 0.096)
  k.box(concrete, 0, 2.387, 2.957, 5.018, 0.19, 5.65)
  for (let t of [-1, 1]) {
    k.box(concrete, t * 2.46, 1.253, 2.91, 0.09, 2.506, 5.795)
    k.face(sideWall, t * 2.41, 1.162, 1.373, 2.689, 2.288, t > 0 ? 'left' : 'right')
    k.box(shopMetal, t * 2.48, 1.742, -0.04, 0.09, 3.47, 0.167, 0.006)
    k.box(shopMetal, t * 2.521, 2.878, 1.164, 0.15, 1.204, 2.359)
    for (const z of [0.812, 2.467]) {
      k.ring(shopMetal, 1.777 * t, 2.289, z, 0.091, 0.014, 'bottom', 12)
      k.disc(light, 1.777 * t, 2.282, z, 0.079, 'bottom')
    }
  }
  // Chiller and freezer in the return behind the counter.
  for (const [x, w] of [
    [1.784, 0.9],
    [-1.386, 1.8],
  ]) {
    k.box(shopMetal, x, 0.946, 5.293, w, 1.89, 0.8)
    const count = w > 0.95 ? 3 : 2
    for (let i = 0; i < count; i++)
      for (const y of [0.449, 1.293]) {
        const left = x - w / 2 + (w * i) / count
        k.box(shopMetal, left + w / (2 * count), y, 4.879, w / count - 0.018, 0.823, 0.022, 0.006)
        k.box(ink, left + 0.046, y, 4.841, 0.038, 0.377, 0.059, 0.008)
      }
  }
  k.box(paint(0x756555), -0.271, 1.143, 2.881, 3.07, 2.286, 0.172)
  k.box(shopMetal, -0.271, 2.108, 2.637, 3.111, 0.366, 0.576)
  k.box(rib, -0.271, 1.465, 2.753, 1.398, 0.872, 0.085)
  k.box(ink, -0.271, 1.465, 2.689, 1.298, 0.79, 0.074, 0.011)
  k.face(
    print(
      'Kiosk seasonal film',
      632,
      374,
      (c, w, h) => {
        rect(c, 0, 0, w, h, gradient(c, w, h, '#f34630', '#8c132a', burgundy))
        daifuku(c, 233, 155, 124, false)
        daifuku(c, 362, 230, 127, true)
        text(c, '苺 の 季 節', 181, 32, 33, ivory, 540)
        text(c, 'いちご大福', 484, 321, 43, ivory, 620)
      },
      -1.09,
    ),
    -0.274,
    1.466,
    2.633,
    1.245,
    0.737,
  )
  k.box(shopMetal, 0.822, 0.401, 2.253, 1.2, 0.801, 0.599)
  for (let i = 0; i < 7; i++)
    k.box(
      i % 2 ? paint(0xbcb3a1) : rib,
      2.121 + i * 0.046,
      1.096,
      0.12,
      0.044,
      2.199,
      0.121,
      0,
      i % 2 ? 0.124 : -0.124,
    )
  k.box(shopMetal, 0, 3.144, -0.019, 4.964, 0.695, 0.184)
  k.box(detail(0x87837a), 0, 3.135, -0.123, 4.924, 0.54, 0.037)
  for (let j = 0; j < 12; j++) k.box(rib, 0, 2.899 + j * 0.043, -0.152, 4.916, 0.031, 0.022)
  k.face(head, 0.099, 3.137, -0.173, 2.893, 0.475)
  k.box(ink, 0, 2.508, -0.013, 4.988, 0.592, 0.203, 0.008)
  k.face(menu, 0, 2.509, -0.121, 4.881, 0.561)
  for (let i = 1; i < 5; i++) k.box(ink, 4.882 * (i / 5 - 0.5), 2.509, -0.134, 0.023, 0.569, 0.025)
  k.box(shopMetal, 0, 2.181, -0.026, 4.991, 0.067, 0.289)
  k.box(beam, -0.441, 2.124, 0.224, 3.848, 0.045, 0.095)
  k.face(poster, -2.393, 1.41, 0.497, 0.69, 1.345, 'right')
  k.at(1.785, 0, -0.087, -0.14, () => {
    for (const t of [-1, 1]) {
      k.pipe(edge, [0.258 * t, 0.014, 0.201], [0.258 * t, 1.919, 0.044], 0.012)
      k.pipe(edge, [0.258 * t, 0.014, -0.161], [0.258 * t, 0.832, 0.134], 0.012)
      k.pipe(edge, [0.258 * t, 0.011, -0.173], [0.258 * t, 0.011, 0.212], 0.012)
    }
    k.box(rib, 0, 1.033, 0.008, 0.651, 1.697, 0.027, 0.006)
    k.face(poster, 0, 1.032, -0.011, 0.627, 1.675)
  })
  casework(k)
}
export const SWEETS = { x: -19.38, s: 66.785, w: 5.01, d: 5.808 }
export function sweets(k, surface, walk) {
  const { x, s, w, d } = SWEETS
  // Staff work behind the case. Keep the public side continuous with the
  // passage, extending the solid at the side for the freestanding display.
  walk.block('confectionery counter', x, s + d * 0.5 + 0.098, w, d - 0.196)
  walk.block('seasonal poster', x + 1.785, s - 0.074, 0.7, 0.447)
  surface.contact(k, x + 1.785, s - 0.074, 0.739, 0.46)
  k.at(x, 0, s, 0, () => bay(k, surface))
}
