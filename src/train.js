import { DoubleSide } from 'three/webgpu'
import { Kit, PI, R, finish, enamel, detail, steel, glow } from './kit.js'
import { canvas, texture, print, text, rect, EN } from './surface.js'
import { greenCar, carAt, doorOffsets } from './layout.js'
import { greenShell } from './green.js'
import { saloons, vestibule, routeLCD } from './cabin.js'
import { services, serviceAt, nextCue, CLOSE, CHIME } from './service.js'

const sill = detail(0x726d68),
  trim = detail(0xb7b4af),
  stainless = steel(0xa8a59d)
const rubber = detail(0x24282a)
const glazing = finish(
  {
    color: 0x15282c,
    roughness: 0.163,
    metalness: 0.45,
    transparent: true,
    opacity: 0.636,
    side: DoubleSide,
    envMapIntensity: 2.9,
    depthWrite: false,
  },
  { casts: false, receives: false },
)()

glazing.mat.userData.pane = 'train'

// All destination displays on one consist share this small live texture.
function destination(line) {
  const w = 736,
    h = 128,
    c = canvas(w, h)
  const map = texture(c)
  const panel = finish({ map }, { unlit: true })()
  const local = line.platform <= 2
  function update({ destination: [jp, en], express }) {
    rect(c, 0, 0, w, h, '#141816')
    rect(c, 9, 10, 201, 107, local ? '#ddd044' : express ? '#2875a2' : '#e44928')
    text(
      c,
      local ? '各駅停車' : express ? '中央特快' : '快 速',
      108,
      57,
      66,
      local ? '#151713' : '#fff3d9',
      740,
      186,
    )
    text(c, jp.length > 2 ? jp : jp[0] + '　' + jp[1], 374, 56, 78, '#ffc277', 720, 274)
    text(c, en, 619, 69, 41, '#ffc277', 700, 210, EN)
    for (let j = 0; j < w; j += 5) rect(c, j, 2, 1, 126, '#0b171444')
    for (let j = 0; j < h; j += 5) rect(c, 0, j, w, 1, '#0b171444')
    map.needsUpdate = true
  }
  return { panel, update }
}

function carriageNo(i) {
  return print(
    'car' + i,
    136,
    174,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#323738')
      text(c, i, 68, 78, 114, '#f7f2ed', 720, 0, EN)
      rect(c, 0, 146, w, 28, '#e95a1c')
    },
    0.26,
  )
}
const JR = () =>
  print('rail logo', 278, 160, (c, w, h) => {
    rect(c, 0, 0, w, h, '#d1cdc3')
    c.transform(1, 0, -0.17, 1, 15, 0)
    text(c, 'JR', 135, 91, 181, '#355951', 970, 209, EN)
  })
const sticker = () =>
  print('train sticker', 264, 64, (c, w, h) => {
    rect(c, 0, 0, w, h, '#fbc030')
    text(c, 'ドアにご注意', 128, 28, 36, '#342621', 700)
  })

function windowPanel(k, x, y, w, h, door) {
  // Recessed opening with rubber weather seals. The near side has actual
  // glazing and a view through to the seats and hand straps.
  const z = -0.012
  const gasket = rubber
  for (const t of [-1, 1]) {
    k.box(gasket, x + t * (w / 2 - 0.029), y, z, 0.065, h + 0.018, 0.048)
    k.box(gasket, x, y + t * (h / 2 - 0.029), z, w, 0.063, 0.049)
    k.box(trim, x + t * w * 0.5, y, z, 0.015, h - 0.014, 0.06)
    k.box(trim, x, y + t * h * 0.5, z, w + 0.015, 0.014, 0.06)
  }
  k.face(glazing, x, y, -0.01, w - 0.085, h - 0.053)
  if (door) {
    k.face(sticker(), x, y - h / 2 + 0.127, z - 0.005, 0.268, 0.067)
  } else {
    k.box(trim, x, y, -0.029, 0.052, h, 0.049)
    k.box(sill, x, y + 0.327, -0.024, w, 0.044, 0.029)
    k.box(detail(0x313536), x, y + 0.291, -0.029, w, 0.013, 0.017)
  }
}

