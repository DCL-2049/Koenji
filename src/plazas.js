import * as T from 'three/webgpu'
import { PI, R, city, finish, glow, random } from './kit.js'
import { EN, print, text, stroke, rect, circle, gradient } from './surface.js'
import { lampSpill, shelterSpill } from './streetLight.js'
import { DEPTH } from './layout.js'
import { routes, stripPoint, STREET_Y } from './road.js'
import { placard, posters } from './shops.js'

const sides = [-1, 1],
  steel = city(0x8a9093),
  chrome = city(0xb7bab6),
  dark = city(0x393936)
const blue = city(0x213956),
  ash = city(0x4b4b4c),
  ink = city(0x262526),
  silver = city(0xc8cbc7)
const lamp = finish({ roughness: 0.64, emissive: 0xffedd4, emissiveIntensity: 0 }, { casts: false })(0xf7f5ed)
lamp.mat.userData.windowLight = 0.066
lamp.mat.userData.windowPower = 5.56
const glass = finish(
  {
    color: 0x8199a0,
    metalness: 0.29,
    roughness: 0.199,
    transparent: true,
    opacity: 0.287,
    depthWrite: false,
  },
  { casts: false },
)()
const rng = random(5815)

function timetable(line) {
  const north = line.side === 1
  const color = north ? '#b52136' : '#22487c'
  return print(
    'rotary ' + line.bay,
    284,
    678,
    (g, w, h) => {
      rect(g, 0, 0, w, h, '#edeee3')
      rect(g, 0, 0, w, 117, color)
      text(g, '高円寺駅' + (north ? '北口' : '南口'), 142, 33, 33, 'white', 720, 248)
      text(g, (north ? '関東バス' : '京王バス') + '  ' + line.route, 142, 70, 27, 'white', 670, 244)
      text(g, 'KŌENJI STATION', 142, 98, 16, 'white', 620, 221, EN)
      text(g, line.to + ' ゆき', 142, 146, 32, '#202125', 690, 231)
      text(g, 'for ' + line.en, 142, 176, 17, '#2f3944', 580, 207, EN)
      rect(g, 12, 199, 131, 28, '#2c5452')
      rect(g, 145, 199, 128, 28, '#793b28')
      for (const t of sides) {
        const offset = t > 0 ? 145 : 12
        text(g, t > 0 ? '土曜・休日' : '平日', offset + 65, 211, 20, 'white')
        for (let j = 0; j < 19; j++) {
          const y = 239 + j * 19
          rect(g, offset, y - 9, 128, 18, j % 2 ? '#dadacf' : '#f4f3ea')
          text(g, 5 + j, offset + 14, y, 14, '#282b2a', 700, 22, EN)
          for (let i = 0; i < 4; i++) {
            if (rng() > 0.78) continue
            text(
              g,
              ('0' + Math.floor(i * 15 + rng() * 11)).slice(-2),
              offset + 35 + i * 23,
              y,
              13,
              i % 3 ? '#343a39' : '#802c26',
              630,
              21,
              EN,
            )
          }
        }
      }
      rect(g, 15, 609, 254, 2, '#4d544f')
      text(g, '前乗り・運賃先払い', 142, 632, 21, '#2b2727', 700, 240)
      text(g, 'IC カードがご利用になれます', 142, 659, 15, color)
    },
    0.18,
  )
}
function busBoard(k, line) {
  const north = line.side > 0
  const name = print(
    'stand ' + line.bay,
    720,
    148,
    (g, w, h) => {
      rect(g, 0, 0, w, h, '#f6f6ef')
      rect(g, 0, 127, w, 21, north ? '#ae1d36' : '#23437f')
      rect(g, 6, 6, 118, 114, '#23323f')
      text(g, line.bay, 65, 60, 96, '#f6f8f3', 780, 98, EN)
      text(g, (north ? '関東' : '京王') + 'バス　' + line.to + '方面', 421, 51, 49, '#282d39', 690, 523)
      text(g, line.route + '    for ' + line.en, 421, 99, 27, '#233952', 600, 455, EN)
    },
    -1.01,
  )
  const cx = north ? 23.449 : -33.678
  const s = line.stop + line.side * 5.433
  k.at(cx, 0, s, -line.side * R, () => {
    for (const x of [-1.211, 1.211]) {
      const u = ((line.side * ((north ? 14.349 : 21.51) - s) + x) / 4.795) % 1
      const top = 3.464 + (north ? 0.386 : 0.467) * Math.abs(Math.sin(PI * u))
      k.pipe(ash, [x, 2.929, 0], [x, top, 0], 0.026)
    }
    k.box(ash, 0, 2.764, 0, 3.098, 0.674, 0.106)
    k.face(name, 0, 2.762, -0.062, 3.024, 0.608)
    k.face(name, 0, 2.762, 0.062, 3.024, 0.608, 'back')
    k.box(silver, -1.049, 1.129, 0.381, 0.614, 1.963, 0.231)
    k.box(dark, -1.049, 0.123, 0.381, 0.647, 0.247, 0.477)
    k.face(timetable(line), -1.049, 1.236, 0.258, 0.553, 1.348)
    k.face(posters(north ? 1 : 2), -1.049, 1.187, 0.51, 0.536, 0.896, 'back')
    k.box(blue, -1.049, 2.044, 0.38, 0.627, 0.203, 0.259)
    k.face(placard('バスのりば', 'BUS STOP', '#223663'), -1.049, 2.043, 0.242, 0.594, 0.18)
  })
}

