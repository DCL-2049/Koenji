// The small return wall, two leaves and button column form one alcove
// next to the platform 3/4 lift. Offsets measured relative to the seam.
import { R, enamel, steel, detail, glow } from './kit.js'
import { text, vertical, stroke, rect, print, circle, gradient, EN } from './surface.js'
import { priorityIcon, priority } from './liftArt.js'
import { LOCAL, HALL_AXIS } from './layout.js'
import { downlightAt } from './irradiance.js'
const paper = '#f8f5ed',
  brown = '#4c4748',
  green = '#16834e'
const dark = enamel(0x262426),
  alloy = steel(0xb6b2a6),
  seam = steel(0x9c8768)
const icon = (c, x, y, scale, id, color = paper) => {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  priorityIcon(c, 0, 0, id, color)
  c.restore()
}

function accessStrip() {
  return print(
    'Folding access strip',
    174,
    1010,
    (c) => {
      rect(c, 0, 0, 174, 1010, '#e8d499')
      for (const [a, b] of [
        [0, 171],
        [179, 163],
        [350, 82],
        [440, 82],
        [530, 480],
      ]) {
        rect(c, 0, a, 174, b, brown)
      }
      for (const y of [350, 440]) rect(c, 83, y, 9, 83, '#ebd499')
      icon(c, 88, 263, 2.65, 0)
      icon(c, 39, 391, 1.18, 5)
      icon(c, 131, 398, 1.12, 2)
      icon(c, 42, 477, 1.12, 4)
      icon(c, 132, 477, 1.19, 1)
      rect(c, 45, 535, 84, 83, paper, 6)
      icon(c, 85, 568, 1.05, 2, brown)
      text(c, 'おむつ交換台', 87, 602, 11, brown, 630)
    },
    0.091,
  )
}
function notice(kind) {
  return print(
    'Accessible facilities ' + kind,
    360,
    kind === 'plan' ? 360 : 206,
    (c, w, h) => {
      rect(c, 0, 0, w, h, paper)
      if (kind === 'info') {
        rect(c, 9, 10, 87, 85, green, 4)
        icon(c, 53, 52, 1.44, 0)
        text(c, '多機能トイレ', 217, 34, 36, green, 690, 207)
        text(c, 'Restroom', 166, 64, 20, '#383635', 500, 117, EN)
        text(c, 'どなたでもご利用いただけます。', 225, 87, 15, '#474441', 540, 227)
        text(c, 'おからだの不自由なお客さまや、お年寄りのお客さま、', 180, 122, 15, '#4b4944', 530, 342)
        text(c, '小さなお子さまをお連れのお客さまを優先してください。', 180, 148, 15, '#4b4944', 530, 342)
        text(
          c,
          'Please give priority to those who need this facility.',
          180,
          182,
          15,
          '#484438',
          550,
          341,
          EN,
        )
      } else if (kind === 'baby') {
        rect(c, 6, 6, w - 12, h - 12, '#1d2022')
        text(c, 'オムツ交換シートがあります。', 180, 61, 24, paper, 650, 328)
        text(c, 'ベビーカーで入れます。', 159, 114, 24, paper, 650, 308)
        text(c, 'JR  高円寺駅', 274, 166, 18, paper, 760)
      } else if (kind === 'plan') {
        rect(c, 1, 1, w - 2, h - 2, '#292729')
        text(c, '多機能トイレ案内図', 177, 31, 25, paper, 600, 297)
        for (let j = 0; j < 6; j++) {
          const y = 74 + j * 47
          circle(c, 33, y, 10, paper)
          text(c, j + 1, 33, y, 13, brown, 650)
          text(c, ['便器', '手すり', '洗面器', '交換台', '操作盤', '出入口'][j], 98, y, 18, paper, 550)
          for (let a = 0; a < 14; a++)
            if ((a + j) % 3) circle(c, 56 + a * 6, y + 16 - (a % 2) * 4, 1.6, '#d6d2c4')
        }
        rect(c, 186, 70, 146, 204, paper)
        rect(c, 192, 76, 134, 192, '#719981')
        for (const [x, y, ww, hh] of [
          [247, 79, 68, 32],
          [194, 201, 37, 51],
          [194, 78, 42, 64],
          [265, 218, 58, 42],
        ]) {
          rect(c, x, y, ww, hh, paper, 6)
          rect(c, x + 6, y + 5, ww - 12, hh - 10, '#878983', 4)
        }
        text(c, '↑', 249, 293, 39, paper)
        text(c, '現在地', 249, 330, 18, '#f1988a')
      } else if (kind === 'caution') {
        rect(c, 5, 5, w - 10, h - 10, '#f9f0c6')
        text(c, '危ない!!', 180, 38, 43, '#c43022', 850, 255)
        text(c, '指をはさまないようご注意ください', 179, 87, 20, '#413528', 670, 332)
        text(c, 'ドアが開閉します', 180, 128, 30, '#ac3a30', 790, 306)
        text(c, 'Please keep clear of the door', 180, 178, 18, '#493b36', 640, 301, EN)
      }
    },
    0.116,
  )
}