function doorLeaf(k, x, t, stripe) {
  const metal = detail(0xc6c4be)
  const a = x + t * 0.347
  k.box(metal, a, 0.577, 0.042, 0.674, 0.973, 0.071)
  k.box(metal, a, 2.051, 0.042, 0.674, 0.146, 0.071)
  k.box(metal, a + t * 0.271, 1.513, 0.042, 0.13, 0.956, 0.072)
  k.box(metal, a - t * 0.272, 1.513, 0.042, 0.137, 0.953, 0.076)
  windowPanel(k, a, 1.51, 0.433, 1.004, true)
  // Seat the inside seal over the edge of the lining. Its face stands
  // 10.5 mm proud, with a single continuous lip across the sill. Both
  // the fixed and sliding doors use this same section.
  k.box(detail(0xeeeef0), a, 0.587, 0.083, 0.661, 0.932, 0.021)
  for (const side of [-1, 1]) {
    k.box(rubber, a + side * 0.211, 1.51, 0.061, 0.032, 0.88, 0.086)
    k.box(rubber, a, 1.51 + side * 0.462, 0.061, 0.454, 0.044, 0.086)
  }
  k.box(detail(0xfbd043), x + t * 0.024, 1.095, 0.089, 0.038, 2.007, 0.022)
  k.box(stainless, a, 0.157, 0.097, 0.655, 0.129, 0.012)
  k.face(sticker(), a, 1.139, 0.082, 0.275, 0.068, 'back')
  if (stripe) k.box(stripe, a, 0.752, 0.003, 0.67, 0.278, 0.019)
  k.box(rubber, x + t * 0.007, 1.108, 0.03, 0.014, 2.033, 0.045)
}

function sides(k, skin, frontSide, car, spec) {
  const { stripe, panel } = spec
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 5
    k.face(
      routeLCD(spec.line.platform < 3, spec.line.direction < 0),
      x - 0.284,
      2.242,
      0.356,
      0.526,
      0.19,
      'back',
    )
    for (const t of [-1, 1]) {
      if (!frontSide) doorLeaf(k, x, t, stripe)
      // Separate inside and outside jambs leave a continuous slot for
      // the seal. No fixed trim runs across the moving panel.
      k.box(rubber, x + t * 0.688, 1.113, -0.074, 0.034, 2.161, 0.021)
      k.box(trim, x + t * 0.732, 1.112, -0.082, 0.042, 2.163, 0.034)
      if (frontSide) {
        k.box(trim, x + t * 0.707, 1.112, 0.132, 0.026, 2.15, 0.068)
        k.box(detail(0xe2bb46), x + t * 0.667, 1.112, 0.149, 0.017, 2.101, 0.026)
      }
    }
    if (frontSide) {
      k.box(stainless, x, 0.057, -0.058, 1.42, 0.04, 0.293)
      k.box(detail(0xf3bf33), x, 0.08, 0.046, 1.37, 0.007, 0.057)
      for (let i = 0; i < 4; i++) k.box(sill, x, 0.079, -0.104 - 0.022 * i, 1.368, 0.004, 0.007)
      k.box(detail(0xc7c5bb), x, 2.174, 0.122, 1.433, 0.092, 0.219)
    }
    k.box(sill, x, 2.188, 0, 1.431, 0.06, 0.131)
    k.box(stainless, x, 0.051, -0.041, 1.431, 0.061, 0.12)
    k.box(detail(0x4c4646), x, 2.264, -0.064, 0.537, 0.037, 0.029)
    k.box(detail(0xe5e6d8), x, 2.241, -0.046, 1.383, 0.071, 0.043)
    if (frontSide) {
      k.face(carriageNo(car), x + 0.912, 1.973, -0.086, 0.156, 0.193)
      k.box(detail(0xd6be57), x + 0.903, 1.768, -0.082, 0.13, 0.091, 0.021)
    }
  }
  k.box(skin, 0, 2.323, 0, 19.729, 0.294, 0.146, 0.014)
  k.box(stripe, 0, 2.422, -0.076, 19.738, 0.047, 0.016)
  k.box(sill, 0, 2.523, -0.038, 19.711, 0.108, 0.097)
  k.box(trim, 0, 2.536, -0.087, 19.721, 0.029, 0.029)
  for (let j = -2; j <= 2; j++) {
    const end = Math.abs(j) === 2
    const w = end ? 1.684 : 3.594,
      x = end ? Math.sign(j) * 9.026 : j * 5
    const opening = end ? 0.78 : 2.16
    const centre = end ? x + Math.sign(j) * 0.271 : x
    const gap = (w - opening) / 2
    // Ten millimetre outer cladding. The separate lining in cabin.js
    // forms the inner wall of the sliding-door pocket.
    k.box(skin, x, 0.542, -0.068, w, 0.986, 0.01)
    k.box(skin, x, 2.126, -0.068, w, 0.117, 0.01)
    for (const t of [-1, 1]) {
      const panelWidth = gap - t * (centre - x)
      k.box(skin, x + (t * (w - panelWidth)) / 2, 1.534, -0.068, panelWidth, 1.088, 0.01)
    }
    k.box(stripe, x, 0.752, -0.074, w - 0.008, 0.278, 0.012)
    k.box(sill, x, 0.156, -0.078, w - 0.008, 0.038, 0.017)
    k.at(0, 0, -0.063, 0, () => windowPanel(k, centre, 1.547, opening + 0.044, 1.077, false))
    if (frontSide && end) k.face(JR(), x, 0.428, -0.086, 0.431, 0.257)
  }
  k.box(rubber, 0.111, 2.298, -0.087, 1.322, 0.259, 0.032)
  k.face(panel, 0.111, 2.298, -0.115, 1.251, 0.216)
}