function portico(k, line, roof) {
  const north = line.side > 0
  const width = north ? 2.447 : 6.206,
    step = 4.795,
    half = step / 2
  const center = north ? 14.349 : 21.51
  const x0 = north ? 23.548 : -31.792
  k.at(x0, 0, center, -line.side * R, () => {
    const r = width / 2,
      h = 3.345,
      n = 8
    for (let i = -4; i <= 4; i++) {
      const x = i * step
      for (const z of north ? [r - 0.257] : [-r + 0.28, r - 0.31]) {
        k.pipe(north ? blue : steel, [x, -0.031, z], [x, h + 0.041, z], north ? 0.089 : 0.111, 10)
        k.pipe(ash, [x, 0.01, z], [x, 0.315, z], 0.128, 10)
        k.beam(steel, [x, h - 0.54, z], [x, h - 0.055, z + (z > 0 ? -1.351 : 1.353)], 0.077, 0.071)
        k.box(steel, x, h - 0.03, z, 0.188, 0.202, 0.19)
      }
      k.box(steel, x, h + 0.009, 0, 0.124, 0.137, width + 0.061)
      k.pipe(steel, [x, 0, r - 0.049], [x, h + 0.043, r - 0.049], 0.042)
      if (i === 4) continue
      shelterSpill(x0, center - line.side * (x + half), r)
      // Small transverse barrel vaults, with a metal seam between spans.
      for (let j = 0; j < n; j++) {
        const arch = (u) => [(step * u) / n, h + 0.116 + (north ? 0.386 : 0.467) * Math.sin((PI * u) / n)]
        const [x1, y1] = arch(j),
          [x2, y2] = arch(j + 1)
        const dx = x2 - x1,
          dy = y2 - y1,
          angle = Math.atan2(dy, dx)
        const length = Math.hypot(dx, dy),
          cx = x + (x1 + x2) * 0.5,
          cy = (y1 + y2) * 0.5
        k.box(roof, cx, cy, 0, length + 0.004, 0.047, width, 0, [0, 0, angle])
        for (const t of sides) {
          k.box(chrome, cx, cy - 0.007, t * r, length + 0.014, 0.125, 0.06, 0, [0, 0, angle])
          k.box(steel, cx, cy - 0.065, t * (r - 0.122), length + 0.008, 0.064, 0.064, 0, [0, 0, angle])
        }
      }
      const mid = x + half
      for (const t of sides) {
        k.box(steel, mid, 3.367, t * (r - 0.16), step, 0.083, 0.076)
        if (north && t === -1) continue
        k.box(ash, mid, 3.296, t * (r - 0.5), 2.208, 0.076, 0.185)
        k.box(lamp, mid, 3.245, t * (r - 0.5), 2.109, 0.049, 0.143)
      }
      if (!north) {
        k.box(chrome, mid, 3.535, 0, 0.079, 0.203, width)
        k.box(steel, mid, 3.348, 0, step, 0.066, 0.071)
      }
    }
  })
  busBoard(k, line)
}
function rails(k, line) {
  const north = line.side > 0
  const x = north ? 24.667 : -34.769
  const gates = [line.stop + line.side * 4.342, line.stop, line.stop + line.side * 5.001, 33.85]
  for (let j = north ? -4 : 2; j < 36; j += 1.854) {
    if (gates.some((s) => Math.abs(s - j) < 1.879)) continue
    for (const t of sides) {
      const s = j + t * 0.909
      k.pipe(steel, [x, -0.068, s], [x, 0.808, s], 0.062, 8)
      k.pipe(chrome, [x, 0.759, s], [x, 0.829, s], 0.071, 8)
    }
    for (const h of [0.273, 0.557, 0.783])
      k.pipe(chrome, [x, h, j - 0.907], [x, h, j + 0.907], h > 0.72 ? 0.047 : 0.031)
  }
  k.at(x, 0, north ? 13.16 : 22.66, -line.side * R, () => {
    for (const x of [-1.128, 0, 1.128]) {
      k.box(dark, x, 0.217, -0.391, 0.078, 0.462, 0.554)
      k.box(steel, x, 0.62, -0.202, 0.072, 0.559, 0.112)
    }
    for (let i = -2; i <= 2; i++) {
      k.box(city(0x80523c), 0, 0.453, -0.377 + 0.094 * i, 2.643, 0.055, 0.081)
      k.box(city(0x82523a), 0, 0.731 + 0.066 * i, -0.132, 2.641, 0.061, 0.055)
    }
  })
}

