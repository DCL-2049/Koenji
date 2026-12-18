import * as T from 'three/webgpu'
import {
  positionWorld,
  positionLocal,
  normalWorld,
  cameraPosition,
  vec3,
  texture as tex,
  mix,
  float,
} from 'three/tsl'
import { Kit, R, PI, finish, glow, detail, random } from './kit.js'
import { canvas, texture, print, text, rect, circle, stroke, gradient, EN } from './surface.js'
import { glossFloor } from './sky.js'
import { greenCar } from './layout.js'
import { greenInterior } from './green.js'
import { LOCAL } from './walk.js'
import { posters, photograph } from './posterArt.js'

// The luggage racks, window reveals and low heater boxes shade the panels
// even where the platform sun cannot reach the moving train.
function cabinTrim() {
  const p = positionWorld
  const normal = normalWorld
  const view = p.sub(cameraPosition).normalize()
  const reflected = view.reflect(normal)
  const across = p.x.abs().min(p.x.sub(LOCAL).abs()).sub(6.03).abs()
  const y = p.y
  const rack = y.sub(1.854).abs().mul(-8.3).exp().mul(across.smoothstep(0.84, 1.27))
  const corner = y.sub(2.374).abs().mul(-11).exp().mul(across.smoothstep(0.865, 1.289))
  const sill = y.sub(1.031).abs().mul(-17).exp().mul(across.smoothstep(0.888, 1.26))
  const toWall = across.smoothstep(0.741, 1.301)
  const floor = y.smoothstep(0.01, 1.09)
  const shade = floor
    .mul(0.435)
    .add(0.533)
    .mul(rack.mul(0.369).add(sill.mul(0.18)).add(corner.mul(0.165)).oneMinus())
    .mul(toWall.mul(0.116).oneMinus())
  const softbox = reflected.y.sub(0.58).abs().mul(-8).exp().mul(0.087)
  const glint = reflected.x.abs().sub(0.964).abs().mul(-19).exp().mul(0.091)
  const bounce = vec3(0.814, 1.047, 1.152).mul(glint.mul(floor))
  const m = new T.MeshStandardNodeMaterial({ vertexColors: true, metalness: 0.047, roughness: 0.381 })
  m.colorNode = vec3(0.975, 0.991, 0.957).mul(shade)
  m.emissiveNode = bounce.add(vec3(1, 0.935, 0.862).mul(softbox))
  m.userData = { casts: false, receives: true }
  return (color) => ({ mat: m, color })
}
const trim = cabinTrim()
const wall = trim(0xf4f3eb),
  inlay = trim(0xd0d2cf),
  reveal = trim(0x838783)
const shadow = detail(0x252829),
  edge = detail(0x545958),
  grip = finish({ roughness: 0.22, metalness: 0.24 }, { casts: false })(0x1b1d20)
// Brushed tubing picks up the parallel light diffusers and the dark window
// belt at grazing angles, even when the exterior probe faces the platform.
function brushed() {
  const m = new T.MeshStandardNodeMaterial({ vertexColors: true, metalness: 0.89, roughness: 0.21 })
  const view = positionWorld.sub(cameraPosition).normalize()
  const ray = view.reflect(normalWorld)
  const y = ray.y
  const lamp = y.sub(0.69).abs().mul(-16).exp().mul(2.76)
  const side = ray.x.abs().sub(0.914).abs().mul(-19).exp().mul(0.689)
  const bounce = y.add(0.453).abs().mul(-5.7).exp().mul(0.175)
  m.emissiveNode = vec3(0.918, 0.977, 1).mul(lamp.add(side).add(bounce))
  m.userData = { casts: false, receives: true }
  return { mat: m, color: 0xe3e7e6 }
}
const chrome = brushed(),
  yellow = detail(0xffbf24)
const red = detail(0xc93431),
  light = glow(0xfffbed, 3.54)

