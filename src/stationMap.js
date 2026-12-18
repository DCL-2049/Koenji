// Three views of the station in walking coordinates. Chainage is compressed
// beyond the central bays so both ends fit without losing the stairs.
import { EN, text, rect, stroke, circle, print } from './surface.js'
import {
  LOCAL,
  ISLANDS,
  PLAZA,
  GATE_LINE,
  fareReaders,
  NORTH_END,
  SOUTH_END,
  limits,
  liftAt,
  wellsAt,
  LOWER_WELLS,
  RUN,
  MID,
} from './layout.js'

const w = 1826,
  h = 984
const ink = '#142833',
  paper = '#fafbf8',
  muted = '#455c65',
  teal = '#006458',
  aqua = '#d3ece9'
const orange = '#df4927',
  yellow = '#f2c830',
  pearl = '#d3dadd',
  blue = '#0d4665'
const a = LOCAL / 2
const sides = [-1, 1]
function screen(level, x, s) {
  let c = x - a
  if (level === 2) {
    // Compress the two covered galleries enough to leave space between levels.
    if (x > 7.75) c -= 0.542 * (x - 7.75)
    if (x < LOCAL - 7.75) c += 0.524 * (LOCAL - 7.75 - x)
  }
  let t = (s - [32, 40, 17][level]) * [8.66, 15.64, 25.68][level]
  if (level === 0) {
    if (s > 75) t = 43 * 8.66 + (s - 75) * 2.46
    if (s < -6) t = -38 * 8.66 + (s + 6) * 4.09
  }
  return [1011 - t + c * 5.25, [245, 471, 727][level] - c * [6.49, 8.35, 7.053][level] - t * 0.041]
}
function path(c, p, fill, edge, width = 1.3) {
  c.beginPath()
  for (const [x, y] of p) c.lineTo(x, y)
  c.closePath()
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = width
    c.stroke()
  }
}
function slab(c, level, l, r, b, e, fill, wall, drop = 0) {
  const p = [
    [l, b],
    [l, e],
    [r, e],
    [r, b],
  ].map(([x, s]) => screen(level, x, s))
  if (drop) {
    path(c, [p[1], p[0], [p[0][0], p[0][1] + drop], [p[1][0], p[1][1] + drop]], wall)
    path(c, [p[0], p[3], [p[3][0], p[3][1] + drop], [p[0][0], p[0][1] + drop]], wall)
  }
  path(c, p, fill, drop ? '#8d9ea1' : null, 1.65)
}
function words(c, x, y, jp, en, width, size = 24, color = ink, align = 'center') {
  text(c, jp, x, y - size * 0.46, size, color, 733, width, undefined, align)
  text(c, en, x, y + size * 0.595, size * 0.761, color, 527, width, EN, align)
}
function pict(c, type, x, y, d = 38) {
  c.save()
  c.translate(x, y)
  c.scale(d / 40, d / 40)
  rect(c, -22, -22, 44, 44, '#ffffff', 6)
  rect(c, -20, -20, 40, 40, type === 'WC' ? blue : type === 'G' ? teal : ink, 4)
  const line = (p, n = 3.3) => stroke(c, p, '#fff', n)
  if (type === 'S') {
    line(
      [
        [-13, 12],
        [-6, 12],
        [-6, 4],
        [1, 4],
        [1, -4],
        [8, -4],
        [8, -12],
        [14, -12],
      ],
      4,
    )
  } else if (type === 'E') {
    line(
      [
        [-15, 11],
        [-6, 11],
        [8, -7],
        [14, -7],
      ],
      5,
    )
    line(
      [
        [-6, 1],
        [-6, -6],
      ],
      4,
    )
    circle(c, -6, -11, 3, 'white')
  } else if (type === 'L') {
    for (const t of sides) {
      const x = t * 7
      line(
        [
          [x, -12],
          [x, -3],
        ],
        2.4,
      )
      line(
        [
          [x - 4, -8 - t * 4],
          [x, -8 + t * 4],
          [x + 4, -8 - t * 4],
        ],
        2.3,
      )
    }
    rect(c, -12, 0, 24, 14, '#fff', 1)
    for (const f of [-6, 0, 6]) {
      rect(c, f - 1.75, 6, 3.5, 8, ink)
      circle(c, f, 3.5, 1.75, ink)
    }
  } else if (type === 'G') {
    for (const t of sides) rect(c, t * 11 - 3, -12, 6, 24, 'white', 1.5)
    line([
      [0, 8],
      [0, -7],
    ])
    line(
      [
        [-5, -2],
        [0, -8],
        [5, -2],
      ],
      2.5,
    )
  } else if (type === 'T') {
    rect(c, -14, -9, 28, 19, 'white', 2.6)
    text(c, '¥', 0, 1, 17, ink, 800, 17, EN)
  } else if (type === 'WC') {
    for (const t of sides) {
      const x = t * 8
      circle(c, x, -11, 3.1, 'white')
      line(
        [
          [x, -4],
          [x, 2],
        ],
        7,
      )
      for (const e of sides)
        line(
          [
            [x + e * 2.3, 3],
            [x + e * 2.3, 13],
          ],
          2.2,
        )
      if (t === 1)
        path(
          c,
          [
            [x, -7],
            [x - 7, 6],
            [x + 7, 6],
          ],
          'white',
        )
    }
  } else if (type === 'K') {
    circle(c, -5, -5, 6, null, 'white', 3.2)
    line(
      [
        [0, 0],
        [11, 11],
        [14, 8],
      ],
      3.5,
    )
    line(
      [
        [7, 7],
        [10, 4],
      ],
      3,
    )
  } else if (type === 'A') {
    text(c, 'ATM', 0, 0, 15, '#fff', 790, 35, EN)
  }
  c.restore()
}
function platform(c, x) {
  const local = x !== 0,
    { start, end } = limits(local),
    col = local ? yellow : orange
  for (const t of sides) {
    const u = x + t * 5.77
    slab(c, 0, u - 1.07, u + 1.07, start, end, '#f2f4f3')
    for (let n = start; n < end; n += 2.63)
      stroke(c, [screen(0, u - 1.273, n), screen(0, u + 1.273, n)], '#c4cdcf', 2)
    for (const d of sides)
      stroke(c, [screen(0, u + d * 0.726, start), screen(0, u + d * 0.726, end)], '#a8b4b7', 1.9)
  }
  slab(
    c,
    0,
    x - 3.979,
    x + 3.979,
    start,
    end,
    local ? '#fff3c3' : '#ffe1cf',
    local ? '#b09945' : '#bd7352',
    9,
  )
  for (const d of sides) {
    const y = x + d * 3.6
    slab(c, 0, y - 0.45, y + 0.45, start, end, col)
    const n = (local ? 1 : 3) + (d > 0 ? 1 : 0)
    for (const s of [local ? -35 : -56, local ? 111 : 137]) {
      const [px, py] = screen(0, x + d * 2.87, s)
      rect(c, px - 19, py - 19, 38, 38, ink, 2.5)
      text(c, n, px, py, 31, paper, 800, 35, EN)
    }
  }
  for (const { s, dir, half, escalator } of wellsAt(x)) {
    const end = s + dir * RUN
    slab(c, 0, x - half, x + half, s, end, '#9c9691')
    pict(c, escalator ? 'E' : 'S', ...screen(0, x, (s + end) * 0.5), 34)
  }
  pict(c, 'L', ...screen(0, x, liftAt(x)), 35)
  const [px, py] = screen(0, x, local ? 66 : 94)
  words(c, px, py - 1, local ? '中央・総武線' : '中央線 快速', local ? 'Chūō–Sōbu' : 'Chūō Rapid', 113, 17)
}
function transfer(c) {
  const slabM = (...args) => slab(c, 1, ...args, aqua, '#7da9a6', 9)
  const west = 43.532,
    east = 34.901,
    across = 39.31
  for (const x of ISLANDS) {
    const [a, b] = wellsAt(x)
    slabM(x - 2.945, x + 2.945, a.s + RUN, b.s - RUN)
    for (const { s, dir, half, escalator } of [a, b]) {
      const stop = s + dir * RUN
      slab(c, 1, x - half, x + half, s, stop, '#c1cacb', '#768287', 7)
      for (let j = 1; j < 12; j++)
        stroke(
          c,
          [screen(1, x - half, s + (dir * j * RUN) / 12), screen(1, x + half, s + (dir * j * RUN) / 12)],
          paper,
          2.2,
        )
      pict(c, escalator ? 'E' : 'S', ...screen(1, x, (s + stop) * 0.5), 31)
    }
    const [start, end] = [a.s + RUN, b.s - RUN]
    stroke(c, [screen(1, x, start), screen(1, x, end)], teal, 4.2)
    circle(c, ...screen(1, x, across), 7, teal)
  }
  slabM(LOCAL + 2.945, -2.945, east, west)
  stroke(c, [screen(1, 0, across), screen(1, LOCAL, across)], teal, 5)
  const p = screen(1, a, across)
  circle(c, ...p, 8, teal)
  for (const { x, s, half, escalator } of LOWER_WELLS) {
    slab(c, 1, x - half, x + half, s - RUN, s, '#b9cacd', '#577574', 7)
    stroke(c, [screen(1, x, s), screen(1, x, across)], teal, 4.1)
    for (let j = 1; j < 13; j++)
      stroke(
        c,
        [screen(1, x - half, s - (j * RUN) / 13), screen(1, x + half, s - (j * RUN) / 13)],
        paper,
        2.4,
      )
    pict(c, escalator ? 'E' : 'S', ...screen(1, x, s - 2.759), 30)
  }
  pict(c, 'A', ...screen(1, -11.087, 43.019), 28)
  const [px, py] = screen(1, LOCAL, liftAt(LOCAL))
  rect(c, px - 16, py - 13, 32, 26, '#6a7c89')
  const call = (label, en, x, y, pin, t = true) => {
    const pt = screen(1, ...pin)
    stroke(c, [[x + (t ? 108 : -108), y], [pt[0] + (t ? -29 : 29), y], pt], muted, 2.25)
    circle(c, ...pt, 4.5, muted)
    words(c, x, y, label, en, 203, 23)
  }
  call('3・4 番線へ', 'To Rapid line', 413, 393, [0.24, 64.63])
  call('1・2 番線へ', 'To local line', 510, 540, [LOCAL, 57.614])
  call('改札口へ', 'Down to gates', 1564, 458, [-6.1, 28.705], false)
}

