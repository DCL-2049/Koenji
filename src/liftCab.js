import * as T from 'three/webgpu'
import { positionLocal, positionWorld, normalWorldGeometry, cameraPosition, vec3 } from 'three/tsl'
import { Kit, PI, R, random, finish, steel, enamel, glow, detail } from './kit.js'
import { rect, circle, canvas, texture, print, text, EN } from './surface.js'
import { liftLabel, controlPrint, doorButton, warning } from './liftArt.js'

const rubber = detail(0x202126),
  shadow = detail(0x111419),
  fillet = steel(0x82837d)
const keyLight = glow(0xffac35, 2.23)
const sides = [-1, 1]
export const liftWindow = finish(
  {
    transparent: true,
    opacity: 0.198,
    metalness: 0.39,
    roughness: 0.115,
    depthWrite: false,
    side: T.DoubleSide,
    emissive: 0x122022,
    emissiveIntensity: 0.43,
  },
  { casts: false, receives: false },
)(0x90a9ae)

liftWindow.mat.userData.cabGlass = true
export const liftLeaf = finish(
  { roughness: 0.35, metalness: 0.46, emissive: 0x444542, emissiveIntensity: 0.72 },
  { casts: false, receives: true },
)(0xc6c4bb)
liftLeaf.mat.userData.cabLeaf = true

// A diffuse reflection of the paired ceiling diffusers, a darker sill
// and the horizontal grain in the brushed finish. The streaks change
// with the eye direction, and rise and fall with the car.
export function liftFinishes() {
  const c = canvas(256, 512),
    rng = random(808)
  rect(c, 0, 0, 256, 512, '#e7e7e5')
  for (let i = 0; i < 2209; i++)
    rect(
      c,
      rng() * 358 - 103,
      rng() * 512,
      rng() * 325,
      rng() * 0.98 + 0.36,
      rng() < 0.55 ? '#ffffff55' : '#4f4f4e19',
    )
  const mat = new T.MeshStandardNodeMaterial({
    vertexColors: true,
    map: texture(c, true),
    roughness: 0.278,
    metalness: 0.822,
  })
  mat.userData = { casts: false, receives: true, cabSteel: true }
  const dir = positionWorld.sub(cameraPosition).normalize().reflect(normalWorldGeometry)
  const at = positionLocal.y.sub(1.25)
  const spread = dir.y.add(at.mul(0.34))
  const side = dir.x.add(dir.z.mul(0.659))
  const white = spread.sub(0.713).abs().mul(-6.4).exp()
  const ceiling = side.abs().sub(0.32).abs().mul(-5.2).exp()
  const shine = white.mul(ceiling.mul(0.76).add(0.35))
  const wall = spread.smoothstep(-0.71, -0.44).mul(spread.smoothstep(0.12, 0.8).mul(0.154).add(0.171))
  const trim = side.mul(11).sin().abs().pow(14).mul(0.068)
  mat.emissiveNode = vec3(0.96, 0.975, 0.992).mul(wall.add(trim).add(shine).add(0.041))
  const metal = { mat, color: 0xbcbdba, tile: 0.565 }
  const lining = new T.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.336, metalness: 0.146 })
  lining.userData = { casts: true, receives: true }
  const p = positionLocal
  const edge = p.x.abs().mul(p.z.abs()).smoothstep(0.426, 0.718)
  const toe = p.y.smoothstep(0.09, 0.697)
  const gain = toe.mul(0.618).add(0.382).mul(edge.mul(-0.513).add(1))
  const sideWall = p.x.abs().smoothstep(0.853, 0.875)
  const handRail = p.y.sub(0.71).abs().mul(-22).exp().mul(0.426)
  const sill = p.y
    .sub(1.198)
    .abs()
    .mul(-16)
    .exp()
    .mul(0.33)
    .mul(p.z.abs().smoothstep(0.496, 0.563).oneMinus())
  const control = p.y
    .sub(0.845)
    .abs()
    .mul(-65)
    .exp()
    .mul(0.634)
    .mul(p.z.abs().smoothstep(0.431, 0.498).oneMinus())
  const contact = sideWall.mul(handRail.add(sill).add(control)).oneMinus()
  lining.emissiveNode = vec3(0.288, 0.291, 0.28).mul(gain).mul(contact)
  lining.aoNode = contact.mul(toe.mul(0.44).add(0.56))
  const panel = { mat: lining, color: 0xdbdbd2 }
  return { metal, panel }
}

