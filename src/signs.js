import { Kit, rgb, PI, R, detail, steel, paint, enamel, glow, polish, finish } from './kit.js'
import { print, text, vertical, gradient, rect, stroke, circle, EN, canvas, texture } from './surface.js'
import { diagram } from './stationMap.js'
import { amberMatrix, installPair, crossPlatform } from './pairedDisplays.js'
import { exitSignAt, wellsAt, limits, columnsAt } from './layout.js'
import { LEAVE, PERIOD } from './service.js'
import { START_TIME, defaultRate } from './sky.js'

const ivory = '#fffef9',
  ink = '#191d20',
  orange = '#eb662c'
function code(c, x, y, size, n, local = false) {
  const a = size / 2
  rect(c, x - a, y - a, size, size, local ? '#e8b932' : orange, size * 0.1)
  rect(c, x - a * 0.84, y - a * 0.84, size * 0.84, size * 0.84, ivory, size * 0.045)
  text(c, local ? 'JB' : 'JC', x, y - a * 0.39, size * 0.26, ink, 600, 0, EN)
  text(c, local ? '0' + (13 - Number(n)) : n, x, y + a * 0.28, size * 0.43, ink, 700, 0, EN)
}

export function stationName(reverse = false, local = false) {
  return print(
    'station' + local + reverse,
    1536,
    472,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#e6e7e8', '#ffffff', '#f5f5f3', '#e9eae9'))
      code(c, 385, 112, 133, '07', local)
      c.save()
      c.scale(1.073, 1)
      text(c, '高 円 寺', 768 / 1.073, 93, 135, '#0d1011', 530, 556)
      c.restore()
      text(c, 'こうえんじ', 768, 196, 49, ink, 450)
      text(c, '高円寺', 1158, 80, 26, '#656367', 400)
      text(c, '고엔지', 1158, 114, 24, '#656367', 400)
      c.fillStyle = '#479d41'
      c.beginPath()
      const top = 242,
        btm = 315
      const arrow = [
        [0, top],
        [1441, top],
        [1527, (top + btm) / 2],
        [1441, btm],
        [0, btm],
      ]
      for (const [x, y] of arrow) c.lineTo(reverse ? w - x : x, y)
      c.fill()
      rect(c, 727, top, 82, btm - top, local ? '#edbd2b' : '#ee6831')
      text(c, 'Kōenji', w / 2, 385, 83, ink, 650, 365, EN)
      for (const [side, kana, romaji, n] of [
        [-1, 'なかの', 'Nakano', '06'],
        [1, 'あさがや', 'Asagaya', '08'],
      ]) {
        const dir = reverse ? -side : side
        const x = 768 + dir * 469
        code(c, 768 + dir * 659, 386, 93, n, local)
        text(c, kana, x, 359, 46, ink, 540)
        text(c, romaji, x, 419, 42, ink, 450, 0, EN)
      }
      for (const x of [16, w - 16]) for (const y of [16, h - 16]) circle(c, x, y, 3, '#aaa9a5')
    },
    -1.026,
  )
}

export function hazard() {
  return print('hazard', 512, 180, (c, w, h) => {
    rect(c, 0, 0, w, h, '#e5e2d1')
    for (let i = -2; i < 7; i++)
      stroke(
        c,
        [
          [i * 114, h + 38],
          [i * 114 + 197, -38],
        ],
        '#b52429',
        39,
      )
    rect(c, 0, h - 6, w, 6, '#948d82')
  })
}

export function columnName(local = false) {
  return print(
    'column' + local,
    196,
    1120,
    (c, w, h) => {
      rect(c, 0, 0, w, h, ivory)
      rect(c, 0, 0, w, 18, local ? '#e6bd23' : '#ef6324')
      vertical(c, 'こうえんじ', 98, 38, 118, '#192335', 136, 700)
      code(c, 98, 806, 138, '07', local)
      text(c, 'Kōenji', 98, 930, 53, ink, 680, 169, EN)
      text(c, '高円寺', 98, 1002, 39, ink, 560)
      text(c, '고엔지', 98, 1060, 33, ink, 440)
    },
    0.085,
  )
}

