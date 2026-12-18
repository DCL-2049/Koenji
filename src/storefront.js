import * as T from 'three/webgpu'
import { mix, uniform, uv, texture as sample } from 'three/tsl'
import { Kit, PI, detail, steel, enamel, random, glow } from './kit.js'
import { text, stroke, circle, EN, canvas, texture, print, rect, gradient } from './surface.js'
import { LOCAL, HALL_AXIS, DEPTH } from './layout.js'
import { shopMetal, woodFinish } from './retail.js'

const bronze = enamel(0x262429),
  steelTrim = steel(0xa69e96)
const white = glow(0xf9fff6, 2.91)
const green = enamel(0x208a39)
const sides = [-1, 1]

// A single full-HD-ratio panel. The size and the south jamb location
// are from JR Cross, NewDays Vision 2026, Chuo line, p.12. All three
// slides are painted here. Crossfades cost only one scalar uniform.
function visionPanel() {
  const w = 768,
    h = 432
  const rng = random(829)
  const slides = [0, 1, 2].map((j) => {
    const c = canvas(w, h)
    const base =
      j === 0
        ? ['#062150', '#1454a7', '#061c52']
        : j === 1
          ? ['#f8e6bd', '#f8f0da', '#ddb76d']
          : ['#135b49', '#008044', '#a5af2e']
    rect(c, 0, 0, w, h, gradient(c, 0, h, ...base))
    if (!j) {
      for (let i = 0; i < 32; i++) {
        const x = rng() * w,
          y = rng() * h,
          r = 12 + rng() * 68,
          g = c.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, '#31aaed33')
        g.addColorStop(1, '#1466e600')
        circle(c, x, y, r, g)
      }
      c.transform(1, 0, -0.154, 1, 26, 0)
      text(c, 'NewDays', 375, 153, 126, '#f5faff', 920, 597, EN)
      c.setTransform(1, 0, 0, 1, 0, 0)
      text(c, 'V I S I O N', 377, 269, 109, '#ffffff', 880, 579, EN)
      text(c, 'STATION   MEDIA     /     KŌENJI', 381, 381, 16, '#cdf6ff', 720, 502, EN)
    } else if (j === 1) {
      // Original rice ball display, a nori wrapper, salmon and individual grains.
      for (let i = 0; i < 7100; i++) {
        const y = rng() * 253,
          span = y * 0.534 + 12,
          x = 178 + (rng() - 0.5) * span * 2
        const r = Math.floor(233 + rng() * 22)
        rect(c, x, y + 87, 13, 8, 'rgb(' + r + ',' + (r - 1) + ',' + (r - 19) + ')', 4)
      }
      rect(c, 123, 198, 135, 152, gradient(c, 122, 0, '#252b18', '#40452a', '#17241c'), 3)
      for (let i = 0; i < 712; i++) rect(c, 126 + rng() * 125, 202 + rng() * 144, 3, 2, '#cede9350')
      rect(c, 352, 58, 363, 64, '#20653d', 8)
      text(c, '今日のおにぎり', 532, 86, 38, 'white', 760, 339)
      text(c, '手巻き', 528, 193, 56, '#452b19', 690, 332)
      text(c, '紅 しゃけ', 529, 289, 76, '#b53e1a', 830, 385)
      text(c, 'NewDays    •    KŌENJI', 527, 382, 25, '#4a6433', 830, 376, EN)
    } else {
      for (let j = 0; j < 16; j++) {
        const x = 150 + j * 39,
          y = 50 + rng() * 250
        c.beginPath()
        c.arc(x, y, j * 7 + 6, 0, 2 * PI)
        c.strokeStyle = '#cdffcb28'
        c.lineWidth = 2
        c.stroke()
      }
      rect(c, 84, 106, 257, 202, '#eff6e7', 22)
      rect(c, 86, 141, 253, 49, '#96c244')
      text(c, 'IC', 210, 245, 91, '#0d6a49', 780, 182, EN)
      text(c, '交通系 IC カードで', 535, 150, 40, '#ffffff', 650, 354)
      text(c, 'かんたん決済。', 539, 221, 44, '#ffffff', 760, 346)
      text(c, 'タッチでお買い物', 542, 289, 27, '#eef49f', 710, 292)
      text(c, 'NewDays', 386, 376, 42, 'white', 820, 300, EN)
    }
    for (let i = 0; i < h; i += 3) rect(c, 0, i, w, 0.7, '#11132243')
    return sample(texture(c), uv()).rgb
  })
  const clock = uniform(0)
  const mat = new T.MeshBasicNodeMaterial()
  const blend = (a, b, x) => mix(a, b, clock.smoothstep(x - 0.6, x))
  mat.name = 'Dila · NewDays Vision'
  mat.colorNode = blend(blend(blend(slides[0], slides[1], 8), slides[2], 16), slides[0], 24).mul(1.57)
  mat.userData = { casts: false, receives: false }
  return {
    display: { mat, color: 0xffffff },
    run: (t) => {
      clock.value = t % 24
    },
  }
}