function rubberFloor() {
  return print(
    'cab vinyl tile',
    743,
    709,
    (c, w, h) => {
      const rng = random(981)
      rect(c, 0, 0, w, h, '#7f8588')
      for (let i = 0; i < 39311; i++)
        circle(c, rng() * w, rng() * h, rng() * 1.41 + 0.37, rng() < 0.34 ? '#fdfbf536' : '#26242e42')
      for (let i = 0; i < 6; i++) {
        c.strokeStyle = '#2b242317'
        c.lineWidth = 1.3
        c.beginPath()
        c.arc(rng() * w, rng() * h, rng() * 241, 1, rng() * 4)
        c.stroke()
      }
      rect(c, 0, 0, w, 38, '#dcb33e')
      rect(c, 0, h - 38, w, 38, '#dcb33e')
      for (const length of [1, 4, 7, 10, 14, 19, 26, 34, 46, 60]) {
        c.strokeStyle = '#15171921'
        c.lineWidth = length
        c.strokeRect(0, 0, w, h)
      }
    },
    0.29,
  )
}

function diffuser() {
  return print(
    'prismatic lift ceiling',
    512,
    367,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#f3f4fc')
      for (let i = 0; i < w; i += 5) rect(c, i, 0, 1, h, '#5155471a')
      for (let j = 0; j < h; j += 5) rect(c, 0, j, w, 1, '#40404917')
      for (const a of [3, 6, 11, 17, 24, 35, 49, 73]) {
        c.lineWidth = a
        c.strokeStyle = '#49442f0d'
        c.strokeRect(0, 0, w, h)
      }
    },
    -2.56,
  )
}

function capScrew(k, x, y, z) {
  k.disc(shadow, x, y, z, 0.0054, 'front', 10)
  k.disc(fillet, x, y, z - 0.001, 0.0047, 'front', 10)
  k.box(rubber, x, y, z - 0.0019, 0.0062, 0.0008, 0.0012)
}

// The raised signs use six-dot Japanese Braille. The first dot is
// upper left. Read down the first column, then down the right.
const cells = {
  1: ['3456', '1'],
  2: ['3456', '12'], // number sign, then the digit
  open: ['1', '1246'], // アケ
  close: ['1256', '123456'], // シメ
  bell: ['1236', '45', '2456', '25'], // ヒジョー
  up: ['14', '124'],
  down: ['1256', '135'],
}
export function raisedLabel(k, id, x, y, z) {
  const codes = cells[id]
  k.box(steel(0x878983), x, y, z - 0.00035, codes.length * 0.00622 + 0.00265, 0.011, 0.0007, 0.00033)
  for (const [j, cell] of codes.entries())
    for (const dot of cell) {
      const a = dot - 1
      const dx = 0.00622 * (j - (codes.length - 1) / 2) + (a > 2 ? 0.00113 : -0.00113)
      k.sphere(steel(0xdedfd8), x + dx, y + 0.00238 * (1 - (a % 3)), z - 0.0008, 0.00084, 0.00084, 0.00062, 6)
    }
}
function key(k, x, y, z, r, id, on, wide = false) {
  k.at(x, y, z, 0, () => {
    k.box(rubber, 0, 0, 0.0005, r * 2.58, r * 2.58, 0.004, 0.0018)
    k.box(steel(0xb8b6ac), 0, 0, -0.002, r * 2.43, r * 2.43, 0.003, 0.0014)
    k.box(shadow, 0, 0, -0.004, r * 2.18, r * 2.18, 0.005, 0.0024)
    k.box(enamel(0x22272b), 0, 0, -0.006, r * 2.05, r * 2.05, 0.006, 0.0027)
    k.face(doorButton(id), 0, 0, -0.0092, r * 1.72, r * 1.72)
    const left = !wide && id !== 'close' && id !== 'open'
    if (left) raisedLabel(k, id, -r * 1.29 - (id === 'bell' ? 0.019 : 0.011), 0, 0)
    else raisedLabel(k, id, 0, 1.29 * r + 0.011, 0)
  })
  // Separate selection lamps are oriented in the same local frame as
  // the controls. No per-frame texture upload while the car is moving.
  if (on) {
    for (const t of sides) {
      on.box(keyLight, x + t * r * 1.055, y, z - 0.008, r * 0.101, r * 2.173, 0.002)
      on.box(keyLight, x, y + t * r * 1.055, z - 0.008, r * 2.173, r * 0.101, 0.002)
    }
  }
}