function endCap(k, skin, s, side, cab, { panel, line }, number) {
  k.at(0, 0, s, side > 0 ? PI : 0, () => {
    vestibule(k, cab, number, line.platform < 3)
    if (cab) {
      // Align the outer glass with the little cab-door window. Leave
      // the two windscreen panels dark to either side of the sightline.
      const band = enamel(0x263136)
      k.box(skin, 0, 0.55, 0, 2.896, 1.004, 0.132, 0.034)
      k.box(skin, 0, 2.236, 0, 2.896, 0.576, 0.132, 0.036)
      k.box(band, 0, 0.954, -0.077, 2.841, 0.206, 0.162, 0.022)
      k.box(band, 0, 2.222, -0.077, 2.841, 0.517, 0.162, 0.031)
      for (const sign of [-1, 1]) {
        k.box(skin, sign * 0.925, 1.5, 0, 1.046, 0.896, 0.132)
        k.box(band, sign * 0.914, 1.51, -0.077, 1.013, 0.906, 0.162)
      }
      k.box(enamel(line.platform <= 2 ? 0xf0c735 : 0xf97818), 0, 0.749, -0.088, 2.83, 0.28, 0.143, 0.039)
      k.face(panel, 0, 2.241, -0.169, 1.428, 0.245)
      k.box(detail(0x2e3030), 0, 1.482, -0.207, 0.039, 1.113, 0.036)
      for (const t of [-1, 1]) {
        k.box(enamel(0x171b1e), t * 0.862, 1.536, -0.166, 0.942, 0.963, 0.042, 0.016)
        k.face(glazing, t * 0.675, 1.536, -0.19, 1.307, 0.944)
        k.beam(detail(0x45494b), [t * 0.31, 0.992, -0.219], [t * 0.758, 1.644, -0.213], 0.033)
        k.box(rubber, t * 0.871, 1.663, -0.217, 0.658, 0.037, 0.036)
        k.box(steel(0x62696a), t * 1.056, 2.239, -0.164, 0.482, 0.224, 0.065, 0.031)
        k.box(rubber, t * 1.056, 2.239, -0.201, 0.439, 0.188, 0.031, 0.014)
        const head = side === line.direction
        for (const dx of [-0.092, 0.092]) {
          k.disc(trim, t * 1.056 + dx, 2.239, -0.218, 0.08, 'front', 12)
          k.disc(
            glow(head ? 0xfff4da : 0xff1423, head ? 6.8 : 2.9),
            t * 1.056 + dx,
            2.239,
            -0.219,
            0.063,
            'front',
            12,
          )
        }
        k.box(sill, t * 1.098, 0.309, -0.094, 0.58, 0.265, 0.128, 0.036)
        k.box(enamel(0xc9cac7), t * 1.079, 0.371, -0.166, 0.404, 0.083, 0.018)
      }
      k.box(stainless, 0, -0.291, 0, 2.695, 0.541, 0.114)
      k.box(rubber, 0, -0.197, -0.15, 0.773, 0.233, 0.36)
    } else {
      for (const t of [-1, 1]) k.box(skin, t * 0.997, 1.286, 0, 0.903, 2.476, 0.132, 0.031)
      k.box(skin, 0, 2.341, 0, 1.155, 0.366, 0.132)
    }
  })
}