function gates(c) {
  slab(c, 2, LOCAL - 3, 2.99, 5.43, 35.564, '#d7e5e5', '#74888e', 11)
  slab(c, 2, LOCAL - SOUTH_END, NORTH_END, -2.38, 6.37, '#f8edbb', '#b6a86a', 11)
  slab(c, 2, LOCAL - 1.763, a + 5.926, 6.27, GATE_LINE, '#fff0b9')
  // Shopfronts facing the cross passage.
  for (const x of [a + 2.975, a - 2.975])
    slab(c, 2, x - 2.915, x + 2.915, -9.441, -1.091, '#cbdbe4', '#8da1a9', 6)
  slab(c, 2, LOCAL - 7.78, LOCAL - 1.876, 6.2, 14.403, '#cbdbe4', '#8da1a9', 7)
  slab(c, 2, 2.067, 7.33, -4.465, -0.552, '#efcac3', '#a19082', 4)
  slab(c, 2, LOCAL - 1.67, LOCAL + 1.77, 6.225, 17.38, pearl)
  slab(c, 2, LOCAL + 1.688, LOCAL + 3.624, 13.271, 16.858, '#acc4d2')
  slab(c, 2, 13.36, NORTH_END, 4.968, 7.526, '#c7dba8', '#789e81', 6)
  for (const t of [0, LOCAL]) {
    const x = t === 0 ? NORTH_END : LOCAL - SOUTH_END
    const [px, pv] = screen(2, x, PLAZA)
    const py = t === 0 ? pv : pv - 37
    const l = t === 0
    rect(c, px - 98, py - (l ? 55 : -11), 198, 47, yellow, 4)
    text(c, l ? '北口   North Exit' : '南口   South Exit', px, py + (l ? -32 : 34), 22, ink, 731, 182)
  }
  for (const { x, s, half, escalator } of LOWER_WELLS) {
    slab(c, 2, x - half, x + half, s - RUN, s, '#acbec4', '#798792', 5)
    for (let j = 1; j < 13; j++)
      stroke(
        c,
        [screen(2, x - half, s - (j * RUN) / 13), screen(2, x + half, s - (j * RUN) / 13)],
        paper,
        2.8,
      )
    pict(c, escalator ? 'E' : 'S', ...screen(2, x, s - RUN * 0.5), 30)
  }
  const line = (coords, width, col) =>
    stroke(
      c,
      coords.map((pt) => screen(2, ...pt)),
      col,
      width,
    )
  const route = [
    [a, PLAZA],
    [a, 19.46],
  ]
  for (const [l, r] of [
    [0, GATE_LINE + 1.998],
    [LOCAL, liftAt(LOCAL) - 2.183],
  ]) {
    line(
      [
        [a, 19.46],
        [a, r],
        [l, r],
        [l, liftAt(l)],
      ],
      4.4,
      teal,
    )
    pict(c, 'L', ...screen(2, l, liftAt(l)), 36)
  }
  line(route, 5, teal)
  line(
    [
      [LOCAL - 7.811, PLAZA],
      [NORTH_END - 0.724, PLAZA],
    ],
    5,
    teal,
  )
  line(
    [
      [-6.13, 28.11],
      [-6.13, 20.86],
      [a, 20.86],
      [a, 19.46],
    ],
    4.2,
    teal,
  )
  line(
    [
      [-10.19, 28.11],
      [-10.19, 20.86],
      [a, 20.86],
    ],
    4.2,
    teal,
  )
  for (const x of fareReaders) {
    line(
      [
        [x, GATE_LINE - 0.942],
        [x, GATE_LINE + 0.942],
      ],
      5,
      '#167b5a',
    )
  }
  const [gx, gy] = screen(2, a, GATE_LINE)
  pict(c, 'G', gx, gy, 31)
  pict(c, 'T', ...screen(2, LOCAL + 1.511, 10.4), 30)
  pict(c, 'WC', ...screen(2, 2.14, 20.771), 33)
  for (const [x, s] of [
    [2.495, 30.19],
    [4.199, 5.874],
  ])
    pict(c, 'K', ...screen(2, x, s), 30)
  const name = (n, x, s, m) => text(c, n, ...screen(2, x, s), 18, ink, 749, m, EN)
  name('NewDays', a - 2.975, -5.068, 154)
  name('Little Mermaid', a + 2.975, -5.068, 169)
  name('BECK’S COFFEE', LOCAL - 4.85, 10.49, 174)
  name('Sweets', 4.72, -2.381, 97)
  words(c, 409, 729, '中二階へ', 'Up to transfer', 211, 22)
  stroke(c, [[522, 731], screen(2, a, 35.301)], muted, 2.25)
  words(c, 867, 600, 'お手洗い', 'Restrooms', 153, 21)
  stroke(
    c,
    [
      [867, 630],
      [screen(2, 2.14, 20.771)[0] - 17, screen(2, 2.14, 20.771)[1] - 13],
    ],
    muted,
    1.9,
  )
  words(c, 1022, 871, 'きっぷうりば', 'Tickets', 159, 21)
  stroke(
    c,
    [
      [1022, 842],
      [1022, 800],
      [1135, 771],
    ],
    muted,
    1.9,
  )
  words(c, 825, 839, '改札口', 'Ticket gates', 152, 22)
  stroke(
    c,
    [
      [825, 810],
      [862, 778],
      [gx - 19, gy + 13],
    ],
    muted,
    1.9,
  )
}
export function paintPlan(c) {
  c.save()
  c.lineJoin = 'round'
  c.lineCap = 'round'
  rect(c, 0, 0, w, h, paper)
  rect(c, 0, 0, w, 94, ink)
  rect(c, 0, 0, 24, 94, '#1b9959')
  text(c, '高円寺駅', 164, 44, 54, '#fff', 748, 261)
  text(c, 'Kōenji Station', 476, 50, 39, '#fff', 567, 305, EN)
  rect(c, 691, 20, 2, 54, '#ffffff85')
  text(c, '構内案内図', 862, 44, 43, paper, 691, 284)
  text(c, 'Station Map', 1134, 51, 34, paper, 522, 232, EN)
  for (const t of sides) {
    const x = 1581 + 94 * t
    rect(c, x - 78, 21, 161, 52, t < 0 ? yellow : orange, 5)
    text(c, t < 0 ? 'JB 06' : 'JC 07', x, 48, 37, t < 0 ? ink : paper, 801, 131, EN)
  }
  for (const [level, [tag, jp, en]] of [
    ['2F', 'のりば', 'Platforms'],
    ['M2F', '乗り換え通路', 'Transfer passage'],
    ['1F', '改札・出口', 'Gates & exits'],
  ].entries()) {
    const cy = [240, 470, 727][level]
    rect(c, 32, cy - 85, 7, 170, teal)
    text(c, tag, 72, cy - 44, 61, ink, 829, 215, EN, 'left')
    text(c, jp, 72, cy + 22, 30, ink, 753, 218, undefined, 'left')
    text(c, en, 72, cy + 58, 21, muted, 540, 221, EN, 'left')
  }
  for (const y of [359, 601]) rect(c, 29, y, 239, 2, '#c4d3d9')
  for (const x of ISLANDS) platform(c, x)
  text(c, '←　阿佐ケ谷　Asagaya', 302, 122, 21, muted, 645, 202)
  text(c, '中野　Nakano　→', 1647, 127, 22, muted, 642, 186)
  text(c, '三鷹・立川方面', 486, 343, 18, muted, 661, 237)
  text(c, '新宿・東京方面', 1573, 352, 18, muted, 661, 202)
  transfer(c)
  gates(c)
  rect(c, 0, 904, w, h - 904, '#e4ebec')
  for (const [i, [icon, jp, en]] of [
    ['S', '階段', 'Stairs'],
    ['E', 'エスカレーター', 'Escalator'],
    ['L', 'エレベーター', 'Elevator'],
    ['G', '改札', 'Ticket gates'],
    ['T', 'きっぷ', 'Tickets'],
    ['WC', 'お手洗い', 'Restrooms'],
    ['K', 'ロッカー', 'Lockers'],
    ['A', 'ATM', 'Cash machine'],
  ].entries()) {
    const x = 62 + 222 * i
    pict(c, icon, x, 943, 42)
    words(c, x + 36, 943, jp, en, 146, 20, ink, 'left')
  }
  c.restore()
}
export const diagram = () => print('Kōenji station • levels', w, h, paintPlan, 0.224)
export function marker(p) {
  const flight = p.liftY != null ? p.liftY < -MID : !!p.lower
  const level = flight ? 2 : p.mezz ? 1 : 0
  const [x, y] = screen(level, p.x, p.s)
  const yaw = p.yaw || 0
  const [u, v] = screen(level, p.x - Math.sin(yaw), p.s + Math.cos(yaw))
  return { x, y, level, angle: Math.atan2(v - y, u - x) }
}
export const planSize = [w, h]
