import { EN, circle, gradient, print, rect, stroke, text, canvas, texture } from './surface.js'
import { finish, detail, steel } from './kit.js'

// The asymmetric title bars read from the platform edge toward the
// island. The track number belongs at the outer end on *both* faces.
export function titleBar(n, back) {
  const local = n < 3,
    left = Boolean(n % 2) !== back
  return print(
    'paired display ' + n + ' ' + back,
    1080,
    393,
    (c, w, h) => {
      const stripe = local ? '#e4bc2f' : '#c13e25'
      const names = local
        ? ['中央・総武線（各駅停車）', 'Chūō・Sōbu Line (Local)']
        : ['中央線（快速）', 'Chūō Line (Rapid)']
      const [label, en] = [
        null,
        ['三鷹                  方面', 'for Mitaka'],
        ['新宿 ・ 千葉方面', 'for Shinjuku & Chiba'],
        ['三鷹・立川・高尾方面', 'for Mitaka, Tachikawa & Takao'],
        ['中野・新宿・東京方面', 'for Nakano, Shinjuku & Tokyo'],
      ][n]
      const color = '#fffdf5'
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#38383a', '#313033', '#201f22'))
      rect(c, 0, 0, w, 149, gradient(c, w, 0, '#535456', '#47474a', '#555558'))
      rect(c, 0, 144, w, 9, '#29282c')
      const x = left ? 557 : 523
      rect(c, x - 30, 3, 60, 141, stripe)
      rect(c, x - 24, 9, 48, 48, '#fff', 3)
      text(c, local ? 'JB' : 'JC', x, 34, 32, '#21232a', 700, 44, EN)
      text(c, n, left ? 71 : 1009, 77, 128, color, 500, 110, EN)
      text(c, names[0], left ? 317 : 763, 44, 52, color, 700, 388)
      text(c, names[1], left ? 317 : 763, 100, 36, '#eeede8', 500, 370, EN)
      const dx = left ? 828 : 252
      text(c, label, dx, n === 2 ? 35 : 50, 45, color, 600, 444)
      text(c, en, dx, n === 2 ? 71 : 101, n === 2 ? 27 : 33, '#f7f7f7', 500, 442, EN)
      if (n === 2) {
        const x = dx + (left ? -188 : 188)
        circle(c, x, 114, 30, '#2568af')
        circle(c, x, 114, 21, 'white')
        text(c, 'T', x, 115, 35, '#1760ac', 750, 36, EN)
        text(c, '東西線   Tozai Line', dx + (left ? -17 : 17), 111, 29, 'white', 580, 277)
      }
      rect(c, 68, 171, 944, 202, '#100f14')
      rect(c, 81, 183, 918, 178, '#201f1f')
      for (const x of [19, w - 19])
        for (const y of [178, h - 24]) {
          circle(c, x, y, 6, '#181717')
          circle(c, x - 1, y - 1, 4, '#575455')
        }
    },
    0.097,
  )
}

// Small discrete LED matrix, including the double-height approach warning.
// Rasterize only when a destination, minute or door state has changed.
export function amberMatrix() {
  const c = canvas(1024, 196)
  const map = texture(c)
  const panel = finish({ map }, { unlit: true })()
  panel.mat.color.multiplyScalar(1.258)
  const paint = (rows, alert, local) => {
    rect(c, 0, 0, 1024, 196, '#1a1417')
    if (alert) {
      text(c, alert[0], 512, 78, 110, '#ff6c34', 650, 923)
      text(c, alert[1], 512, 157, 47, '#e79b32', 630, 734, EN)
    } else
      for (let j = 0; j < 2; j++) {
        const [name, time] = rows[j],
          y = 49 + j * 95
        rect(c, 14, y - 40, 226, 81, '#6f341d')
        text(c, local ? '各駅停車' : '快　速', 126, y, 67, '#ffb183', 550, 215)
        text(c, time, 395, y + 3, 92, '#ffd691', 540, 268, EN)
        text(c, name.length === 2 ? name[0] + '　' + name[1] : name, 673, y, 76, '#ffb371', 590, 236)
        text(c, local ? '10両' : '12両', 906, y, 71, '#9ce6ac', 520, 182)
      }
    for (let i = 0; i < 1024; i += 5) rect(c, i + 1, 0, 1.34, 196, '#070508b8')
    for (let i = 0; i < 196; i += 5) rect(c, 0, i + 1, 1024, 1.39, '#070508b8')
    map.needsUpdate = true
  }
  return { panel, paint }
}

