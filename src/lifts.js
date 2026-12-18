import { Kit, PI, R, random, finish, steel, enamel, glow, detail, paint } from './kit.js'
import { print, rect, text, EN, stroke, gradient, circle } from './surface.js'
import { DEPTH, ISLANDS, clamp, liftAt } from './walk.js'
import { liftFinishes, cabInterior, liftWindow, liftLeaf, raisedLabel } from './liftCab.js'
import { liftLabel, liftLED, liftMarker, doorButton, priority, warning } from './liftArt.js'
import { brushedAlloy } from './indoor.js'
import { posters } from './shops.js'

const sides = [-1, 1],
  floors = [0, 1] // indices 0 and 1 are the ticket hall and platform
const elevation = (level) => (level ? 0 : -DEPTH)
const along = (t) => (t === 1 ? PI : 0)
const frame = steel(0xafb3ae),
  iron = steel(0x545956)
const graphite = detail(0x252427),
  rubber = detail(0x191820)
const light = glow(0xfffaef, 2.22)
const glass = finish(
  {
    transparent: true,
    opacity: 0.183,
    roughness: 0.098,
    metalness: 0.32,
    emissive: 0x102324,
    emissiveIntensity: 0.387,
    depthWrite: false,
    side: 2,
  },
  { casts: false, receives: false },
)(0x8faeba)
const doorGlass = finish(
  { transparent: true, opacity: 0.353, roughness: 0.111, metalness: 0.32, depthWrite: false, side: 2 },
  { casts: false, receives: false },
)(0x384743)
const smooth = (t) => t * t * (3 - 2 * t)
const upTime = 6.19

function safetyGlass(k, x, y, s, w, h, side = 'front') {
  k.face(glass, x, y, s, w, h, side)
}

function callPanel(k, x, y, up, alloy) {
  k.box(iron, x, y, -1.149, 0.151, 0.331, 0.029, 0.011)
  k.box(alloy, x, y, -1.161, 0.145, 0.323, 0.028, 0.011)
  for (const dy of [-0.129, 0.128]) k.disc(graphite, x, y + dy, -1.177, 0.005)
  k.box(graphite, x, y - 0.024, -1.179, 0.093, 0.094, 0.013, 0.006)
  k.face(doorButton(up ? '▲' : '▼'), x, y - 0.025, -1.187, 0.081, 0.081)
  raisedLabel(k, up ? 'up' : 'down', x - 0.06, y - 0.024, -1.1763)
  k.box(glow(0xffc459, 1.8), x, y + 0.089, -1.176, 0.048, 0.005, 0.005)
}

function sill(k, centre, depth, width) {
  k.box(frame, 0, 0.012, centre, width, 0.022, depth)
  for (let i = 0; i < 10; i++) {
    const s = centre + (i - 4.5) * (depth / 10)
    k.box(
      i === 3 || i === 6 ? rubber : iron,
      0,
      0.023,
      s,
      width - 0.018,
      0.0036,
      i === 3 || i === 6 ? 0.012 : 0.003,
    )
  }
  for (const t of sides) k.disc(iron, t * 0.537, 0.026, centre, 0.007, 'top', 10)
}

// Four leaves stack in two pockets. The inner two travel twice as far
// as the outer ones. Separate landing and car doors have aligned glazing.
function panel(door, t, fast, inside, local) {
  const metal = inside ? liftLeaf : enamel(local ? 0xe9b629 : 0xf4611b)
  const w = 0.301,
    h = 2.051,
    base = 0.035,
    thickness = 0.031
  for (const sign of sides) {
    door.box(metal, sign * 0.104, base + h * 0.5, 0, 0.091, h, thickness, 0.002)
    door.box(graphite, sign * 0.055, 1.205, 0, 0.009, 1.374, thickness + 0.002, 0.001)
  }
  for (const [low, high] of [
    [base, 0.522],
    [1.888, h + base],
  ]) {
    door.box(metal, 0, (low + high) * 0.5, 0, 0.1185, high - low, thickness)
    door.box(graphite, 0, low < 1 ? 0.523 : 1.888, 0, 0.108, 0.009, thickness + 0.002)
  }
  door.face(inside ? liftWindow : doorGlass, 0, 1.205, 0, 0.105, 1.361)
  door.box(rubber, t * (fast ? -0.1485 : 0.1485), 1.061, 0, 0.006, 2.048, 0.034)
  if (!inside) door.face(warning(true), 0, 1.209, -0.018, 0.117, 0.064)
  if (inside) {
    door.box(frame, 0, 0.123, 0.016, w - 0.006, 0.16, 0.008)
    door.face(warning(true), 0, 1.209, 0.018, 0.117, 0.064, 'back')
    door.box(detail(0x595955), t * 0.138, 1.055, 0.016, 0.0026, 2.028, 0.002)
  }
}