function tallConsole(k, local, lamps) {
  const w = 0.209,
    h = 0.972,
    z = -0.014
  k.box(rubber, 0, 1.282, 0.004, w + 0.016, h + 0.024, 0.018, 0.006)
  k.box(fillet, 0, 1.282, -0.005, w + 0.008, h + 0.01, 0.015, 0.006)
  k.face(controlPrint(local, false), 0, 1.282, z, w, h)
  const x = (px) => (px / 256 - 0.5) * w,
    y = (py) => 1.282 + h * (0.5 - py / 1194)
  for (const i of sides) for (const j of sides) capScrew(k, i * 0.092, 1.282 + j * 0.467, z - 0.0007)
  key(k, 0, y(419), z, 0.03, 'bell')
  for (const i of sides) key(k, i * 0.052, y(554), z, 0.029, i === -1 ? 'open' : 'close')
  key(k, x(75), y(772), z, 0.03, '2', lamps[1])
  key(k, x(75), y(936), z, 0.03, '1', lamps[0])
  k.face(liftLabel('非常ボタン', 'Emergency', '#dfb539', '#332816', 0.25), 0, 1.841, z + 0.006, 0.178, 0.061)
  k.box(rubber, 0, 0.615, 0.001, 0.114, 0.127, 0.011)
  k.box(fillet, 0, 0.615, -0.003, 0.106, 0.118, 0.012, 0.003)
  k.disc(rubber, 0, 0.612, -0.011, 0.019)
  k.disc(steel(0xcec9bc), 0, 0.612, -0.012, 0.015)
  k.box(shadow, 0, 0.612, -0.013, 0.004, 0.022, 0.002)
}

function accessibleConsole(k, local, lamps, metal) {
  const w = 0.833,
    h = 0.284,
    z = -0.019
  k.box(rubber, 0, 1.015, 0.001, 0.894, 0.328, 0.032, 0.008)
  k.box(metal, 0, 1.015, -0.004, 0.882, 0.317, 0.026, 0.011)
  k.face(controlPrint(local, true), 0, 1.015, z, w, h)
  const x = (px) => (px / 979 - 0.5) * w,
    y = (py) => 1.015 + h * (0.5 - py / 335)
  for (const i of sides) for (const j of sides) capScrew(k, i * 0.423, 1.015 + j * 0.137, z)
  key(k, x(151), y(158), z, 0.0325, '2', lamps[1], true)
  key(k, x(362), y(158), z, 0.0325, '1', lamps[0], true)
  key(k, x(631), y(166), z, 0.032, 'open', null, true)
  key(k, x(763), y(166), z, 0.032, 'close', null, true)
  key(k, x(896), y(166), z, 0.031, 'bell', null, true)
  k.box(rubber, 0, 0.83, -0.002, 0.89, 0.009, 0.009)
}

function rail(k, metal) {
  k.pipe(metal, [-0.626, 0.77, -0.095], [0.626, 0.77, -0.095], 0.021, 18)
  for (const t of sides) {
    const x = t * 0.659
    k.pipe(metal, [x, 0.77, 0.002], [x, 0.77, -0.062], 0.021, 18)
    k.pipe(metal, [x, 0.77, 0], [x, 0.77, -0.014], 0.038, 16)
    let last = [x, 0.77, -0.062]
    for (let i = 1; i <= 7; i++) {
      const a = (R * i) / 7
      const p = [t * (0.626 + 0.033 * Math.cos(a)), 0.77, -0.062 - 0.033 * Math.sin(a)]
      k.pipe(metal, last, p, 0.021, 16)
      last = p
    }
  }
}

function head(k, led, metal) {
  k.box(metal, 0, 2.207, 0.007, 1.76, 0.238, 0.081, 0.003)
  k.box(rubber, 0, 2.207, -0.034, 0.773, 0.174, 0.014, 0.005)
  k.face(led.style, 0, 2.207, -0.042, 0.734, 0.129)
  for (const t of sides) {
    k.box(rubber, t * 0.556, 2.212, -0.036, 0.115, 0.128, 0.018, 0.008)
    for (let j = 0; j < 10; j++) k.box(metal, t * 0.556, 2.161 + 0.011 * j, -0.046, 0.101, 0.0045, 0.005)
  }
}