function streetLamp(k, x, s, yaw, short = false) {
  lampSpill(x, s, yaw, short)
  const h = short ? 4.453 : 7.7
  k.at(x, -DEPTH, s, yaw, () => {
    k.pipe(ash, [0, -0.081, 0], [0, h, 0], 0.106, 10, 0.067)
    k.pipe(dark, [0, 0, 0], [0, 0.62, 0], 0.157)
    for (const t of sides) {
      if (short) {
        k.pipe(ash, [0, h - 0.27, 0], [0.534 * t, h - 0.27, 0], 0.036)
        k.pipe(ash, [0.434 * t, h - 0.27, 0], [0.434 * t, h - 0.58, 0], 0.023)
        k.pipe(ink, [0.434 * t, h - 0.47, 0], [0.434 * t, h - 0.593, 0], 0.071, 6, 0.225)
        k.pipe(lamp, [0.434 * t, h - 0.872, 0], [0.434 * t, h - 0.595, 0], 0.156, 6, 0.204)
        k.pipe(ink, [0.434 * t, h - 0.927, 0], [0.434 * t, h - 0.856, 0], 0.083, 6, 0.165)
      } else {
        k.pipe(steel, [0, h - 0.116, 0], [1.4 * t, h + 0.255, 0], 0.047)
        k.box(ash, 1.588 * t, h + 0.255, 0, 0.701, 0.121, 0.33)
        k.box(lamp, 1.588 * t, h + 0.187, 0, 0.641, 0.056, 0.274)
      }
    }
  })
}

