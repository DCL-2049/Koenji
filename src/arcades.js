import { PI, R, city, finish, glow } from './kit.js'
import { print, text, gradient, rect, EN, circle, vertical } from './surface.js'
import { DEPTH } from './layout.js'

const brown = city(0x99482d),
  iron = city(0x58575a),
  light = city(0xe6e6dc),
  aluminum = city(0xbcc2c0)
const red = city(0xb82c37),
  dark = city(0x332d2c)
const lamp = glow(0xffe2b2, 1.18)
const colors = ['#eeeee9', '#235487', '#b42029', '#086a76', '#8f2632', '#33211a', '#ee922c', '#1b242b']
const sides = [-1, 1]
function business(name, subtitle, index = 0) {
  return print(
    'placard ' + name + subtitle + index,
    476,
    116,
    (g, w, h) => {
      const bg = colors[index],
        ink = index === 0 ? '#a71b21' : '#fff'
      rect(g, 0, 0, w, h, bg)
      rect(g, 0, 0, w, h, gradient(g, 0, h, '#ffffff25', '#fef8df00', '#23232621'))
      text(g, name, w * 0.5, subtitle ? 38 : 55, subtitle ? 59 : 79, ink, 810, w * 0.917)
      if (subtitle) {
        rect(g, 16, 77, w - 32, 1.5, ink)
        text(g, subtitle, w * 0.5, 94, 21, ink, 620, w * 0.903)
      }
    },
    0.32,
  )
}
function directory(k, items, x, y, z, w, h) {
  // Back plate at the wall side of the housing. Leave the printed face
  // clear even 150 m away at a shallow angle on a fixed-point depth buffer.
  k.box(dark, x, y, z + 0.037, w + 0.107, h + 0.087, 0.025)
  for (const t of sides) {
    k.box(dark, x + t * (w * 0.5 + 0.026), y, z - 0.009, 0.052, h + 0.082, 0.108)
    k.box(dark, x, y + t * (h * 0.5 + 0.021), z - 0.011, w, 0.042, 0.108)
  }
  const dy = h / items.length
  for (let j = 0; j < items.length; j++) {
    const [name, sub, col] = items[j]
    k.face(business(name, sub, col), x, y + (items.length * 0.5 - j - 0.5) * dy, z - 0.063, w, dy - 0.056)
  }
}
function roofBoard(k, name, sub, color, w, h, y, x = 0) {
  const z = 0.381
  k.box(iron, x, y + h * 0.5 + 0.467, z, w + 0.078, h + 0.076, 0.251)
  k.face(business(name, sub, color), x, y + h * 0.5 + 0.467, z - 0.188, w, h)
  for (let i = -2; i <= 2; i++) {
    const u = x + i * w * 0.238
    k.box(dark, u, y + 0.356, 0.586, 0.072, 0.764, 0.073)
    k.beam(iron, [u, y, 0.588], [u, y + h + 0.421, 0.588], 0.083)
    k.beam(iron, [u, y, 0.588 + h * 0.646], [u, y + h + 0.422, 0.588], 0.06)
    k.beam(iron, [u, y + 0.26, 0.588], [u, y + 0.26, -0.764], 0.047)
    k.box(iron, u, y + 0.31, -0.731, 0.294, 0.166, 0.233, 0, [-0.236, 0, 0])
  }
}
// Only the facades visible in the street photographs are dressed with
// individual tenant signs. These are painted impressions, not a live directory.
export function shopsBySquare(k, o, wall, d, j) {
  const { xn, w, h, s, x, sn } = wall
  const id = o.id
  if (id === 471 && xn < 0.42) {
    const w0 = Math.min(w - 0.165, 9.52)
    if (w0 > 2) {
      directory(k, [['薬　サンドラッグ', '', 2]], 0, 3.339, -0.467, w0, 1.252)
      k.box(red, 0, 2.622, -0.542, w0, 0.134, 0.644)
      k.box(city(0xf1b6b8), 0, 2.46, -0.79, w0, 0.219, 0.088)
      if (xn < -0.47) directory(k, [['Ash', 'hair & make', 7]], 0, 6.578, -0.324, w0 * 0.731, 1.394)
    }
  } else if (id === 421 && s < 66) {
    k.box(light, 0, 2.841, -0.433, w - 0.109, 0.762, 0.725)
    for (let i = 0; i < 3; i++)
      k.box(city([0x34753c, 0xc33127, 0xe99025][i]), 0, 2.614 + i * 0.226, -0.817, w - 0.126, 0.151, 0.051)
    k.face(business('7-ELEVEN', '', 0), 0, 2.839, -0.851, 1.834, 0.715)
  } else if (id === 253 && sn > 0.83) {
    directory(
      k,
      [
        ['みずき歯科', 'DENTAL CLINIC', 3],
        ['司法書士事務所', '高円寺北口', 4],
        ['アパマンショップ', '高円寺駅前', 1],
      ],
      -w * 0.237,
      10.979,
      -0.43,
      w * 0.37,
      9.364,
    )
    directory(
      k,
      [
        ['TEAP', '英語検定試験', 1],
        ['みすず学苑', '大学受験の予備校', 2],
      ],
      w * 0.258,
      12.473,
      -0.431,
      w * 0.346,
      6.287,
    )
    directory(k, [['J:COM', '', 2]], w * 0.132, 3.046, -0.7, w * 0.57, 1.382)
  } else if (id === 252 && sn > 0.52 && w > 4) {
    directory(k, [['古本　書籍', 'BOOKS', 3]], 0, 3.196, -0.495, w - 0.18, 1.475)
  } else if (id === 467 && xn < -0.72) {
    directory(
      k,
      [
        ['カラオケ', '', 0],
        ['お部屋さがし', '', 1],
        ['English School', '', 0],
      ],
      w * 0.279,
      h * 0.477,
      -0.396,
      w * 0.358,
      5.577,
    )
    directory(k, [['高円寺駅前', '', 2]], 0, 3.367, -0.547, w * 0.67, 1.113)
  } else if (id === 444 && xn < -0.78) {
    if (w > 5.7 && x < 72) {
      directory(
        k,
        [
          ['不動産', '', 1],
          ['駅前クリニック', '', 3],
        ],
        0,
        8.635,
        -0.346,
        w * 0.846,
        2.707,
      )
    }
  } else if (id === 786 && xn > 0.627 && w > 10) {
    for (let i = 0; i < j; i++) {
      k.box(city(0xe4e6ea), 0, (i + 0.934) * d, -0.191, w, 0.872, 0.243)
      k.box(iron, 0, (i + 0.81) * d, -0.331, w, 0.062, 0.108)
    }
    directory(k, [['三菱ＵＦＪ銀行', '高円寺支店', 2]], 0, 3.402, -0.67, w * 0.613, 1.458)
  } else if (id === 719) {
    if (xn > 0.866) palTower(k, w, h)
    else if (xn > 0.636) directory(k, [['TOBACCO', '', 1]], 0, 2.827, -0.526, 1.86, 0.49)
  } else if (id === 902 && sn > 0.9 && w > 4.95) {
    roofBoard(k, '薬　サンドラッグ', '', 2, Math.min(8.569, w + 0.817), 2.292, h)
  } else if (id === 902 && xn > 0.7) {
    directory(k, [['英会話', '語学スクール', 1]], -1.977, 6.079, -0.393, w * 0.295, 1.277)
  } else if (id === 716) {
    if (xn > 0.73) {
      cornerShop(k, w)
      roofBoard(k, 'カラオケ', '高 円 寺 南 口', 1, Math.min(w + 0.41, 4.297), 1.816, h)
    } else if (sn < -0.72) {
      directory(k, [['カラオケ', '', 1]], -0.868, 3.708, -0.502, 3.26, 1.962)
      directory(k, [['２F', '', 0]], w * 0.423, 4.405, -0.42, 0.939, 1.016)
    }
  } else return false
  return true
}

