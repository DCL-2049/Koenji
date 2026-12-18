// Different face plates for the Shinkansen machines, VIEW ALTTE,
// short-distance tickets and IC recharge. Static displays with no input.
import { detail, steel, enamel, glow } from './kit.js'
import { rect, print, text, circle, stroke, EN, gradient } from './surface.js'
const ink = '#1e2a32',
  silver = steel(0xaaa9a3),
  recess = detail(0x161c1d),
  key = detail(0xe4dfce)
// From the passage toward the staffed gate. The pale reserved terminal
// just beyond the ATM shares its fascia with the two green machines.
const modules = [
  [0, 0.885],
  [0, 0.885],
  [1, 0.862],
  [0, 0.697],
  [2, 0.534],
  [3, 0.49],
  [3, 0.482],
  [4, 0.52],
  [4, 0.511],
  [4, 0.514],
]
const width = modules.reduce((n, [, w]) => n + w, 0)
const machines = modules.map(([kind, w], i) => ({
  kind,
  w,
  x: modules.slice(0, i).reduce((n, [, v]) => n + v, -width / 2) + w / 2,
}))
const [, , atm] = machines
const reserved = { x: (atm.x - atm.w / 2 - width / 2) / 2, w: atm.x - atm.w / 2 + width / 2 }
const fares = { x: (width / 2 + atm.x + atm.w / 2) / 2, w: width / 2 - atm.x - atm.w / 2 }
export const ticketBank = { width, machines, atm, reserved, fares, s: 55.761 }

const headers = ['指定席券売機', 'ビューアルッテ', 'きっぷ', 'チャージ専用', 'きっぷ・定期券']
const accent = ['#5c5495', '#176ea9', '#387744', '#bb2965', '#292820']
const names = ['Reserved seats', 'ATM', 'Tickets', 'Charge', 'Tickets  /  Passes']
export function servicePlaque(kind) {
  return print(
    'ticket plaque ' + kind,
    414,
    246,
    (c, w, h) => {
      const pale = kind === 0
      rect(c, 0, 0, w, h, gradient(c, w, h, pale ? '#b5b4cd' : accent[kind], pale ? '#918eb1' : accent[kind]))
      rect(c, 0, 100, w, 1, '#f3f4fb81')
      text(c, headers[kind], 207, 36, 42, 'white', 740, 382)
      text(c, names[kind], 207, 79, 21, '#eeedf6', 560, 350, EN)
      text(
        c,
        ['新幹線・特急列車', 'お引出し・お預入れ', '乗車券', '交通系 IC カード', '普通乗車券 ・ 定期券'][
          kind
        ],
        207,
        128,
        27,
        '#fff9f2',
        570,
        383,
      )
      rect(c, 3, 158, w - 6, 85, '#f6f7ef')
      text(
        c,
        kind === 1 ? 'VIEW  /  CASH CARD' : '交通系ICカード ・ クレジットカード',
        207,
        180,
        20,
        ink,
        630,
        361,
      )
      for (let i = 0; i < 6; i++) {
        const x = 27 + 61 * i
        const d = ['#133272', '#86b846', '#194d92', '#ed5038', '#357471', '#160f5b'][i]
        rect(c, x, 201, 52, 32, d, 4)
        rect(c, x + 2, 208, 49, 5, '#dad7bb77')
        text(c, ['IC', 'S', 'V', 'M', 'J', 'C'][i], x + 26, 218, 17, 'white', 740, 47, EN)
      }
    },
    -0.968,
  )
}
export function screenArt(kind) {
  const color = accent[kind]
  return print(
    'ticket terminal glass ' + kind,
    576,
    432,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#151d24')
      rect(c, 12, 13, w - 24, h - 26, gradient(c, 0, h, '#cfdbdb', '#f7f9ee', '#bbced0'))
      rect(c, 12, 13, w - 24, 58, color)
      text(c, headers[kind], 167, 41, 33, '#ffffff', 660, 285)
      text(c, names[kind], 417, 44, 20, '#eefffd', 550, 244, EN)
      text(c, kind === 3 ? 'カードを入れてください' : 'ご希望のボタンにふれてください', 283, 98, 24, ink, 720)
      if (kind === 0) {
        for (const [j, name] of [
          '新幹線',
          '在来線特急',
          '指定席',
          '自由席',
          '予約の受取',
          '乗車券',
        ].entries()) {
          const u = 26 + (j % 2) * 269,
            v = 128 + Math.floor(j / 2) * 70
          const hue = ['#397859', '#50889d', '#a892b5', '#487593', '#327593', '#ca6b5d'][j]
          rect(c, u, v, 250, 64, '#2f425d', 8)
          rect(c, u + 2, v + 2, 246, 55, gradient(c, 0, 56, hue + 'cc', hue), 6)
          text(c, name, u + 127, v + 30, 26, 'white', 710)
        }
      } else if (kind === 3) {
        rect(c, 134, 136, 304, 193, '#7aa73f', 19)
        rect(c, 137, 178, 298, 111, '#edf5e6')
        text(c, 'IC', 285, 232, 75, '#69a437', 810, 115, EN)
        stroke(
          c,
          [
            [80, 199],
            [52, 233],
            [80, 267],
          ],
          '#204637',
          11,
        )
        stroke(
          c,
          [
            [481, 199],
            [511, 233],
            [481, 267],
          ],
          '#204637',
          11,
        )
      } else {
        for (let i = 0; i < 12; i++) {
          const x = 23 + 134 * (i % 4),
            y = 133 + 72 * Math.floor(i / 4)
          rect(c, x, y, 124, 62, '#4a555b', 4)
          rect(c, x + 2, y + 1, 120, 56, '#fffdf3', 4)
          text(c, 150 + i * 20 + ' 円', x + 62, y + 30, 25, ink, 710)
        }
      }
      rect(c, 22, 355, 236, 53, '#17669e', 5)
      text(c, kind ? 'チャージ  Charge' : 'きっぷのお受取り', 140, 381, 21, '#fff', 620)
      text(c, 'English   中文   한국어', 414, 381, 22, '#204663', 650, 267)
      for (let j = 21; j < h - 15; j += 3) rect(c, 12, j, w - 24, 1, '#17292e23')
      c.transform(1, 0, -0.537, 1, 111, 0)
      rect(c, 97, 15, 119, 398, '#ffffff17')
    },
    -0.968,
  )
}
function tab(title) {
  return print(
    'slot ' + title,
    216,
    51,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#fffbea')
      text(c, title, w / 2, 22, 29, ink, 730, 204)
    },
    0.24,
  )
}
function notice() {
  return print(
    'kiosk notice',
    437,
    248,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#f9f6e9')
      text(c, '指定席券売機のご案内', 219, 37, 33, '#a53036', 680)
      text(c, 'きっぷのお受け取りができます', 219, 85, 23, '#b02c32', 720)
      for (const [i, word] of [
        'えきねっとで予約したきっぷ',
        'クレジットカードでご購入のきっぷ',
        'ご不明な場合は係員にお尋ねください',
      ].entries()) {
        circle(c, 35, 133 + i * 39, 7, '#ae302d')
        text(c, word, 60, 132 + i * 39, 19, ink, 620, 342, undefined, 'left')
      }
    },
    0.137,
  )
}

