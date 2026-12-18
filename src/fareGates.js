import * as T from 'three/webgpu'
import { Kit, finish, PI, R, enamel, paint, detail, steel, lit, glow } from './kit.js'
import { print, text, rect, stroke, gradient, circle, EN } from './surface.js'
import { LOCAL, DEPTH, GATES, GATE_LINE, GATE_HALL, fareReaders, fareLanes, farePitch } from './layout.js'

const metal = steel(0xbec1bf),
  chrome = steel(0xe6e4e0),
  graphite = enamel(0x212326),
  green = enamel(0x83d54d)
const edge = detail(0x424543),
  polished = finish({ metalness: 0.38, roughness: 0.171, emissive: 0x161519 })(0x2c2c2b)

// Both approaches share a suspended light box. The green entrance
// and yellow exit graphics are separate faces in one aluminium frame.
const panelX = LOCAL - fareLanes[2].x
const panelWidth = 5 * farePitch + 0.036,
  panelS = GATES + 0.102
const hangerPitch = (panelWidth - 0.036) / 6
function entrance(k) {
  const sign = print(
    'Koenji front',
    1984,
    149,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#22873f', '#29c957', '#24b74c', '#14833a'))
      rect(c, 0, 0, w, h, gradient(c, w, 0, '#10161781', '#17743108', '#efefdb10', '#15763401', '#17251671'))
      const white = '#fffffb'
      c.translate(177, 0)
      c.scale(0.856, 0.85)
      c.beginPath()
      c.moveTo(372, 67)
      c.quadraticCurveTo(372, 108, 419, 108)
      c.lineTo(451, 108)
      c.lineTo(451, 31)
      c.lineTo(511, 31)
      c.bezierCurveTo(546, 31, 546, 78, 511, 78)
      c.lineTo(487, 78)
      c.strokeStyle = white
      c.lineWidth = 22
      c.stroke()
      stroke(
        c,
        [
          [493, 75],
          [543, 115],
        ],
        white,
        21,
      )
      text(c, 'JR東日本', 457, 147, 25, white, 900, 155)
      text(c, '高円寺駅', 755, 58, 86, white, 735, 346)
      text(c, 'Kōenji Station', 755, 137, 54, white, 646, 372, EN)
      text(c, '入口', 1082, 59, 85, white, 717, 207)
      text(c, 'Entrance', 1082, 138, 47, white, 646, 213, EN)
      text(c, '入口    들어가는 곳', 1355, 134, 33, white, 635, 278)
      for (const [i, name] of ['JB', 'JC'].entries()) {
        const x = 1545 + i * 116
        rect(c, x, 31, 105, 110, white, 17)
        rect(c, x + 7, 38, 91, 96, i ? '#f16a23' : '#e5b321', 12)
        rect(c, x + 16, 47, 73, 78, '#fcfdf9', 7)
        text(c, name, x + 52, 87, 45, '#222827', 700, 67, EN)
      }
    },
    -1.74,
  )
  k.at(panelX, 0, panelS, PI, () => {
    const y = 2.503,
      w = panelWidth
    k.face(sign, 0, y, -0.098, w - 0.058, 0.447)
    for (const t of [-1, 1])
      for (let i = 0; i < 5; i++)
        k.box(metal, t * (w / 2 + 0.003), y + 0.096 + i * 0.023, 0, 0.008, 0.009, 0.12)
  })
}
function banner(which) {
  return print(
    'fare lane ' + which,
    448,
    344,
    (c, w, h) => {
      if (which === 'stop') {
        rect(c, 0, 0, w, h, '#f1ece1')
        circle(c, 224, 93, 81, '#ce3527')
        rect(c, 165, 77, 118, 33, '#fdfaf1')
        text(c, 'ご出場', 224, 220, 77, '#212121', 730)
        text(c, 'できません', 224, 304, 73, '#222222', 739, 407)
      } else {
        const ic = which === 'ic'
        rect(c, 0, 0, w, h, ic ? '#8ccd46' : '#292729')
        rect(c, 31, 26, 389, 167, '#141418', 9)
        if (ic) {
          text(c, 'IC専用', 223, 112, 104, '#ff9a2e', 741, 347)
          rect(c, 39, 202, 209, 119, '#eeefe4', 11)
          rect(c, 50, 268, 107, 47, '#91cb3c')
          text(c, 'IC', 84, 293, 32, '#fafae7', 830, 58, EN)
          stroke(
            c,
            [
              [266, 245],
              [305, 219],
            ],
            '#242331',
            8,
          )
          text(c, 'タッチ！', 352, 277, 39, '#181b24', 734, 174)
        } else {
          stroke(
            c,
            [
              [226, 175],
              [226, 52],
            ],
            '#55e85f',
            33,
          )
          stroke(
            c,
            [
              [140, 123],
              [225, 46],
              [312, 123],
            ],
            '#55e85f',
            33,
          )
          rect(c, 78, 205, 292, 119, '#ed9027', 7)
          rect(c, 91, 218, 265, 31, '#24222a', 6)
          text(c, 'きっぷ投入口', 224, 285, 40, '#232125', 749, 245)
        }
        for (let x = 34; x < 418; x += 5) rect(c, x, 29, 1.5, 161, '#2a2424b2')
        for (let y = 31; y < 190; y += 5) rect(c, 34, y, 383, 1.5, '#291f23ad')
      }
      // Welded perimeter seams and shallow folds in the laminated prints.
      for (const d of [1, 6, 437, 443]) rect(c, d, 0, 3, h, '#2823216c')
      for (const d of [1, 7, h - 8, h - 3]) rect(c, 0, d, w, 2, '#ffffff83')
      c.save()
      c.translate(w / 2, h / 2)
      c.rotate(-0.193)
      for (let j = 0; j < 3; j++) {
        const a = c.createLinearGradient(0, -14, 0, 14)
        a.addColorStop(0, '#90867600')
        a.addColorStop(0.42, '#fffcf641')
        a.addColorStop(0.51, '#fffaf574')
        a.addColorStop(1, '#32281f03')
        rect(c, -302, -15, 603, 32, a)
        c.translate(0, -117 + j * 242)
        c.rotate(0.177)
      }
      c.restore()
    },
    0.09,
  )
}