function median(k, tile, surface, tree, hedge) {
  const bed = (x, s, w, d, height = 0.42) => {
    const stone = tile(0xbfb7ac, 1.447)
    k.at(x, -DEPTH, s, 0, () => {
      k.box(stone, 0, height * 0.5, 0, w, height, d)
      k.box(chrome, 0, height, 0, w + 0.065, 0.063, d + 0.062)
      k.box(city(0x403c34), 0, height + 0.038, 0, w - 0.223, 0.048, d - 0.221)
      surface.contact(k, 0, 0, w, d, 0.016)
    })
    hedge(x, s, w - 0.323, d - 0.316, height)
  }
  for (const z of [4.51, 15.114, 26.991]) {
    bed(43.21, z, 2.499, 8.508)
    bed(55.46, z, 2.049, 8.95)
    tree(43.184, z, 9.214 + rng() * 3.477, 2.679 + rng() * 1.069)
    tree(55.421, z - 2.591, 9.675 + rng() * 2.326, 3.611)
    for (const t of sides)
      k.at(49.65 + t * 3.281, -DEPTH, z, t * R, () => {
        for (const x of [-0.96, 0.96]) k.box(ash, x, 0.194, 0, 0.154, 0.381, 0.534)
        for (let i = -2; i <= 2; i++) k.box(city(0xb39b78), 0, 0.419, 0.118 * i, 2.516, 0.077, 0.102)
      })
  }
  bed(49.517, 34.447, 10.213, 3.167)
  bed(49.403, -1.689, 10.114, 2.411)
  tree(50.261, 34.725, 10.221, 4.233)
  for (const s of [14.827, 22.951, 31.04]) {
    bed(-56.137, s, 4.765, 7.223, 0.254)
    tree(-56.468, s, 12.604, 4.118, s < 20)
    if (s < 29) tree(-60.903, s + 2.076, 10.547, 3.256)
    bed(-62.11, s, 1.484, 6.843, 0.227)
  }
  bed(-58.457, 10.075, 7.113, 1.177, 0.271)
  bed(-58.039, 37.974, 6.024, 2.66, 0.271)
  tree(-58.683, 37.585, 9.635, 3.225)
  tree(-27.378, 44.723, 9.781, 3.145)
  bed(-32.319, 47.991, 2.517, 3.672, 0.239)
  tree(-32.319, 47.991, 8.322, 2.262)
  tree(21.659, -1.52, 10.217, 3.415)
  tree(21.539, 16.722, 9.891, 2.911)
  tree(21.639, 40.239, 12.337, 3.751)
}

