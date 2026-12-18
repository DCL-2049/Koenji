// Between each pair of stair openings the platform has a small enclosed
// service room. External dimensions, glazing and trim are photographic
// estimates. The space behind the high windows is scenic dressing only.
import { Kit, PI, R, detail, enamel, steel, glow, finish } from './kit.js'
import { print, rect, text, EN, stroke } from './surface.js'
import { posters } from './shops.js'

const both = [-1, 1],
  rim = steel(0xa6a8a2),
  seal = detail(0x282929),
  recess = detail(0x4e504a)
const pane = finish(
  {
    transparent: true,
    opacity: 0.264,
    depthWrite: false,
    color: 0x6a8182,
    metalness: 0.44,
    roughness: 0.172,
  },
  { casts: false, receives: false },
)()
pane.mat.userData.pane = 'office'
const staff = () =>
  print(
    'staff only door',
    394,
    112,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#fbfaf3')
      rect(c, 0, 0, 13, h, '#48705d')
      text(c, '関係者以外立入禁止', 201, 35, 39, '#272a2b', 700, 348)
      text(c, 'STAFF ONLY', 202, 85, 22, '#374442', 655, 220, EN)
    },
    0.093,
  )
const watch = () =>
  print(
    'platform courtesy',
    512,
    301,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#f8f6eb')
      rect(c, 0, 0, w, 54, '#207658')
      text(c, 'ホームでのおねがい', 219, 27, 31, '#fff', 680)
      text(c, 'JR', 461, 29, 37, '#fff', 850, 53, EN)
      text(c, '駆け込み乗車は', 255, 110, 53, '#223241', 700, 464)
      text(c, 'おやめください', 255, 176, 62, '#c44428', 700, 459)
      stroke(
        c,
        [
          [31, 228],
          [481, 228],
        ],
        '#555b54',
        2,
      )
      text(c, 'Please do not rush onto the train.', 254, 259, 26, '#273343', 640, 466, EN)
    },
    0.184,
  )
const card = () =>
  print(
    'platform room code',
    195,
    86,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#e8e6d7')
      text(c, '高 円 寺', w / 2, 26, 27, '#243834', 650)
      text(c, 'JR EAST', w / 2, 64, 19, '#43514a', 700, 136, EN)
    },
    0.104,
  )