const liner = finish(
  { transparent: true, opacity: 0.142, roughness: 0.316, metalness: 0.149, depthWrite: false },
  { casts: false },
)(0xe1e1d6)
function hangingVinyl(k, i, x) {
  const flag = new T.PlaneGeometry(hangerPitch - 0.007, 0.828, 20, 10)
  const pos = flag.attributes.position
  for (let j = 0; j < pos.count; j++) {
    const u = pos.getX(j),
      v = pos.getY(j),
      q = 0.5 - v / 0.828
    pos.setZ(
      j,
      0.012 * Math.sin(q * Math.PI) * Math.cos(6 * u + 3 * i + q * 2) +
        0.009 * Math.sin(19 * u + i) * q +
        0.009 * Math.sin(12 * v + 8 * u),
    )
    pos.setY(j, v - 0.011 * Math.cos(3 * u) * q * ((i % 3) + 1))
  }
  flag.computeVertexNormals()
  k.put(flag, banner(i === -3 ? 'stop' : i === -1 || i === 0 ? 'ticket' : 'ic'), x, 3.194, -0.037)
  const ix = flag.index.array
  for (let i = 0; i < ix.length; i += 3) {
    const a = ix[i]
    ix[i] = ix[i + 1]
    ix[i + 1] = a
  }
  // Keep the reverse side opaque, with a slight ivory tint.
  flag.computeVertexNormals()
  k.put(flag, liner, x, 3.194, -0.034)
}