// Swept section of a high-roof Tokyo taxi. Each ring follows the
// rounded door sill, shoulder and cabin of one slice of the car.
function taxiShell(k, body, pane) {
  const spec = [
    [-2.288, 0.659, 0.608, 0.713, 0.035],
    [-2.176, 0.827, 0.739, 0.795, 0.066],
    [-1.455, 0.872, 0.866, 0.907, 0.042],
    [-1.216, 0.885, 0.903, 0.956, 0.039],
    [-0.574, 0.894, 0.914, 1.597, 0.176],
    [-0.269, 0.894, 0.915, 1.677, 0.194],
    [0.939, 0.881, 0.956, 1.688, 0.18],
    [1.877, 0.872, 1.048, 1.651, 0.175],
    [2.102, 0.842, 1.109, 1.544, 0.153],
    [2.233, 0.714, 1.128, 1.267, 0.088],
  ]
  const cross = ([s, w, y, top, d]) =>
    [
      [-w + 0.146, 0.123],
      [-w, 0.29],
      [-w, 0.694],
      [-w + 0.046, y],
      [-w + d, top - 0.064],
      [-w + d + 0.126, top],
      [w - d - 0.126, top],
      [w - d, top - 0.064],
      [w - 0.046, y],
      [w, 0.694],
      [w, 0.29],
      [w - 0.146, 0.123],
    ].map(([x, h]) => [x, h, -s])
  const faces = [[], []]
  for (let i = 1; i < spec.length; i++) {
    const a = cross(spec[i - 1]),
      b = cross(spec[i])
    for (let j = 0; j < 12; j++) {
      const l = (j + 1) % 12
      const glass = (i === 4 && j === 5) || (i === 9 && j === 5) || (i >= 5 && i <= 8 && (j === 3 || j === 7))
      const v = faces[+glass]
      v.push(...a[j], ...a[l], ...b[l], ...b[l], ...b[j], ...a[j])
    }
  }
  for (const j of [0, spec.length - 1]) {
    const p = cross(spec[j])
    for (let t = 1; t < p.length - 1; t++)
      faces[0].push(...p[0], ...p[t + (j ? 0 : 1)], ...p[t + (j ? 1 : 0)])
  }
  for (let j = 0; j < 2; j++) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(faces[j], 3))
    g.computeVertexNormals()
    k.put(g, j ? pane : body, 0, 0, 0)
  }
}
function taxi(k, surface, x, s, yaw, indigo) {
  const body = indigo === 'pearl' ? city(0xdad6ce) : indigo ? city(0x101a2e) : city(0x18181b)
  const tyre = city(0x161517)
  k.at(x, -DEPTH - 0.16, s, yaw, () => {
    taxiShell(k, body, city(0x304048))
    surface.contact(k, 0, 0, 1.738, 4.237, 0.023)
    for (const t of sides) {
      for (const v of [-1.485, 1.373]) {
        const xc = t * 0.919
        k.pipe(tyre, [t * 0.786, 0.336, v], [xc, 0.336, v], 0.34, 18)
        k.disc(steel, xc + t * 0.009, 0.336, v, 0.225, t > 0 ? 'right' : 'left', 16)
        k.disc(dark, xc + t * 0.014, 0.336, v, 0.159, t > 0 ? 'right' : 'left', 14)
        k.disc(silver, xc + t * 0.021, 0.336, v, 0.115, t > 0 ? 'right' : 'left', 9)
        k.ring(dark, t * 0.89, 0.331, v, 0.344, 0.042, t > 0 ? 'right' : 'left', 14, PI)
      }
      for (const v of [-0.539, 0.215, 1.232, 1.886]) {
        k.beam(ink, [t * 0.848, 0.933, v], [t * 0.709, 1.635, v + 0.024], 0.065, 0.095)
        if (v === 0.215 || v === 1.232) k.box(chrome, t * 0.889, 0.848, v - 0.171, 0.033, 0.043, 0.157)
      }
      k.box(chrome, t * 0.899, 0.766, 0, 0.022, 0.027, 3.42)
      k.box(body, t * 0.967, 1.064, -0.569, 0.263, 0.137, 0.163, 0.023)
      k.box(lamp, t * 0.513, 0.551, -2.291, 0.326, 0.161, 0.058)
      k.box(city(0xb91917), t * 0.607, 0.866, 2.227, 0.196, 0.548, 0.039)
      k.face(
        print(
          'taxi crest',
          171,
          112,
          (g) => {
            rect(g, 0, 0, 171, 112, '#151a21')
            text(g, 'TAXI', 85, 43, 48, '#e5e1c5', 730, 151, EN)
            text(g, 'TOKYO', 85, 83, 26, '#c1b9a3', 640, 143, EN)
          },
          0.18,
        ),
        t * 0.906,
        0.608,
        -0.366,
        0.394,
        0.267,
        t > 0 ? 'right' : 'left',
      )
    }
    k.box(tyre, 0, 0.535, -2.288, 0.712, 0.346, 0.041)
    for (let j = 0; j < 5; j++) k.box(chrome, 0, 0.474 + j * 0.044, -2.32, 0.674, 0.016, 0.017)
    for (const t of sides) k.box(city(0x1c4536), 0, 0.372, t < 0 ? -2.326 : 2.26, 0.325, 0.164, 0.026)
    k.box(steel, 0, 1.707, 0.123, 0.613, 0.047, 0.231)
    k.box(lamp, 0, 1.788, 0.134, 0.501, 0.138, 0.209, 0.031)
    k.face(placard('タクシー', 'TAXI', '#fffde1', '#264456'), 0, 1.789, 0.021, 0.438, 0.117)
  })
}

