import imageSrc from './album.webp?inline'
import album from './album.json'
import { random } from './kit.js'
import { print, text, vertical, circle, rect, stroke, gradient, EN } from './surface.js'

// Eight CC0 landscapes and railway photographs. See SOURCES.md for
// authorship. The lettering, notices and layouts are original for this scene.
let image
export async function loadAlbum() {
  image = new Image()
  image.src = imageSrc
  await image.decode()
}
const ivory = '#fffdf2',
  ink = '#1b2831'
export function photograph(c, id, x, y, w, h, ax = 0.5, ay = 0.5) {
  const [u, v, W, H] = album[id]
  const s = Math.max(w / (W - 2), h / (H - 2)),
    a = w / s,
    b = h / s
  c.drawImage(image, u + 1 + ax * (W - 2 - a), v + 1 + ay * (H - 2 - b), a, b, x, y, w, h)
}

function brush(c, x, y, size, ink = '#14855b') {
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  c.beginPath()
  c.moveTo(0, 11)
  c.quadraticCurveTo(0, 23, 14, 23)
  c.lineTo(24, 23)
  c.lineTo(24, 1)
  c.lineTo(42, 1)
  c.bezierCurveTo(51, 1, 51, 15, 42, 15)
  c.lineTo(35, 15)
  c.strokeStyle = ink
  c.lineWidth = 6.6
  c.stroke()
  stroke(
    c,
    [
      [36, 14],
      [50, 25],
    ],
    ink,
    6.4,
  )
  c.restore()
}

function footer(c, y, label, caption, bg = ivory, fg = '#18476d') {
  rect(c, 0, y, 448, 664 - y, bg)
  text(c, label, 201, y + 32, 24, fg, 720, 351)
  text(c, caption, 193, y + 68, 15, fg, 550, 328, EN)
  brush(c, 371, y + 28, 1.08)
  text(c, 'JR東日本', 397, y + 72, 11, fg, 742, 79)
}

