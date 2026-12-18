import { print, text, rect, stroke, circle, EN } from './surface.js'

// Simplified central JR connections. Shared stations get one label and
// one interchange symbol, independent of bends in the lines.
export function routeMap() {
  return print(
    'fare map',
    1908,
    598,
    (c, w, h) => {
      c.scale(w / 1590, h / 498)
      const ink = '#202e38',
        paper = '#fafbf6',
        orange = '#eb6327',
        yellow = '#ebba26',
        green = '#83b13e',
        blue = '#079fbe',
        vermillion = '#c7332e'
      const line = (color, points, size = 9) => stroke(c, points, color, size)
      const label = (title, x, y, limit = 72, size = 17) => text(c, title, x, y, size, ink, 650, limit)
      const dot = (x, y, color, r = 5.65) => circle(c, x, y, r, paper, color, 3.1)
      const transfer = (x, y, x2 = x, y2 = y) => {
        line(
          ink,
          [
            [x, y],
            [x2, y2],
          ],
          17,
        )
        line(
          paper,
          [
            [x, y],
            [x2, y2],
          ],
          11.7,
        )
        for (const [a, b] of [
          [x, y],
          [x2, y2],
        ])
          circle(c, a, b, 8.5, paper, ink, 2.64)
      }
      const name = (title, x, y, below = false) => {
        c.save()
        c.translate(x + (below ? -3 : 3), y + (below ? 15 : -15))
        c.rotate(-1.067)
        text(
          c,
          title,
          0,
          0,
          18,
          title === '高円寺' ? vermillion : ink,
          700,
          78,
          undefined,
          below ? 'right' : 'left',
        )
        c.restore()
      }
      rect(c, 0, 0, 1590, 498, paper)
      rect(c, 0, 0, 1590, 54, '#263b42')
      text(c, '首都圏近郊路線図', 184, 25, 34, '#fff', 730)
      text(c, 'JR EAST     TOKYO AREA NETWORK', 588, 27, 22, '#fff', 650, 443, EN)
      text(c, '主要駅   /   Selected stations', 1401, 26, 20, '#f3faf9', 580, 336)
      for (const [x, code, title, color] of [
        [27, 'JC', '中央線 快速', orange],
        [208, 'JB', '中央・総武線 各駅停車', yellow],
        [487, 'JY', '山手線', green],
        [624, 'JK', '京浜東北線', blue],
      ]) {
        rect(c, x, 78, 39, 34, color, 4)
        text(c, code, x + 19, 95, 19, '#fff', 780, 32, EN)
        text(c, title, x + 49, 94, 19, ink, 680, 211, undefined, 'left')
      }

      const rapid = 226,
        local = 258,
        east = 1359
      const west = (i) => 38 + i * 42
      // Main interchange ring and the parallel stretch of the Keihin-Tohoku.
      line(green, [
        [921, 226],
        [921, 156],
        [962, 115],
        [1303, 115],
        [east, 171],
        [east, 365],
        [1315, 409],
        [968, 409],
        [921, 362],
        [921, 296],
        [959, 258],
        [921, 226],
      ])
      line(blue, [
        [1572, 109],
        [1438, 109],
        [1383, 164],
        [1383, 374],
        [1324, 433],
        [641, 433],
      ])
      line(orange, [
        [38, rapid],
        [1270, rapid],
        [1337, 293],
        [1337, 339],
      ])
      line(
        paper,
        [
          [west(12), local],
          [1573, local],
        ],
        17,
      )
      line(yellow, [
        [west(12), local],
        [1573, local],
      ])
      const westNames =
        '高尾 西八王子 八王子 豊田 日野 立川 国立 西国分寺 国分寺 武蔵小金井 東小金井 武蔵境 三鷹 吉祥寺 西荻窪 荻窪 阿佐ケ谷 高円寺 中野'.split(
          ' ',
        )
      for (const [i, title] of westNames.entries()) {
        const x = west(i)
        if (i >= 12) transfer(x, rapid, x, local)
        else dot(x, rapid, orange)
        name(title, x + (x === 921 ? 11 : 0), rapid)
      }
      for (const [x, title] of [
        [837, '東中野'],
        [879, '大久保'],
        [997, '千駄ケ谷'],
        [1035, '信濃町'],
        [1111, '市ケ谷'],
        [1149, '飯田橋'],
        [1187, '水道橋'],
        [1420, '浅草橋'],
        [1459, '両国'],
        [1498, '錦糸町'],
        [1537, '亀戸'],
      ]) {
        dot(x, local, yellow)
        name(title, x + (x === 997 ? 7 : 0), local, x < 1300)
      }
      for (const [x, title] of [
        [921, '新宿'],
        [1073, '四ツ谷'],
        [1225, '御茶ノ水'],
      ]) {
        transfer(x, rapid, x, local)
        name(title, x + (x === 921 ? 11 : 0), rapid)
      }
      transfer(959, local)
      name('代々木', 968, local, true)
      for (const [x, title] of [
        [965, '池袋'],
        [1032, '巣鴨'],
        [1099, '駒込'],
        [1165, '田端'],
        [1231, '西日暮里'],
        [1297, '日暮里'],
      ]) {
        dot(x, 115, green)
        label(title, x, 86, 62)
      }
      for (const [y, title] of [
        [172, '上野'],
        [207, '御徒町'],
        [258, '秋葉原'],
        [293, '神田'],
        [339, '東京'],
      ]) {
        transfer(y > 258 ? 1337 : east, y, 1383, y)
        label(title, y === 258 ? 1274 : y < 258 ? 1310 : 1423, y === 258 ? 292 : y, 55)
      }
      for (const [y, title] of [
        [323, '原宿'],
        [360, '渋谷'],
      ]) {
        dot(921, y, green)
        label(title, 885, y + 4)
      }
      for (const [x, title] of [
        [969, '恵比寿'],
        [1024, '目黒'],
        [1079, '五反田'],
        [1134, '大崎'],
        [1189, '品川'],
        [1244, '田町'],
        [1299, '浜松町'],
      ]) {
        if (x < 1189) dot(x, 409, green)
        else transfer(x, 409, x, 433)
        label(title, x + (x === 969 ? 9 : 0), x < 1189 ? 377 : 463, 48, 16)
      }
      for (const [x, title] of [
        [692, '横浜'],
        [769, '川崎'],
        [846, '蒲田'],
        [923, '大森'],
        [1000, '大井町'],
        [1452, '赤羽'],
        [1539, '大宮'],
      ]) {
        dot(x, x > 1400 ? 109 : 433, blue)
        label(title, x, x > 1400 ? 83 : 463)
      }

      // Separate the "you are here" pointer from the adjacent stations.
      const here = west(17)
      rect(c, here - 14, 212, 28, 60, vermillion, 14)
      for (const y of [rapid, local]) circle(c, here, y, 7.6, '#fff')
      line(
        vermillion,
        [
          [here, 270],
          [here, 309],
          [708, 353],
          [566, 353],
        ],
        3,
      )
      rect(c, 29, 314, 551, 142, '#e4e5dc', 12)
      rect(c, 29, 308, 551, 142, '#fff1da', 12)
      rect(c, 29, 308, 127, 142, vermillion, 9)
      text(c, '現在地', 92, 360, 29, '#fff', 770, 109)
      text(c, 'YOU ARE HERE', 92, 402, 14, '#fff', 720, 108, EN)
      text(c, '高円寺', 260, 354, 44, ink, 785)
      text(c, 'Kōenji', 257, 406, 28, ink, 670, 164, EN)
      for (const [code, no, x, color] of [
        ['JC', '07', 372, orange],
        ['JB', '06', 475, yellow],
      ]) {
        rect(c, x, 337, 79, 83, color, 9)
        rect(c, x + 6, 343, 67, 71, paper, 6)
        text(c, code, x + 39, 361, 20, ink, 710, 58, EN)
        text(c, no, x + 39, 393, 32, ink, 770, 58, EN)
      }
    },
    -0.76,
  )
}