// Round steel guard pipes, retroreflective bands and black chevrons define
// the tip of the island in front of the north shopping street.
function guard(k, side, start, end, d, marked = false) {
  const white = city(0xe9e6d7),
    red = city(0xb23125)
  const stripe =
    marked &&
    print(
      'rotary-chevron',
      416,
      83,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#ffc41e')
        for (let i = 0; i < 6; i++)
          stroke(
            c,
            [
              [67 * i + 44, 0],
              [67 * i + 7, 42],
              [67 * i + 44, 83],
            ],
            '#181713',
            28,
          )
      },
      0.332,
    )
  const count = Math.ceil(((end - start) * (1 - d / (side > 0 ? 20 : 18))) / 2.879)
  const y = d > 0 && side > 0 ? STREET_Y - 0.012 : -DEPTH - 0.021
  let a
  for (let i = 0; i <= count; i++) {
    const b = stripPoint(side, start + ((end - start) * i) / count, d)
    const { x, s } = b
    k.pipe(white, [x, y, s], [x, y + 0.871, s], 0.047, 7)
    for (const t of [0.18, 0.544]) k.pipe(red, [x, y + t, s], [x, y + t + 0.113, s], 0.05, 7)
    if (a) {
      const dx = x - a.x,
        ds = s - a.s,
        r = Math.hypot(dx, ds)
      k.at((a.x + x) / 2, y, (s + a.s) / 2, Math.atan2(ds, dx), () => {
        k.box(white, 0, 0.872, 0, r + 0.068, 0.066, 0.071)
        k.box(white, 0, 0.429, 0, r, 0.052, 0.053)
        if (marked) {
          k.box(ash, 0, 0.702, 0, r - 0.045, 0.383, 0.092)
          k.face(stripe, 0, 0.702, -0.061, r - 0.061, 0.37)
          k.face(stripe, 0, 0.702, 0.061, r - 0.061, 0.37, 'back')
        }
      })
    }
    a = b
  }
}

// A signal on the side road and a second facing the avenue. The line of
// sight below the arm stays above the roof and air conditioner of the buses.
function junction(k, x, s, rot, sideRoad = false) {
  k.at(x, -DEPTH - 0.06, s, rot, () => {
    const silver = city(0x84837c)
    k.pipe(ash, [0, 0, 0], [0, 6.468, 0], 0.145, 10, 0.096)
    k.pipe(silver, [0, 5.54, 0], [3.389, 5.54, 0], 0.069)
    k.pipe(silver, [0, 6.411, 0], [2.336, 5.548, 0], 0.032)
    k.box(ash, 2.739, 5.183, 0, 1.493, 0.511, 0.234, 0.05)
    for (let j = 0; j < 3; j++) {
      const u = 2.248 + j * 0.488
      const lit = j === (sideRoad ? 2 : 0)
      k.box(ink, u, 5.392, -0.239, 0.408, 0.048, 0.294)
      k.disc(lit ? glow(sideRoad ? 0xff3b1f : 0x34dfb8, 4.06) : dark, u, 5.18, -0.127, 0.166, 'front', 12)
    }
    k.box(dark, 0.309, 2.991, -0.016, 0.382, 0.715, 0.205)
    k.box(ash, 0.309, 2.991, -0.049, 0.346, 0.677, 0.184)
    for (const sign of sides) {
      k.box(ink, 0.309, 2.992 + sign * 0.161, -0.147, 0.313, 0.305, 0.083)
      if (sign > 0) k.box(glow(0xff4333, 1.972), 0.309, 3.155, -0.196, 0.104, 0.178, 0.018)
    }
    k.box(silver, 0, 1.326, 0.163, 0.408, 0.667, 0.247)
    k.box(blue, 1.38, 5.229, 0, 1.069, 0.352, 0.097)
    k.face(placard('高円寺駅前', 'Koenji Sta.', '#264f85', '#ffffff'), 1.38, 5.229, -0.062, 1.024, 0.323)
  })
}

