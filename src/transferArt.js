// Hand-lettered transfer passage lightbox and the smaller station notices.
// Keep these in the same decal atlas as the route signs.
import { circle, gradient, print, rect, stroke, text, EN } from './surface.js'
import { random } from './kit.js'
import { LEAVE, PERIOD, services } from './service.js'
import { defaultRate, START_TIME } from './sky.js'
const ink = '#172f47',
  red = '#c92b23',
  blue = '#266eab'
export function lightbox() {
  return print(
    'estate agent on north wall',
    1240,
    424,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, w, 0, '#f1f5fc', '#eaf4ff', '#ecf5fe'))
      rect(c, 0, 0, 762, 125, '#d73130')
      text(c, '三井のリハウス', 374, 59, 94, 'white', 810, 697)
      text(c, '高円寺センター', 990, 64, 54, ink, 740, 370)
      text(c, 'この街と、暮らそう。', 389, 220, 64, '#194066', 700, 687)
      rect(c, 0, 322, w, 102, '#e4effb')
      rect(c, 38, 343, 265, 61, '#256578', 6)
      text(c, '高円寺駅 北口', 171, 373, 35, 'white', 620, 233)
      text(c, '不動産の売却・購入・お住みかえのご相談', 731, 373, 35, '#10355d', 650, 792)
      const rng = random(3115)
      for (let i = 0; i < 9; i++) {
        const x = 776 + i * 52,
          v = 201 + 66 * rng()
        rect(c, x, v, 48, 316 - v, '#ccdddf')
        for (let z = v + 11; z < 303; z += 23) rect(c, x + 7, z, 34, 11, '#ebf4fa')
      }
      for (let i = 0; i < 4; i++) {
        const x = 794 + i * 105,
          y = 246 + (i % 2) * 23
        rect(c, x, y, 97, 324 - y, '#c3ced6')
        stroke(
          c,
          [
            [x - 6, y + 2],
            [x + 47, y - 36],
            [x + 102, y + 2],
          ],
          i % 2 ? '#658f95' : '#b7625c',
          9,
        )
        for (let j = 0; j < 3; j++) rect(c, x + 8 + j * 27, y + 11, 18, 31, '#f8f6ee')
      }
      for (let i = 0; i < 14; i++) circle(c, 774 + i * 33, 313, 8 + 10 * rng(), i % 2 ? '#90bca1' : '#79aaa6')
    },
    -2.35,
  )
}
export function lineStrip(local) {
  return print(
    'transfer wall number ' + local,
    245,
    848,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#222636')
      for (const u of [0, 228]) rect(c, u, 0, 17, h, local ? '#edc011' : '#d93924')
      for (let i = 0; i < 2; i++) {
        const y = 297 + i * 238
        circle(c, 122, y, 88, null, '#f3f6ed', 8)
        text(c, (local ? 1 : 3) + i, 122, y + 6, 133, '#f3f6ed', 650, 155, EN)
      }
    },
    0.14,
  )
}
export function guidanceNote(local, side) {
  return print(
    'transfer notice ' + local + side,
    322,
    471,
    (c, w, h) => {
      const lime = side < 0
      const base = lime ? '#268857' : '#175692',
        accent = lime ? '#d4ed43' : '#ffe268'
      rect(c, 0, 0, w, h, '#fcf9ea')
      rect(c, 8, 10, w - 16, 106, base)
      text(c, lime ? 'ながら歩き' : 'お客さまへ', 161, 35, 33, 'white', 765, 268)
      text(c, lime ? 'やめましょう' : 'お知らせ', 161, 83, 44, accent, 780, 278)
      if (lime) {
        circle(c, 162, 238, 104, '#fff8df', '#db4137', 12)
        c.save()
        c.translate(160, 237)
        c.rotate(0.25)
        rect(c, -39, -72, 78, 144, base, 12)
        rect(c, -31, -59, 62, 105, '#c5e4d4', 6)
        circle(c, 0, 60, 7, 'white')
        c.restore()
        stroke(
          c,
          [
            [90, 165],
            [234, 310],
          ],
          '#db4137',
          13,
        )
        text(c, '駅構内での歩きスマホは', 161, 368, 24, ink, 650, 280)
        text(c, '大変危険です。', 161, 404, 26, ink, 640, 280)
      } else {
        text(c, '土曜・休日の中央線快速は', 161, 152, 25, ink, 670, 291)
        text(c, '高円寺駅を通過します', 161, 194, 30, red, 720, 285)
        rect(c, 20, 236, 281, 70, '#edc226', 6)
        text(c, '1・2　各駅停車', 161, 269, 35, ink, 760, 262)
        text(c, '中央・総武線をご利用ください', 161, 339, 21, ink, 550, 289)
        text(c, 'Use local trains on weekends', 161, 379, 17, blue, 620, 282, EN)
        text(c, 'and national holidays.', 161, 403, 17, blue, 620, 282, EN)
      }
      rect(c, 0, 425, w, 46, base)
      text(c, 'JR    高円寺駅', 229, 447, 21, 'white', 650, 142)
    },
    0.244,
  )
}
export function standby() {
  return print(
    'folded weekend barrier',
    202,
    355,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#fff5da')
      text(c, '土曜・休日', 101, 40, 33, red, 790, 183)
      text(c, '中央線快速', 101, 91, 31, ink, 730, 182)
      text(c, '通過', 101, 150, 55, red, 760, 166)
      circle(c, 101, 256, 62, '#d33025')
      rect(c, 55, 245, 92, 22, 'white')
      text(c, '高円寺駅', 101, 338, 19, ink, 705, 152)
    },
    0.12,
  )
}
export function timetable(local) {
  return print(
    'platform timetable ' + local,
    920,
    738,
    (c, w, h) => {
      const tone = local ? '#ecbd1a' : '#d8401c'
      rect(c, 0, 0, w, h, '#f8f9f5')
      rect(c, 0, 0, w, 91, '#253340')
      text(c, '高円寺駅', 141, 42, 52, 'white', 740, 228)
      text(c, '時刻表    Timetable', 425, 48, 38, 'white', 600, 319)
      text(c, '平日  Weekdays', 773, 45, 33, 'white', 550, 253)
      // Paper timetables sample the same stopping services as the LED board,
      // at the default game clock rate. Expresses run through without a call.
      for (let j = 0; j < 2; j++) {
        const x = 10 + j * 452
        rect(c, x, 98, 444, 63, tone)
        text(c, (local ? 1 : 3) + j, x + 31, 128, 48, local ? ink : 'white', 720, 53, EN)
        text(
          c,
          (local ? ['三鷹方面', '新宿・千葉方面'] : ['立川・高尾方面', '新宿・東京方面'])[j],
          x + 247,
          128,
          33,
          local ? ink : 'white',
          770,
          347,
        )
        const train = services.find((a) => a.platform === (local ? 1 : 3) + j)
        const interval = (defaultRate * PERIOD) / 60
        const phases = train.runs
          .filter((run) => !run.express)
          .map((run) => (START_TIME + ((run.start + LEAVE) * defaultRate) / 60) % interval)
          .sort((a, b) => a - b)
        for (let i = 0; i < 21; i++) {
          const y = 165 + i * 25
          rect(c, x, y, 444, 25, i % 2 ? '#d8e7ea' : '#fffefa')
          rect(c, x, y, 48, 24, '#31526d')
          text(c, (i + 4) % 24, x + 24, y + 13, 21, 'white', 666, 42, EN)
          let a = 0
          const hour = (i + 4) * 60
          for (let t = Math.floor(hour / interval) * interval - hour; t < 60; t += interval)
            for (const m of phases) {
              if (a >= 15 || t + m < 0 || t + m >= 60) continue
              text(
                c,
                ('0' + Math.floor(t + m)).slice(-2),
                x + 65 + 26 * a++,
                y + 13,
                17,
                !local && j === 0 && m === phases[1] ? red : ink,
                560,
                26,
                EN,
              )
            }
        }
      }
      text(
        c,
        local ? '中央・総武線 各駅停車   Chūō–Sōbu Line (Local)' : '土曜・休日は中央線快速電車が通過します。',
        459,
        711,
        22,
        ink,
        700,
        869,
      )
    },
    0.31,
  )
}