function lanterns(c) {
  rect(c, 0, 0, 448, 664, gradient(c, 0, 612, '#9d151e', '#d3382c', '#e85729', '#f26d50'))
  text(c, '東京高円寺', 224, 54, 36, ivory, 744, 271)
  text(c, '阿 波 お ど り', 224, 133, 71, ivory, 780, 396)
  text(c, 'KŌENJI    AWA-ODORI', 224, 212, 20, ivory, 740, 352, EN)
  circle(c, 306, 438, 164, '#ffce76')
  stroke(
    c,
    [
      [-25, 247],
      [498, 379],
    ],
    '#261623',
    9,
  )
  for (const [i, x] of [26, 174, 293, 393, 482].entries()) {
    c.save()
    c.translate(x, 264 + x * 0.25)
    c.rotate(0.077 - 0.063 * i)
    c.scale(1.33 - i * 0.129, 1.33 - i * 0.129)
    rect(c, -34, -2, 68, 198, '#32111a')
    const g = c.createLinearGradient(-56, 0, 56, 0)
    for (const [f, p] of [
      [0, '#58121c'],
      [0.177, '#dd1c2a'],
      [0.546, '#ff7953'],
      [0.819, '#ec2720'],
      [1, '#58131b'],
    ])
      g.addColorStop(f, p)
    rect(c, -51, 12, 102, 169, g, 35)
    for (let n = 0; n < 20; n++) {
      const dx = Math.max(0, 4 - Math.min(n, 19 - n)) ** 2
      rect(c, -51 + dx, 21 + n * 7.806, 102 - dx * 2, 2, '#54203498')
    }
    vertical(c, '高円寺', 0, 31, 37, ivory, 43, 790)
    c.restore()
  }
  footer(c, 565, '踊れ、高円寺。', 'Tokyo  •  Kōenji  /  Summer', '#fff2ce', '#772623')
}
function travel(c, n) {
  if (n === 0) {
    photograph(c, 'fuji', 0, 0, 448, 664, 0.478)
    rect(c, 0, 0, 448, 664, gradient(c, 0, 664, '#09577b77', '#14345600', '#00193359'))
    text(c, '山梨県   本栖湖', 77, 39, 16, ivory, 657)
    vertical(c, '富士に会う', 378, 39, 51, ivory, 57, 519)
    text(c, '富士五湖', 120, 567, 45, ivory, 445, 209)
    text(c, 'FUJI  FIVE  LAKES', 117, 607, 19, ivory, 624, 196, EN)
    brush(c, 367, 605, 1.15, ivory)
  } else if (n === 1) {
    photograph(c, 'hanabi', 0, 0, 448, 664, 0.613, 0.5)
    rect(c, 0, 0, 448, 664, gradient(c, 0, 664, '#08062033', '#2315350a', '#16102ac3'))
    text(c, '花', 61, 69, 76, '#ffedbc', 402)
    text(c, '火', 61, 158, 76, '#ffedbc', 402)
    vertical(c, '夏の夜を走る', 123, 82, 24, '#ffeecc', 32, 500)
    text(c, '夏は、列車で。', 219, 502, 46, ivory, 641, 401)
    text(c, 'N I G H T    T R A I N S', 220, 550, 18, ivory, 572, 346, EN)
    text(c, '夏のおでかけは  公共交通機関で', 171, 617, 18, ivory, 600)
    brush(c, 372, 600, 1, ivory)
  } else if (n === 2) {
    rect(c, 0, 0, 448, 664, '#eae2c4')
    photograph(c, 'aki', 0, 0, 448, 467, 0.561)
    rect(c, 0, 0, 448, 467, gradient(c, 0, 467, '#2b280e36', '#7c321600', '#0d2d2638'))
    rect(c, 294, 0, 112, 246, '#f6f2e3ec')
    vertical(c, '蓼科高原', 349, 17, 40, '#4e3c25', 53, 659)
    text(c, '信 州', 67, 510, 26, '#904627', 785)
    text(c, '秋、深まる。', 192, 566, 45, '#462617', 621, 327)
    text(c, 'Nagano    /    Tateshina', 151, 620, 20, '#534328', 553, 255, EN)
    brush(c, 356, 602, 1.16, '#294b3b')
  } else if (n === 3) lanterns(c)
  else if (n === 4) {
    rect(c, 0, 0, 448, 664, '#fff3eb')
    photograph(c, 'sakura', 13, 126, 422, 456, 0.5, 0.36)
    text(c, 'さくら日和。', 204, 64, 62, '#99344f', 605, 381)
    text(c, '東 京', 371, 74, 18, '#99344f', 630)
    rect(c, 29, 151, 61, 218, '#943153e8')
    vertical(c, '春の東京散歩', 59, 160, 24, ivory, 33, 607)
    text(c, '世田谷   仙川の桜', 131, 621, 20, '#4e272f', 680)
    text(c, 'SETAGAYA', 286, 621, 15, '#4e272f', 594)
    brush(c, 362, 607, 1.11)
  } else if (n === 5) {
    photograph(c, 'sea', 0, 0, 448, 664, 0.535)
    rect(c, 0, 0, 448, 664, gradient(c, 0, 664, '#83422e3b', '#f7eae200', '#0c203472'))
    text(c, '湘 南', 224, 109, 90, ivory, 744, 267)
    text(c, '海に会いに行く。', 222, 201, 29, ivory, 582)
    text(c, 'E N O S H I M A', 224, 264, 15, ivory, 668, 243, EN)
    text(c, '旅 の 帰 り 道', 224, 571, 28, ivory, 539, 297)
    brush(c, 369, 605, 1.025, ivory)
  } else if (n === 6) {
    rect(c, 0, 0, 448, 664, '#135037')
    text(c, '中央線快速・青梅線', 223, 56, 34, '#f5d28e', 713)
    text(c, 'グリーン車', 223, 130, 66, '#fefbee', 790, 413)
    text(c, 'G R E E N     C A R', 221, 199, 22, '#f5d28e', 667, 386, EN)
    photograph(c, 'rapid', 0, 239, 448, 301, 0.776, 0.5)
    rect(c, 0, 532, 448, 8, '#f69337')
    footer(c, 565, 'いつもの電車に、くつろぎを。', 'Chūō Line    /    Ōme Line', '#f5f1dc', '#284c3d')
  } else if (n === 7) {
    photograph(c, 'e5', 0, 0, 448, 664, 0.689)
    rect(c, 0, 0, 448, 664, gradient(c, 0, 664, '#072621b6', '#07262100', '#031514b8'))
    text(c, '東 北 へ', 205, 93, 77, ivory, 520, 336)
    text(c, 'T O H O K U', 178, 170, 25, ivory, 634, 266, EN)
    rect(c, 38, 205, 138, 5, '#38cdc3')
    text(c, '東北新幹線', 129, 572, 34, ivory, 681)
    text(c, '東 京    仙 台    盛 岡    新 青 森', 177, 624, 17, ivory, 678, 325)
    brush(c, 365, 600, 1.15, ivory)
  } else {
    photograph(c, 'maru', 0, 0, 448, 664, 0.495)
    rect(c, 0, 0, 448, 664, gradient(c, 0, 664, '#0b193b61', '#0d1a2d00', '#1a13219f'))
    text(c, '東京駅', 221, 80, 68, '#fbeac0', 472)
    text(c, '丸の内を歩く。', 218, 166, 27, '#fbeac0', 521, 348)
    text(c, 'M A R U N O U C H I', 167, 609, 19, ivory, 572, 307, EN)
    brush(c, 360, 587, 1.096, ivory)
  }
}