function doorSet(parent, level, local, inside) {
  const side = (level ? 1 : -1) * (local ? 1 : -1)
  const frameKit = new Kit((inside ? 'Cab ' : 'Landing ') + (level ? 'platform' : 'ticket gate') + ' doors')
  const group = frameKit.finish(parent)
  group.rotation.y = along(side)
  group.position.y = inside ? 0 : elevation(level)
  // Use one batch per finish at rest. The same panels slide separately
  // while a car is loading, including the two different telescoping speeds.
  const still = new Kit('Closed doors')
  const moving = []
  for (const t of sides)
    for (const fast of [true, false]) {
      const door = new Kit((inside ? 'Car' : 'Landing') + ' glazed leaf')
      const x = t * (fast ? 0.1495 : 0.4475)
      const travel = t * (fast ? 0.604 : 0.306)
      const z = inside ? (fast ? 0.811 : 0.852) : fast ? 0.978 : 1.021
      panel(door, t, fast, inside, local)
      still.at(x, 0, -z, 0, () => panel(still, t, fast, inside, local))
      moving.push({ leaf: door.finish(group), x, z, travel })
    }
  const closed = still.finish(group)
  return (amount) => {
    closed.visible = amount === 0
    for (const { leaf, x, z, travel } of moving) {
      leaf.visible = !closed.visible
      leaf.position.set(x + amount * travel, 0, z)
    }
  }
}

function cabin(parent, local, led, finishes) {
  const k = new Kit('Lift car • through access')
  const active = [new Kit('1F selected'), new Kit('2F selected')]
  cabInterior(k, local, led, active, finishes)
  for (const t of sides) k.at(0, 0, 0, along(t), () => sill(k, -0.827, 0.15, 1.188))
  k.box(iron, 0, 2.414, 0, 1.938, 0.128, 1.837)
  k.box(graphite, 0, -0.136, 0, 1.923, 0.178, 1.851)
  for (const t of sides) for (const j of sides) k.box(iron, t * 0.933, 1.117, j * 0.73, 0.085, 2.351, 0.072)
  const cab = k.finish(parent)
  const lamps = active.map((a) => a.finish(cab))
  const doors = floors.map((n) => doorSet(cab, n, local, true))
  return { cab, lamps, doors }
}