// The west corner shows three different businesses above one another.
// Keep the small sign on the flower shop below the projecting lantern.
function cornerShop(k, w) {
  const angle = print(
    'Tokyo Kebab',
    512,
    234,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#aa1421', '#d42725', '#921718'))
      text(c, 'T U R K I S H   K E B A B', w / 2, 49, 29, '#fff2c4', 840, 365, EN)
      text(c, 'Tokyo Kebab', w / 2, 98, 74, '#ffffef', 800, w - 32, EN)
      for (let i = 0; i < 4; i++) {
        const x = 18 + 121 * i
        rect(c, x, 146, 108, 73, '#fdf1cd')
        circle(c, x + 54, 182, 32, '#edb953')
        for (let j = 0; j < 36; j++) {
          const a = 2.4 * j,
            r = 5 + Math.sqrt(j) * 4
          circle(
            c,
            x + 55 + r * Math.cos(a),
            182 + r * 0.859 * Math.sin(a),
            4.44,
            ['#d43217', '#ce7432', '#75a538', '#762d1e', '#f0d382'][(i + j) % 5],
          )
        }
      }
      circle(c, 34, 33, 20, '#efba45')
      circle(c, 473, 32, 21, '#efba45')
    },
    0.312,
  )
  const kabob = print(
    'kebab stairs',
    138,
    205,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#c81d26')
      rect(c, 0, 0, w, 97, '#e3cb8d')
      for (let j = 0; j < 67; j++) {
        circle(
          c,
          w * 0.5 + Math.cos(6.51 * j) * j * 0.824,
          46 + Math.sin(3.97 * j) * j * 0.559,
          8.2,
          ['#bb4117', '#e79364', '#70983a', '#884011'][j % 4],
        )
      }
      c.save()
      c.translate(72, 142)
      c.rotate(0.465)
      rect(c, -81, -22, 175, 46, '#f1c119')
      text(c, '入口は右へ', 0, -2, 19, '#672603', 720, 132)
      c.restore()
    },
    0.27,
  )
  const diner = print(
    '2F restaurant',
    542,
    149,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#f6f1e7')
      text(c, '大　衆　酒　場', w * 0.5, 21, 23, '#151111', 530)
      text(c, 'なんたもんだ', w * 0.5, 70, 65, '#141414', 900, w - 18)
      text(c, '高　円　寺　店', w * 0.5, 123, 23, '#201817', 580)
    },
    0.31,
  )
  for (const [art, x, y, b, h] of [
    [angle, 0, 7.571, w - 0.115, 1.702],
    [kabob, w * 0.36, 5.841, w * 0.24, 1.779],
    [diner, 0, 4.402, w - 0.147, 1.031],
  ]) {
    k.box(iron, x, y, -0.356, b + 0.069, h + 0.086, 0.229)
    k.face(art, x, y, -0.507, b, h)
    for (const side of sides) {
      const a = x + side * b * 0.442
      k.beam(dark, [a, y, 0], [a, y, -0.271], 0.044)
      k.box(iron, a, y + h * 0.5 + 0.047, -0.613, 0.065, 0.051, 0.619)
      k.box(light, a, y + h * 0.5 - 0.023, -0.91, 0.195, 0.13, 0.161, 0, [-0.333, 0, 0])
    }
  }
  k.box(light, -0.297, 2.596, -0.301, w - 0.791, 0.51, 0.548)
  k.face(business('花ゼフィール', '', 0), -0.296, 2.597, -0.592, w - 0.882, 0.448)
  k.pipe(dark, [-w * 0.406, 5.347, -0.602], [-w * 0.406, 6.27, -0.602], 0.223, 10)
  k.sphere(glow(0xe12b20, 0.996), -w * 0.406, 5.812, -0.607, 0.318, 0.494, 0.303, 10)
  for (const m of sides) k.ring(iron, -w * 0.406, 5.8 + m * 0.374, -0.607, 0.203, 0.026, 'top', 12)
  k.box(iron, -w * 0.408, 6.302, -0.347, 0.072, 0.059, 0.674)
}

