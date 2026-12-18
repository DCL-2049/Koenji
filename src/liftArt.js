// Lettering and controls shared by both pass-through cars and their landings.
// Only the small LED surface is repainted in motion.
import { canvas, print, rect, text, circle, stroke, EN, texture, gradient } from './surface.js'
import { finish, random } from './kit.js'

const grey = '#303437'
export function liftLabel(ja, en, bg = '#f3f2ed', ink = grey, emission = 0) {
  return print(
    'elevator tag ' + ja + en + bg + ink,
    484,
    156,
    (c, w, h) => {
      rect(c, 0, 0, w, h, bg)
      text(c, ja, 242, 53, 62, ink, 720, 455)
      text(c, en, 242, 117, 38, ink, 580, 452, EN)
    },
    emission,
  )
}

export function liftMarker(local, level) {
  return print(
    'lift marker ' + local + level,
    928,
    262,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#222729')
      rect(c, 9, 9, 242, 244, '#f2f3f0', 6)
      rect(c, 21, 21, 218, 219, '#222729', 3)
      const ink = '#fafaf9'
      for (const i of [-1, 0, 1]) {
        const x = 130 + 47 * i
        circle(c, x, 117, 13, ink)
        rect(c, x - 19, 135, 38, 52, ink, 6)
        rect(c, x - 14, 175, 28, 52, ink)
        rect(c, x - 3, 183, 6, 43, '#222729')
      }
      for (const i of [-1, 1]) {
        const x = 130 + 35 * i
        stroke(
          c,
          [
            [x, 36],
            [x, 93],
          ],
          ink,
          10,
        )
        stroke(
          c,
          [
            [x - 21, 64 + i * 5],
            [x, 64 + i * 29],
            [x + 21, 64 + i * 5],
          ],
          ink,
          10,
        )
      }
      const orange = local ? '#ebbb12' : '#e45024'
      rect(c, 262, 10, w - 272, 98, level ? orange : '#f0c916')
      text(
        c,
        level ? (local ? '1・2    中央・総武線' : '3・4    中央線（快速）') : '↓  改札口   Ticket gates',
        582,
        56,
        57,
        level && !local ? ink : '#17191a',
        760,
        609,
      )
      text(c, 'エレベーター', 477, 180, 61, ink, 660, 383)
      text(c, 'Elevator', 800, 183, 50, '#eff2f2', 530, 191, EN)
    },
    -0.94,
  )
}

// Small hand-drawn priority symbols keep the artwork consistent across
// Japanese and non-Japanese system fonts.
export function priorityIcon(c, x, y, n, color) {
  c.save()
  c.translate(x, y)
  c.scale(0.83, 0.83)
  c.lineCap = 'round'
  const line = (p, w = 7) => stroke(c, p, color, w)
  if (!n) {
    c.beginPath()
    c.arc(-8, 10, 19, 0.46, 4.53)
    c.lineWidth = 6
    c.strokeStyle = color
    c.stroke()
    circle(c, -11, -25, 7, color)
    line(
      [
        [-11, -14],
        [-8, 4],
        [11, 4],
        [20, 21],
        [26, 19],
      ],
      7,
    )
    line(
      [
        [-9, -7],
        [5, -7],
      ],
      5,
    )
  } else if (n === 2) {
    circle(c, -20, -24, 6, color)
    line(
      [
        [-20, 27],
        [-19, -11],
        [-9, 2],
        [2, -8],
      ],
      6,
    )
    line(
      [
        [-21, 0],
        [-14, 27],
      ],
      5,
    )
    circle(c, 12, 22, 6, color)
    circle(c, 29, 22, 6, color)
    line(
      [
        [-5, -8],
        [3, 13],
        [30, 13],
        [33, 1],
      ],
      5,
    )
    rect(c, 9, -4, 24, 17, color, 5)
    circle(c, 21, -13, 6, color)
  } else {
    const tilt = n === 3 ? 9 : 0
    circle(c, tilt, -24, 7, color)
    line(
      [
        [-7, 27],
        [-6, 4],
        [6, 4],
        [8, 27],
      ],
      8,
    )
    line(
      [
        [0, 8],
        [tilt, -10],
      ],
      18,
    )
    if (n === 1) circle(c, 8, -3, 10, color)
    if (n === 4) circle(c, 12, -11, 8, color)
    line(
      [
        [-15, 7],
        [-12, -11],
        [11, -11],
        [20, 2],
      ],
      5,
    )
    if (n === 3 || n === 5)
      line(
        [
          [16, -2],
          [23, 27],
        ],
        4,
      )
  }
  c.restore()
}