export function cabInterior(car, local, led, lamps, { metal, panel }) {
  car.box(rubber, 0, -0.016, 0, 1.922, 0.068, 1.824)
  car.face(rubberFloor(), 0, 0.024, 0, 1.794, 1.53, 'top')
  car.box(metal, 0, 2.339, 0, 1.905, 0.091, 1.766)
  car.box(panel, 0, 2.293, 0, 1.779, 0.052, 1.518, 0.005)
  for (const t of sides) {
    car.box(shadow, 0, 2.264, t * 0.317, 1.183, 0.017, 0.575)
    car.box(metal, 0, 2.256, t * 0.317, 1.156, 0.014, 0.548)
    car.face(diffuser(), 0, 2.247, t * 0.317, 1.118, 0.519, 'bottom')
    for (let i = 0; i < 4; i++) car.box(rubber, t * (0.67 + 0.023 * i), 2.263, 0, 0.009, 0.01, 1.208)
    for (const j of sides) {
      car.disc(fillet, t * 0.808, 2.263, j * 0.593, 0.036, 'bottom')
      car.disc(glow(0xfffde3, 1.68), t * 0.808, 2.26, j * 0.593, 0.022, 'bottom')
    }
  }
  car.pipe(rubber, [0.771, 2.255, -0.396], [0.771, 2.191, -0.396], 0.056, 18, 0.043)
  car.sphere(steel(0x232b2d), 0.771, 2.186, -0.396, 0.046, 0.035, 0.046, 14)
  car.sphere(glow(0x65eb8a, 2.1), 0.755, 2.16, -0.37, 0.003)
  function plate(x, s, yaw, fn) {
    lamps[0].at(x, 0, s, yaw, () => lamps[1].at(x, 0, s, yaw, () => car.at(x, 0, s, yaw, fn)))
  }
  for (const t of sides) {
    // Interior door returns. A full-height console is always on the
    // right as the passenger faces the available exit.
    plate(0, t * 0.754, t > 0 ? 0 : PI, () => {
      for (const i of sides) {
        car.box(metal, i * 0.745, 1.061, 0.015, 0.299, 2.081, 0.033, 0.004)
        car.box(shadow, i * 0.59, 1.06, 0.016, 0.019, 2.063, 0.044)
        car.box(rubber, i * 0.748, 0.119, -0.006, 0.287, 0.182, 0.017)
        car.box(panel, i * 0.886, 1.086, -0.018, 0.031, 2.137, 0.056)
        if (i > 0) continue
        car.pipe(metal, [i * 0.671, 0.675, -0.061], [i * 0.671, 1.493, -0.061], 0.017, 14)
        for (const y of [0.675, 1.493]) {
          car.pipe(metal, [i * 0.671, y, 0], [i * 0.671, y, -0.063], 0.017, 14)
          car.sphere(metal, i * 0.671, y, -0.061, 0.017)
        }
      }
      head(car, led, metal)
      car.face(warning(), -0.776, 1.625, -0.005, 0.192, 0.132)
      car.face(
        liftLabel('防犯カメラ作動中', 'Camera in operation', '#f1ecd9', '#273947', 0.25),
        -0.77,
        1.794,
        -0.005,
        0.205,
        0.064,
      )
    })
    plate(0.752 * t, 0.754 * t, t > 0 ? 0 : PI, () => tallConsole(car, local, lamps))
    plate(0.895 * t, 0, -t * R, () => {
      car.box(metal, 0, 0.638, 0.021, 1.566, 1.243, 0.043)
      car.box(panel, 0, 0.681, -0.002, 1.509, 1.118, 0.021)
      car.box(fillet, 0, 0.139, -0.009, 1.509, 0.232, 0.034)
      car.box(rubber, 0, 0.044, -0.027, 1.515, 0.041, 0.015)
      for (let i = 0; i < 3; i++) car.box(rubber, 0, 0.136 + i * 0.021, -0.027, 1.509, 0.007, 0.006)
      for (const j of sides) {
        car.box(panel, j * 0.649, 1.759, 0.009, 0.26, 1.045, 0.046)
        car.box(fillet, j * 0.507, 1.703, 0.014, 0.039, 0.969, 0.068, 0.004)
        car.box(shadow, j * 0.486, 1.703, 0.015, 0.009, 0.927, 0.017)
        car.box(metal, j * 0.537, 0.711, -0.016, 0.008, 0.956, 0.008)
      }
      car.box(panel, 0, 2.233, 0.002, 1.539, 0.166, 0.036)
      for (const y of [1.24, 2.166]) {
        car.box(metal, 0, y, -0.008, 1.028, 0.044, 0.078, 0.004)
        car.box(shadow, 0, y + (y > 2 ? -0.025 : 0.025), 0.011, 0.969, 0.01, 0.021)
      }
      car.face(liftWindow, 0, 1.699, 0.014, 0.968, 0.903)
    })
    plate(0.881 * t, 0, -t * R, () => {
      accessibleConsole(car, local, lamps, metal)
      rail(car, metal)
    })
  }
}