function side(k, surface, w, door, n, blind) {
  const frame = surface.shell(0xbcbcb3, 0.86),
    wall = surface.wall(0xe5e2d4)
  const trim = surface.shell(0x729488, 1.157)
  // Deep sash, sliding runners, fine rubber channels and a partly drawn blind.
  // Walls lie behind the outward face of the window frame.
  const sx = door ? 0.513 : 0
  const a = w * 0.5 - 0.13,
    outer = door ? a - 1.027 : a
  k.box(wall, sx, 0.702, 0.048, a + outer, 1.295, 0.098)
  k.box(trim, sx, 1.219, -0.004, a + outer, 0.121, 0.015)
  k.box(frame, sx, 1.324, -0.018, a + outer + 0.041, 0.06, 0.159, 0.005)
  k.box(wall, 0, 2.45, 0.041, w - 0.13, 0.367, 0.097)
  k.box(trim, 0, 2.579, -0.012, w - 0.16, 0.049, 0.012)
  for (const t of both) k.box(wall, t * (w * 0.5 - 0.067), 1.169, 0.051, 0.133, 2.22, 0.112)
  k.box(rim, 0, 0.085, 0.006, w - 0.167, 0.168, 0.033, 0.008)
  for (const t of both) k.box(seal, sx + t * ((a + outer) / 2 - 0.015), 1.807, 0.066, 0.037, 0.95, 0.054)
  const panel = (outer + a - 0.064) / n
  for (let i = 0; i < n; i++) {
    const x = sx + (i - (n - 1) * 0.5) * panel,
      up = i % 2
    const z = -0.027 + up * 0.022
    k.at(x, 1.807, z, 0, () => {
      for (const t of both) k.box(seal, 0, t * 0.403, 0.011, panel - 0.038, 0.016, 0.022)
      // Soft translucent glass lower band with reveal beyond it.
      k.box(enamel(0x89a29c), 0, -0.271, 0.001, panel - 0.042, 0.253, 0.017)
      k.box(rim, 0, -0.147, -0.006, panel - 0.049, 0.021, 0.028)
      k.face(pane, 0, 0, -0.019, panel - 0.032, 0.827)
      for (const d of both) {
        k.box(rim, 0, d * 0.423, -0.003, panel + 0.004, 0.035, 0.053)
        k.box(rim, d * (panel / 2 - 0.014), 0, 0.003, 0.035, 0.831, 0.061)
      }
    })
  }
  for (const t of both) k.box(frame, sx, 1.807 + t * 0.455, 0.01, a + outer + 0.012, 0.032, 0.103)
  // A narrow reveal above the translucent band lets the light bounce
  // off the individual louvres without suggesting an open doorway.
  for (let j = 0; j < blind; j++)
    k.box(detail(0xcfcac0), sx, 2.189 - j * 0.034, 0.142, a + outer - 0.141, 0.024, 0.027, 0, [0.47, 0, 0])
  if (door) {
    const x = -a + 0.506
    k.box(wall, x, 2.204, 0.046, 1.019, 0.142, 0.106)
    k.box(rim, x, 1.089, 0.018, 1.037, 2.123, 0.092)
    k.box(seal, x, 1.084, -0.033, 0.942, 2.051, 0.026)
    k.box(surface.shell(0xa4ad9e, 0.874), x, 1.084, -0.049, 0.926, 2.028, 0.019, 0.004)
    k.box(rim, x, 0.194, -0.063, 0.923, 0.242, 0.014)
    k.box(rim, x, 1.764, -0.066, 0.612, 0.423, 0.028, 0.008)
    k.box(seal, x, 1.764, -0.081, 0.576, 0.391, 0.022, 0.003)
    k.box(enamel(0x3b4948), x, 1.764, -0.092, 0.554, 0.37, 0.013)
    k.face(pane, x, 1.764, -0.105, 0.544, 0.357)
    k.face(staff(), x, 1.396, -0.061, 0.491, 0.146)
    k.box(rim, x + 0.358, 1.037, -0.071, 0.069, 0.231, 0.027, 0.007)
    k.disc(seal, x + 0.358, 1.103, -0.086, 0.021, 'front', 16)
    k.pipe(rim, [x + 0.358, 0.977, -0.083], [x + 0.358, 0.977, -0.149], 0.016, 14)
    k.pipe(rim, [x + 0.358, 0.977, -0.144], [x + 0.188, 0.977, -0.144], 0.014, 14)
    for (const y of [0.311, 1.043, 1.902])
      k.pipe(rim, [x - 0.472, y, -0.064], [x - 0.472, y + 0.073, -0.064], 0.012)
    k.face(card(), x, 2.187, -0.014, 0.211, 0.091)
  }
}