export function wayfinding(n) {
  const lines = {
    1: ['中央・総武線', '三鷹方面', 'for Mitaka'],
    2: ['中央・総武線', '新宿・千葉方面', 'for Shinjuku & Chiba'],
    3: ['中央線（快速）', '三鷹・立川・高尾方面', 'for Mitaka, Tachikawa & Takao'],
    4: ['中央線（快速）', '中野・新宿・東京方面', 'for Nakano, Shinjuku & Tokyo'],
  }
  return print(
    'platform' + n,
    768,
    224,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#f3f1e8')
      rect(c, 0, 0, w, 15, n < 3 ? '#eac635' : '#e15e2c')
      rect(c, 0, 0, 211, h, '#141519')
      text(c, n, 106, 122, 205, '#f9f8f5', 700, 0, EN)
      text(c, lines[n][0], 482, 53, 37, ink, 500)
      text(c, lines[n][1], 482, 117, 60, ink, 700, 516)
      text(c, lines[n][2], 482, 182, 32, ink, 450, 506, EN)
    },
    -0.85,
  )
}

// A separate texture per platform keeps the atlas of static signs untouched.
export function timeLabel(minutes) {
  const value = ((Math.floor(minutes) % 1440) + 1440) % 1440
  const pair = (a) => String(a).padStart(2, '0')
  return pair(Math.floor(value / 60)) + ':' + pair(value % 60)
}

function ledBoard(n) {
  const local = n <= 2
  const matrix = amberMatrix()
  const w = 1536,
    h = 444,
    c = canvas(w, h)
  const map = texture(c)
  const panel = finish({ map }, { unlit: true })()
  panel.mat.name = 'Departure display ' + n
  matrix.panel.mat.name = 'Platform matrix ' + n
  panel.mat.color.multiplyScalar(1.77)
  const labels = {
    arriving: ['電車がまいります', 'TRAIN APPROACHING'],
    passing: ['電車が通過します', 'TRAIN PASSING'],
    closing: ['ドアが閉まります', 'DOORS CLOSING'],
    chime: ['まもなく発車します', 'DEPARTING SOON'],
  }
  let previous
  function update(state, minute, rate) {
    const { t, run, phase, line } = state
    const alert = t >= 0 && t < LEAVE && (!run.express || t <= 14) ? labels[phase] : null
    const events = []
    const since = state.start + t
    const base = Math.floor(since / PERIOD) * PERIOD
    for (const period of [base, base + PERIOD])
      for (const next of line.runs) {
        if (next.express) continue
        const seconds = period + next.start + LEAVE - since
        if (seconds <= 0) continue
        const stamp = minute + (seconds * rate) / 60
        events.push([next.destination[0], timeLabel(stamp)])
      }
    const rows = events.slice(0, 2)
    // The time of the opening frame keeps the original board artwork.
    if (n === 3 && minute >= START_TIME && minute < START_TIME + 11 && since < 23) {
      rows.splice(0, 2, ['高尾', '17:26'], ['青梅', '17:32'])
    }
    const key = (alert ? phase : 'schedule') + rows.join()
    if (key === previous) return
    previous = key
    // The two formats share a timetable. The concourse bank uses the
    // full-width layout for both lines, even on the local platforms.
    matrix.paint(rows, alert, local)
    rect(c, 0, 0, w, h, '#11131b')
    rect(c, 0, 0, w, 99, '#292b2c')
    rect(c, 181, 14, 14, 76, local ? '#f4c92b' : '#e25e25')
    text(c, n, 117, 63, 68, ivory, 800, 0, EN)
    text(
      c,
      [
        '',
        '中央・総武線　三鷹方面',
        '中央・総武線　新宿・千葉方面',
        '中央線（快速）　三鷹・立川・高尾方面',
        '中央線（快速）　中野・新宿・東京方面',
      ][n],
      514,
      54,
      51,
      ivory,
      750,
      675,
    )
    text(c, 'つぎの電車   NEXT TRAINS', 1215, 58, 40, ivory, 750, 567)
    for (let row = 0; row < 2; row++) {
      const y = 106 + row * 161
      const light = row ? '#ffb055' : '#ffbd62'
      rect(c, 16, y, w - 32, 148, '#080b0f')
      if (alert && row === 1) {
        const color = phase === 'passing' ? '#ff5240' : '#ffab4d'
        text(c, alert[0], 410, y + 66, 81, color, 700, 720)
        text(c, alert[1], 1140, y + 75, 64, color, 740, 676, EN)
      } else {
        const [station, departure] = rows[row]
        rect(c, 29, y + 13, 277, 119, local ? '#f0c452' : row ? '#ef8433' : '#ec7830', 3)
        text(c, local ? '各駅停車' : '快 速', 167, y + 64, local ? 64 : 86, '#161113', 750, 260)
        text(c, departure, 521, y + 81, 119, light, 700, 386, EN)
        text(
          c,
          station.length === 2 ? station[0] + '　' + station[1] : station,
          955,
          y + 65,
          102,
          light,
          680,
          398,
        )
        text(c, local ? '10 両' : '12 両', 1358, y + 71, 87, '#82ff89', 700, 230)
      }
      c.fillStyle = 'rgba(0,0,0,.42)'
      for (let x = 17; x < w; x += 6) c.fillRect(x, y, 1.25, 148)
      for (let j = y; j < y + 148; j += 6) c.fillRect(15, j, w - 30, 1.25)
    }
    map.needsUpdate = true
  }
  return { panel, update, matrix }
}