function exitBox(k) {
  const width = panelWidth,
    x = panelX,
    z = panelS,
    y = 2.503
  const yellow = '#ffcf1c',
    blue = '#152332',
    white = '#f9f9ed'
  const wing = (t) =>
    print(
      'Rotary and shopping streets ' + t,
      734,
      134,
      (c, w, h) => {
        rect(c, 0, 0, w, h, yellow)
        const right = t > 0,
          a = right ? 644 : 86
        c.lineCap = 'square'
        stroke(
          c,
          [
            [a - 55, 66],
            [a + 55, 66],
          ],
          blue,
          13,
        )
        stroke(
          c,
          [
            [a, 22],
            [a + t * 48, 66],
            [a, 110],
          ],
          blue,
          13,
        )
        const tx = right ? 443 : 277
        text(c, right ? '南口' : '北口', tx, 49, 76, blue, 740, 212)
        text(c, right ? 'South Exit' : 'North Exit', tx, 109, 31, blue, 570, 228, EN)
        text(c, right ? '高円寺パル商店街' : '高円寺純情商店街', right ? 177 : 552, 48, 30, blue, 570, 268)
        text(
          c,
          right ? 'PAL Shopping Street' : 'Junjō Shopping Street',
          right ? 177 : 552,
          91,
          22,
          blue,
          540,
          262,
          EN,
        )
      },
      -1.159,
    )
  const panel = print(
    'bus and taxi route',
    1210,
    141,
    (c, w, h) => {
      rect(c, 0, 0, w, h, white)
      for (const side of [-1, 1]) {
        const x = 605 + side * 349
        for (const i of [0, 1]) {
          const q = x - 157 + 202 * i
          rect(c, q - 37, 34, 74, 74, blue, 4)
          const wide = i === 1
          rect(c, q - 24, wide ? 56 : 43, 48, wide ? 38 : 52, white, 6)
          rect(c, q - 19, wide ? 63 : 58, 38, 14, blue, 3)
          for (const t of [-1, 1]) {
            circle(c, q + 16 * t, 84, 4, blue)
            rect(c, q + 16 * t - 3, 93, 6, 6, white, 1)
          }
          text(c, wide ? 'タクシー' : 'バス', q + 101, 53, 32, blue, 655, 115)
          text(c, wide ? 'Taxis' : 'Buses', q + 88, 96, 21, blue, 550, 102, EN)
        }
      }
      text(c, '出口', 605, 52, 78, blue, 725, 188)
      text(c, 'Exit', 605, 109, 31, blue, 610, 152, EN)
    },
    -1.23,
  )
  k.at(x, 0, z, 0, () => {
    k.box(graphite, 0, y, 0, width, 0.506, 0.189, 0.009)
    const divide = 1.186
    const sideWidth = width / 2 - divide
    k.face(panel, 0, y, -0.098, 2 * divide - 0.026, 0.446)
    for (const t of [-1, 1]) {
      k.face(wing(t), t * (divide + sideWidth / 2 - 0.012), y, -0.098, sideWidth - 0.052, 0.446)
      k.box(metal, t * divide, y, -0.099, 0.022, 0.478, 0.018)
    }
    for (let i = -3; i < 3; i++) hangingVinyl(k, i, (i + 0.5) * hangerPitch)
    k.box(chrome, 0, 2.767, -0.025, width, 0.025, 0.067, 0.004)
    k.pipe(metal, [-width / 2, 3.619, -0.033], [width / 2, 3.619, -0.033], 0.009)
    for (let j = -3; j <= 3; j++) {
      const u = j * hangerPitch
      if (j === -3 || j === 3 || !j) {
        const high = GATE_HALL.top
        k.pipe(chrome, [u, 2.74, 0.019], [u, high, 0.019], 0.019, 10)
        k.box(metal, u, high - 0.012, 0.019, 0.156, 0.033, 0.147)
      } else k.pipe(metal, [u, 2.75, 0.019], [u, 3.6, 0.019], 0.003)
      for (const h of [2.789, 3.592]) {
        k.box(chrome, u, h, -0.043, 0.03, 0.049, 0.094, 0.003)
        k.disc(edge, u, h, -0.092, 0.008)
      }
    }
  })
}