// Raised legends, bezel screws, shallow ticket lips and return trays.
export function ticketHardware(k, kind, index) {
  const cash = kind === 1
  if (index === 0) k.face(notice(), 0.254, 0.307, -0.573, 0.351, 0.214)
  if (kind < 2) k.face(servicePlaque(kind), 0, 1.658, -0.471, 0.571, 0.324)
  else {
    const hue = accent[kind]
    k.face(
      print(
        'local ticket fascia ' + kind,
        298,
        276,
        (c, w, h) => {
          rect(c, 0, 0, w, h, gradient(c, w, h, hue, hue, '#221612'))
          text(c, headers[kind], 149, 41, 53, 'white', 730, 269)
          text(c, names[kind], 149, 96, 32, '#ffffef', 630, 275, EN)
          text(c, ['車票', 'IC卡', '車票  ・  定期票'][kind - 2], 149, 145, 28, '#fafff5', 610)
          text(c, ['승차권', '충전', '승차권・정기권'][kind - 2], 149, 184, 26, '#f3faff', 610)
          rect(c, 0, 214, w, 6, '#bcbbc3')
          rect(c, 0, 222, w, 54, hue)
          text(
            c,
            kind === 3 ? 'ICカードをお入れください' : 'きっぷをお求めの方',
            149,
            245,
            18,
            '#fcffef',
            620,
            276,
          )
        },
        -0.512,
      ),
      0.006,
      1.655,
      -0.472,
      0.684,
      0.342,
    )
  }
  k.face(
    print(
      'Kiosk asset ' + index,
      116,
      69,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#e5e4cc')
        text(c, '高円寺駅', 58, 16, 16, ink, 640)
        text(c, ('00' + (index + 1)).slice(-3), 58, 45, 29, ink, 760, 108, EN)
      },
      0.105,
    ),
    -0.396,
    1.716,
    -0.474,
    0.076,
    0.049,
  )
  k.disc(silver, 0.387, 0.999, -0.606, 0.017)
  k.disc(recess, 0.387, 0.999, -0.607, 0.009)
  k.box(detail(0xc8c5b8), -0.004, 0.771, -0.647, 0.557, 0.375, 0.013, 0.006)
  for (const t of [-1, 1]) {
    for (const j of [-1, 1]) k.disc(recess, t * 0.264, 0.768 + j * 0.171, -0.655, 0.004, 'front', 7)
    const u = t < 0 ? -0.117 : 0.145
    k.face(
      tab(t < 0 ? (cash ? 'お札' : '紙幣') : cash ? 'カード' : 'カード・きっぷ'),
      u,
      0.898,
      -0.656,
      0.13,
      0.03,
    )
    k.box(recess, u, 0.834, -0.666, t < 0 ? 0.213 : 0.159, 0.019, 0.006)
    k.box(silver, u, 0.806, -0.671, t < 0 ? 0.214 : 0.153, 0.013, 0.036, 0.004)
    k.box(key, t * 0.224, 0.759, -0.658, 0.055, 0.028, 0.009, 0.004)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i <= j; i++)
        k.sphere(silver, t * 0.224 + 0.006 * (i - j * 0.5), 0.752 + j * 0.007, -0.664, 0.0019)
  }
  k.face(tab(cash ? '現 金' : 'きっぷ・おつり'), -0.027, 0.747, -0.656, 0.176, 0.037)
  k.box(recess, -0.026, 0.651, -0.694, 0.344, 0.061, 0.016, 0.006)
  k.box(glow(0xdfec89, 0.971), -0.026, 0.673, -0.704, 0.312, 0.004, 0.004)
  k.box(detail(0x606159), -0.028, 0.616, -0.708, 0.324, 0.009, 0.054, 0.002)
  k.face(
    print(
      'IC plate',
      160,
      100,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#226379')
        text(c, 'IC', 80, 45, 85, '#f7fffa', 770, 126, EN)
      },
      -0.836,
    ),
    0.16,
    1.007,
    -0.593,
    0.075,
    0.052,
    'top',
  )
  for (const [i, dx] of [-0.208, -0.156, -0.104, -0.052].entries()) {
    k.box(recess, dx, 0.977, -0.657, 0.043, 0.027, 0.071, 0.005)
    k.box(key, dx, 0.985, -0.656, 0.036, 0.027, 0.053, 0.005)
    for (let j = 0; j < i + 1; j++) k.sphere(detail(0x655f55), dx + 0.0055 * (j - 0.5 * i), 1, -0.667, 0.0018)
  }
  k.box(silver, -0.333, 0.732, -0.608, 0.154, 0.189, 0.011, 0.005)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++)
      k.disc(recess, -0.373 + 0.011 * i, 0.711 + 0.011 * j, -0.616, 0.0028, 'front', 7)
  if (cash) {
    const ad = print(
      'ATM operation',
      345,
      408,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#f9fbf6')
        text(c, 'VIEW  ALTTE', 173, 48, 40, '#155493', 820, 294, EN)
        for (const [j, name] of ['お引出し', 'お預入れ', '残高照会'].entries()) {
          rect(c, 9, 92 + j * 73, 327, 68, ['#174365', '#386349', '#323760'][j])
          text(c, name, 175, 125 + j * 73, 39, '#ffffff', 655, 266)
        }
        text(c, 'ビューカード', 134, 343, 27, ink, 620)
        text(c, '駅のATMで便利に', 134, 380, 21, ink, 610)
        circle(c, 286, 353, 35, '#c33448')
        text(c, '駅', 286, 351, 37, 'white', 720)
      },
      0.24,
    )
    k.face(ad, 0, 0.313, -0.601, 0.293, 0.337)
    k.box(detail(0x17426a), -0.199, 1.218, -0.546, 0.083, 0.339, 0.041)
  }
}
export function ticketCounter(k, aluminum) {
  // One continuous silver counter interrupts only at the ATM surround.
  for (const { x, w } of [ticketBank.reserved, ticketBank.fares]) {
    const span = w - 0.054
    k.box(aluminum, x, 0.539, -0.699, span, 0.049, 0.095, 0.01)
    k.box(detail(0x6c6c6a), x, 0.51, -0.616, span, 0.015, 0.114)
    k.box(aluminum, x, 0.096, -0.577, span, 0.166, 0.031)
    for (let j = 0; 0.377 + j * 0.899 < span - 0.027; j++)
      k.disc(silver, x - span / 2 + 0.377 + j * 0.899, 0.137, -0.595, 0.006)
  }
}