function guideRails(k, surface, local, alloy) {
  const h = DEPTH + 3.34,
    y = 3.34 - h / 2
  k.box(iron, 0, 3.307, 0, 2.309, 0.129, 2.307, 0.011)
  k.box(graphite, 0, 3.217, 0, 2.264, 0.061, 2.253)
  k.box(graphite, 0, -DEPTH + 0.004, 0, 2.198, 0.013, 2.197)
  // Pit, guide shoes and cable runs are visible through the car windows.
  for (const t of sides) {
    for (const j of sides) {
      k.box(frame, t * 1.065, y, j * 1.078, 0.157, h, 0.119, 0.007)
      k.box(iron, t * 1.093, y, j * 0.842, 0.031, h, 0.378)
      k.box(frame, t * 1.079, y, j * 0.579, 0.034, h, 0.05)
      k.box(rubber, t * 1.031, y, j * 0.654, 0.049, h, 0.086)
      k.box(iron, t * 1.024, y, j * 0.659, 0.051, h, 0.052)
      k.box(steel(0x919892), t * 0.994, y, j * 0.655, 0.012, h, 0.038)
      for (let n = 0; n < 3; n++)
        k.pipe(
          iron,
          [t * 1.044, -DEPTH, j * (0.527 + n * 0.029)],
          [t * 1.044, 3.19, j * (0.527 + n * 0.029)],
          0.0085,
        )
    }
    for (let i = 0; i < 9; i++) {
      const h = -DEPTH + 0.297 + 1.448 * i
      for (const b of sides) k.box(frame, t * 1.069, h, b * 0.692, 0.108, 0.092, 0.296, 0.004)
    }
    // No lift stop on the transfer landing. The panels extend past the
    // edges of the floor slabs to keep the shaft closed between floors.
    const glassTop = local ? 3.375 : 4.018
    const m = (-DEPTH + glassTop) / 2,
      span = DEPTH - glassTop
    k.box(surface.shell(0xbab8b0), t * 1.112, m, 0, 0.062, span, 1.414)
    for (const j of sides) {
      k.beam(steel(0x5e6565), [t * 1.039, m - 1.157, j * 0.61], [t * 1.039, m + 1.157, -j * 0.61], 0.042)
      k.box(iron, j * 0.975, m, t * 1.058, 0.156, span, 0.147)
    }
    for (let a = 0; a < 4; a++)
      k.box(iron, t * 1.073, -DEPTH + glassTop + 0.225 + a * 1.47, 0, 0.048, 0.072, 1.424)
    k.box(surface.wall(0xaca99d), 0, m, t * 1.097, 2.095, span, 0.083)
    k.box(iron, 0, m, t * 1.025, 2.028, span, 0.042)
    for (let i = 0; i < 6; i++)
      k.box(frame, 0, -DEPTH + glassTop + 0.125 + 0.169 * span * i, t * 0.996, 2.035, 0.037, 0.036)
    if (local)
      k.at(0, -DEPTH / 2, 0, along(t), () => {
        k.box(iron, 0, 1.525, -1.153, 1.971, 1.1, 0.049, 0.008)
        k.face(posters(t > 0 ? 6 : 4), -0.61, 1.522, -1.181, 0.643, 1.046)
        k.face(posters(t > 0 ? 0 : 1), 0.006, 1.522, -1.181, 0.567, 1.046)
        k.face(posters(t > 0 ? 8 : 7), 0.627, 1.522, -1.181, 0.648, 1.046)
      })
  }
  // An illuminated pit, not a view through the station to open sky.
  for (let i = 0; i < 4; i++) {
    const d = -DEPTH + 3.732 + i * 1.571
    k.box(iron, 0.438, d, 1.013, 0.836, 0.148, 0.058)
    k.box(glow(0xffefd7, 1.32), 0.434, d, 0.979, 0.731, 0.064, 0.037)
  }
}
function landing(k, local, level, alloy, led) {
  const extra = !level && !local ? 0.75 : 0
  const mid = extra / 2
  // Clad the two sides separately. The glazed band at the top of the
  // enclosure is continuous over the car with its machinery in view.
  for (const t of sides) {
    k.at(0, 0, 0, t * R, () => {
      for (const [bottom, top] of [
        [0.014, 0.225],
        [2.179, 2.786],
      ]) {
        k.box(alloy, 0, (bottom + top) / 2, -1.117, 2.077, top - bottom, 0.057)
      }
      for (const h of [0.227, 2.168, 2.789, 3.213 + extra]) k.box(frame, 0, h, -1.112, 2.056, 0.039, 0.077)
      for (const q of sides) {
        safetyGlass(k, q * 0.514, 1.201, -1.116, 0.998, 1.913)
        safetyGlass(k, q * 0.514, 2.99 + mid, -1.116, 0.998, 0.397 + extra)
        k.box(alloy, q * 1.02, 1.718 + mid, -1.127, 0.064, 3.029 + extra, 0.051)
        k.box(iron, q * 0.923, 0.813, -1.063, 0.027, 1.575, 0.054)
        if (!level)
          k.beam(iron, [q * (extra ? -0.72 : 0.416), 2.792, -1.035], [q * 0.736, 3.19 + extra, -1.035], 0.037)
      }
      k.box(alloy, 0, 1.72 + mid, -1.131, 0.037, 3.04 + extra, 0.044)
      k.box(frame, 0, 0.964, -1.116, 2.035, 0.049, 0.054)
      k.box(iron, 0, 0.061, -1.152, 2.083, 0.104, 0.016)
      if (level) {
        k.box(iron, 0, 2.466, -1.155, 1.85, 0.535, 0.057, 0.007)
        k.face(liftMarker(local, 0), 0, 2.466, -1.186, 1.781, 0.493)
      } else if (local || t < 0) {
        k.face(
          liftLabel(
            local ? '1・2 番線' : '3・4 番線',
            local ? 'Chūō–Sōbu Line' : 'Chūō Line  •  Rapid',
            '#f4f2ee',
            '#1d1f21',
            -0.87,
          ),
          0,
          2.456,
          -1.15,
          1.152,
          0.378,
        )
      }
    })
    k.box(alloy, t * 0.859, 1.054, -1.103, 0.536, 2.102, 0.079, 0.003)
    k.box(frame, t * 0.595, 1.067, -1.085, 0.031, 2.111, 0.138, 0.004)
    k.box(iron, t * 0.874, 0.061, -1.144, 0.498, 0.113, 0.013)
    k.box(rubber, t * 0.618, 1.062, -1.144, 0.006, 2.072, 0.004)
  }
  k.box(alloy, 0, 2.218, -1.092, 2.26, 0.265, 0.104, 0.004)
  k.box(frame, 0, 2.094, -1.103, 1.235, 0.047, 0.117, 0.003)
  k.box(iron, 0, 2.357, -1.088, 2.251, 0.044, 0.102)
  k.box(alloy, 0, 2.563, -1.098, 2.247, 0.408, 0.091)
  k.box(graphite, 0, 2.583, -1.15, 1.236, 0.328, 0.023)
  for (let j = 0; j < 7; j++) k.box(frame, 0, 2.44 + j * 0.047, -1.169, 1.203, 0.018, 0.046, 0.004)
  for (const j of sides) {
    k.box(alloy, j * 0.627, 2.584, -1.167, 0.033, 0.356, 0.038)
    k.box(iron, 0, 2.582 + j * 0.177, -1.16, 1.281, 0.024, 0.037)
  }
  k.box(iron, 0, 2.213, -1.153, 0.668, 0.159, 0.026, 0.005)
  k.face(led.style, 0, 2.214, -1.169, 0.638, 0.116)
  for (const y of [2.785, 3.219 + extra]) k.box(alloy, 0, y, -1.109, 2.252, 0.051, 0.073)
  safetyGlass(k, 0, 3.003 + mid, -1.118, 2.188, 0.389 + extra)
  for (const j of [-1, 0, 1]) k.box(frame, j * 0.891, 3.008 + mid, -1.124, 0.041, 0.436 + extra, 0.062)
  callPanel(k, -0.87, 1.017, !level, alloy)
  k.face(priority(), 0.858, 1.511, -1.148, 0.374, 0.567)
  k.face(warning(), 0.861, 0.979, -1.148, 0.341, 0.224)
  k.face(
    liftLabel(level ? '改札口' : 'ホーム階', 'Elevator', '#eef5ef', '#1c6462', 0.27),
    -0.872,
    1.322,
    -1.149,
    0.312,
    0.108,
  )
  k.face(
    liftLabel('エレベーター', '乗用　定員 15 名', '#fdeed8', '#222a27', 0.21),
    -0.872,
    1.552,
    -1.149,
    0.289,
    0.096,
  )
  k.face(priority(), -0.872, 1.775, -1.148, 0.171, 0.26)
  sill(k, -1.033, 0.237, 1.187)
  // Opposite the opening is an observation window rather than a second
  // landing. The passenger can see the gates before the car comes to rest.
  for (const [a, b] of [
    [0, 0.626],
    [2.135, 2.788],
  ])
    k.box(alloy, 0, (a + b) / 2, 1.099, 2.252, b - a, 0.084)
  for (const y of [0.618, 2.136, 2.784, 3.227 + extra]) k.box(frame, 0, y, 1.106, 2.243, 0.05, 0.071)
  for (const t of sides) {
    k.box(alloy, t * 1.062, 1.37, 1.119, 0.097, 1.464, 0.064)
    safetyGlass(k, t * 0.511, 1.38, 1.11, 1.015, 1.491, 'back')
    safetyGlass(k, t * 0.511, 3.009 + mid, 1.11, 1.015, 0.434 + extra, 'back')
  }
  k.box(frame, 0, 1.926 + mid, 1.114, 0.036, 2.631 + extra, 0.049)
  if (extra) {
    for (const t of sides) {
      k.beam(iron, [0.681 * t, 2.78, 0.985], [-0.687 * t, 3.956, 0.982], 0.039)
      k.beam(iron, [0.69 * t, 2.78, -0.985], [-0.696 * t, 3.952, -0.987], 0.039)
      for (const u of sides) {
        k.box(alloy, t * 1.056, 3.386, u * 1.127, 0.091, 1.178, 0.056)
        k.box(frame, t * 0.934, 3.368, u * 1.01, 0.041, 1.268, 0.049)
      }
    }
  }
  k.box(iron, 0, 0.077, 1.145, 2.224, 0.151, 0.023)
  if (level) {
    k.box(iron, 0, 2.445, -1.465, 1.65, 0.468, 0.093, 0.009)
    k.face(liftMarker(local, 0), 0, 2.446, -1.516, 1.591, 0.421)
    for (const a of sides) k.box(iron, a * 0.582, 2.421, -1.28, 0.038, 0.041, 0.343)
    k.box(iron, 0, 2.438, 1.147, 1.852, 0.548, 0.079, 0.006)
    k.face(liftMarker(local, 0), 0, 2.439, 1.19, 1.773, 0.499, 'back')
  } else {
    // A legible flag above the approach lane leaves the head grille clear.
    k.box(iron, 0.88, 2.843, -1.394, 0.084, 0.429, 0.58, 0.01)
    for (const a of sides)
      k.face(
        liftLabel(local ? '1・2 番線' : '3・4 番線', local ? 'Local' : 'Rapid', '#f3f4ed', '#1a2831', -0.97),
        0.88 + a * 0.046,
        2.843,
        -1.394,
        0.561,
        0.332,
        a > 0 ? 'right' : 'left',
      )
    k.box(frame, 0.882, 2.844, -1.197, 0.091, 0.04, 0.254)
  }
}