// Extrude the side profile along the reader axle. Each end is split
// into two separate moulded pieces, including the return under the sill.
function cap(width, inset) {
  const path = new T.Shape()
  path.moveTo(0.744, 0.047)
  path.lineTo(0.865, 0.047)
  path.bezierCurveTo(0.941, 0.047, 0.992, 0.101, 0.992, 0.19)
  path.lineTo(0.992, 0.848)
  path.bezierCurveTo(0.992, 0.979, 0.916, 1.041, 0.795, 1.041)
  path.lineTo(0.744, 1.041)
  path.closePath()
  return new T.ExtrudeGeometry(path, {
    depth: width - 2 * inset,
    steps: 1,
    bevelThickness: inset,
    bevelSize: inset,
    bevelSegments: 2,
    curveSegments: 9,
  })
    .translate(0, 0, inset - width * 0.5)
    .rotateY(-R)
}

const warning = () =>
  print(
    'gate caution',
    151,
    145,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#ffc827', 5)
      circle(c, 97, 26, 15, '#272420')
      stroke(
        c,
        [
          [88, 48],
          [65, 67],
          [91, 84],
          [75, 106],
        ],
        '#272420',
        12,
      )
      stroke(
        c,
        [
          [59, 108],
          [52, 80],
          [74, 65],
        ],
        '#272420',
        12,
      )
      stroke(
        c,
        [
          [116, 70],
          [97, 58],
          [95, 45],
          [49, 48],
          [38, 69],
        ],
        '#272420',
        9,
      )
      rect(c, 3, 109, w - 6, 35, '#273943')
      text(c, 'かけこみ禁止', 75, 126, 21, '#f5f5e8', 700, 135)
    },
    0.14,
  )