function palTower(k, w, h) {
  // Pale green metal and curved return above the inner entrance.
  k.box(iron, 0, h - 0.208, -0.252, w - 0.181, 0.532, 0.638)
  for (let j = 0; j < 6; j++) {
    const u = ((j - 2.5) * (w - 0.296)) / 6
    const s = -0.425 + Math.pow((2 * u) / w, 2) * 0.152
    k.box(city(0x8eaeac), u, h - 1.64, s, (w - 0.373) / 6, 2.393, 0.294)
    k.box(aluminum, u + (w - 0.357) / 12, h - 1.642, s - 0.178, 0.049, 2.614, 0.065)
  }
  k.box(light, 0, h - 0.274, -0.486, w - 0.12, 0.24, 0.434)
  letters(k, 0, h - 0.955, -0.753, 0.377, red)
  directory(k, [['買取 リプセル', '', 3]], 0, 2.483, -0.534, w - 0.337, 0.389)
  for (let j = 0; j < 5; j++) {
    const x = Math.cos(j * PI * 0.5) * 0.444
    const y = 3.98 + Math.sin(j * PI * 0.5) * 0.527
    k.disc(glow(0x66f2c6, 1.269), j === 4 ? 0 : x, y, -0.57, 0.219, 'front', 6)
    k.disc(lamp, j === 4 ? 0 : x, y, -0.604, 0.132, 'front', 6)
  }
}