function sideStreets(k, surface, tree, hedge) {
  guard(k, 1, 42, 64, -2.962)
  guard(k, 1, 72, 94, -2.939)
  guard(k, 1, 46, 65, 7.718, true)
  guard(k, 1, 71, 82, 7.812)
  guard(k, -1, 39, 50, -2.926)
  guard(k, -1, 56, 73, -2.926)
  guard(k, -1, 82, 97, -2.926)
  guard(k, -1, 82, 94, 7.322)
  for (const [u, v] of [
    [105, 118],
    [124, 141],
    [152, 160],
    [168, 180],
    [196, 217],
  ]) {
    guard(k, -1, u, v, 7.131)
    guard(k, -1, u + 1, v, -2.879)
  }
  // Visually break the corridor at the next cross streets. Keep the
  // lowest branches above the roadside planting beds and off the road.
  for (const [x, s, h, r] of [
    [-80.11, 49.236, 7.399, 1.704],
    [-83.677, 49.615, 8.227, 1.995],
    [-93.342, 62.341, 6.349, 1.507],
    [-100.325, 49.69, 7.112, 1.386],
    [-109.568, 62.982, 8.977, 2.188],
    [-114.937, 49.353, 8.752, 1.976],
    [-122.863, 49.047, 6.934, 1.657],
    [-132.136, 49.48, 9.811, 1.722],
    [-141.245, 62.442, 7.058, 1.949],
    [-148.532, 62.477, 7.788, 2.057],
    [-152.374, 49.387, 8.662, 1.815],
    [-167.566, 62.647, 8.93, 2.14],
    [-179.354, 49.57, 9.406, 1.927],
    [-186.964, 49.571, 8.495, 1.896],
    [-193.964, 62.954, 7.165, 1.734],
    [-207.182, 49.658, 8.009, 1.786],
  ]) {
    k.box(chrome, x, -DEPTH + 0.087, s, 2.024, 0.194, 1.166)
    k.box(ash, x, -DEPTH + 0.155, s, 1.912, 0.139, 1.021)
    tree(x, s, h, r)
  }
  for (const x of [-154.635, -210.406]) junction(k, x, 61.074, -R)
  for (const x of [-162.224, -217.118]) junction(k, x, 50.177, R)
  for (const [x, s] of [
    [-73.448, 49.927],
    [-79.731, 62.318],
    [-91.56, 49.548],
    [-104.547, 62.085],
    [-117.035, 62.096],
    [-125.873, 49.429],
  ]) {
    k.box(city(0x3c4144), x, -DEPTH + 0.514, s, 0.952, 1.093, 0.509, 0.015)
    k.box(ash, x, -DEPTH + 1.047, s, 1.056, 0.071, 0.61)
    for (let u = 0; u < 6; u++) k.box(ink, x + 0.482, -DEPTH + 0.131 + u * 0.033, s, 0.018, 0.013, 0.382)
  }
  junction(k, -58.849, 60.826, -R)
  junction(k, -71.439, 47.122, R)
  junction(k, -70.795, 41.451, 0, true)
  junction(k, 22.845, 54.584, 0, true)
  // Further down the avenue, light standards and distribution cables step
  // back with the buildings. Stop at the edge of the measured shop fronts.
  for (const t of sides) {
    let previous
    for (let j = 0; j < 6; j++) {
      const x = -75.948 - j * 22.652 + (t > 0 ? 2.295 : 0)
      const s = t > 0 ? 61.875 : 49.683
      const h = 9.186 + rng() * 1.093
      k.at(x, -DEPTH, s, -t * R, () => {
        k.pipe(steel, [0, -0.321, 0], [0, h + 0.347, 0], 0.171, 8, 0.112)
        k.box(chrome, 0, h, 0, 1.384, 0.075, 0.109)
        k.box(chrome, 0, h - 1.011, 0, 0.816, 0.118, 0.085)
        k.pipe(ash, [0, 5.935, 0], [1.633, 6.309, 0], 0.061)
        k.box(ash, 1.882, 6.314, 0, 0.814, 0.131, 0.318)
        k.box(lamp, 1.89, 6.242, 0, 0.697, 0.055, 0.233)
      })
      lampSpill(x, s, -t * R, false)
      if (previous) {
        const [a, b] = previous
        for (const z of [-0.578, 0.578]) {
          const pt = (u) => [a + (x - a) * u, -DEPTH + b + (h - b) * u + 0.077 - 2.171 * u * (1 - u), s + z]
          for (let j = 1; j <= 3; j++) k.beam(ash, pt((j - 1) / 3), pt(j / 3), 0.033)
        }
      }
      previous = [x, h]
    }
  }
  for (const [x, s, angle, short] of [
    [18.395, 55.963, -R, true],
    [20.425, 63.891, -R, true],
    [17.221, 73.109, 0.806, true],
    [28.596, 52.611, 0.147],
    [41.241, 59.726, 1.338],
    [58.993, 56.342, 2.6],
    [17.282, 80.383, -0.478, true],
    [26.699, 75.961, -0.476, true],
    [34.505, 71.791, -0.462, true],
    [40.065, 69.131, -0.446, true],
    [49.917, 46.414, 1.219],
    [-40.223, 56.371, 0.39],
    [-53.537, 61.063, -R],
    [-63.661, 62.408, -R, true],
    [-67.537, 49.396, -R],
    [-71.902, 31.191, -R, true],
  ])
    streetLamp(k, x, s, angle, short)
  const beds = [
    [19.524, 59.688, 2.768, 5.015],
    [18.043, 69.053, 2.346, 3.973],
    [26.637, 52.339, 3.044, 1.614],
    [46.062, 59.854, 6.136, 1.937],
    [-38.124, 58.013, 3.309, 1.845],
    [-55.18, 62.353, 3.744, 1.46],
  ]
  for (const [x, s, w, d] of beds) {
    k.box(chrome, x, -DEPTH + 0.122, s, w, 0.272, d)
    hedge(x, s, w - 0.141, d - 0.133, 0.255)
  }
  tree(18.017, 69.052, 5.979, 1.433)
  tree(26.607, 52.34, 6.461, 1.822)
  tree(46.142, 59.795, 6.861, 1.624)
  tree(-55.198, 62.352, 5.066, 1.393)
  taxi(k, surface, 27.485, 69.221, R - 0.456, true)
  taxi(k, surface, 37.631, 65.067, R - 0.41, 'pearl')
}