export function priority(floor = false, area = false) {
  return print(
    'elevator priority ' + floor + area,
    floor ? 770 : 355,
    floor ? 388 : 539,
    (c, w, h) => {
      const bg = floor ? '#c14652' : '#b82d48',
        off = '#fff8f3'
      rect(c, 0, 0, w, h, bg)
      c.strokeStyle = '#f4e7e7'
      c.lineWidth = 3
      c.strokeRect(10, 10, w - 20, h - 20)
      text(c, 'ゆずりあいを大切に', w / 2, 51, floor ? 59 : 32, off, 700, w - 41)
      text(
        c,
        area ? 'P r i o r i t y    A r e a' : 'P R I O R I T Y    L I F T',
        w / 2,
        94,
        floor ? 26 : 21,
        off,
        680,
        w - 47,
        EN,
      )
      const offset = floor ? 550 : w / 2
      for (let j = 0; j < 6; j++) {
        const x = offset + ((j % 3) - 1) * (floor ? 119 : 101),
          y = (floor ? 163 : 179) + Math.floor(j / 3) * (floor ? 124 : 116)
        rect(c, x - (floor ? 56 : 49), y - 51, floor ? 112 : 98, 104, off)
        c.save()
        c.translate(x, y)
        c.scale(1.6, 1.6)
        priorityIcon(c, 0, 0, j, '#211e1d')
        c.restore()
      }
      const a = floor ? 194 : w / 2,
        b = floor ? 188 : 403
      text(c, 'おからだの不自由なお客さま', a, b, floor ? 29 : 24, off, 640, 315)
      text(c, 'お年寄りのお客さまを', a, b + 40, floor ? 29 : 24, off, 640, 315)
      text(c, '優先してください', a, b + 80, floor ? 31 : 26, off, 760, 314)
    },
    0.16,
  )
}

export function warning(onDoor = false) {
  return print(
    'elevator caution ' + onDoor,
    406,
    onDoor ? 218 : 277,
    (c, w, h) => {
      const bg = onDoor ? '#e9b549' : '#1e252b',
        ink = onDoor ? '#261f19' : '#faf9f3'
      rect(c, 0, 0, w, h, bg)
      c.lineWidth = 5
      c.strokeStyle = ink
      c.strokeRect(5, 5, w - 10, h - 10)
      if (onDoor) {
        rect(c, 16, 16, w - 32, 68, '#fff8dc')
        text(c, 'ドアに注意', 203, 53, 54, ink, 810, 351)
        text(c, '手を触れないでください', 203, 122, 31, ink, 680, 367)
        text(c, 'Keep clear of doors', 203, 174, 30, ink, 710, 360, EN)
      } else {
        text(c, '反対側のドアが開きます', 203, 52, 37, ink, 770, 364)
        text(c, '降りるときは足もとに', 203, 112, 34, ink, 610, 362)
        text(c, 'ご注意ください', 203, 157, 34, ink, 610, 362)
        text(c, 'Doors open on the other side', 203, 220, 28, ink, 530, 369, EN)
      }
    },
    0.18,
  )
}

export function doorButton(type) {
  return print(
    'lift button ' + type,
    132,
    132,
    (c, w, h) => {
      const color = type === 'open' ? '#258861' : type === 'bell' ? '#f0ba36' : '#21262b'
      rect(c, 0, 0, w, h, color)
      const fg = '#ffffff'
      if (type === 'open' || type === 'close') {
        const t = type === 'open' ? 1 : -1
        for (const i of [-1, 1]) {
          const x = 66 + 29 * i
          stroke(
            c,
            [
              [x - t * i * 14, 42],
              [x + t * i * 14, 66],
              [x - t * i * 14, 90],
            ],
            fg,
            8,
          )
        }
        rect(c, 63, 30, 6, 72, fg)
      } else if (type === 'bell') {
        stroke(
          c,
          [
            [35, 85],
            [53, 49],
            [72, 39],
            [94, 40],
          ],
          '#29251e',
          15,
        )
        rect(c, 34, 75, 26, 21, '#29251e', 4)
        rect(c, 82, 35, 18, 27, '#29251e', 4)
      } else text(c, type, 66, 65, 95, fg, 570, 102, EN)
    },
    -1.12,
  )
}