function carriage(k, surface, i, spec) {
  const { line } = spec
  const green = greenCar(line, i + 1)
  const skin = surface.shell(0xd4d6d4, 2.581)
  if (green) greenShell(k, skin, spec, i + 1, { doorLeaf, windowPanel, glazing, carriageNo })
  else {
    k.box(detail(0x999589), 0, 0.046, 0, 2.704, 0.054, 19.647)
    for (const x of [-0.69, 0.69]) k.box(detail(0xa8a49d), x, 0.074, 0, 0.023, 0.002, 19.52)
    k.box(detail(0x626260), 0, -0.122, 0, 2.838, 0.312, 19.786)
    k.box(detail(0x6c6a62), 0, 2.596, 0, 2.776, 0.186, 19.727, 0.066)
    k.box(0xa7a69e, 0, 2.696, 0, 2.512, 0.157, 19.696, 0.066)
    k.box(sill, 0, 2.856, 0.796, 1.987, 0.243, 5.334, 0.081)
  }
  for (const t of [-1, 1]) {
    if (!green) k.at(t * 1.393, 0, 0, t * R, () => sides(k, skin, t === line.face, i + 1, spec))
    k.box(
      rubber,
      0,
      green ? -0.906 : -0.659,
      t * (green ? 7.659 : 6.902),
      1.317,
      green ? 0.276 : 0.751,
      green ? 2.684 : 3.167,
    )
    if (!green) k.box(detail(0x464847), 0, -0.48, t * 2.076, 2.176, 0.462, 3.891)
    for (const offset of [-1.084, 1.084]) {
      const z = t * (green ? 7.659 : 6.902) + offset
      k.pipe(stainless, [-0.607, -0.751, z], [0.612, -0.751, z], 0.386, 14)
    }
    endCap(k, skin, t * 9.838, t, (i === 0 && t === -1) || (i === line.cars - 1 && t === 1), spec, i + 1)
  }
  if ([1, 6, 9].includes(i) && i < line.cars - 1) {
    for (const x of [-0.374, 0.374]) {
      k.beam(sill, [x, 2.815, -4.13], [x, 3.524, -5.662], 0.047)
      k.beam(sill, [x, 3.524, -5.662], [x, 4.203, -4.474], 0.035)
    }
    k.box(rubber, 0, 4.201, -4.474, 1.933, 0.045, 0.198)
  }
}