function northArch(k) {
  // The arcade starts just beyond the chamfer on the drugstore.
  const frame = city(0xb05c3e),
    top = city(0xcb6743)
  const crest = (t) => 6.681 - 1.18 * t - 1.09 * t * t
  for (const side of sides) {
    const x = 3.82 * side
    k.pipe(brown, [x, 0, 0], [x, 5.181, 0], 0.142, 12, 0.119)
    k.pipe(dark, [x, 0, 0], [x, 0.451, 0], 0.192, 12)
    k.box(frame, x, 4.741, 0, 0.611, 1.614, 0.619)
    k.pipe(top, [x, 5.536, -0.309], [x, 5.536, 0.309], 0.308, 12)
    k.box(frame, 3.497 * side, 4.597, 0, 0.588, 0.247, 0.496)
    for (let i = 0; i < 10; i++) {
      const t = i / 10,
        t1 = (i + 1) / 10
      const ax = t * 3.418 * side,
        bx = t1 * 3.418 * side
      const ay = crest(t),
        by = crest(t1)
      const len = Math.hypot(bx - ax, by - ay)
      const angle = Math.atan2(by - ay, bx - ax)
      k.box(frame, (ax + bx) / 2, (ay + by) / 2, 0, len + 0.018, 0.347, 0.402, 0, [0, 0, angle])
      k.box(top, (ax + bx) / 2, (ay + by) / 2, -0.218, len + 0.046, 0.311, 0.059, 0, [0, 0, angle])
      const h = (ay + by) * 0.5 - 4.337
      if (h > 0)
        k.box(city(0xe8d7af), (ax + bx) / 2, 4.21 + h / 2, 0.074, Math.abs(bx - ax), h + 0.173, 0.143)
    }
  }
  k.box(brown, 0, 4.173, 0, 6.964, 0.129, 0.328)
  for (let row = 0; row < 2; row++) {
    const name = row ? '純情商店街' : '高円寺',
      w = row ? 4.182 : 2.148
    const y = row ? 4.771 : 5.638
    k.face(
      print(
        'junjo ' + name,
        600,
        123,
        (g, w, h) => {
          rect(g, 0, 0, w, h, '#e6d7ae')
          text(g, name, 305, 66, 111, '#735f41', 830, 573)
          text(g, name, 299, 59, 111, row ? '#22777a' : '#d2652a', 810, 573)
        },
        0.32,
      ),
      0,
      y,
      -0.047,
      w,
      0.719,
    )
  }
  for (let i = 0; i < 7; i++) {
    const s = i * 5.632 + 0.241,
      h = 3.718 + ((0.636 * i) % 2)
    if (i > 0) for (const t of sides) k.pipe(dark, [3.66 * t, -0.056, s], [3.66 * t, h + 0.103, s], 0.044)
    k.pipe(iron, [-3.701, h, s], [3.701, h, s], 0.012)
    for (let j = -3; j <= 3; j++) {
      const x = j * 0.89
      k.pipe(iron, [x, h, s], [x, h - 0.22, s], 0.012)
      k.sphere(
        (j + i) % 3 === 0 ? lamp : city([0xcd3835, 0xf0dd9e, 0x216588][(i + j + 9) % 3]),
        x,
        h - 0.303,
        s,
        0.123,
        0.181,
        0.123,
        7,
      )
    }
  }
  for (let i = 0; i < 6; i++) {
    k.face(light, -3.375 + i * 1.369, 0.018, -2.641, 0.633, 3.032, 'top')
  }
}
function letters(k, x, y, z, scale, metal) {
  k.at(
    x,
    y,
    z,
    0,
    () => {
      for (const t of [-0.451, 0.344]) k.ring(metal, t, 0, 0, 0.332, 0.067, 'front', 20)
      k.box(metal, -0.788, -0.224, 0, 0.139, 1.129, 0.13)
      k.box(metal, 0.686, 0, 0, 0.135, 0.735, 0.13)
      k.box(metal, 0.991, 0.164, 0, 0.134, 1.087, 0.132)
    },
    scale,
  )
}
function archName(k) {
  // The front letters are separate forms with open counters. Run the
  // support rail behind them so the roof remains visible through the logo.
  const paint = city(0xa31625)
  k.box(iron, 0, 7.164, -1.989, 6.159, 0.047, 0.096)
  k.box(iron, 0, 7.673, -1.989, 5.097, 0.047, 0.096)
  letters(k, 0.211, 7.405, -2.158, 0.948, paint)
  const strokes = [
    [
      [0, 0, 0, 1],
      [0, 0.437, 0.68, 0.996],
      [0.226, 0.59, 0.736, 0.012],
    ],
    [
      [0, 0.19, 0, 0.813],
      [0, 0.813, 0.149, 1],
      [0.149, 1, 0.57, 1],
      [0.57, 1, 0.71, 0.813],
      [0.71, 0.813, 0.71, 0.19],
      [0.71, 0.19, 0.552, 0],
      [0.552, 0, 0.15, 0],
      [0.15, 0, 0, 0.19],
    ],
    [
      [0, 0, 0, 1],
      [0, 0.99, 0.726, 0.99],
      [0, 0.521, 0.59, 0.521],
      [0, 0.015, 0.737, 0.015],
    ],
    [
      [0, 0, 0, 1],
      [0, 1, 0.703, 0],
      [0.703, 0, 0.703, 1],
    ],
    [
      [0.628, 0.994, 0.628, 0.183],
      [0.628, 0.183, 0.498, 0],
      [0.498, 0, 0.13, 0],
      [0.13, 0, 0, 0.19],
    ],
    [[0.068, 0, 0.068, 1]],
  ]
  for (const [i, glyph] of strokes.entries())
    for (const [a, b, c, d] of glyph) {
      const x = -2.374 + i * 0.272
      k.beam(
        paint,
        [x + a * 0.267, 7.143 + b * 0.278, -2.127],
        [x + c * 0.267, 7.143 + d * 0.278, -2.127],
        0.056,
        0.067,
      )
    }
  for (const t of sides) {
    k.beam(aluminum, [t * 2.34, 7.325, -1.973], [t * 3.553, 6.407, -1.973], 0.101)
    for (let j = 0; j < 5; j++)
      k.box(glow(0xf7cc74, 0.97), t * (2.48 + 0.185 * j), 7.055 - 0.115 * j, -2.005, 0.099, 0.105, 0.104)
  }
}
function innerArch(k) {
  k.at(0.036, 0, 1.986, 0, () => {
    const plate = print(
      'inner PAL arch',
      724,
      131,
      (c, w, h) => {
        rect(c, 0, 0, w, h, gradient(c, 0, h, '#d8d5cc', '#b1afa7', '#928776'))
        c.fillStyle = '#a6172c'
        c.beginPath()
        c.moveTo(52, h)
        c.quadraticCurveTo(w * 0.49, -41, w - 48, h)
        c.fill()
        for (let i = 1; i < 7; i++) rect(c, (i * w) / 7, 0, 1.5, h, '#4f413f')
        text(c, 'KŌENJI', 254, 101, 13, '#eadbd2', 714, 59, EN)
        text(c, 'SINCE 1977', 478, 101, 13, '#eadbd2', 714, 92, EN)
      },
      0.157,
    )
    k.box(iron, 0, 5.916, 0.232, 4.391, 0.864, 0.463)
    k.face(plate, 0, 5.919, -0.041, 4.355, 0.829)
    letters(k, 0, 5.711, -0.109, 0.346, light)
    for (const t of sides) {
      const x = t * 1.814
      k.pipe(light, [x, -0.044, 0.348], [x, 5.481, 0.348], 0.104, 10)
      k.box(aluminum, x, 3.407, 0.348, 0.229, 0.848, 0.312)
      k.disc(city(0x195789), x, 2.288, 0.167, 0.21)
    }
    for (let i = 0; i < 7; i++) k.face(light, (i - 3) * 0.73, 0.036, -4.219, 0.411, 1.619, 'top')
  })
}