export function controlPrint(local, wide) {
  const w = wide ? 979 : 256,
    h = wide ? 335 : 1194
  return print(
    'accessible controls ' + local + wide,
    w,
    h,
    (c, w, h) => {
      const rng = random(691)
      const shade = gradient(c, w, 0, '#a8a39d', '#c3c3c0', '#e0dcd5', '#a39f98', '#cdcac3')
      rect(c, 0, 0, w, h, shade)
      for (let i = 0; i < h * 2; i++)
        rect(c, rng() * w - w * 0.3, rng() * h, rng() * w, 0.72, rng() < 0.5 ? '#ffffff33' : '#55535230')
      const ink = '#272827',
        blue = '#1e445e'
      const vent = (x, y, n, m) => {
        for (let i = 0; i < m; i++)
          for (let j = 0; j < n; j++) circle(c, x + j * 7 + (i % 2) * 3.5, y + i * 6, 2.2, '#393935')
      }
      const icon = (x, y) => {
        rect(c, x - 43, y - 43, 86, 86, blue, 4)
        c.save()
        c.translate(x, y)
        c.scale(1.34, 1.34)
        priorityIcon(c, 0, 0, 0, '#ffffff')
        c.restore()
      }
      const notice = (x, y) => {
        rect(c, x - 77, y - 23, 154, 62, '#282928', 3)
        text(c, '非常時は押し続けてください', x, y - 6, 17, 'white', 670, 143)
        text(c, 'HOLD FOR HELP', x, y + 21, 13, '#ffdf86', 700, 134, EN)
      }
      const levels = local ? ['1・2 番線', '各駅停車'] : ['3・4 番線', '中央線快速']
      const route = (x, y, a, b, colour = ink, width = 151) => {
        text(c, a, x, y, 25, colour, 735, width)
        text(c, b, x, y + 29, 18, colour, 560, width)
      }
      if (wide) {
        icon(64, 58)
        vent(158, 23, 24, 9)
        notice(424, 43)
        route(631, 51, 'ひらく', 'OPEN')
        route(763, 51, 'とじる', 'CLOSE')
        route(146, 238, levels[0], levels[1])
        route(362, 238, '改札口', 'Ticket gates')
        text(c, '非常呼', 896, 64, 26, ink, 690, 107)
        text(c, 'お降りの際は、反対側の扉が開きます', 743, 287, 20, ink, 650, 409)
      } else {
        text(c, '乗用', 128, 44, 27, ink, 650)
        text(c, '定員  15 名     積載  1000 kg', 128, 82, 16, ink, 590, 225)
        vent(42, 132, 25, 23)
        notice(128, 325)
        text(c, '非常呼', 128, 493, 23, ink, 600)
        text(c, 'ひらく', 64, 623, 20, ink, 750)
        text(c, 'とじる', 192, 623, 20, ink, 750)
        for (const t of [-1, 1]) {
          const y = 854 - t * 82
          rect(c, 12, y - 52, 232, 104, t > 0 ? (local ? '#deb322' : '#bc3e23') : '#235d48', 5)
          const color = t > 0 && local ? ink : 'white'
          route(184, y - 12, t > 0 ? levels[0] : '改札口', t > 0 ? 'Platforms' : 'Gates', color, 102)
        }
        vent(39, 1061, 26, 10)
        text(c, '非常時インターホン', 128, 1152, 17, ink, 640, 222)
      }
    },
    0.27,
  )
}

export function liftLED(local) {
  const c = canvas(704, 118),
    map = texture(c)
  const style = finish({ map }, { unlit: true })()
  let last = ''
  function draw(level, direction) {
    const key = level + '/' + direction
    if (last === key) return
    last = key
    const amber = '#ffb04e',
      line = local ? '#ffdf48' : '#ff8f45'
    rect(c, 0, 0, 704, 118, '#0f1413')
    if (direction)
      for (let i = 0; i < 2; i++) {
        const y = 59 + direction * (i - 0.5) * 32
        stroke(
          c,
          [
            [19, y + direction * 12],
            [54, y - direction * 12],
            [89, y + direction * 12],
          ],
          amber,
          10,
        )
      }
    text(c, level ? '2' : '1', 143, 57, 104, amber, 620, 74, EN)
    text(c, 'F', 203, 71, 51, amber, 650, 46, EN)
    rect(c, 255, 18, 2, 80, '#5a4d41')
    text(
      c,
      level ? (local ? '1・2 番線' : '3・4 番線') : '改 札 口',
      474,
      41,
      59,
      level ? line : '#abef99',
      720,
      414,
    )
    text(
      c,
      level ? (local ? 'Chūō–Sōbu Line  ·  Local' : 'Chūō Line  ·  Rapid') : 'Ticket gates',
      474,
      91,
      33,
      '#f0f2ec',
      560,
      406,
      EN,
    )
    for (let y = 0; y < 118; y += 4) rect(c, 0, y, 704, 1, '#100a0266')
    for (let x = 0; x < 704; x += 4) rect(c, x, 0, 1, 118, '#100a0244')
    map.needsUpdate = true
  }
  draw(1, 0)
  return { style, draw }
}