// Printed pieces inside the carriage are packed into the same atlases as
// the platform signs. Each campaign gets a poster and a wide hanging banner.
function banner(id) {
  const n = id % 6
  return print(
    'car campaign ' + n,
    586,
    243,
    (c, w, h) => {
      const rng = random(635 + n)
      const [ink, paper, accent, title, line, brand] = [
        [
          '#f2fcff',
          '#1c699b',
          '#75b9cf',
          '週末、富士山へ。',
          '山と、湖と、澄みわたる空。',
          'FUJI  /  WEEKEND',
        ],
        ['#fef4db', '#241c50', '#bf486c', '夏を見に行く。', '夜空いっぱい、光の花。', 'SUMMER  •  HANABI'],
        [
          '#f4fff8',
          '#128462',
          '#95d59a',
          'タッチで、電車に。',
          '定期券もチャージも、スマホで。',
          'IC   /   MOBILE',
        ],
        ['#44211e', '#ffddb2', '#f88339', '阿波おどり', '東京・高円寺の夏祭り', 'KŌENJI   •   TOKYO'],
        [
          '#542343',
          '#ffe8e3',
          '#ffadbb',
          '春の東京さんぽ',
          'お気に入りの街を見つけよう。',
          'TOKYO   /   SPRING',
        ],
        ['#104875', '#f5fbff', '#46bfdc', '水とくらす。', '天然水の、やさしい味わい。', 'aqua+   /   WATER'],
      ][n]
      rect(c, 0, 0, w, h, gradient(c, w * 0.6, h, paper, accent))
      if (n === 0 || n === 1 || n === 4) {
        photograph(c, n === 0 ? 'fuji' : n === 1 ? 'hanabi' : 'sakura', 202, 0, 384, h)
        const wash = c.createLinearGradient(205, 0, 417, 0)
        wash.addColorStop(0, paper)
        wash.addColorStop(0.506, paper + 'ee')
        wash.addColorStop(1, paper + '00')
        rect(c, 202, 0, 217, h, wash)
      } else if (n === 2) {
        c.save()
        c.translate(449, 105)
        c.rotate(0.246)
        rect(c, -56, -102, 116, 215, '#24312e', 16)
        rect(c, -51, -97, 106, 201, '#f9f8f3', 12)
        rect(c, -41, -63, 86, 49, '#62ad4c', 9)
        text(c, 'IC', -11, -38, 21, 'white', 800, 63, EN)
        text(c, '¥ 3,000', 0, 8, 21, '#113d37', 660, 80, EN)
        rect(c, -31, 44, 62, 15, '#63b653', 4)
        c.restore()
      } else if (n === 3) {
        for (let i = 0; i < 5; i++) {
          const x = 363 + i * 51,
            y = 24 + i * 14
          rect(c, x + 17, 0, 3, y, '#592446')
          rect(c, x + 6, y, 23, 104, '#331e33')
          rect(c, x - 4, y + 7, 43, 89, '#df212e', 19)
          for (let j = 0; j < 9; j++) rect(c, x - 2, y + 15 + j * 9, 39, 2, '#580f2d77')
          for (let j = 0; j < 3; j++) text(c, '高円寺'[j], x + 17, y + 28 + j * 21, 19, '#fff3bd', 770)
        }
        for (let i = 0; i < 20; i++) rect(c, 328 + 13 * i, 180 + 42 * rng(), 20, 72, '#6b2942')
      } else {
        for (let i = 0; i < 49; i++)
          circle(c, 348 + 230 * rng(), 250 * rng(), rng() * 20, null, '#f2ffff9d', 3)
        rect(c, 423, 27, 38, 29, '#268ac5', 6)
        rect(c, 404, 45, 77, 172, '#e3ffff', 16)
        rect(c, 404, 81, 77, 84, '#2798be')
        text(c, 'aqua+', 442, 120, 19, '#fff', 740, 68, EN)
        rect(c, 409, 50, 8, 151, '#ffffff60', 4)
      }
      text(c, brand, 175, 36, 21, ink, 830, 283, EN)
      text(c, title, 175, 108, 47, ink, 810, 314)
      text(c, line, 175, 169, 20, ink, 630, 309)
      rect(c, 52, 202, 242, 3, ink)
    },
    0.24,
  )
}

export function routeLCD(local, east) {
  const st = local
    ? ['吉祥寺', '西荻窪', '荻窪', '阿佐ケ谷', '高円寺', '中野', '東中野', '大久保', '新宿']
    : ['三鷹', '吉祥寺', '荻窪', '阿佐ケ谷', '高円寺', '中野', '新宿', '四ツ谷', '御茶ノ水']
  if (!east) st.reverse()
  const line = local ? '#e9b80a' : '#ec6026'
  return print(
    'car map' + local + east,
    797,
    282,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#fcfefc')
      rect(c, 0, 0, w, 112, '#19242e')
      rect(c, 0, 109, w, 8, line)
      text(c, local ? '各駅停車' : '快速', 89, 36, 36, '#fff', 740, 150)
      text(c, local ? 'LOCAL' : 'RAPID', 89, 84, 25, line, 700, 143, EN)
      text(c, '高円寺', 284, 49, 66, '#fff', 720, 217)
      text(c, 'Kōenji', 458, 50, 37, '#fff', 550, 119, EN)
      text(c, '次は　' + st[5], 655, 52, 39, '#fff7c7', 630, 228)
      for (let i = 0; i < 9; i++) {
        const x = 46 + i * 88
        if (i !== 8) rect(c, x, 162, 91, 13, i < 4 ? '#adb3ae' : line)
        circle(c, x, 169, i === 4 ? 20 : 12, i === 4 ? '#b91e20' : 'white', i < 4 ? '#afb7bd' : line, 6)
        text(c, st[i], x, 226, i === 4 ? 28 : 24, i === 4 ? '#b91521' : '#1a2432', 700, 78)
      }
      stroke(
        c,
        [
          [766, 156],
          [784, 169],
          [766, 182],
        ],
        line,
        9,
      )
    },
    -1.09,
  )
}

function priority() {
  return print(
    'priority',
    427,
    167,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#048269')
      text(c, '優先席', 96, 56, 54, 'white', 710, 163)
      text(c, 'Priority Seats', 96, 117, 21, 'white', 670, 166, EN)
      for (let j = 0; j < 4; j++) {
        const x = 216 + j * 55
        rect(c, x - 25, 23, 50, 121, '#eaf7ef', 9)
        circle(c, x, 46, 11, '#116954')
        stroke(
          c,
          [
            [x, 60],
            [x - 8, 93],
            [x + 9, 95],
            [x + 14, 124],
          ],
          '#116954',
          10,
        )
        stroke(
          c,
          [
            [x - 16, 72],
            [x - 18, 106],
            [x, 106],
          ],
          '#116954',
          4,
        )
        if (j === 1 || j === 2) circle(c, x + 7, 79, 11, '#116954')
      }
    },
    0.24,
  )
}

function accessible() {
  return print(
    'stroller space',
    740,
    260,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#b11d56')
      const p = '#fff9ef'
      circle(c, 187, 165, 57, null, p, 14)
      circle(c, 176, 47, 21, p)
      stroke(
        c,
        [
          [175, 73],
          [184, 146],
          [248, 146],
          [279, 205],
          [305, 194],
        ],
        p,
        18,
      )
      stroke(
        c,
        [
          [180, 101],
          [230, 101],
        ],
        p,
        13,
      )
      circle(c, 519, 44, 22, p)
      stroke(
        c,
        [
          [517, 76],
          [511, 145],
          [549, 210],
        ],
        p,
        24,
      )
      stroke(
        c,
        [
          [513, 123],
          [481, 209],
        ],
        p,
        22,
      )
      stroke(
        c,
        [
          [515, 81],
          [465, 118],
          [442, 98],
          [421, 129],
        ],
        p,
        14,
      )
      stroke(
        c,
        [
          [360, 123],
          [439, 123],
          [432, 155],
          [386, 155],
        ],
        p,
        24,
      )
      circle(c, 397, 193, 14, p)
      circle(c, 446, 193, 14, p)
    },
    0.24,
  )
}