function arrow(ic) {
  return print(
    'gate direction ' + ic,
    126,
    173,
    (c, w, h) => {
      rect(c, 0, 0, w, h, gradient(c, 0, h, '#303538', '#111316', '#080907'))
      c.shadowBlur = 13
      if (ic) {
        c.shadowColor = '#f7ad1b'
        text(c, 'IC', 63, 81, 109, '#ffaf1b', 900, 116, EN)
      } else {
        c.shadowColor = '#72ff00'
        stroke(
          c,
          [
            [63, 142],
            [63, 39],
          ],
          '#a1ff44',
          21,
        )
        stroke(
          c,
          [
            [12, 89],
            [63, 35],
            [114, 89],
          ],
          '#a1ff44',
          21,
        )
      }
      c.shadowBlur = 0
      for (let x = 0; x < w; x += 6) rect(c, x, 0, 1.4, h, '#231c21ae')
      for (let y = 0; y < h; y += 6) rect(c, 0, y, w, 1.4, '#1b2018ae')
    },
    -2.06,
  )
}
function footNo(n) {
  return print(
    'lane number ' + n,
    72,
    72,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#f1efdf', 9)
      text(c, '' + n, w / 2, h * 0.55, 59, '#131921', 850, 51, EN)
    },
    0.16,
  )
}
function ticketTop(k, open, ic, colour) {
  k.at(0, 1.062, -0.432, [0.156, 0, 0], () => {
    k.box(graphite, 0, 0, 0, 0.219, 0.046, 0.336, 0.009)
    k.box(edge, 0, 0.023, 0.006, 0.19, 0.019, 0.277, 0.007)
    k.face(
      print(
        'reader screen ' + open,
        274,
        398,
        (c, w, h) => {
          rect(c, 0, 0, w, h, gradient(c, 0, h, '#2d383a', '#080d1b', '#0b1419'))
          if (!open) return
          rect(c, 8, 8, w - 16, 59, '#175367')
          text(c, '高円寺駅', 137, 37, 37, '#fff', 630)
          text(c, 'IC カードを', 137, 139, 38, '#f6f7dc', 600)
          text(c, 'タッチ', 137, 201, 58, '#76e9dc', 730)
          text(c, 'してください', 137, 263, 37, '#f6f7ed', 600)
          rect(c, 11, 309, w - 22, 77, '#1e5267')
          text(c, 'Touch your IC card', 137, 351, 34, '#efffff', 630, 235, EN)
        },
        -1.24,
      ),
      0,
      0.034,
      0.006,
      0.175,
      0.257,
      'top',
    )
  })
  if (!open) return
  k.box(colour, 0, 1.043, -0.74, 0.228, 0.018, 0.284, 0.006)
  k.disc(graphite, 0, 1.054, -0.716, 0.109, 'top', 36)
  k.disc(metal, 0, 1.057, -0.716, 0.099, 'top', 36)
  k.disc(glow(0x217cf4, 2.46), 0, 1.059, -0.716, 0.087, 'top', 36)
  k.disc(glow(0x122d97, 1.82), 0, 1.061, -0.716, 0.073, 'top', 36)
  k.face(
    print(
      'touch contact',
      174,
      165,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#1641bc')
        rect(c, 16, 32, 140, 97, '#e1f7f8', 12)
        rect(c, 22, 38, 128, 85, '#1c74e1', 7)
        text(c, 'IC', 87, 89, 69, '#fbfdff', 700, 115, EN)
        for (const d of [41, 63, 85, 107, 129]) rect(c, d, 137, 9, 6, '#fff')
      },
      -1.88,
    ),
    0,
    1.063,
    -0.716,
    0.095,
    0.091,
    'top',
  )
  k.at(0, 1.009, -0.914, [0.65, 0, 0], () => {
    k.box(colour, 0, 0, 0, 0.197, 0.034, 0.108, 0.006)
    if (ic) {
      k.face(
        print(
          'capIC',
          149,
          68,
          (c, w, h) => {
            rect(c, 0, 0, w, h, '#75c74d')
            text(c, 'IC', 75, 34, 64, '#fdffe7', 911, 131, EN)
          },
          0.26,
        ),
        0,
        0.019,
        0,
        0.144,
        0.075,
        'top',
      )
    } else {
      k.box(graphite, 0, 0.014, 0, 0.182, 0.035, 0.078, 0.019)
      k.box(enamel(0xffcb39), 0, 0.033, 0, 0.171, 0.018, 0.052, 0.005)
      k.box(edge, 0, 0.043, 0, 0.147, 0.005, 0.019, 0.002)
      k.face(detail(0x171615), 0, 0.046, 0, 0.135, 0.013, 'top')
    }
  })
}