function pal(k) {
  const pane = finish(
    { metalness: 0.157, roughness: 0.256, transparent: true, opacity: 0.417, depthWrite: false },
    { casts: false },
  )(0xb8d8df)
  for (const t of sides) {
    k.pipe(light, [t * 3.626, -0.134, 0], [t * 3.626, 6.219, 0], 0.138, 10)
    k.pipe(aluminum, [t * 3.626, 6.173, 0], [t * 3.626, 6.456, 0], 0.15, 10, 0.417)
    k.box(aluminum, t * 3.613, 6.392, -0.336, 0.224, 0.128, 3.123)
    k.box(iron, t * 3.613, 3.832, -0.181, 0.466, 1.468, 0.143)
    k.face(
      print(
        'pal pennant',
        95,
        329,
        (g) => {
          rect(g, 0, 0, 95, 329, '#ae2540')
          vertical(g, '高円寺', 47, 111, 53, 'white', 61)
          text(g, 'pal', 48, 51, 52, '#fff', 810, 83, EN)
        },
        0.32,
      ),
      t * 3.613,
      3.844,
      -0.281,
      0.436,
      1.439,
    )
  }
  // Reduce the width where the measured party walls converge. A full
  // width truss here would enter the red brick premises on the west side.
  const frames = [
    [-1.886, 3.719],
    [-0.446, 3.719],
    [1.196, 3.719],
    [1.725, 1.841],
  ]
  for (let j = 0; j < 11; j++) frames.push([2.993 + j * 2.145, 1.821])
  const height = (x, r) => 8.288 - 1.472 * (x / r) ** 2
  for (let j = 0; j < frames.length; j++) {
    const [s, r] = frames[j]
    const next = frames[j + 1]
    for (let i = 0; i < 10; i++) {
      const x0 = r * (i / 5 - 1),
        x1 = r * ((i + 1) / 5 - 1)
      const y0 = height(x0, r),
        y1 = height(x1, r)
      k.beam(aluminum, [x0, y0, s], [x1, y1, s], 0.091, 0.081)
      if (j < 4) k.beam(aluminum, [x0, y0 - 0.076, s], [x1, 6.414, s], 0.054)
      if (!next) continue
      const [v, b] = next,
        length = v - s
      if (Math.abs(r - b) < 0.21) {
        k.box(
          pane,
          (x0 + x1) / 2,
          (y0 + y1) / 2 + 0.028,
          s + length / 2,
          Math.hypot(x1 - x0, y1 - y0),
          0.037,
          length - 0.018,
          0,
          [0, 0, Math.atan2(y1 - y0, x1 - x0)],
        )
      }
      k.beam(aluminum, [x1, y1, s], [(x1 * b) / r, y1, v], 0.066, 0.082)
      if (i === 0) k.beam(aluminum, [x0, y0, s], [(x0 * b) / r, y0, v], 0.066, 0.082)
    }
    k.box(light, 0, 6.396, s, r * 2, 0.106, 0.144)
    for (const t of sides) {
      k.beam(iron, [0, 6.431, s], [1.55 * t, height(1.55, r), s], 0.055)
      if (j <= 2) {
        k.beam(light, [3.627 * t, 6.419, s], [r * t, height(r, r), s], 0.105)
        k.ring(aluminum, t * 2.78, height(2.78, r), s - 0.116, 0.141, 0.03, 'front', 10)
      }
      k.box(lamp, t * r * 0.749, 6.293, s, 0.233, 0.048, 0.308)
    }
  }
  archName(k)
  innerArch(k)
}
export function shoppingStreets(k) {
  k.at(74.519, -DEPTH, 53.24, -R - 0.174, () => northArch(k))
  k.at(-31.781, -DEPTH, 72.564, R - 0.262, () => pal(k))
}