const doorSign = (right, store) =>
  print(
    'automatic entrance ' + right + store,
    427,
    69,
    (c, w, h) => {
      rect(c, 0, 0, w, h, store ? '#118740' : '#f9f5df')
      const ink = store ? '#fff' : '#343331',
        x = right ? 375 : 55,
        s = right ? 1 : -1
      text(c, '自動', 214, 31, 42, ink, 680, 179)
      text(c, 'AUTO', 214 - s * 127, 36, 23, ink, 680, 103, EN)
      stroke(
        c,
        [
          [x - 41, 34],
          [x + 41, 34],
        ],
        ink,
        7,
      )
      stroke(
        c,
        [
          [x + s * 13, 10],
          [x + s * 42, 34],
          [x + s * 13, 58],
        ],
        ink,
        8,
      )
    },
    0.13,
  )

function autoDoors(parent, site, pane) {
  const { cafe, x, z, kind } = site
  const market = kind === 'newdays',
    bakery = kind === 'bakery'
  const frame = bakery ? woodFinish : bronze
  const pair = sides.map((sign) => {
    const door = new Kit('Sliding glass · ' + kind)
    for (const u of sides) {
      door.box(frame, u * 0.492, 1.073, 0, 0.043, 2.099, 0.051, 0.004)
      door.box(frame, 0, 1.071 + u * 1.012, 0, 0.964, 0.075, 0.049)
      door.face(pane, 0, 1.066, u * 0.004, 0.956, 1.963, u > 0 ? 'back' : 'front')
      door.face(
        doorSign(u < 0 ? sign > 0 : sign < 0, market),
        0,
        market ? 0.775 : 1.171,
        u * 0.009,
        0.576,
        0.085,
        u > 0 ? 'back' : 'front',
      )
    }
    if (market) {
      door.box(green, 0, 0.775, 0, 0.965, 0.094, 0.013)
      door.box(detail(0xc1beaa), 0, 0.327, 0, 0.964, 0.451, 0.012)
    }
    const leaf = door.finish(parent)
    leaf.rotation.y = cafe ? 0 : PI
    leaf.position.set(x, -DEPTH, -z + (cafe ? -0.122 : 0.122))
    return leaf
  })
  let last = -1,
    held = -1,
    open = 0,
    px = 0,
    pz = 0
  return (eye, t) => {
    const u = Math.abs(eye.x - x),
      v = Math.abs(eye.z + z)
    const reset =
      last < 0 || t < last || t - last > 1 || Math.abs(px - eye.x) > 0.71 || Math.abs(pz - eye.z) > 0.71
    px = eye.x
    pz = eye.z
    const dt = Math.max(0, t - last)
    const active = u < 1.518 && v < 2.87 && eye.y < -4.94
    if (reset) held = -1
    if (active) held = t + 1.571
    const target = t < held ? 1 : 0
    // At full running speed the leaves reach their pockets before
    // the player reaches the mat, even when coming in diagonally.
    open =
      reset || (active && v < 0.902) ? target : T.MathUtils.clamp(target, open - dt * 1.23, open + dt * 1.889)
    const delta = 0.515 + 0.991 * (open * open * (3 - 2 * open))
    for (const [i, leaf] of pair.entries()) leaf.position.x = x + sides[i] * delta * (cafe ? 1 : -1)
    last = t
  }
}

export function storefronts(parent, pane, sites) {
  const screen = sites.find((s) => s.controller).controller
  const move = sites.map((site) => autoDoors(parent, site, pane))
  return (eye, time) => {
    screen.run(time)
    for (const update of move) update(eye, time)
  }
}