function handle(k, x, y, z, b) {
  const top = y + 0.074
  k.pipe(b, [x, top, z + 0.093], [x, top, z + 0.878], 0.026, 14)
  k.pipe(b, [x, y - 0.23, z], [x, y - 0.23, z + 0.966], 0.018, 12)
  for (const t of sides) {
    const u = z + 0.483 + t * 0.48
    k.pipe(b, [x, 0.009, u], [x, y - 0.012, u], 0.026, 14)
    k.pipe(b, [x, 0.006, u], [x, 0.031, u], 0.047, 16)
    let last = [x, y - 0.012, u]
    for (let j = 1; j < 9; j++) {
      const a = (R * j) / 8
      const p = [x, y - 0.012 + 0.086 * Math.sin(a), u - t * 0.086 * (1 - Math.cos(a))]
      k.pipe(b, last, p, 0.026, 14)
      last = p
    }
  }
}

// The campaign cutout in the lobby changes seasonally. Use an original
// blossom design for the stand and separate leaflets in clear pockets.
function travelStand(k) {
  k.at(-1.591, 0, -1.657, 0.414, () => {
    k.box(iron, 0, 0.022, 0.014, 0.621, 0.042, 0.336, 0.011)
    k.box(detail(0xf4f1ec), 0, 0.723, 0, 0.676, 1.432, 0.034, 0.004)
    k.pipe(detail(0xf4f1ec), [0, 1.403, 0.017], [0, 1.403, -0.016], 0.337, 42)
    k.face(
      print(
        'Travel blossom spring',
        495,
        281,
        (c, w, h) => {
          rect(c, 0, 0, w, h, '#f9f9f1')
          text(c, '旅に出かけよう。', 247, 29, 25, '#6d4e46', 670)
          text(c, '大人の休日', 247, 92, 74, '#292326', 685, 357)
          text(c, '倶楽部', 246, 165, 65, '#3f3431', 620, 178)
          text(c, 'JR', 444, 244, 47, '#25603b', 870, 74, EN)
          text(c, 'のんびりと、東日本の旅。', 209, 234, 21, '#524e4b', 650, 314)
        },
        0.142,
      ),
      0,
      0.245,
      -0.02,
      0.668,
      0.397,
    )
    const blossom = print(
      'Pink petals',
      496,
      496,
      (c, w, h) => {
        const rng = random(2016)
        rect(c, 0, 0, w, h, gradient(c, 199, h, '#c2e1ed', '#e5d9d3', '#e89f9c'))
        circle(c, 132, 191, 77, '#fff8e7')
        for (let i = 0; i < 160; i++) {
          const x = rng() * 403 + 119,
            y = rng() ** 2 * 348
          const r = rng() * 11 + 5
          for (let j = 0; j < 5; j++) {
            const a = (2 * PI * j) / 5
            circle(
              c,
              x + r * Math.cos(a),
              y + r * Math.sin(a),
              r * 0.72,
              rng() > 0.25 ? '#fffbf0a5' : '#ffc7d89f',
            )
          }
          circle(c, x, y, r * 0.194, '#e48466')
        }
        text(c, '東 北', 247, 329, 86, '#663235', 790, 336)
        text(c, '桜を訪ねて', 247, 401, 41, '#673534', 620, 398)
      },
      0.224,
    )
    k.disc(blossom, 0, 1.403, -0.019, 0.324, 'front', 48)
    for (const t of sides)
      for (let j = 0; j < 2; j++) {
        const u = t * 0.197,
          h = 0.631 + j * 0.302
        k.box(frame, u, h, -0.033, 0.204, 0.311, 0.027, 0.003)
        k.box(detail(0xfaeee4), u, h + 0.011, -0.063, 0.186, 0.278, 0.056, 0.004)
        k.face(posters((t > 0 ? 3 : 0) + j), u, h + 0.012, -0.094, 0.183, 0.276)
        k.box(iron, u, h - 0.127, -0.087, 0.202, 0.017, 0.077)
        k.face(glass, u, h - 0.072, -0.128, 0.199, 0.102)
      }
  })
}