function direction() {
  return print(
    'Restroom projecting sign',
    811,
    253,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#161c22')
      rect(c, 15, 17, 206, 217, paper, 15)
      rect(c, 26, 28, 184, 195, '#1d2327', 10)
      icon(c, 120, 127, 2.94, 0)
      text(c, '多機能トイレ', 514, 97, 74, paper, 670, 501)
      text(c, 'Accessible Restroom', 514, 179, 39, paper, 570, 526, EN)
    },
    -1.087,
  )
}

function lockerSign() {
  return print(
    'Brick red locker return',
    267,
    602,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#d1cbbf')
      vertical(c, 'コイン', 194, 27, 99, '#bc4539', 99, 830)
      vertical(c, 'ロッカー', 70, 165, 98, '#b93d38', 102, 830)
      rect(c, 8, 12, 111, 113, '#f8f6ed')
      text(c, 'ご利用の際は', 65, 34, 15, '#cf4a31', 730, 98)
      for (let i = 0; i < 3; i++) rect(c, 14, 58 + i * 11, 91 - i * 5, 3, '#6a7369')
      text(c, '高円寺駅', 64, 107, 16, green, 730)
    },
    0.082,
  )
}

function safetyWindow() {
  return print(
    'Wired glass light',
    185,
    185,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#bcd3c0', '#f4f1df'))
      for (let x = -h; x < w * 2; x += 19)
        for (const t of [-1, 1])
          stroke(
            c,
            [
              [x, 0],
              [x + t * h, h],
            ],
            '#6c70695a',
            1.4,
          )
    },
    -1.342,
  )
}
function placard() {
  return print(
    'tape stem',
    196,
    192,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#efe8d9')
      for (const x of [2, 158]) rect(c, x, 0, 34, h, '#e7dfce')
      rect(c, 53, 50, 90, 90, green)
      icon(c, 99, 96, 1.607, 0)
    },
    0.14,
  )
}

function buttonStack(k) {
  const u = 1.125
  k.face(placard(), u, 1.935, -0.206, 0.383, 0.381)
  k.box(alloy, u, 1.45, -0.22, 0.373, 0.37, 0.041, 0.011)
  k.face(notice('plan'), u, 1.45, -0.243, 0.334, 0.332)
  k.box(alloy, u, 0.985, -0.221, 0.145, 0.424, 0.046, 0.009)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) k.disc(dark, u + 0.053 * a, 0.986 + b * 0.191, -0.246, 0.005, 'front', 8)
  k.box(dark, u, 0.938, -0.246, 0.089, 0.038, 0.018, 0.004)
  k.box(glow(0xffac33, 1.38), u, 0.938, -0.257, 0.064, 0.021, 0.007)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 11; i++) k.disc(dark, u + (i - 5) * 0.009, 1.096 + j * 0.01, -0.245, 0.002)
  for (const [i, mark] of ['開', '閉'].entries()) {
    const h = 1.008 - i * 0.175
    k.disc(dark, u, h, -0.251, 0.049)
    k.pipe(alloy, [u, h, -0.249], [u, h, -0.271], 0.043, 20)
    k.face(
      print(
        'WC door ' + mark,
        128,
        128,
        (c, w, h) => {
          rect(c, 0, 0, w, h, '#757069')
          circle(c, 64, 64, 62, '#262a25')
          circle(c, 64, 64, 57, i ? '#c33e26' : '#177343')
          text(c, mark, 64, 61, 71, 'white')
        },
        0.25,
      ),
      u,
      h,
      -0.273,
      0.065,
      0.065,
    )
  }
}