export function exitSign() {
  return print(
    'exit',
    1080,
    268,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#ffce18')
      rect(c, 21, 24, 188, 188, ink, 3)
      stroke(
        c,
        [
          [115, 54],
          [115, 177],
        ],
        '#ffce18',
        18,
      )
      stroke(
        c,
        [
          [61, 126],
          [115, 180],
          [169, 126],
        ],
        '#ffce18',
        18,
      )
      text(c, '出口', 384, 97, 132, ink, 800)
      text(c, 'Exit', 384, 212, 44, ink, 700, 0, EN)
      text(c, '北口・南口', 790, 107, 71, ink, 650)
      text(c, 'North & South Gates', 790, 203, 37, ink, 600, 0, EN)
    },
    -0.66,
  )
}

// All signs are double sided, including the neighbors as seen from the other end.
export function hang(k, x, s, y, w, h, front, back = front, depth = 0.13, dark = false) {
  const frame = dark ? paint(0x1c2026) : enamel(0x646669)
  const offset = depth / 2
  k.box(frame, x, y, s, w + 0.055, h + 0.058, depth - 0.026, 0.012)
  k.box(detail(dark ? 0x0f1117 : 0x343839), x, y, s, w + 0.02, h + 0.025, depth + 0.007)
  k.face(front, x, y, s - offset - 0.018, w, h)
  k.face(back, x, y, s + offset + 0.018, w, h, 'back')
  for (const t of [-1, 1]) {
    const u = x + t * w * 0.375,
      base = y + h / 2 + 0.03
    k.box(steel(0x7a7973), u, (base + 3.79) / 2, s, 0.034, 3.79 - base, 0.052)
    k.box(detail(0x424546), u, base + 0.02, s, 0.092, 0.057, depth)
    k.box(detail(0x5a5751), u, 3.742, s, 0.163, 0.034, 0.22)
    for (const end of [-1, 1]) {
      k.box(frame, x + t * (w / 2 + 0.026), y + end * (h / 2 - 0.057), s, 0.012, 0.042, depth + 0.015)
    }
  }
}