function notice(c, n) {
  if (n === 9) {
    rect(c, 0, 0, 448, 664, '#e4eed8')
    rect(c, 0, 0, 448, 203, '#13804d')
    text(c, 'スマホで、', 208, 64, 54, ivory, 800, 372)
    text(c, 'スイスイ。', 219, 139, 54, ivory, 800, 372)
    circle(c, 229, 386, 155, '#93cd49')
    c.save()
    c.translate(222, 377)
    c.rotate(0.27)
    rect(c, -76, -153, 152, 305, '#253236', 23)
    rect(c, -68, -146, 136, 289, '#f8fff9', 18)
    rect(c, -24, -143, 48, 11, ink, 5)
    rect(c, -56, -99, 112, 69, '#43a745', 8)
    text(c, 'IC', -22, -66, 30, ivory, 754)
    text(c, '残高', 0, -3, 14, ink)
    text(c, '¥ 2,500', 0, 37, 28, ink, 736)
    rect(c, -45, 77, 90, 37, '#198553', 15)
    text(c, 'チャージ', 0, 95, 15, ivory, 689)
    c.restore()
    footer(c, 563, 'チャージも、定期券も。', 'Mobile IC  /  Travel by rail', ivory, '#267245')
  } else if (n === 10) {
    rect(c, 0, 0, 448, 664, '#155f8e')
    text(c, '並んでお待ちください', 222, 62, 39, ivory, 736, 403)
    text(c, 'Please line up on both sides of the door.', 222, 118, 19, '#ffffef', 612, 415, EN)
    rect(c, 15, 153, 418, 379, ivory, 14)
    rect(c, 31, 187, 386, 87, '#819096')
    rect(c, 132, 181, 184, 111, ivory)
    for (let t of [-1, 1]) {
      rect(c, 224 + t * 155 - 29, 201, 58, 49, '#1e3f50', 5)
      for (let i = 0; i < 3; i++) {
        const x = 224 + t * 143,
          y = 322 + i * 81
        circle(c, x, y, 32, '#155d99')
        circle(c, x, y - 1, 18, '#7ebbe4')
      }
    }
    stroke(
      c,
      [
        [224, 191],
        [224, 459],
      ],
      '#59a844',
      45,
    )
    stroke(
      c,
      [
        [157, 387],
        [224, 456],
        [291, 387],
      ],
      '#59a844',
      41,
    )
    text(c, '降りるお客さまが先です', 224, 571, 30, ivory, 703, 392)
    text(c, 'Let passengers off first.', 169, 622, 20, ivory, 500, 314, EN)
    brush(c, 364, 603, 0.99, ivory)
  } else {
    // Public-side rolling notice, after the 2024 gate photograph.
    photograph(c, 'rapid', 0, 0, 448, 247, 0.707, 0.39)
    rect(c, 0, 0, 448, 248, gradient(c, 0, 248, '#aee5ee6b', '#2c83a137'))
    rect(c, 0, 247, 448, 169, '#f2e93a')
    text(c, '落とす前に、', 129, 277, 36, ink, 774, 234)
    text(c, '耳もとチェック！', 184, 327, 37, ink, 804, 349)
    text(c, 'ワイヤレスイヤホン', 224, 384, 47, ink, 851, 416)
    const rand = random(677)
    rect(c, 0, 416, 448, 248, '#294253')
    for (let j = 0; j < 429; j++) {
      c.save()
      c.translate(rand() * 492 - 21, 437 + rand() * 262)
      c.rotate(rand() * 6.28)
      c.beginPath()
      c.moveTo(-13, -22)
      c.lineTo(21, -13)
      c.lineTo(16, 16)
      c.lineTo(-7, 21)
      c.lineTo(-22, 5)
      c.closePath()
      c.fillStyle = gradient(c, 24, 8, ['#adcbe5', '#74a4cb', '#7193b4', '#8eafc9'][j % 4], '#1c2d393f')
      c.fill()
      c.strokeStyle = '#202e3d'
      c.stroke()
      c.restore()
    }
    rect(c, 0, 417, 448, 8, '#233b49')
    c.save()
    c.translate(233, 510)
    c.rotate(-0.644)
    c.shadowBlur = 16
    c.shadowColor = '#0c1723'
    c.shadowOffsetY = 9
    const g = c.createLinearGradient(-26, 0, 21, 0)
    g.addColorStop(0, '#c2d6d8')
    g.addColorStop(0.6, '#fdfffc')
    g.addColorStop(1, '#bdd4d9')
    rect(c, -18, -3, 35, 112, g, 17)
    circle(c, 0, -5, 42, g)
    c.shadowBlur = 0
    c.shadowOffsetY = 0
    rect(c, -22, -28, 47, 22, '#202633', 11)
    circle(c, 4, 15, 5, '#212b34')
    c.restore()
    rect(c, 0, 612, 448, 52, '#152637')
    text(c, '足元・耳もとにご注意ください', 219, 638, 22, ivory, 650, 418)
  }
}

export function posters(number) {
  const n = number % 12
  return print(
    'Rail campaigns ' + n,
    448,
    664,
    (c, w, h) => {
      if (n < 9) travel(c, n)
      else notice(c, n)
      // A hint of the satin paper stock helps the blade lights read
      // separately from the displays behind anti-glare acrylic.
      const rand = random(817 + n)
      rect(c, 0, 0, w, h, gradient(c, w, h, '#fffaea0c', '#f8fffd18', '#15031700', '#3032200d'))
      for (let i = 0; i < 7107; i++)
        rect(c, rand() * w, rand() * h, 1 + rand(), 1, rand() > 0.5 ? '#ffffff1a' : '#09233119')
    },
    n === 11 ? -2.033 : 0.169,
  )
}