// Batch all left leaves together, and all right leaves together, so all
// door pairs can move independently from the body with just two transforms.
function consist(scene, surface, line, createSaloons) {
  const label = 'Platform ' + line.platform
  const k = new Kit(label + ' · cars', 20)
  const leaves = [-1, 1].map((t) => new Kit(label + ' · doors ' + t, 40))
  const spec = { line, stripe: detail(line.platform <= 2 ? 0xf4c934 : 0xf57719), ...destination(line) }
  for (let i = 0; i < line.cars; i++) {
    const s = carAt(line, i + 1)
    k.at(line.x, 0, s, 0, () => carriage(k, surface, i, spec))
    for (const [j, leaf] of leaves.entries()) {
      const t = j * 2 - 1
      leaf.at(line.x + line.face * 1.393, 0, s, line.face * R, () => {
        for (const d of doorOffsets(line, i + 1))
          doorLeaf(leaf, d, t, greenCar(line, i + 1) ? null : spec.stripe)
      })
    }
  }
  const groups = [k, ...leaves].map((part) => part.finish(scene))
  const cabins = createSaloons(line, scene)
  // The shells shade the neighbouring tracks and the passenger compartments.
  for (const group of groups)
    group.traverse((o) => {
      if (o.isMesh) o.castShadow = !o.material.transparent && o.material.userData.casts
    })
  let lastRun
  function move(state) {
    if (state.run !== lastRun) spec.update(state.run)
    lastRun = state.run
    const z = -line.direction * state.distance
    for (const [i, car] of cabins.entries()) {
      car.position.z = z - carAt(line, i + 1)
      car.visible = state.visible
    }
    for (const [i, group] of groups.entries()) {
      group.visible = state.visible
      const slide = i ? (i === 1 ? -1 : 1) * state.doors : 0
      group.position.z = z - line.face * slide * 0.675
      // Slide the leaves into pockets behind the car skin.
      group.position.x = i ? line.face * Math.min(1, state.doors * 12) * 0.016 : 0
    }
  }
  function visibility(eye, quality) {
    const near = quality === 'high' ? 24 : quality === 'balanced' ? 15 : 10.5
    for (const car of cabins) {
      const d = eye.distanceTo(car.position)
      car.visible = groups[0].visible && eye.y > -2.18 && d < near + 25
      car.children[1].visible = d < near
    }
  }
  return { groups, move, visibility }
}

export function buildTrain(scene, surface, gates, sun) {
  const createSaloons = saloons()
  const trains = services.map((line) => consist(scene, surface, line, createSaloons))
  let seconds = 0,
    states = []
  const delays = {},
    lastShadow = [Infinity, Infinity, Infinity, Infinity],
    lastDoors = [-1, -1, -1, -1]
  function seek(t) {
    seconds = t
    const previous = states
    states = services.map((line) => serviceAt(line, t - (delays[line.platform] || 0)))
    let changed = !previous.length
    for (const [i, state] of states.entries()) {
      const old = previous[i]
      if (
        old &&
        state.visible === old.visible &&
        (!state.visible ||
          (state.distance === old.distance &&
            state.doors === old.doors &&
            state.gates === old.gates &&
            state.run === old.run))
      )
        continue
      trains[i].move(state)
      gates(state.line.platform, state.gates)
      changed = true
    }
    for (const [i, state] of states.entries()) {
      const position = Math.abs(state.distance) < 265 ? state.distance : Infinity
      if (
        Math.abs(lastShadow[i] - position) > 0.15 ||
        Math.abs(lastDoors[i] - state.gates) > 0.05 ||
        (lastDoors[i] !== state.gates && (state.gates === 0 || state.gates === 1))
      ) {
        if (sun.intensity > 0.1 && !sun.userData?.platformHidden) sun.shadow.needsUpdate = true
        lastShadow[i] = position
        lastDoors[i] = state.gates
      }
    }
    return changed
  }
  seek(0)
  return {
    seek,
    translation: trains[0].groups[0].position,
    tracks: trains,
    detail(eye, quality) {
      for (const train of trains) train.visibility(eye, quality)
    },
    get time() {
      return seconds
    },
    get states() {
      return states
    },
    next(local) {
      const cue = nextCue(seconds, local, delays)
      seek(cue.time)
      return cue
    },
    reset(t = 0) {
      for (const id in delays) delete delays[id]
      seek(t)
    },
    tick(dt, aboard) {
      const service = aboard && states.find((s) => s.line.platform === aboard)
      if (service) {
        // Hold only the occupied train. If boarding during the PA, let the
        // melody finish before waiting, without repeating the announcement.
        const limit = service.t < CHIME ? CHIME - 0.23 : CLOSE - 0.46
        const wait = Math.min(dt, Math.max(0, service.t + dt - limit))
        delays[aboard] = (delays[aboard] || 0) + wait
      }
      return seek(seconds + dt)
    },
  }
}