let clockFace
function paintClock(minute) {
  const { c, map } = clockFace
  const hour = minute / 60,
    m = minute % 60,
    sec = (minute % 1) * 60
  c.save()
  if (!clockFace.base) {
    rect(c, 0, 0, 512, 512, '#a6d6a7')
    c.translate(256, 256)
    for (let i = 0; i < 60; i++) {
      const t = (i * PI) / 30
      if (i % 5 === 0)
        text(c, i === 0 ? 12 : i / 5, Math.sin(t) * 189, -Math.cos(t) * 189 + 3, 38, '#142722', 650, 0, EN)
      c.rotate(t)
      rect(c, i % 5 ? -2 : -4, -238, i % 5 ? 4 : 8, i % 5 ? 10 : 19, '#142722')
      c.rotate(-t)
    }
    text(c, 'K O E N J I', 0, -93, 13, '#25433c', 700, 0, EN)
    const dial = canvas(512)
    dial.drawImage(c.canvas, 0, 0)
    clockFace.base = dial.canvas
  } else {
    c.drawImage(clockFace.base, 0, 0)
    c.translate(256, 256)
  }
  for (const [a, len, thick, color] of [
    [(hour * PI) / 6, 128, 18, '#122322'],
    [(m * PI) / 30, 180, 12, '#122322'],
    [(sec * PI) / 30, 204, 4, '#533834'],
  ]) {
    c.rotate(a)
    rect(c, -thick / 2, -len, thick, len + 23, color)
    c.rotate(-a)
  }
  circle(c, 0, 0, 14, '#192322')
  circle(c, 0, 0, 5, '#938f63')
  c.restore()
  map.needsUpdate = true
}
export function clock(k, x, s, y, mounted = false) {
  if (!clockFace) {
    const c = canvas(512),
      map = texture(c)
    const face = finish({ map }, { unlit: true })(0xd9d9d9)
    clockFace = { c, map, face }
    paintClock(START_TIME)
  }
  const face = mounted
    ? { ...clockFace.face, color: rgb(0xffc8f0).clone().multiplyScalar(1.42) }
    : clockFace.face
  k.pipe(paint(0x222329), [x, y, s - 0.068], [x, y, s + 0.068], 0.318, 48)
  if (!mounted) k.box(steel(0x64605c), x, (y + 4) * 0.5, s, 0.055, 4 - y, 0.065)
  for (const sign of [-1, 1]) {
    if (mounted && sign < 0) continue
    const side = sign < 0 ? 'front' : 'back'
    k.ring(enamel(0x454740), x, y, s + sign * 0.07, 0.298, 0.017, side, 48)
    k.disc(face, x, y, s + sign * 0.071, 0.285, side, 64)
    k.ring(polish(0x777473), x, y, s + sign * 0.072, 0.288, 0.004, side, 48)
  }
}

function lineGuide(reverse, local) {
  const dark = '#19282b',
    green = '#227348'
  return print(
    'island guide' + local + reverse,
    1360,
    734,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#f2f2eb')
      rect(c, 0, 0, w, 111, dark)
      rect(c, 0, 0, 19, 111, local ? '#ecca33' : orange)
      text(c, local ? '中央・総武線' : '中央線', 140, 47, local ? 38 : 60, ivory, 690)
      text(c, local ? 'Chūō–Sōbu Line' : 'Chūō Line', 392, 57, 46, ivory, 550, 284, EN)
      text(c, 'のりば案内', 968, 49, 42, ivory, 640)
      text(c, 'Platform guide', 1208, 56, 29, ivory, 550, 236, EN)
      const dx = reverse ? -1 : 1
      for (const [dir, n, name, en] of [
        [-1, '06', '中野', 'Nakano'],
        [0, '07', '高円寺', 'Kōenji'],
        [1, '08', '阿佐ケ谷', 'Asagaya'],
      ]) {
        const x = w / 2 + dir * dx * 432
        if (!dir) {
          rect(c, x - 185, 131, 370, 283, '#deebe1', 9)
          rect(c, x - 104, 127, 208, 34, green, 8)
          text(c, '現在地  You are here', x, 142, 18, ivory, 650, 183)
        }
        text(c, name, x, 203, dir ? 49 : 63, dir ? dark : green, 730, 305)
        text(c, en, x, 265, 29, dark, 600, 279, EN)
      }
      rect(c, 84, 337, 1192, 24, local ? '#ecca33' : orange)
      for (const t of [-1, 1]) {
        stroke(
          c,
          [
            [680 + t * 567, 310],
            [680 + t * 606, 349],
            [680 + t * 567, 388],
          ],
          orange,
          20,
        )
      }
      for (let i = -1; i <= 1; i++) code(c, 680 + i * dx * 432, 349, i ? 87 : 105, '0' + (7 + i), local)
      for (const t of [-1, 1]) {
        const x = t * dx < 0 ? 43 : 692
        rect(c, x, 442, 624, 151, '#dfdfd8', 4)
        rect(c, x, 442, 148, 151, dark)
        rect(c, x + 148, 442, 476, 10, local ? '#ecca33' : orange)
        text(c, local ? (t < 0 ? '1' : '2') : t < 0 ? '3' : '4', x + 74, 526, 122, ivory, 700, 97, EN)
        text(
          c,
          local ? (t < 0 ? '三鷹方面' : '新宿・千葉方面') : t < 0 ? '立川・高尾方面' : '新宿・東京方面',
          x + 387,
          496,
          47,
          dark,
          690,
          431,
        )
        text(
          c,
          local
            ? t < 0
              ? 'for Mitaka'
              : 'for Shinjuku & Chiba'
            : t < 0
              ? 'for Tachikawa & Takao'
              : 'for Shinjuku & Tokyo',
          x + 388,
          557,
          31,
          dark,
          540,
          434,
          EN,
        )
      }
      rect(c, 43, 620, 1273, 81, '#f0c530')
      text(c, '出口', 124, 652, 43, dark, 740)
      text(c, 'Exit', 237, 662, 32, dark, 700, 96, EN)
      text(c, '北口・南口', 682, 654, 39, dark, 720)
      text(c, 'North & South Gates', 1115, 662, 31, dark, 620, 353, EN)
    },
    0.15,
  )
}