// The bus aprons sit inside the larger station squares. The barriers at
// the ends of the public passage are the limits of the walkable scene.
export function streetFurniture(k, { surface, tile, tree, hedge }) {
  const roof = finish(
    { roughness: 0.73, emissive: 0x837967, emissiveIntensity: 0 },
    { casts: false },
  )(0xe9e7df)
  roof.mat.userData.windowLight = -0.025
  roof.mat.userData.windowPower = 0.384
  for (const line of routes) {
    k.at(0, -DEPTH, 0, 0, () => {
      portico(k, line, roof)
      rails(k, line)
    })
  }
  median(k, tile, surface, tree, hedge)
  sideStreets(k, surface, tree, hedge)
  for (const [x, s, yaw, t] of [
    [39.118, 29.832, PI, true],
    [39.104, 24.113, PI],
    [39.207, 18.305, PI, true],
    [39.088, 12.494, PI],
    [59.675, 16.602, 0],
    [59.591, 23.174, 0, true],
    [-49.292, 14.469, 0, true],
    [-49.155, 20.148, 0],
    [-49.249, 25.571, 0, true],
  ])
    taxi(k, surface, x, s, yaw, t)
  for (const [x, s, angle, short] of [
    [22.1, -4.711, 0.44],
    [22.094, 20.447, 0.157],
    [24.525, 36.743, 0.49],
    [45.614, 24.386, R],
    [53.408, 1.859, 0.2],
    [56.819, 17.193, 0.3],
    [55.963, 40.447, R],
    [-46.995, 22.854, 0.62],
    [-62.315, 32.0, 1.236],
    [-57.75, 9.622, 2.11],
    [-27.527, 9.795, -R, true],
    [-27.406, 26.315, -R, true],
    [-31.303, 46.116, -R, true],
  ])
    streetLamp(k, x, s, angle, short)
}