// The passenger touches the reader on the right. Each case has a
// different lane and indication at its far end.
function nose(k, t, n, geo, aluminum) {
  const number = t > 0 ? n : n + 1
  const open = t > 0 ? n >= 4 : n <= 4
  const ic = t > 0 ? n > 5 : n !== 2 && n !== 3
  const lime = (t > 0 ? [0, 1, 5, 6, 7, 8] : [0, 1, 4, 5, 7, 8]).includes(n)
  const colour = lime ? green : graphite
  for (const d of [-1, 1]) {
    const finish = (t > 0 && n === 4 && d === 1) || (t < 0 && n === 4 && d < 0) ? green : colour
    k.put(geo, finish, d * 0.061, 0, 0)
    const id = number + (d === -1 ? 0 : t)
    if (id > 0 && id <= 8) k.face(footNo(id), d * 0.033, 0.205, -0.999, 0.053, 0.053)
    k.disc(edge, d * 0.087, 0.271, -0.998, 0.006, 'front', 8)
  }
  k.box(edge, 0, 0.843, -0.997, 0.234, 0.006, 0.004)
  if (open) {
    k.box(graphite, -0.006, 0.68, -0.994, 0.171, 0.222, 0.018, 0.014)
    k.face(arrow(ic), -0.006, 0.68, -1.005, 0.14, 0.187)
    k.face(warning(), 0, 0.426, -1.0, 0.115, 0.11)
    if (!ic) {
      k.face(
        print(
          'front ticket',
          149,
          67,
          (c, w, h) => {
            rect(c, 0, 0, w, h, '#222326')
            text(c, 'IC・きっぷ', 74, 34, 28, '#fffced', 701, 147)
          },
          0.21,
        ),
        0,
        0.833,
        -1.002,
        0.157,
        0.069,
      )
    }
  }
  for (const d of [-1, 1]) {
    const side = d > 0 ? 'right' : 'left'
    k.box(aluminum, d * 0.121, 0.493, -0.68, 0.011, 0.827, 0.197, 0.003)
    k.box(graphite, d * 0.126, 0.609, -0.64, 0.012, 0.34, 0.27, 0.007)
    k.box(enamel(0x098e39), d * 0.133, 0.61, -0.64, 0.013, 0.291, 0.231, 0.004)
    k.disc(edge, d * 0.128, 0.323, -0.728, 0.008, side, 8)
    k.disc(edge, d * 0.128, 0.8, -0.728, 0.008, side, 8)
  }
  ticketTop(k, open, ic, colour)
}

function serviceRail(k, walk, x0, x1) {
  const mid = (x0 + x1) / 2,
    w = x1 - x0
  walk.block('fare counter rail', mid, GATES - 0.703, w, 0.083)
  k.at(mid, 0, GATES - 0.703, 0, () => {
    for (let i = 0; i < 7; i++) {
      const x = ((i - 3) * (w - 0.039)) / 6
      k.box(metal, x, 0.529, 0, 0.034, 0.799, 0.043, 0.004)
      if (!i || i === 6) {
        k.box(metal, x, 0.083, 0, 0.048, 0.137, 0.078)
        k.box(edge, x, 0.018, 0, 0.068, 0.036, 0.118)
      }
    }
    for (const y of [0.13, 0.937]) k.box(chrome, 0, y, 0, w, 0.043, 0.071, 0.004)
    k.face(
      print(
        'counter rail',
        200,
        259,
        (c, w, h) => {
          rect(c, 0, 0, w, h, '#fffbef')
          text(c, '係員通路', 100, 53, 40, '#b72c27', 810, 188)
          text(c, 'きっぷを', 100, 110, 34, '#202120', 781)
          text(c, 'お見せ', 100, 161, 34, '#202120', 781)
          text(c, 'ください', 100, 211, 34, '#202120', 781)
        },
        0.13,
      ),
      0,
      0.69,
      -0.04,
      0.293,
      0.372,
    )
  })
}