function guideCases(k, surface, walk, local) {
  const pane = finish(
    {
      color: 0x75949a,
      transparent: true,
      roughness: 0.173,
      metalness: 0.466,
      envMapIntensity: 2.71,
      opacity: 0.119,
      depthWrite: false,
    },
    { casts: false, receives: false },
  )()
  pane.mat.userData.pane = 'guide'
  const edge = steel(0x827d72)
  for (const s of [-30.64, local ? 83.05 : -0.741, 133.612]) {
    walk.block('station guide', 0, s, 0.38, 2.41)
    k.at(0, 0, s, R, () => {
      for (const t of [-1, 1]) {
        const x = t * 1.075
        surface.contact(k, x, 0, 0.31, 0.439)
        k.box(surface.wall(0xaca79b), x, 0.034, 0, 0.304, 0.068, 0.459, 0.012)
        k.box(edge, x, 0.089, 0, 0.192, 0.051, 0.376, 0.008)
        k.box(surface.shell(0xb6afa0), x, 0.517, 0, 0.089, 0.895, 0.142, 0.006)
        for (const side of [-1, 1]) k.pipe(edge, [x, 0.098, side * 0.133], [x, 0.142, side * 0.133], 0.024, 6)
      }
      k.box(surface.shell(0x827e72), 0, 1.427, 0, 2.424, 1.342, 0.196, 0.022)
      k.box(edge, 0, 2.121, 0, 2.457, 0.063, 0.273, 0.011)
      k.box(edge, 0, 0.754, 0, 2.437, 0.042, 0.212, 0.007)
      for (const t of [-1, 1]) {
        const face = t < 0 ? 'front' : 'back'
        k.box(detail(0x262a29), 0, 1.427, t * 0.095, 2.34, 1.268, 0.013)
        const guide = Math.abs(s - (local ? 83.05 : -0.741)) < 0.1
        const paper = { ...(guide ? diagram() : lineGuide(t > 0, local)), color: t > 0 ? 0xffffff : 0xc4c3bf }
        k.face(paper, 0, 1.427, 0.112 * t, 2.297, 1.238, face)
        k.face(pane, 0, 1.427, 0.122 * t, 2.321, 1.247, face)
        k.box(glow(0xfff5df, 1.74), 0, 2.078, t * 0.11, 2.32, 0.014, 0.025)
        for (const x of [-1.186, 1.186])
          for (const y of [0.857, 1.42, 2.011]) {
            k.disc(edge, x, y, t * 0.101, 0.009, face, 10)
          }
      }
    })
  }
}