// Above the west local stair, a narrow pair of sliding lights is next
// to a deeper pair with an opaque lower sash. The coping hides the sill
// only on the bottom storey. The room must also close from the side.
function stairEnd(k, surface, w) {
  const wall = surface.wall(0xe5e2d4),
    aluminium = steel(0x9e9f9b)
  const base = 1.105,
    top = 2.262
  k.box(wall, 0, 0.555, 0.063, w - 0.078, 1.108, 0.135)
  k.box(wall, 0, 2.437, 0.061, w - 0.078, 0.375, 0.127)
  k.box(wall, -1.237, 1.682, 0.068, 0.183, 1.161, 0.147)
  k.box(wall, -0.248, 1.688, 0.069, 0.078, 1.152, 0.147)
  k.box(wall, 0.982, 1.684, 0.064, 0.707, 1.147, 0.134)
  k.box(wall, -0.717, 1.37, 0.063, 0.855, 0.522, 0.135)
  k.box(recess, 0, 0.083, -0.018, w - 0.196, 0.17, 0.047)
  for (const [x, bottom] of [
    [-0.716, 1.635],
    [0.209, base],
  ]) {
    const h = top - bottom,
      u = (top + bottom) * 0.5
    k.at(x, u, 0, 0, () => {
      k.box(seal, 0, 0, 0.161, 0.878, h, 0.062)
      for (const t of both) {
        k.box(aluminium, t * 0.432, 0, -0.029, 0.046, h + 0.055, 0.12, 0.004)
        k.box(rim, 0, (t * h) / 2, -0.038, 0.861, 0.041, 0.136, 0.005)
        const height = x < 0 ? h - 0.052 : 0.511
        const offset = x < 0 ? 0 : 0.279
        k.at(0.198 * t, offset, t * 0.016, 0, () => {
          k.box(recess, 0, 0, 0.097, 0.389, height, 0.022)
          for (let j = 0; j < 7; j++)
            k.box(
              detail(0x969183),
              0,
              height * 0.416 - 0.033 * j,
              0.073,
              0.374,
              0.023,
              0.027,
              0,
              [0.66, 0, 0],
            )
          k.face(pane, 0, 0, -0.023, 0.378, height)
        })
        if (x > 0) {
          k.box(detail(0x6b706c), t * 0.197, -0.276, -0.014, 0.386, 0.491, 0.032)
          k.face(pane, t * 0.197, -0.274, -0.042, 0.382, 0.485)
          k.box(rim, t * 0.195, 0.001, -0.057, 0.393, 0.056, 0.094)
        }
      }
      k.box(rim, 0, 0, -0.052, 0.035, h - 0.031, 0.073)
      k.box(rim, 0, -h * 0.5 - 0.033, -0.08, 0.914, 0.027, 0.177, 0.003)
    })
  }
  k.box(rim, 0.871, 1.506, -0.027, 0.201, 0.142, 0.056, 0.004)
  k.face(card(), 0.871, 1.506, -0.059, 0.183, 0.109)
  k.face(surface.wear.runoff, -0.763, 1.449, -0.013, 0.827, 0.306)
  for (const v of [-1.266, -1.222]) k.pipe(recess, [v, 1.051, -0.043], [v, 2.619, -0.043], 0.014, 7)
  for (const y of [1.262, 1.93, 2.487]) k.box(aluminium, -1.246, y, -0.053, 0.121, 0.027, 0.018)
  for (const x of [-1.33, 1.33]) {
    k.box(wall, x, 1.799, -0.046, 0.094, 1.481, 0.148)
    k.box(aluminium, x, 2.014, -0.102, 0.104, 0.383, 0.106)
    for (let i = -1; i < 2; i++)
      k.box(detail(0xae2726), x, 2.014 + i * 0.125, -0.163, 0.119, 0.06, 0.021, 0, [0, 0, 0.502])
  }
}

function notices(k, x, count, start) {
  const width = count * 0.573 + 0.079
  k.box(recess, x, 0.655, -0.015, width, 0.884, 0.041, 0.012)
  k.box(rim, x, 0.655, -0.04, width - 0.021, 0.863, 0.038, 0.009)
  k.box(seal, x, 0.655, -0.062, width - 0.065, 0.801, 0.016)
  for (let i = 0; i < count; i++)
    k.face(posters((i + start) % 12), x + (i - (count - 1) * 0.5) * 0.573, 0.655, -0.072, 0.552, 0.786)
  k.face(pane, x, 0.655, -0.079, width - 0.065, 0.794)
  for (const j of both) {
    k.pipe(
      recess,
      [x + j * (width / 2 - 0.129), 1.105, -0.019],
      [x + j * (width / 2 - 0.129), 1.105, -0.064],
      0.012,
    )
    k.box(recess, x + j * (width / 2 - 0.039), 0.667, -0.072, 0.026, 0.11, 0.02, 0.004)
  }
}