// Ticket-side rails, pamphlet display and the yellow-topped boundary on
// the north side are part of the same junction as the ticket readers.
function liftLobby(k, world, local, alloy) {
  k.at(0, -DEPTH, 0, local ? 0 : PI, () => {
    if (!local) {
      handle(k, 0.914, 1.013, -2.149, alloy)
      for (let i = 0; i < 18; i++) k.box(frame, -1.14 - 0.109 * i, 1.114, -1.081, 0.027, 2.227, 0.055)
      for (const h of [0.113, 1.146, 2.188])
        k.box(h > 2 ? enamel(0xedbd23) : iron, -2.052, h, -1.069, 1.874, 0.077, 0.09)
      for (const a of [-2.935, -1.169]) k.box(alloy, a, 1.129, -1.069, 0.082, 2.248, 0.107)
      k.box(enamel(0xd7c342), -1.806, 1.093, -0.991, 1.29, 2.115, 0.031)
      k.box(iron, -2.061, 1.475, -0.941, 1.853, 2.942, 0.126)
      k.box(iron, -2.801, 2.713, -1.62, 0.352, 0.521, 1.302)
      k.box(iron, -2.986, 1.242, -1.632, 0.032, 2.441, 1.286)
      for (let i = 0; i < 11; i++)
        k.box(detail(0x67615d), -2.961, 0.947, -1.588 - i * 0.061, 0.019, 1.779, 0.028)
      k.box(glow(0xd8181e, 1.011), -2.608, 2.37, -1.663, 0.041, 0.223, 1.186)
      k.box(alloy, -2.602, 2.241, -1.663, 0.061, 0.028, 1.182)
      k.box(steel(0x20282b), -2.967, 1.242, -1.526, 0.029, 2.454, 1.019)
      k.box(glow(0xe51e1f, 1.16), -2.706, 2.384, -1.036, 0.535, 0.244, 0.044)
      k.box(alloy, -2.706, 2.237, -1.046, 0.543, 0.041, 0.064)
      travelStand(k)
      // Leaflets in angled clear holders.
      k.at(-2.394, 0, -1.521, 0.513, () => {
        k.box(iron, 0, 0.046, 0, 0.669, 0.091, 0.466, 0.014)
        k.box(alloy, 0, 0.811, 0.044, 0.662, 1.485, 0.188, 0.019)
        k.box(detail(0x205786), 0, 1.407, -0.08, 0.641, 0.218, 0.071, 0.013)
        k.face(
          liftLabel('ビューカード', 'VIEW  •  JR EAST', '#195f9b', '#ffffff', -0.9),
          0,
          1.407,
          -0.121,
          0.608,
          0.193,
        )
        for (let j = 0; j < 3; j++)
          for (let i = -1; i <= 1; i++) {
            const h = 1.122 - j * 0.226
            k.box(paint(0xe9e4d3), i * 0.206, h, -0.094, 0.19, 0.292, 0.069, 0.005, [-0.163, 0, 0])
            k.face(posters(1 + ((i + 1 + j) % 9)), i * 0.206, h, -0.131, 0.179, 0.284, [-0.163, 0, 0])
            k.box(frame, i * 0.206, h - 0.108, -0.161, 0.207, 0.023, 0.071)
            k.face(glass, i * 0.206, h - 0.067, -0.198, 0.204, 0.078)
          }
        k.face(
          liftLabel('旅のパンフレット', 'Travel information', '#f0eee6', '#2f5c74'),
          0,
          0.373,
          -0.052,
          0.552,
          0.177,
        )
      })
    }
    k.face(priority(true), local ? 0.961 : -1.011, 0.013, -2.437, 1.077, 0.561, 'top')
  })
  if (!local) {
    world.block('lift guard rail', -0.914, 16.666, 0.074, 1.044, true)
    world.block('lobby fence', 2.06, 16.073, 1.891, 0.106, true)
    world.block('leaflet dispenser', 2.394, 16.536, 0.792, 0.688, true)
    world.block('tourism display', 1.591, 16.654, 0.729, 0.563, true)
  }
}
function lift(scene, surface, world, x, finishes, alloy) {
  const local = !!x,
    s = liftAt(x)
  const frameKit = new Kit(local ? 'Local elevator' : 'Rapid elevator')
  const led = liftLED(local)
  const root = frameKit.finish(scene)
  root.position.set(x, 0, -s)
  const k = new Kit('Glazed enclosure')
  guideRails(k, surface, local, alloy)
  const entry = (level) => (level ? 1 : -1) * (local ? 1 : -1)
  const blocks = []
  for (const n of floors) {
    const t = entry(n)
    k.at(0, elevation(n), 0, along(t), () => landing(k, local, n, alloy, led))
    const walk = world.zone(x, !n)
    for (const i of sides) {
      walk.block('lift side', i * 0.997, s, 0.331, 2.285)
      walk.block('lift jamb', i * 0.872, s + t * 0.94, 0.576, 0.436)
    }
    walk.block('lift back', 0, s - t * 0.944, 2.28, 0.424)
    walk.block('lift doors', 0, s + t * 1.059, 1.185, 0.161)
    blocks.push((n ? world.solids : world.hall).at(-1))
  }
  liftLobby(k, world, local, alloy)
  k.finish(root)
  const landingDoors = floors.map((n) => doorSet(root, n, local, false))
  const { cab, lamps, doors } = cabin(root, local, led, finishes)
  let level = 1,
    slide = 0,
    dwell = 0,
    trip,
    exit = false,
    call = false,
    active = false
  function update() {
    const amount = smooth(slide)
    for (const n of floors) {
      const a = level === n ? amount : 0
      landingDoors[n](a)
      doors[n](a)
      blocks[n].disabled = a > 0.913
      lamps[n].visible = trip?.to === n
    }
    led.draw(cab.position.y < -DEPTH / 2 ? 0 : 1, trip ? (trip.to ? 1 : -1) : 0)
  }
  function visit(n, opening = false) {
    level = n
    cab.position.y = elevation(n)
    slide = opening ? 1 : 0
    exit = call = false
    dwell = 0
    trip = null
    update()
  }
  function request(p) {
    if (
      trip ||
      p.mezz ||
      p.aboard ||
      Math.abs(p.x - x) > 0.63 ||
      Math.abs(p.s - s) > 0.517 ||
      !!p.lower === !!level ||
      p.liftY != null
    )
      return false
    call = true
    return true
  }
  function tick(dt, p, notice) {
    const prev = slide
    const here = p.lower ? 0 : 1
    const depth = (p.s - s) * entry(here)
    const dx = Math.abs(p.x - x)
    const same = !p.mezz && !p.aboard && dx < 1.31
    const threshold = same && dx < 0.79 && depth > -0.71 && depth < 1.56
    const near = threshold || (same && depth > 1.32 && depth < 3.347)
    const inside = threshold && Math.abs(depth) < 0.517 && dx < 0.629
    if (!near && !trip && !slide && !exit && !call) return false
    if (trip) {
      if (p.liftY == null || !threshold) trip.riding = false
      slide = clamp(slide - dt / 0.989, 0, 1)
      if (slide === 0) {
        trip.time += dt
        const u = clamp((trip.time - 0.18) / upTime, 0, 1)
        // Quintic easing keeps the stop free of acceleration discontinuities.
        const r = u * u * u * (10 + u * (-15 + 6 * u))
        cab.position.y = elevation(level) + (elevation(trip.to) - elevation(level)) * r
        if (trip.riding) p.liftY = cab.position.y
        if (trip.time >= upTime + 0.297) {
          level = trip.to
          if (trip.riding) {
            if (level) delete p.lower
            else p.lower = true
            exit = true
            notice(level ? (local ? '2F · Platforms 1 & 2' : '2F · Platforms 3 & 4') : '1F · Ticket gates')
          }
          trip = null
        }
      }
    } else if (near && here !== level && p.liftY == null) {
      trip = { time: 0, to: here, riding: false }
      notice('Lift arriving')
    } else {
      slide = clamp(slide + dt * (near ? 1 / 0.992 : -1 / 1.013), 0, 1)
      if (!threshold) {
        exit = false
        call = false
      }
      if (slide === 1 && threshold && exit && p.liftY != null) {
        delete p.liftY
        notice('Exit ahead · E or tap to ride back')
      }
      dwell = inside && slide === 1 && !exit ? dwell + dt : 0
      if (inside && slide === 1 && (call || dwell >= 1.266)) {
        call = exit = false
        dwell = 0
        p.liftY = elevation(level)
        trip = { time: 0, to: 1 - level, riding: true }
        notice(level ? 'Going down · 1F' : 'Going up · 2F')
      }
    }
    active = !!trip || prev !== slide
    update()
    return active
  }
  visit(1)
  return {
    x,
    s,
    request,
    visit,
    tick,
    get state() {
      return {
        x,
        s,
        level,
        open: smooth(slide),
        height: cab.position.y,
        to: trip?.to,
        riding: !!trip?.riding,
        exit,
      }
    },
  }
}

export function buildLifts(scene, surface, world) {
  const finishes = liftFinishes(),
    alloy = brushedAlloy()
  const lifts = ISLANDS.map((x) => lift(scene, surface, world, x, finishes, alloy))
  const step = (dt, p, notice = () => {}) => {
    let moving = false
    for (const l of lifts) if (l.tick(dt, p, notice)) moving = true
    return moving
  }
  step.request = (p) => lifts.some((l) => l.request(p))
  step.all = lifts
  return step
}