export function gateBank(k, surface, walk, aluminum, office) {
  // Satin trim carries the overhead strips around the radius of
  // the reader shell. The cap insert remains dark to frame the LEDs.
  const body = cap(0.119, 0.004)
  const skirt = { ...aluminum, color: 0xefede8 }
  const length = farePitch * 8 + 0.271
  k.box(paint(0x373638), LOCAL - fareReaders[4], 0.001, GATES, length, 0.01, 2.139)
  for (const lane of fareLanes) {
    const x = LOCAL - lane.x
    k.box(paint(0x484846), x, 0.009, GATES, farePitch - 0.283, 0.011, 2.114)
    for (const t of [-1, 1]) {
      k.box(steel(0x807e76), x, 0.013, GATES + t * 1.062, farePitch - 0.263, 0.012, 0.012)
      k.box(steel(0x717374), x + (t * (farePitch - 0.27)) / 2, 0.014, GATES, 0.009, 0.011, 2.127)
    }
  }
  serviceRail(k, walk, LOCAL - fareReaders[0] + 0.115, office.x - office.width / 2 - 0.045)
  for (const [n, wx] of fareReaders.entries()) {
    const x = LOCAL - wx
    walk.block('ticket reader', x, GATES, 0.274, 2.003)
    surface.contact(k, x, GATES, 0.328, 1.999)
    k.at(x, 0, GATES, 0, () => {
      k.box(graphite, 0, 0.067, 0, 0.238, 0.12, 1.749, 0.029)
      k.box(edge, 0, 0.516, 0, 0.232, 0.924, 1.577, 0.026)
      k.box(graphite, 0, 0.932, 0, 0.241, 0.22, 1.497, 0.013)
      for (const t of [-1, 1]) {
        for (const [y, h] of [
          [0.21, 0.273],
          [0.51, 0.318],
          [0.749, 0.151],
        ]) {
          k.box(skirt, 0.118 * t, y, 0, 0.012, h, 1.154, 0.002)
        }
        k.box(chrome, t * 0.122, 0.932, 0, 0.006, 0.213, 1.492, 0.002)
        k.box(polished, t * 0.125, 0.935, 0, 0.008, 0.175, 1.471, 0.003)
        k.box(graphite, t * 0.125, 0.621, 0, 0.009, 0.063, 0.994)
        for (let i = 0; i < 7; i++) {
          k.disc(edge, t * 0.13, 0.62, (i - 3) * 0.146, 0.012, t > 0 ? 'right' : 'left', 10)
        }
        k.at(0, 0, 0, t > 0 ? PI : 0, () => nose(k, t, n, body, aluminum))
      }
      if (n === 2 || n === 3 || n === 4 || n === 5) {
        k.box(graphite, 0, 1.057, 0, 0.218, 0.046, 0.295, 0.019)
        k.box(edge, 0, 1.078, 0, 0.2, 0.019, 0.148, 0.005)
        k.box(enamel(0xe5c03c), 0, 1.091, 0, 0.175, 0.017, 0.053, 0.006)
        k.box(graphite, 0, 1.1, 0, 0.15, 0.007, 0.017, 0.003)
      }
    })
  }
  entrance(k)
  exitBox(k)
}

// In the photographs three lanes show closed leaves at either end.
// Keep all eight traversable in the walkthrough. The flaps part for
// the camera on approach and ease closed when the player has cleared.
export function ticketPaddles(group) {
  const parts = []
  const half = farePitch * 0.5 - 0.13
  const depth = 0.635
  for (const side of [-1, 1]) {
    const leaf = new Kit('Turnstile flaps')
    leaf.box(enamel(0x079a40), -side * half * 0.481, 0.587, 0, half * 0.985, 0.288, 0.036, 0.014)
    leaf.box(enamel(0x175936), -side * (half - 0.013), 0.587, 0, 0.016, 0.28, 0.04, 0.004)
    for (const t of [-1, 1]) {
      leaf.disc(lit(0xe42526), -side * half * 0.58, 0.59, t * 0.019, 0.067, t < 0 ? 'front' : 'back')
      leaf.box(lit(0xf7f1dc), -side * half * 0.58, 0.59, t * 0.022, 0.107, 0.024, 0.002)
    }
    const base = leaf.finish(group)
    for (const { number, x } of fareLanes) {
      if (number === 4 || number === 5) continue
      const obj = number === 1 ? base : base.clone()
      if (obj !== base) group.add(obj)
      for (const c of obj.children) c.castShadow = false
      const dir = number < 4 ? 1 : -1
      obj.position.set(x + side * half, -DEPTH, -GATE_LINE + dir * depth)
      parts.push({ obj, x, side, dir })
    }
  }
  return ({ x, y, z }) => {
    for (const p of parts) {
      const d = Math.max(Math.abs(z + GATE_LINE) - 0.846, 3.7 * (Math.abs(x - p.x) - 0.315))
      const t = y < -DEPTH + 3 ? Math.max(0, Math.min(1, 1.416 - d * 1.265)) : 0
      p.obj.rotation.y = -p.dir * p.side * R * t * t * (3 - 2 * t)
    }
  }
}