export function platformRoom(scene, surface, walk, x) {
  const local = !!x,
    s = local ? 49.093 : 35.296,
    w = local ? 2.727 : 2.485,
    len = 4.674
  const k = new Kit('Platform service room')
  const ash = surface.wall(0x9d9c8c)
  k.at(x, 0, s, 0, () => {
    surface.contact(k, 0, 0, w * 0.89, len * 0.935)
    k.box(ash, 0, 0.035, 0, w + 0.102, 0.069, len + 0.09, 0.013)
    k.box(recess, 0, 0.076, 0, w - 0.141, 0.103, len - 0.17)
    k.box(ash, 0, 2.636, 0, w + 0.097, 0.069, len + 0.078)
    k.box(rim, 0, 2.67, 0, w + 0.149, 0.055, len + 0.163, 0.008)
    for (const t of both) {
      k.at((t * w) / 2, 0, 0, t * R, () => {
        const door = local ? t > 0 : t < 0
        side(k, surface, len, door, door ? 4 : 5, door ? 9 : 4)
        notices(k, door ? 0.927 : -0.616, door ? 2 : 3, local ? (door ? 6 : 0) : door ? 4 : 1)
        if (!door) k.face(watch(), 1.072, 0.708, -0.009, 1.027, 0.582)
        for (const x of [-2.081, 2.055]) {
          k.face(surface.wear.runoff, x, 2.42, -0.016, 0.292, 0.337)
          k.face(surface.wear.rim, x, 0.37, -0.021, 0.359, 0.38)
        }
        k.box(detail(0x636158), 0.42, 2.512, -0.049, 1.592, 0.061, 0.13)
        k.box(glow(0xfffae3, 1.796), 0.42, 2.48, -0.074, 1.517, 0.024, 0.074)
      })
      k.at(0, 0, (-t * len) / 2, t > 0 ? 0 : PI, () => {
        if (local && t < 0) return stairEnd(k, surface, w)
        side(k, surface, w, false, 3, t > 0 ? 7 : 11)
        for (const j of both) {
          k.box(recess, 0.777 * j, 0.703, -0.014, 0.542, 0.34, 0.034)
          for (let i = -4; i <= 4; i++)
            k.box(rim, 0.777 * j, 0.704 + i * 0.035, -0.052, 0.526, 0.017, 0.052, 0, [-0.75, 0, 0])
          const u = j * 1.135
          k.pipe(rim, [u, 0.028, -0.048], [u, 2.609, -0.048], 0.021, 12)
          for (const h of [0.292, 1.115, 2.531]) k.box(recess, u, h, -0.036, 0.073, 0.023, 0.076, 0.006)
        }
      })
      for (const j of both)
        k.box(rim, t * (w * 0.5 - 0.016), 1.327, j * (len * 0.5 - 0.016), 0.075, 2.585, 0.073, 0.005)
      // A few silhouettes behind the partly drawn blinds.
      k.box(detail(0x525858), t * 0.713, 1.092, 0, 0.377, 1.937, 0.99)
      k.box(rim, t * 0.713, 2.404, 0, 0.184, 0.074, 2.083)
      k.box(glow(0xfffdec, 2.21), t * 0.713, 2.355, 0, 0.139, 0.032, 2.067)
      for (const i of [-1, 0, 1]) k.box(detail(0x818884), t * 0.614, 1.12, i * 0.303, 0.33, 1.713, 0.285)
      k.box(recess, t * 0.711, 0.784, t * 1.37, 0.603, 1.348, 0.543)
    }
    k.box(ash, 0, 1.348, 0.274, w - 0.337, 2.524, 0.075)
  })
  k.finish(scene)
  walk.block('platform service room', 0, s, w + 0.152, len + 0.128)
}