function notice() {
  return print(
    'emergency call',
    308,
    336,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#f7f6ef')
      rect(c, 0, 0, w, 93, '#cc2427')
      text(c, 'SOS', 91, 47, 66, '#fff', 810, 150, EN)
      text(c, '非常通報', 234, 45, 28, '#fff', 770)
      text(c, 'Emergency call', 154, 121, 28, '#171e24', 730, 280, EN)
      rect(c, 13, 145, w - 26, 6, '#cb3340')
      text(c, '非常の際はボタンを押し', 153, 180, 21, '#1b2231', 670)
      text(c, '乗務員にお知らせください', 153, 211, 20, '#1b2231', 670)
      stroke(
        c,
        [
          [153, 237],
          [153, 302],
        ],
        '#b02b26',
        18,
      )
      stroke(
        c,
        [
          [113, 268],
          [153, 311],
          [193, 268],
        ],
        '#b02b26',
        14,
      )
    },
    0.24,
  )
}

// A single repeatable weave serves all of the cushion colours. The darker
// flecks and broken diagonal stitches stay legible up against the doors.
// Moquette has a short pile, a broken jacquard pattern and a soft sheen at
// grazing angles. Both families use the same mesh and a different dye mix.
function upholstery() {
  const c = canvas(512),
    rng = random(19593)
  rect(c, 0, 0, 512, 512, '#d7cbcb')
  for (let i = 0; i < 4500; i++) {
    const x = rng() * 512,
      y = rng() * 512
    const tone = ['#5e625a60', '#fcf8e758', '#674d516e', '#fff9ea6c', '#a48c7f40', '#fdf8eb77'][i % 6]
    const w = 0.5 + 9 * rng()
    stroke(
      c,
      [
        [x, y],
        [x + 11, y + 19],
      ],
      tone,
      w,
    )
  }
  for (let i = 0; i < 71000; i++) {
    const x = rng() * 512,
      y = rng() * 512
    stroke(
      c,
      [
        [x, y],
        [x + 2, y - 3],
      ],
      rng() > 0.492 ? '#fffef581' : '#30191b40',
      0.3 + rng() * 1.85,
    )
  }
  const cloth = texture(c, true)
  const p = positionLocal
  const n = normalWorld
  const view = positionWorld.sub(cameraPosition).normalize()
  const x = p.x.abs(),
    z = p.z.abs()
  const back = p.y.smoothstep(0.518, 0.626)
  const priority = z.smoothstep(7.9, 8.21)
  const dz = z.add(2.5).mod(5).sub(2.5).abs()
  const hz = mix(dz, z.sub(8.997).abs(), priority)
  const seam = hz
    .mul(1 / 0.441)
    .add(0.5)
    .fract()
    .sub(0.5)
    .abs()
  const valley = seam.smoothstep(0.417, 0.506)
  const satin = view.dot(n).abs().oneMinus().pow(2).mul(0.078)
  const roll = n.y.smoothstep(-0.281, 0.99)
  const piping = hz
    .sub(mix(float(1.544), float(0.661), priority))
    .abs()
    .mul(-11)
    .exp()
  const seamShadow = valley.mul(0.35).add(piping.mul(0.58)).oneMinus()
  const corner = mix(x.sub(1.132).abs(), p.y.sub(0.511).abs(), back).mul(-14.5).exp().mul(0.721).oneMinus()
  const wrap = roll.mul(0.62).add(0.47).add(back.mul(0.47)).mul(seamShadow).mul(corner)
  const pattern = tex(cloth).rgb
  const mapped = mix(pattern.mul(0.66).add(0.26), pattern, back)
  const light = mix(vec3(0.053, 0.043, 0.042), vec3(0.085, 0.086, 0.081), back)
  const bands = p.y.sub(p.z).mul(23).sin().smoothstep(-0.182, 0.197)
  const dye = mix(vec3(1), vec3(1, 0.91, 0.94).mul(bands.mul(0.55).add(0.45)), priority.mul(back))
  const mat = new T.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.868, metalness: 0 })
  mat.colorNode = mapped.mul(wrap).mul(dye)
  mat.emissiveNode = light.mul(satin.mul(12.5).add(0.034)).mul(wrap)
  mat.userData = { casts: false, receives: true }
  return (color, tile) => ({ mat, color, tile })
}

function lino() {
  const c = canvas(512),
    rng = random(76)
  rect(c, 0, 0, 512, 512, '#eeede7')
  for (let i = 0; i < 88049; i++)
    rect(c, rng() * 512, rng() * 512, 1 + rng() * 3, 1, rng() > 0.432 ? '#fff9e69c' : '#4e403815')
  return glossFloor(
    finish({ map: texture(c, true), roughness: 0.294, metalness: 0.03 }, { casts: false })(0xc8b28c, 1.492),
    true,
  )
}