export function installPair(k, s, right, boards, hang) {
  for (const t of [-1, 1]) {
    const n = t < 0 ? right - 1 : right
    const local = n < 3,
      w = local ? 1.645 : 1.921,
      h = w * 0.3638,
      x = t * (local ? 2.153 : 1.799),
      y = local ? 2.571 : 2.786,
      at = s
    const panel = boards[n].matrix.panel
    hang(k, x, at, y, w, h, titleBar(n, false), titleBar(n, true), 0.195, true)
    for (const face of [-1, 1])
      k.face(panel, x, y - h * 0.189, at + face * 0.121, w * 0.843, h * 0.449, face > 0 ? 'back' : 'front')
    for (const u of [-1, 1]) {
      const a = x + u * w * 0.375
      k.box(steel(0x47423a), a, 3.316, at, 0.057, 0.511, 0.063)
      for (const dy of [-0.212, 0.216]) k.box(detail(0x333139), a, 3.316 + dy, at, 0.094, 0.029, 0.11)
      k.box(detail(0x363533), a, 3.641, at, 0.069, 0.224, 0.072)
    }
  }
}

function down(c, x, y, col = '#191a19', dir = 1) {
  c.save()
  c.translate(x, y)
  c.scale(1, dir)
  stroke(
    c,
    [
      [0, -49],
      [0, 44],
    ],
    col,
    15,
  )
  stroke(
    c,
    [
      [-45, 3],
      [0, 48],
      [45, 3],
    ],
    col,
    15,
  )
  c.restore()
}
function person(c, x, y, dress) {
  const color = dress ? '#b92339' : '#255991'
  circle(c, x, y - 46, 12, color)
  rect(c, x - 17, y - 29, 34, 54, color, 6)
  if (dress) {
    c.fillStyle = color
    c.beginPath()
    c.moveTo(x - 26, y + 27)
    c.lineTo(x - 12, y - 25)
    c.lineTo(x + 12, y - 25)
    c.lineTo(x + 26, y + 27)
    c.fill()
  }
  for (const t of [-1, 1]) {
    stroke(
      c,
      [
        [x + t * 13, y - 21],
        [x + t * 23, y + 9],
      ],
      color,
      8,
    )
    rect(c, x + t * 9 - 5, y + 15, 10, 39, color, 2)
  }
}
export function crossPlatform() {
  return print(
    'local stairs wide',
    1536,
    260,
    (c, w, h) => {
      const ink = '#161917'
      rect(c, 0, 0, w, h, '#f1f0e9')
      rect(c, 0, 0, 358, 177, '#ffb713')
      down(c, 72, 85)
      text(c, '出口', 204, 51, 50, ink, 700, 163)
      text(c, 'Exit', 202, 116, 31, ink, 630, 99, EN)
      for (const x of [358, 961]) {
        rect(c, x, 0, 9, 180, ink)
        down(c, x + 78, 85)
      }
      rect(c, 524, 27, 27, 118, '#be3028')
      text(c, '4・3', 692, 69, 109, ink, 570, 246, EN)
      text(c, '中央線', 877, 54, 35, ink, 730)
      text(c, '（快速）', 876, 90, 30, ink, 740)
      text(c, 'Chūō Line (Rapid)', 838, 133, 24, ink, 600, 199, EN)
      person(c, 1157, 87, true)
      person(c, 1219, 87, false)
      stroke(
        c,
        [
          [1298, 84],
          [1313, 105],
          [1302, 132],
          [1275, 133],
          [1262, 117],
          [1262, 101],
          [1273, 87],
        ],
        '#1f4681',
        9,
      )
      circle(c, 1276, 40, 10, '#1f4681')
      stroke(
        c,
        [
          [1276, 54],
          [1284, 86],
          [1316, 86],
          [1332, 117],
          [1343, 115],
        ],
        '#1f4681',
        10,
      )
      text(c, '化粧室', 1436, 58, 54, ink, 650, 163)
      text(c, 'Restrooms', 1432, 116, 30, ink, 560, 163, EN)
      rect(c, 0, 174, w, 86, gradient(c, 0, h, '#414344', '#6c6b68'))
      rect(c, 748, 181, 4, 73, '#f6f6ef')
      for (let i = 0; i < 2; i++) {
        c.save()
        c.translate(229 + i * 779, 217)
        c.scale(0.53, 0.53)
        down(c, 0, 0, 'white', i ? 1 : -1)
        c.restore()
        text(c, i ? 'おり口' : 'のぼり口', 348 + i * 779, 216, 39, 'white', 600, 173)
        text(c, i ? 'Down' : 'Up', 484 + i * 779, 217, 26, '#efefec', 530, 102, EN)
      }
    },
    0.24,
  )
}