// Keep a separate direction board over each lane, but share each double-
// sided station name across the island. Stagger them for clear sightlines.
export function signsFor(local) {
  // Half-bays are the natural fixing points. The stair wells, service room
  // and vending cluster have their own shorter steel mounting rails.
  const { start, end } = limits(local)
  const inside = (s) => s > start + 1.8 && s < end - 2.5
  const stations = [
    -72.7,
    -48.7,
    -30.7,
    -12.7,
    6.075,
    ...(local ? [35.31] : []),
    local ? 46.305 : 46.21,
    local ? 70.5 : 71.3,
    89.3,
    local ? 113.3 : 107.57,
    137.3,
    155.3,
    167.3,
  ].filter(inside)
  const reference = stations.indexOf(local ? 46.305 : 46.21)
  return {
    names: stations.map((s, i) => ({ s, x: ((i - reference) % 2 ? -1 : 1) * 1.455 })),
    numbers: [-66.7, -36.7, -6.7, ...(local ? [] : [28.81, 40.21]), 77.3, 101.3, 131.3, 161.3].filter(inside),
    departures: [-54.7, -24.7, local ? 18.64 : 17.115, local ? 59.564 : 61.585, 119.3, 143.3].filter(inside),
  }
}
export const signLayout = signsFor(false)

const paired = (s, local) => local || s > 77.3 || s < -26.7
function suspension(k, offset, layout) {
  const columns = columnsAt(offset)
  const beams = columns.slice(1).map((s, i) => (s + columns[i]) / 2)
  function rail(s) {
    if (beams.some((v) => Math.abs(v - s) < 0.023)) return
    k.box(steel(0x777779), 0, 3.732, s, 6.23, 0.085, 0.071)
    for (const t of [-1, 1])
      for (const x of [0.64, 2.55]) {
        k.box(steel(0x65605b), t * x, 3.771, s, 0.163, 0.054, 0.142)
        k.box(detail(0x514e4b), t * x, 3.677, s, 0.073, 0.033, 0.056)
      }
  }
  for (const { s } of layout.names) rail(s)
  for (const s of layout.numbers) rail(s)
  for (const s of layout.departures) {
    rail(s)
    if (!paired(s, offset)) rail(s + 0.32)
  }
  for (const well of wellsAt(offset)) rail(exitSignAt(offset, well))
}

export function buildSigns(scene, surface, world, islands) {
  const boards = Object.fromEntries([1, 2, 3, 4].map((n) => [n, ledBoard(n)]))
  for (const offset of islands) {
    const k = new Kit('Station maps and departure indicators', 44)
    const local = !!offset,
      right = local ? 2 : 4,
      left = right - 1
    const layout = local ? signsFor(true) : signLayout
    k.at(offset, 0, 0, 0, () => {
      suspension(k, offset, layout)
      for (const { s, x } of layout.names) {
        hang(k, local ? -x : x, s, 2.71, 2.11, 0.658, stationName(false, local), stationName(true, local))
      }
      for (const s of layout.departures) {
        if (paired(s, local)) {
          installPair(k, s, right, boards, hang)
          continue
        }
        hang(k, 1.555, s, 2.862, 2.41, 0.705, boards[right].panel, undefined, 0.194, true)
        hang(k, -2.06, s + 0.32, 2.862, 2.14, 0.677, boards[left].panel, undefined, 0.194, true)
        clock(k, -0.181, s - 0.02, 2.882)
      }
      for (const s of layout.numbers) {
        hang(k, 1.98, s, 2.68, 1.68, 0.487, wayfinding(right))
        hang(k, -1.98, s, 2.68, 1.68, 0.487, wayfinding(left))
      }
      for (const well of wellsAt(offset)) {
        const s = exitSignAt(offset, well)
        if (local && !well.escalator)
          hang(k, 0, s, 2.433, 2.717, 0.461, crossPlatform(), undefined, 0.138, true)
        else hang(k, 0, s, 2.585, 2.05, 0.515, exitSign(), undefined, 0.12, true)
      }
      guideCases(k, surface, world.zone(offset), local)
    })
    k.finish(scene)
  }
  let last = -1
  function update(states, minute = START_TIME, speed = defaultRate) {
    for (const state of states) boards[state.line.platform].update(state, minute, speed)
    const seconds = Math.floor(minute * 60)
    if (last !== seconds) {
      paintClock(minute)
      last = seconds
    }
  }
  return { update, boards }
}