function underSeat() {
  const c = canvas(256, 128)
  // Soft penumbra along the aisle with deeper occlusion against the wall.
  for (let i = 0; i < 128; i++) {
    const x = i / 128
    const a = 0.82 / (1 + Math.exp((x - 0.728) * 13))
    rect(c, 0, i, 256, 1, 'rgba(31,24,22,' + a + ')')
  }
  c.globalCompositeOperation = 'destination-in'
  const g = c.createLinearGradient(0, 0, 256, 0)
  for (const [f, a] of [
    [0, 0],
    [0.028, 0.48],
    [0.104, 1],
    [0.896, 1],
    [0.972, 0.48],
    [1, 0],
  ])
    g.addColorStop(f, 'rgba(0,0,0,' + a + ')')
  rect(c, 0, 0, 256, 128, g)
  return finish({ map: texture(c), transparent: true, depthWrite: false }, { casts: false, unlit: true })()
}

function moulding(points, depth) {
  const shape = new T.Shape()
  for (const [x, y, ...e] of points) {
    if (e.length) shape.quadraticCurveTo(x, y, ...e)
    else if (shape.curves.length || shape.currentPoint.length()) shape.lineTo(x, y)
    else shape.moveTo(x, y)
  }
  shape.closePath()
  const bevel = Math.min(depth * 0.35, 0.007)
  const g = new T.ExtrudeGeometry(shape, {
    depth: depth - 2 * bevel,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
    curveSegments: 3,
  })
  return g.translate(0, 0, -(depth - 2 * bevel) / 2)
}