// Black aluminium profiles, luminous transom, sensors and glass decals.
export function glazedEntry(k, x, s, kind) {
  const cafe = kind === 'cafe',
    bakery = kind === 'bakery',
    market = kind === 'newdays'
  const frame = bakery ? woodFinish : bronze
  const z = HALL_AXIS - s
  const controller = market ? visionPanel() : null
  k.box(frame, 0, 2.167, 0.119, 2.167, 0.124, 0.129, 0.009)
  for (const t of sides) {
    k.box(steelTrim, 0, 0.033, 0.109 + t * 0.032, 2.106, 0.008, 0.017)
    k.box(frame, 0, 2.218, t * 0.113, 5.886, 0.084, 0.043)
    k.box(steelTrim, 0, 2.181, t * 0.141, 5.828, 0.014, 0.017)
    k.box(bronze, 0, 2.23, t * 0.151, 0.193, 0.043, 0.041, 0.016)
    k.box(glow(0xadf172, 0.72), 0.057, 2.226, t * 0.173, 0.012, 0.006, 0.005)
    for (const u of [1.08, 1.996, 2.89]) {
      k.box(frame, t * u, 2.267, 0, 0.039, 0.357, 0.143)
      k.box(steelTrim, t * u, 2.342, -0.084, 0.023, 0.075, 0.019)
    }
    if (!bakery) {
      for (let i = 0; i < 4; i++) k.box(steelTrim, t * 1.996, 0.817 + i * 0.026, -0.032, 1.856, 0.005, 0.006)
    }
    if (market) {
      k.box(enamel(0xddd9c9), t * 1.994, 0.444, 0.018, 1.839, 0.609, 0.014)
      k.box(green, t * 1.994, 0.775, -0.013, 1.852, 0.125, 0.027)
      k.box(detail(0xdfe33f), t * 1.994, 0.832, -0.031, 1.85, 0.012, 0.011)
      k.face(
        print(
          'Entry decals ' + t,
          611,
          55,
          (c, w, h) => {
            rect(c, 0, 0, w, h, '#1e813c')
            for (let i = 0; i < 5; i++) {
              rect(c, 42 + i * 83, 1, 62, 53, '#262b29')
              text(c, ['IC', '¥', 'ATM', '酒', 'たばこ'][i], 73 + i * 83, 26, 27, '#effee9', 720, 54)
            }
            text(c, 'i', 511, 24, 42, 'white', 670, 95, EN)
          },
          0.15,
        ),
        t * 1.489,
        0.772,
        -0.029,
        0.735,
        0.093,
      )
    }
  }
  if (market) {
    // Stop short of the advertising pier shared with the bakery.
    const fascia = 0.205
    k.box(shopMetal, fascia, 2.632, -0.278, 5.469, 0.504, 0.382, 0.008)
    k.box(steelTrim, fascia, 2.391, -0.317, 5.465, 0.043, 0.467)
    k.box(steelTrim, fascia, 2.876, -0.395, 5.441, 0.048, 0.298, 0.011)
    const face = print(
      'shop ribbon',
      1558,
      115,
      (c, w, h) => {
        rect(c, 0, 0, w, h, gradient(c, 0, h, '#157233', '#4fa744', '#187a38'))
        rect(c, 0, h - 27, w, 12, '#b6e149')
        rect(c, 0, 4, w, 3, '#f3ffe9')
        for (const u of [174, 508, 968, 1349]) {
          rect(c, u, 0, 7, h, '#c5c7b9')
          rect(c, u + 6, 0, 4, h, '#304b2b')
        }
        c.transform(1, 0, -0.153, 1, 8, 0)
        text(c, 'New', 660, 52, 87, '#ffffff', 885, 160, EN)
        text(c, 'Days', 833, 52, 87, '#ecffab', 837, 185, EN)
      },
      -1.53,
    )
    k.face(face, fascia, 2.636, -0.473, 5.463, 0.424)
    for (let j = -6; j <= 6; j++) {
      k.box(detail(0xededdf), fascia + j * 0.406, 2.367, -0.322, 0.36, 0.016, 0.214)
      k.box(white, fascia + j * 0.406, 2.349, -0.371, 0.333, 0.026, 0.092, 0.005)
    }
    const title = print(
      'Under canopy light',
      589,
      77,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#101b1b')
        text(c, '駅で、おトクに。', 145, 38, 25, '#e9e9ea', 655, 260)
        text(c, 'おにぎり', 335, 38, 24, '#ecdc91', 775, 135)
        text(c, '20円引', 496, 36, 49, '#eac43c', 870, 162)
      },
      -0.914,
    )
    k.face(title, 0, 2.119, 0.517, 1.88, 0.221)
    k.box(bronze, 0, 2.116, 0.545, 1.909, 0.243, 0.036)
    for (const dx of [-0.818, 0.818]) k.pipe(steelTrim, [dx, 2.221, 0.545], [dx, 3.095, 0.545], 0.008)
    // 65-inch 16:9 display, south of the entrance.
    k.box(bronze, 2.084, 1.287, -0.122, 1.593, 1.096, 0.082, 0.015)
    k.face(controller.display, 2.084, 1.352, -0.166, 1.439, 0.81)
    k.box(detail(0x393636), 2.087, 0.805, -0.174, 1.47, 0.036, 0.026, 0.003)
    for (const u of [1.388, 2.769]) {
      k.box(bronze, u, 1.044, -0.083, 0.043, 1.958, 0.069, 0.005)
      k.box(bronze, u, 0.975, -0.039, 0.06, 0.073, 0.177)
    }
    for (const x of [-2.406, -1.562]) {
      k.box(bronze, x, 1.419, -0.046, 0.692, 0.844, 0.064)
      k.face(
        print(
          'shop window ' + x,
          402,
          517,
          (c, w, h) => {
            const red = x < -2
            rect(c, 0, 0, w, h, '#f9efde')
            rect(c, 9, 9, w - 18, 96, red ? '#c83327' : '#23613f')
            text(c, red ? 'お得なセール' : '駅のコンビニ', 201, 54, 43, '#fffaf0', 820, 349)
            text(c, red ? 'サンドイッチ' : 'おむすび', 201, 168, 51, '#322d26', 730, 373)
            text(c, red ? '30円' : '20円', 201, 292, 144, red ? '#bf3921' : '#2a6956', 910, 341)
            text(c, '引き', 201, 401, 66, '#c13c24', 770)
            text(c, 'NewDays  •  KŌenji', 201, 480, 19, '#352820', 570, 307, EN)
          },
          0.166,
        ),
        x,
        1.423,
        -0.082,
        0.602,
        0.754,
      )
    }
  }
  return { cafe, kind, x: LOCAL - x, z, controller }
}
