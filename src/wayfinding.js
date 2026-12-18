import { R } from './kit.js'
import { print, rect, text, EN, stroke, gradient } from './surface.js'

export function directionBoard(label, en, arrow, color = '#ffcd16', ink = '#1f2324') {
  return print(
    'route ' + label + arrow + color + en,
    960,
    224,
    (c, w, h) => {
      rect(c, 0, 0, w, h, color)
      const reverse = arrow === 'right'
      let x = reverse ? 375 : 585
      c.save()
      c.translate(reverse ? 846 : 114, h / 2)
      rect(c, -85, -85, 170, 170, ink, 5)
      c.rotate({ left: -1, right: 1, up: 0, down: 2 }[arrow] * R)
      stroke(
        c,
        [
          [0, 61],
          [0, -55],
        ],
        color,
        16,
      )
      stroke(
        c,
        [
          [-54, 0],
          [0, -56],
          [54, 0],
        ],
        color,
        16,
      )
      c.restore()
      text(c, label, x, 77, 87, ink, 710, 680)
      text(c, en, x, 167, 44, ink, 555, 681, EN)
    },
    color === '#ffcd16' ? -0.83 : -0.95,
  )
}

export function lineBand(local, reverse) {
  const paper = local ? '#ffcf28' : '#cc3a26'
  const ink = local ? '#272726' : '#fff5e7'
  const label = local ? '中央・総武線' : '中央線（快速）'
  const english = local ? 'Chūō–Sōbu Line' : 'Chūō Line (Rapid)'
  const destinations = local
    ? [
        ['三鷹方面', 'for Mitaka'],
        ['新宿・千葉方面', 'for Shinjuku & Chiba'],
      ]
    : [
        ['三鷹・立川・高尾方面', 'for Mitaka, Tachikawa & Takao'],
        ['中野・新宿・東京方面', 'for Nakano, Shinjuku & Tokyo'],
      ]
  return print(
    'undercroft sign ' + local + reverse,
    1894,
    187,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, paper, local ? '#f7da34' : '#df3a21', paper))
      rect(c, 869, 0, 156, h, '#faf8e9')
      stroke(
        c,
        [
          [947, 164],
          [947, 28],
        ],
        '#262b2b',
        17,
      )
      stroke(
        c,
        [
          [891, 90],
          [947, 28],
          [1002, 90],
        ],
        '#262b2b',
        17,
      )
      for (const d of [-1, 1]) {
        const j = (reverse ? -d : d) > 0 ? 1 : 0
        const inward = (distance) => w * 0.5 + d * distance
        const badge = inward(730)
        text(c, (local ? 1 : 3) + j, inward(861), 99, 142, ink, 510, 106, EN)
        rect(c, badge - 49, 37, 98, 98, '#fffefa', 13)
        rect(c, badge - 41, 45, 82, 82, paper, 11)
        rect(c, badge - 32, 54, 64, 64, '#fffefd', 7)
        text(c, local ? 'JB' : 'JC', badge, 88, 38, '#272827', 800, 64, EN)
        text(c, label, inward(533), 61, 44, ink, 570, 265)
        text(c, english, inward(532), 118, 27, ink, 540, 258, EN)
        text(c, destinations[j][0], inward(239), 61, 39, ink, 508, 282)
        text(c, destinations[j][1], inward(238), 117, 24, ink, 535, 278, EN)
      }
    },
    -1.14,
  )
}