// Roll the lip over the front edge, dish the middle of each cushion and
// put seams between passengers rather than extruding a single flat bench.
function cushion(back) {
  const profile = back
    ? [
        [1.182, 0.486],
        [1.147, 0.519],
        [1.13, 0.628],
        [1.151, 0.737],
        [1.213, 0.96],
        [1.235, 1.005],
        [1.26, 1.014],
        [1.3, 0.999],
        [1.31, 0.69],
        [1.31, 0.492],
      ]
    : [
        [1.248, 0.381],
        [0.813, 0.383],
        [0.763, 0.407],
        [0.744, 0.455],
        [0.748, 0.492],
        [0.778, 0.522],
        [0.854, 0.543],
        [0.957, 0.536],
        [1.072, 0.514],
        [1.2, 0.499],
        [1.249, 0.467],
      ]
  const v = [],
    ix = [],
    r = profile.length
  const spans = [-0.2195, -0.209, -0.156, 0, 0.156, 0.209, 0.2195]
  for (let i = 0; i < spans.length; i++) {
    const z = spans[i],
      d = Math.abs(z) / 0.2195
    for (let j = 0; j < r; j++) {
      const [x, y] = profile[j]
      const roll = i === 0 || i === spans.length - 1
      const sinking = back ? j > 0 && j < 6 : j > 4 && j < 10
      v.push(
        x + (roll ? (back ? 0.008 : 0.005) : 0) + (sinking && back ? 0.012 * (1 - d * d) : 0),
        y + (roll ? -0.009 : 0) - (sinking && !back ? 0.017 * (1 - d * d) : 0),
        z,
      )
      if (i) {
        const a = i * r + j,
          b = i * r + ((j + 1) % r)
        ix.push(a - r, a, b, b, b - r, a - r)
      }
    }
  }
  for (let i = 1; i < r - 1; i++) {
    const a = (spans.length - 1) * r
    ix.push(0, i, i + 1, a, a + i + 1, a + i)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}

const pipeCurve = (points, radius = 0.016, sides = 9, steps = 14, closed = false) => {
  const path = new T.CatmullRomCurve3(
    points.map(([x, y, z = 0]) => new T.Vector3(x, y, z)),
    closed,
  )
  return new T.TubeGeometry(path, steps, radius, sides, closed)
}
function tooling() {
  const seam = pipeCurve(
    [
      [1.223, 0.303],
      [1.147, 0.277],
      [0.85, 0.326],
      [0.747, 0.377],
      [0.72, 0.461],
      [0.843, 0.922],
      [0.935, 1.046],
      [1.215, 1.193],
      [1.265, 1.199],
      [1.29, 1.127],
    ],
    0.006,
    5,
    29,
  )
  const grab = pipeCurve(
    [
      [-0.017, -0.066],
      [0.056, -0.066],
      [0.068, -0.062],
      [0.07, -0.05],
      [0.01, 0.047],
      [0, 0.052],
      [-0.01, 0.047],
      [-0.07, -0.05],
      [-0.068, -0.062],
      [-0.056, -0.066],
    ],
    0.0109,
    6,
    15,
    true,
  )
  const guard = moulding(
    [
      [0.844, 0.326],
      [0.686, 0.364, 0.721, 0.486],
      [0.85, 0.922],
      [0.874, 1.018, 0.971, 1.072],
      [1.218, 1.203],
      [1.266, 1.219, 1.283, 1.179],
      [1.29, 0.481],
      [1.227, 0.307],
      [1.194, 0.26, 1.139, 0.273],
    ],
    0.039,
  )
  const inset = moulding(
    [
      [0.848, 0.622],
      [0.903, 0.821],
      [1.235, 0.839],
      [1.232, 0.605],
    ],
    0.012,
  )
  const sleeve = pipeCurve(
    [
      [0.674, 1.091],
      [0.679, 1.211],
      [0.702, 1.379],
      [0.77, 1.766],
    ],
    0.019,
    8,
    12,
  )
  const stanchion = pipeCurve(
    [
      [0.869, 0.359],
      [0.746, 0.431],
      [0.706, 0.508],
      [0.676, 0.854],
      [0.697, 1.273],
      [0.769, 1.728],
      [0.791, 1.88],
    ],
    0.0175,
    9,
    18,
  )
  const rail = pipeCurve(
    [
      [0.932, 0.859],
      [0.774, 0.859],
      [0.684, 0.923],
      [0.674, 1.071],
      [0.697, 1.337],
      [0.788, 1.879],
    ],
    0.016,
    9,
    17,
  )
  const lampCove = moulding(
    [
      [0.884, 2.432],
      [1.038, 2.396, 1.17, 2.282],
      [1.262, 2.18],
      [1.318, 2.095],
      [1.318, 2.485],
      [0.866, 2.485],
    ],
    19.51,
  )
  return {
    grab,
    seam,
    sleeve,
    guard,
    inset,
    stanchion,
    rail,
    lampCove,
    seat: cushion(false),
    back: cushion(true),
    cloth: upholstery(),
    floor: lino(),
    shade: underSeat(),
  }
}

function handle(k, mould, z, short, orange = false, local = false) {
  const m = orange ? yellow : local ? detail(0xadb1ae) : grip
  const height = short ? 1.793 : 1.733
  k.box(m, 0.568, (height + 2.115) / 2, z, 0.029, 2.115 - height - 0.072, 0.032)
  k.box(m, 0.568, height + 0.091, z, 0.037, 0.079, 0.039, 0.008)
  k.box(edge, 0.568, height + 0.08, z, 0.04, 0.01, 0.041)
  k.box(m, 0.568, 2.015, z, 0.037, 0.063, 0.046, 0.006)
  k.put(mould.grab, m, 0.568, height, z)
  k.pipe(edge, [0.568, 2.042, z - 0.026], [0.568, 2.042, z + 0.026], 0.025, 8)
}

function rack(k, fine, mould, z, count, prioritySeat, local) {
  const w = count * 0.441
  const y = 1.88
  const stainless = prioritySeat ? yellow : chrome
  k.pipe(chrome, [0.792, y, z - w / 2], [0.792, y, z + w / 2], 0.021, 10)
  k.box(inlay, 1.259, y, z, 0.062, 0.051, w)
  for (let i = 0; i < 6; i++) {
    const x = 0.839 + 0.067 * i
    fine.pipe(chrome, [x, y + 0.012, z - w / 2], [x, y + 0.012, z + w / 2], 0.009, 6, 0.009, true)
  }
  for (let i = 0; i < count; i++) {
    const u = z + (i - (count - 1) / 2) * 0.441
    handle(fine, mould, u, i % 2 === 0, prioritySeat, local)
    fine.box(inlay, 1.034, 1.883, u, 0.479, 0.013, 0.018)
  }
  k.box(shadow, 1.076, 0.332, z, 0.414, 0.11, w - 0.032)
  k.box(inlay, 1.204, 0.224, z, 0.151, 0.264, w - 0.119)
  k.box(reveal, 0.998, 0.356, z, 0.45, 0.043, w, 0.013)
  const seat = mould.cloth(prioritySeat ? 0x3b464b : local ? 0x173b5d : 0x89675c, 0.441)
  const back = mould.cloth(prioritySeat ? 0xbb1833 : local ? 0x244c75 : 0xf3b49a, 0.606)
  for (let i = 0; i < count; i++) {
    const u = z + (i - (count - 1) / 2) * 0.441
    k.put(mould.seat, seat, 0, 0, u)
    k.put(mould.back, back, 0, 0, u)
  }
  for (const t of [-1, 1]) {
    const u = z + t * (w / 2 + 0.018)
    k.put(mould.guard, wall, 0, 0, u)
    fine.put(mould.seam, edge, 0, 0, u + 0.016 * t)
    fine.put(mould.inset, inlay, 0, 0, u + t * 0.019)
    for (let j = 0; j < 4; j++)
      for (let a = 0; a < 3; a++) {
        fine.disc(
          whiteDot,
          0.937 + j * 0.082,
          0.653 + a * 0.067,
          u + t * 0.027,
          0.009,
          t > 0 ? 'back' : 'front',
          6,
        )
      }
    k.put(mould.rail, chrome, 0, 0, u)
    if (prioritySeat) k.put(mould.sleeve, yellow, 0, 0, u)
    fine.pipe(chrome, [0.791, 1.879, u - 0.026], [0.791, 1.879, u + 0.026], 0.031, 9)
    k.box(inlay, 1.034, 1.896, u, 0.516, 0.082, 0.038, 0.018)
    fine.beam(wall, [1.243, 1.896, u], [1.298, 2.082, u], 0.067, 0.043)
    fine.pipe(chrome, [0.792, 1.88, u], [0.575, 2.042, u], 0.013, 7)
    fine.pipe(chrome, [0.568, 2.031, u], [0.568, 2.403, u], 0.011, 7)
    if (count > 3) {
      k.put(mould.stanchion, stainless, 0, 0, z + t * 0.662)
      fine.pipe(chrome, [0.792, 1.879, z + t * 0.662], [0.792, 1.918, z + t * 0.662], 0.022)
    }
  }
}
const whiteDot = detail(0xfffcf2)

// Interior window gasket and sloping lower reveal inside the pressure skin.
function windowTrim(k, fine, x, opening, end) {
  for (const t of [-1, 1]) {
    k.box(shadow, x + t * (opening * 0.5 - 0.019), 1.548, 0.036, 0.044, 1.054, 0.031)
    k.box(shadow, x, 1.548 + t * 0.502, 0.038, opening, 0.037, 0.035)
    k.box(inlay, x + t * (opening * 0.5 + 0.006), 1.547, 0.043, 0.032, 1.045, 0.18)
    k.box(wall, x, 1.547 + t * 0.538, 0.039, opening + 0.024, 0.044, 0.19)
    if (!end && t > 0) fine.box(edge, x, 1.543, 0.045, 0.039, 1.02, 0.034)
    fine.box(chrome, x + t * (opening * 0.5 + 0.023), 1.553, 0.131, 0.016, 1.051, 0.031)
  }
  fine.box(chrome, x, 1.025, 0.147, opening + 0.121, 0.034, 0.052, 0.011)
}

function doorway(k, fine, u, i, local) {
  k.box(wall, u, 2.249, 0.222, 1.542, 0.262, 0.202, 0.023)
  k.box(inlay, u, 2.135, 0.259, 1.461, 0.032, 0.152, 0.009)
  k.box(shadow, u, 2.241, 0.333, 1.139, 0.224, 0.036, 0.013)
  k.face(banner((3 + i + (local ? 2 : 0)) % 6), u + 0.284, 2.242, 0.356, 0.518, 0.19, 'back')
  k.box(reveal, u, 2.133, 0.331, 0.24, 0.017, 0.026)
  for (const t of [-1, 1]) {
    const x = u + t * 1.047
    // A shallow pocket accepts each sliding leaf without covering a window.
    k.box(wall, x, 1.143, 0.1, 0.681, 2.12, 0.014, 0.005)
    k.box(inlay, u + t * 1.381, 1.078, 0.096, 0.026, 1.972, 0.033)
    k.box(reveal, x, 0.14, 0.116, 0.63, 0.117, 0.022)
    k.box(inlay, u + t * 0.711, 1.136, 0.112, 0.032, 2.09, 0.033, 0.009)
    k.box(yellow, u + t * 0.694, 1.124, 0.113, 0.024, 2.089, 0.025)
    fine.box(edge, u + t * 0.725, 1.053, 0.117, 0.01, 1.927, 0.017)
    const a = u + t * 0.784
    fine.pipe(chrome, [a, 0.671, 0.186], [a, 1.585, 0.186], 0.0155, 9)
    for (const y of [0.672, 1.584]) {
      fine.pipe(chrome, [a, y, 0.107], [a, y, 0.182], 0.017, 8)
      fine.disc(chrome, a, y, 0.123, 0.032, 'back', 12)
    }
    const xp = u + t * 1.115
    fine.box(chrome, xp, 1.478, 0.117, 0.424, 0.591, 0.019, 0.006)
    fine.face(
      posters((i * 2 + (t > 0 ? 1 : 0) + (local ? 4 : 0)) % 11),
      xp,
      1.479,
      0.134,
      0.397,
      0.564,
      'back',
    )
    if (t === 1) {
      fine.box(inlay, a, 1.854, 0.12, 0.107, 0.195, 0.021, 0.005)
      fine.disc(edge, a, 1.9, 0.135, 0.031, 'back', 10)
      fine.disc(red, a, 1.9, 0.138, 0.022, 'back', 10)
      fine.disc(edge, a, 1.811, 0.135, 0.031, 'back', 10)
      fine.disc(detail(0x649354), a, 1.811, 0.138, 0.022, 'back', 10)
    }
  }
}

// Regular side panels, end priority bays and luggage space are paired
// diagonally on opposite walls. A turn through PI mirrors the entire side.
function cabinSide(k, fine, mould, local, t) {
  const strap = chrome
  k.pipe(strap, [0.568, 2.042, -9.56], [0.568, 2.042, 9.56], 0.017, 10)
  k.put(mould.lampCove, wall, 0, 0, 0)
  for (const z of [-5, 0, 5]) {
    rack(k, fine, mould, z, 7, false, local)
    k.box(inlay, 1.311, 0.545, z, 0.022, 0.921, 2.213)
  }
  rack(k, fine, mould, 8.997, 3, true, local)
  // Heating unit and a low grab bar in the unseated bay.
  k.box(wall, 1.235, 0.578, -9.016, 0.135, 0.881, 1.443, 0.024)
  k.box(inlay, 1.142, 0.438, -9.028, 0.107, 0.511, 1.071, 0.027)
  fine.box(reveal, 1.088, 0.613, -9.028, 0.016, 0.097, 0.917)
  for (let i = -11; i <= 11; i++) fine.box(inlay, 1.076, 0.612, -9.028 + i * 0.04, 0.011, 0.105, 0.016)
  k.pipe(chrome, [1.053, 0.981, -9.576], [1.053, 0.981, -8.461], 0.019, 9)
  for (const z of [-9.576, -8.461]) k.pipe(chrome, [1.053, 0.981, z], [1.245, 0.981, z], 0.017)
  k.face(accessible(), 0.933, 0.087, -9.015, 1.372, 0.478, [-R, -R, 0])
  k.face(priority(), 1.291, 1.737, 9.283, 0.449, 0.175, 'left')
  fine.box(inlay, 1.297, 1.741, 9.283, 0.008, 0.192, 0.47)

  k.at(1.393, 0, 0, R, () =>
    fine.at(1.393, 0, 0, R, () => {
      for (const z of [-9.297, -5, 0, 5, 9.297]) {
        const end = Math.abs(z) > 8
        windowTrim(k, fine, z, end ? 0.802 : 2.171, end)
      }
      for (let i = 0; i < 4; i++) doorway(k, fine, (i - 1.5) * 5, i, local)
    }),
  )
  // Valance panels cant towards the aisle. Each sits on a separate rail.
  for (let j = -1; j <= 1; j++) {
    for (let n = -1; n <= 1; n++) {
      const z = 5 * j + n * 0.929
      fine.at(1.137, 2.225, z, [0.805, -R, 0], () => {
        fine.box(inlay, 0, 0, 0, 0.925, 0.297, 0.032, 0.006)
        fine.face(banner((j * 3 + n + 12 + (t < 0 ? 2 : 0)) % 6), 0, 0, -0.018, 0.894, 0.273)
      })
    }
    for (const y of [2.124, 2.331])
      fine.pipe(
        chrome,
        [y < 2.2 ? 1.025 : 1.226, y, j * 5 - 1.392],
        [y < 2.2 ? 1.025 : 1.226, y, j * 5 + 1.392],
        0.01,
        6,
      )
  }
  for (const u of [-7.5, -2.5, 2.5, 7.5]) {
    k.box(yellow, 1.147, 0.084, u, 0.356, 0.006, 1.365)
    for (let i = 0; i < 7; i++) fine.box(detail(0xffda58), 1.011 + i * 0.043, 0.089, u, 0.018, 0.005, 1.347)
    for (const d of [-1, 1]) handle(fine, mould, u + 0.359 * d, true, false, local)
    // A low warm-white fixture is recessed into the cove above each door.
    k.box(inlay, 1.001, 2.386, u, 0.058, 0.024, 1.39, 0.005, [0, 0, -0.432])
    k.box(light, 0.994, 2.371, u, 0.041, 0.012, 1.354, 0.004, [0, 0, -0.432])
  }
  k.box(wall, 0.709, 2.437, 0, 0.36, 0.067, 19.516)
  for (let i = -3; i <= 3; i++) {
    const z = i * 2.765
    k.box(inlay, 0.739, 2.388, z, 0.257, 0.077, 2.712, 0.024)
    k.box(light, 0.739, 2.346, z, 0.199, 0.066, 2.642, 0.03)
    fine.box(whiteDot, 0.739, 2.316, z, 0.01, 0.01, 2.641)
    fine.box(edge, 0.444, 2.441, z, 0.086, 0.021, 2.433)
    for (let j = -1; j <= 1; j++) fine.box(inlay, 0.444 + j * 0.031, 2.43, z, 0.014, 0.023, 2.457)
  }
}

function carriageInterior(mould, local) {
  const k = new Kit('Passenger saloon'),
    fine = new Kit('Interior fittings')
  k.box(local ? { ...mould.floor, color: 0x657478 } : mould.floor, 0, 0.07, 0, 2.65, 0.021, 19.567)
  k.box(wall, 0, 2.464, 0, 2.583, 0.054, 19.556)
  for (const t of [-1, 1]) {
    k.at(0, 0, 0, t < 0 ? PI : 0, () =>
      fine.at(0, 0, 0, t < 0 ? PI : 0, () => cabinSide(k, fine, mould, local, t)),
    )
    for (let i = -1; i <= 1; i++) {
      const z = i * 5
      k.box(detail(0x65605a), t * 1.064, 0.081, z, 0.499, 0.003, 3.118)
      k.face(mould.shade, t * 0.915, 0.085, z, 3.609, 0.814, [-R, -t * R, 0])
    }
    k.face(mould.shade, t * 0.915, 0.085, t * 9.006, 1.646, 0.814, [-R, -t * R, 0])
    k.box(detail(0x424850), t * 1.057, 0.081, t * 9.007, 0.518, 0.004, 1.41)
    if (!local)
      for (let i = 0; i < 8; i++)
        k.box(detail(0xbc776f), 0, 0.082, t * (8.325 + i * 0.175), 1.254, 0.004, 0.084)
  }
  for (const i of [-3, -2, -1, 0, 1, 2, 3]) {
    const z = i * 2.362 - 0.108
    for (const x of [-0.478, 0.478]) fine.box(reveal, x, 2.398, z, 0.022, 0.099, 0.017)
    fine.box(reveal, 0, 2.351, z, 1.093, 0.036, 0.021)
    fine.box(inlay, 0, 2.184, z, 1.042, 0.306, 0.012)
    fine.box(reveal, 0, 2.028, z, 1.054, 0.013, 0.018)
    for (const t of [-1, 1])
      for (const d of [-1, 1]) {
        const style = banner((i * 2 + t + (d + 1) / 2 + 12 + (local ? 3 : 0)) % 6)
        fine.face(style, d * 0.259, 2.184, z + t * 0.009, 0.516, 0.295, t < 0 ? 'front' : 'back')
      }
    const vent = z + 1.14
    k.box(inlay, 0, 2.431, vent, 0.811, 0.04, 0.37, 0.007)
    fine.box(edge, 0, 2.407, vent, 0.726, 0.013, 0.309)
    for (let j = -6; j <= 6; j++) fine.box(wall, 0, 2.394, vent + 0.024 * j, 0.742, 0.016, 0.013)
    fine.box(reveal, 0, 2.434, z - 0.443, 1.201, 0.012, 0.012)
  }
  for (const z of [-7.5, -2.5, 2.5, 7.5]) {
    fine.pipe(chrome, [-0.606, 2.045, z], [0.606, 2.045, z], 0.017, 9)
    for (const x of [-0.34, 0.34]) {
      fine.at(x, 0, z + 0.568, R, () =>
        handle(fine, mould, 0, true, local && Math.abs(z) > 7 && x < 0, local),
      )
    }
  }
  const parent = new T.Group()
  for (const kit of [k, fine]) {
    for (const mesh of kit.finish(parent).children) {
      // Shared across cars, with visibility managed per whole group.
      delete mesh.geometry.userData.levels
      mesh.castShadow = false
    }
  }
  return parent
}

// The two line colours share the large geometry tooling. An instanced
// carriage would be cheaper in calls but less effective at portal culling.
export function saloons() {
  const mould = tooling(),
    templates = new Map()
  return (line, scene) => {
    const local = line.platform < 3
    let template = templates.get(local)
    if (!template) {
      template = carriageInterior(mould, local)
      templates.set(local, template)
    }
    return Array.from({ length: line.cars }, (_, index) => {
      let interior = template
      if (greenCar(line, index + 1)) {
        const key = 'green ' + line.direction
        if (!templates.has(key)) templates.set(key, greenInterior(line.direction))
        interior = templates.get(key)
      }
      const car = interior.clone()
      if (!greenCar(line, index + 1)) {
        const end = index === 0 ? 1 : index === line.cars - 1 ? -1 : 0
        for (const part of car.children[0].children) {
          if (part.material !== mould.floor.mat) continue
          // Ordinary saloons share the same floor mesh. The two driving
          // ends get their own small vertex buffers for the reflected pane.
          if (end) part.geometry = part.geometry.clone()
          if (end || !part.geometry.hasAttribute('cabEnd')) {
            const values = new Float32Array(part.geometry.attributes.position.count).fill(end)
            part.geometry.setAttribute('cabEnd', new T.BufferAttribute(values, 1))
          }
        }
      }
      car.name = 'Platform ' + line.platform + ' · saloon ' + (index + 1)
      car.position.x = line.x
      scene.add(car)
      return car
    })
  }
}

// The flexible bellows span the actual gap. Only the driving ends
// terminate the walkable aisle.
export function vestibule(k, cab, car, local) {
  const doorWidth = 1.087
  for (const t of [-1, 1]) {
    k.box(wall, t * 0.941, 1.234, 0.099, 0.778, 2.305, 0.065, 0.018)
    k.box(reveal, t * 0.941, 0.155, 0.139, 0.77, 0.138, 0.02)
    k.box(edge, t * 0.543, 1.123, 0.111, 0.064, 2.091, 0.091, 0.014)
    k.box(chrome, t * 0.541, 1.125, 0.157, 0.062, 2.093, 0.027, 0.01)
    k.box(inlay, t * 0.771, 1.149, 0.135, 0.303, 0.446, 0.026, 0.016)
    k.face(notice(), t * 0.771, 1.249, 0.151, 0.228, 0.224, 'back')
    k.disc(reveal, t * 0.771, 1.042, 0.158, 0.061, 'back', 8)
    k.disc(red, t * 0.771, 1.042, 0.163, 0.044, 'back', 12)
    k.box(chrome, t * 0.871, 1.758, 0.142, 0.448, 0.53, 0.034, 0.007)
    k.face(posters((car + (t > 0 ? 5 : 0)) % 11), t * 0.871, 1.758, 0.162, 0.421, 0.508, 'back')
    if (!cab) {
      k.box(shadow, t * 0.842, 1.223, -0.012, 0.628, 2.334, 0.141)
      k.box(edge, t * 0.622, 1.16, -0.102, 0.148, 2.104, 0.133)
      for (let j = 0; j < 4; j++) k.box(shadow, t * 0.627, 1.157, -0.043 - j * 0.033, 0.211, 2.136, 0.019)
    }
  }
  k.box(wall, 0, 2.272, 0.08, 1.159, 0.252, 0.133, 0.016)
  k.box(chrome, 0, 2.171, 0.149, 1.142, 0.048, 0.026)
  k.face(
    print(
      'inside number ' + car + local,
      183,
      95,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#25282a')
        rect(c, 0, h - 13, w, 13, local ? '#efc521' : '#e96822')
        text(c, car, 42, 39, 65, 'white', 810, 57, EN)
        text(c, '号車', 120, 38, 32, 'white', 630)
      },
      0.24,
    ),
    0,
    2.286,
    0.151,
    0.24,
    0.123,
    'back',
  )
  if (cab) {
    // A clear centre pane opens the view to the line through the end
    // windscreen. There is still a solid lower panel and a locked door.
    k.box(inlay, 0, 0.574, 0.097, doorWidth, 0.967, 0.09, 0.01)
    k.box(inlay, 0, 2.058, 0.097, doorWidth, 0.229, 0.09, 0.01)
    for (const sign of [-1, 1]) {
      k.box(inlay, sign * 0.462, 1.501, 0.097, 0.163, 0.886, 0.089)
      k.box(edge, sign * 0.372, 1.501, 0.059, 0.039, 0.917, 0.213, 0.008)
      k.box(shadow, sign * 0.36, 1.501, 0.164, 0.025, 0.906, 0.017, 0.007)
    }
    for (const height of [1.066, 1.94]) {
      k.box(edge, 0, height, 0.062, 0.751, 0.046, 0.207, 0.008)
      k.box(shadow, 0, height, 0.164, 0.735, 0.028, 0.016, 0.006)
    }
    k.box(reveal, 0, 1.966, 0.168, 0.802, 0.056, 0.045, 0.009)
    k.box(chrome, 0, 1.034, 0.167, 0.81, 0.027, 0.055, 0.006)
    for (let i = 0; i < 3; i++) k.box(reveal, 0, 1.906 - i * 0.019, 0.155, 0.689, 0.015, 0.013)
    k.face(
      print(
        'staff door',
        392,
        107,
        (c, w, h) => {
          rect(c, 0, 0, w, h, '#e1e2dc')
          text(c, '乗 務 員 室', 196, 29, 44, '#212729', 660)
          text(c, 'Crew cabin', 196, 80, 26, '#212729', 650, 200, EN)
        },
        0.24,
      ),
      0,
      0.912,
      0.148,
      0.506,
      0.14,
      'back',
    )
    k.box(chrome, 0.423, 1.116, 0.146, 0.042, 0.271, 0.057)
    k.box(chrome, 0, 0.195, 0.14, doorWidth, 0.199, 0.028)
  } else {
    k.box(reveal, 0, 0.036, -0.046, 1.242, 0.09, 0.244)
    k.box(chrome, 0, 0.078, 0.043, doorWidth, 0.012, 0.247)
    for (let j = 0; j < 6; j++) k.box(edge, 0, 0.085, 0.023 - j * 0.029, doorWidth, 0.003, 0.011)
    k.box(shadow, 0, 2.267, -0.061, 1.502, 0.217, 0.221)
  }
}