function cabinet(k) {
  // The cabinet wraps the left return. Board flush on the outside,
  // a side label visible to passengers walking from the lift.
  k.box(enamel(0xdcd9cf), -1.261, 1.246, -0.91, 0.36, 0.552, 0.18, 0.014)
  k.box(alloy, -1.261, 1.268, -1.002, 0.292, 0.414, 0.017, 0.008)
  k.box(enamel(0xde391d), -1.261, 1.251, -1.016, 0.248, 0.363, 0.038, 0.017)
  const label = print(
    'AED cross',
    148,
    406,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#faf3de')
      rect(c, 8, 9, 132, 389, '#c23627', 7)
      circle(c, 74, 76, 57, paper)
      c.beginPath()
      c.moveTo(74, 116)
      c.bezierCurveTo(-14, 48, 54, 23, 74, 64)
      c.bezierCurveTo(95, 23, 161, 48, 74, 116)
      c.fillStyle = '#cd281d'
      c.fill()
      stroke(
        c,
        [
          [94, 35],
          [69, 75],
          [84, 71],
          [72, 93],
        ],
        '#ffdb42',
        7,
      )
      for (const [i, t] of [...'AED'].entries()) text(c, t, 74, 174 + i * 86, 85, paper, 760, 100, EN)
    },
    0.18,
  )
  k.face(label, -1.078, 1.239, -0.911, 0.141, 0.413, 'right')
  k.face(
    print(
      'AED box ID',
      300,
      176,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#ca301c')
        text(c, 'AED', 150, 66, 126, paper, 810, 265, EN)
        text(c, '自動体外式除細動器', 150, 146, 23, paper, 700, 279)
      },
      0.29,
    ),
    -1.261,
    1.243,
    -1.039,
    0.236,
    0.141,
  )
  k.box(steel(0x7e746c), -1.261, 1.539, -0.951, 0.129, 0.008, 0.105)
  k.box(glow(0xd91d0b, 1.9), -1.261, 1.556, -0.956, 0.061, 0.028, 0.05, 0.013)
  k.face(notice('caution'), -1.023, 1.38, -0.501, 0.377, 0.442, 'right')
  k.face(
    print(
      'Station news',
      214,
      219,
      (c, w, h) => {
        rect(c, 0, 0, w, h, paper)
        rect(c, 7, 6, 200, 64, '#e6ce63')
        text(c, '高円寺駅からのお知らせ', 107, 20, 16, '#a83b1c', 730, 201)
        text(c, 'お忘れ物にご注意ください', 107, 49, 16, '#243350', 680, 195)
        for (const [i, s] of ['ペットボトル', 'キャップ', '回収中'].entries())
          text(c, s, 107, 95 + i * 46, 42, '#44729a', 850, 195)
      },
      0.12,
    ),
    -1.298,
    0.711,
    -0.827,
    0.381,
    0.393,
  )
}

export function accessibleEntrance(k, surface, walk) {
  const x = LOCAL - 2.942,
    s = 46.124
  const wall = enamel(0xe9decd),
    sand = enamel(0xe9d39a),
    edge = detail(0xb0976e)
  walk.block('accessible restroom facade', x + 0.047, s, 0.478, 2.875)
  walk.block('AED cabinet', x + 0.566, s - 1.298, 0.984, 0.578)
  walk.block('locker directory', x - 0.051, s + 1.716, 0.336, 0.704)
  k.at(x, 0, s, R, () => {
    k.box(seam, -0.077, 1.123, 0.053, 2.881, 2.236, 0.128)
    // Offset overlapping door leaves. Seal and track visible through
    // the reveal, grooves along the bottom half of the right leaf.
    k.box(dark, -0.043, 1.105, -0.025, 1.97, 2.22, 0.038)
    k.box(sand, 0.462, 1.101, -0.077, 0.964, 2.174, 0.058, 0.004)
    k.box(sand, -0.521, 1.117, -0.141, 1.056, 2.151, 0.057, 0.004)
    k.box(seam, 0.003, 1.1, -0.129, 0.014, 2.204, 0.073)
    k.box(edge, -0.51, 0.029, -0.148, 1.053, 0.041, 0.079)
    k.box(alloy, -0.51, 0.022, -0.071, 1.043, 0.022, 0.042)
    k.box(edge, -0.043, 2.212, -0.117, 1.969, 0.041, 0.163)
    k.face(accessStrip(), -0.212, 1.115, -0.172, 0.343, 2.044)
    k.box(edge, 0.675, 1.921, -0.111, 0.252, 0.259, 0.027, 0.005)
    k.face(safetyWindow(), 0.675, 1.921, -0.127, 0.222, 0.226)
    k.box(edge, 0.668, 0.419, -0.109, 0.259, 0.526, 0.021)
    for (let i = 0; i < 24; i++) {
      k.box(sand, 0.668, 0.166 + i * 0.0216, -0.118, 0.234, 0.015, 0.023, 0, [-0.39, 0, 0])
    }
    k.face(notice('info'), 0.422, 1.203, -0.108, 0.467, 0.266)
    k.face(notice('baby'), 0.42, 1.47, -0.109, 0.32, 0.212)
    k.face(
      print('Door cue', 191, 59, (c) => {
        rect(c, 0, 0, 191, 59, '#e4c345')
        text(c, '開閉ボタン →', 97, 27, 22, '#272623', 650)
      }),
      0.793,
      1.199,
      -0.111,
      0.206,
      0.064,
    )
    k.box(wall, -0.052, 2.853, -0.164, 2.929, 1.274, 0.219)
    k.box(wall, 1.163, 1.111, -0.065, 0.452, 2.236, 0.272)
    k.box(alloy, 1.164, 0.052, -0.205, 0.449, 0.106, 0.026)
    for (const h of [0.099, 0.882, 2.215]) k.box(alloy, 1.163, h, -0.203, 0.449, 0.008, 0.009)
    for (const v of [0.929, 1.394]) k.box(alloy, v, 1.119, -0.198, 0.011, 2.214, 0.031)
    k.box(wall, 1.729, 1.757, 0.021, 0.674, 3.448, 0.176)
    k.box(dark, 1.729, 0.067, -0.076, 0.677, 0.126, 0.051)
    k.face(lockerSign(), 1.729, 1.55, -0.071, 0.571, 1.23)
    k.box(wall, -1.309, 1.733, -0.388, 0.566, 3.491, 0.869)
    k.box(alloy, -1.309, 0.051, -0.392, 0.578, 0.102, 0.885)
    for (const a of [-1.588, -1.031]) k.box(alloy, a, 1.739, -0.818, 0.014, 3.463, 0.02)
    for (const h of [1.03, 2.18]) k.box(alloy, -1.31, h, -0.819, 0.565, 0.005, 0.013)
    k.box(wall, -0.036, 2.764, -0.528, 1.978, 1.04, 0.56)
    k.box(alloy, -0.036, 2.243, -0.521, 1.99, 0.023, 0.571)
    k.box(wall, -0.035, 3.381, -0.443, 2.018, 0.213, 0.744)
    for (const a of [-0.589, 0.477]) {
      downlightAt(LOCAL - x - 0.502, HALL_AXIS - s - a, false, 2.23)
      k.disc(alloy, a, 2.227, -0.502, 0.061, 'bottom')
      k.disc(glow(0xfff0cd, 3.19), a, 2.224, -0.502, 0.053, 'bottom')
    }
    buttonStack(k)
    cabinet(k)
    // Floor inspection hatch and the priority marking beside the tactile T.
    for (const d of [-1, 1]) {
      k.box(alloy, 1.797 + d * 0.205, 0.002, -0.839, 0.009, 0.003, 0.415)
      k.box(alloy, 1.797, 0.002, -0.839 + d * 0.205, 0.403, 0.003, 0.009)
      k.box(seam, 1.797, 0.002, -0.839 + d * 0.182, 0.119, 0.003, 0.033)
      for (const t of [-1, 1]) k.disc(dark, 1.797 + t * 0.038, 0.004, -0.839 + d * 0.182, 0.006, 'top', 8)
    }
    k.face(priority(true, true), -0.075, 0.009, -1.488, 0.899, 0.63, 'top')
  })
  k.box(dark, x + 0.967, 2.661, s - 1.513, 1.262, 0.464, 0.127, 0.014)
  for (const t of [-1, 1])
    k.face(direction(), x + 0.967, 2.661, s - 1.513 + 0.067 * t, 1.217, 0.401, t > 0 ? 'back' : 'front')
  for (const post of [0.52, 1.397]) k.box(alloy, x + post, 3.181, s - 1.513, 0.033, 0.603, 0.034)
}
