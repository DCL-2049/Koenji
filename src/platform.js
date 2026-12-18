import * as T from 'three/webgpu'
import { Kit, R, PI, random, finish, detail, steel, enamel, dull, glow, lit } from './kit.js'
import { roundPosts, butterfly } from './platformRoof.js'
import { platformRoom } from './platformRoom.js'
import { limits, columnsAt, COLUMN_WIDTH, gateBays, platformCuts, OPENING, liftAt, wellsAt } from './walk.js'
import { columnName, hazard } from './signs.js'
import { canvas, texture, print, text, circle, rect, EN } from './surface.js'

const eave = 4.108
const girder = 0x948e84
function extent(local) {
  const { start: START, end: END } = limits(local)
  return { START, END, length: END - START, middle: (START + END) / 2 }
}

function platformTiles(k, surface, local) {
  const { START, END, length, middle } = extent(local),
    holes = platformCuts(local)
  // Leave a genuine opening in the structural slab for the stair flight.
  const section = (x, s, width, depth) => {
    // Keep the rough concrete below the tile surface even at the far end.
    k.box(surface.wall(0x787776), x, -0.275, s, width, 0.497, depth)
    k.face(surface.pavement, x, 0, s, width, depth, 'top')
  }
  let last = START
  for (const [a, b, half] of holes) {
    section(0, (last + a) / 2, 8.4, a - last)
    for (const t of [-1, 1]) section(t * (2.1 + half / 2), (a + b) / 2, 4.2 - half, b - a)
    last = b
  }
  section(0, (last + END) / 2, 8.4, END - last)
  const rng = random(656)
  for (const dir of [-1, 1]) {
    k.box(surface.wall(0x595856), dir * 3.87, -0.65, middle, 0.53, 0.38, length - 0.048)

    const edge = surface.wall(0xb0ada2, 0.66)
    k.face(edge, dir * 3.861, 0.009, middle, 1.117, length, 'top')
    k.face(detail(local ? 0xeab52c : 0xd65827), dir * 4.276, 0.019, middle, 0.073, length, 'top')
    const tileCount = Math.ceil(length / 1.2),
      len = length / tileCount
    for (let i = 0; i < tileCount; i++) {
      const s = START + len * (i + 0.5)
      k.box(surface.wall(0xada698), dir * 4.272, -0.061, s, 0.264, 0.132, len - 0.006)
      k.face(plateMeter(), dir * 3.863, 0.017, s, 0.729, len - 0.003, 'top', dir < 0 ? PI : 0)
      k.face(detail(0x595754), dir * 3.46, 0.014, s - len * 0.5, 0.304, 0.006, 'top')
    }
    for (const s of [START + 0.47, END - 0.47]) {
      k.face(detail(0xf6f0e2), dir * 1.5, 0.01, s, 2.9, 0.055, 'top')
    }
  }
  // Worn, painted-in boarding guide marks.
  for (let i = 0; i < 484; i++) {
    const s = START + 0.36 + rng() * (length - 0.72)
    const x = (rng() > 0.5 ? 1 : -1) * (0.374 + rng() * 2.561)
    if (Math.abs(x) < 1.91 && holes.some(([a, b]) => s > a - 0.22 && s < b + 0.22)) continue
    const scale = 0.099 + 0.241 * rng()
    k.face(
      i % 4 ? surface.wear.rub : surface.wear.chips,
      x,
      0.0021,
      s,
      scale,
      scale * (0.38 + 0.368 * rng()),
      'top',
      rng() * PI,
    )
  }
  for (const sign of [-1, 1]) {
    for (const { boarding: s, car, openable, green } of gateBays(sign, local)) {
      if (!openable) continue
      const mark = print('boarding' + local + car, 448, 116, (c, w, h) => {
        rect(c, 0, 0, w, h, local ? '#594725' : green ? '#487941' : '#d9562b')
        text(c, green ? 'グリーン車' : '乗車口', 109, 52, green ? 32 : 45, '#fff9e9', 750, 193)
        rect(c, 220, 10, 3, 96, '#e8e5df')
        text(c, car + '号車', 334, 50, 49, '#efeacf', 600)
        const fade = random(251 + car)
        for (let i = 0; i < 1871; i++) {
          rect(c, w * fade(), h * fade(), 1 + 5 * fade(), 1 + 4 * fade(), '#867e6d60')
        }
      })
      const x = sign * 2.69
      k.face(mark, sign * 2.842, 0.0085, s, 0.701, 0.146, 'top', -sign * R)
      k.face(tactileTile(), sign * 3.481, 0.022, s, 0.353, 2.238, 'top')
      for (const t of [-1, 1]) {
        k.face(detail(0xd4cbc1), x, 0.006, s + t * 0.465, 0.557, 0.021, 'top')
        k.face(detail(0xd4cbc1), sign * 2.42, 0.006, s + t * 0.418, 0.017, 0.076, 'top')
      }
    }
  }
}

function plateMeter() {
  return print('cast duct cover', 316, 512, (c, w, h) => {
    const rng = random(17)
    rect(c, 0, 0, w, h, '#736f68')
    for (let j = 0; j < 4; j++) {
      const y = j * 128
      rect(c, 1, y + 1, w - 2, 126, '#c9c7be')
      for (let i = 0; i < 10; i++) {
        const x = i * 30 + 11
        rect(c, x, y + 9, 13, 110, '#faf6ee', 5)
        rect(c, x - 1, y + 8, 12, 108, '#524d45', 5)
        rect(c, x - 1, y + 8, 7, 106, '#2f3132', 4)
      }
    }
    for (let i = 0; i < 28000; i++)
      rect(c, rng() * w, rng() * h, 2 * rng(), 2 * rng(), i % 2 ? '#fff6da47' : '#1e1c193d')
  })
}
let rubber
function tactileTile() {
  if (rubber) return rubber
  const c = canvas(256)
  const rand = random(617)
  rect(c, 0, 0, 256, 256, '#946527')
  rect(c, 2, 2, 252, 252, '#ffcd51', 3)
  rect(c, 3, 3, 249, 249, '#e7b346', 3)
  for (let x = 25.6; x < 256; x += 51.2)
    for (let y = 25.6; y < 256; y += 51.2) {
      circle(c, x, y, 11.5, '#d99725')
      circle(c, x, y, 9.5, '#b77d29')
      circle(c, x, y, 8.5, '#eca829')
    }
  for (let i = 0; i < 3600; i++)
    rect(c, rand() * 256, rand() * 256, 1.1, 1, rand() > 0.6 ? '#99763860' : '#e7ce895e')
  return (rubber = finish({ map: texture(c, true), roughness: 0.63 }, { casts: false })(0xfff1d1, 0.3))
}
function directionDisc(ascending) {
  return print('stair disc ' + ascending, 192, 192, (c, w, h) => {
    circle(c, 96, 96, 95, '#ece3ae')
    circle(c, 96, 96, 88, ascending ? '#e89c27' : '#fffdf6')
    const ink = ascending ? '#fff9e0' : '#db931b'
    rect(c, 86, 54, 20, 92, ink)
    c.fillStyle = ink
    c.beginPath()
    c.moveTo(96, 33)
    c.lineTo(150, 91)
    c.lineTo(120, 91)
    c.lineTo(96, 65)
    c.lineTo(72, 91)
    c.lineTo(42, 91)
    c.fill()
    const r = random(713)
    for (let i = 0; i < 746; i++) rect(c, r() * w, r() * h, r() * 3, r() * 4, '#926d4938')
  })
}
function tactile(scene, k, surface, offset) {
  const { START, END, length, middle } = extent(offset),
    tile = tactileTile()
  const dots = []
  function dotBand(x, s, w, d) {
    // Only the four thin edges need a rubber trim. A backing plate this
    // close to the raised tiles shimmers on long views along the track.
    const edge = dull(0x866220)
    for (const t of [-1, 1]) {
      k.face(edge, x + (t * w) / 2, 0.0055, s, d, 0.011, t > 0 ? 'right' : 'left')
      k.face(edge, x, 0.0055, s + (t * d) / 2, w, 0.011, t > 0 ? 'back' : 'front')
    }
    k.face(tile, x, 0.011, s, w, d, 'top')
    for (let i = 0; i < Math.round(w / 0.06); i++)
      for (let j = 0; j < Math.round(d / 0.06); j++) {
        dots.push([x - w / 2 + 0.03 + i * 0.06, s - d / 2 + 0.03 + j * 0.06])
      }
  }
  for (const dir of [-1, 1]) dotBand(dir * 3.15, middle, 0.3, length)
  const elevator = liftAt(offset) + (offset ? 1 : -1) * 1.63
  for (const s of [...wellsAt(offset).map((w) => w.s - w.dir * 0.588), elevator]) {
    const z = Math.round((s - 0.15) / 0.3) * 0.3 + 0.15
    dotBand(0, z, 2.4, 0.3)
    for (const side of [-1, 1]) {
      const bent = offset && s > 50
      const turn = bent ? 1.2 : 0,
        x = side * (bent ? 2.25 : 2.1),
        width = bent ? 1.496 : 1.794
      const rubber = surface.shell(0xe0a736)
      k.box(rubber, x, 0.008, z + turn, width, 0.014, 0.297)
      for (const d of [-0.105, -0.035, 0.035, 0.105])
        k.box(0xecaf3c, x, 0.017, z + turn + d, width - 0.004, 0.01, 0.026, 0.004)
      if (bent) {
        for (const d of [0, turn]) dotBand(1.35 * side, z + d, 0.3, 0.3)
        k.box(rubber, side * 1.35, 0.008, z + 0.6, 0.297, 0.014, 0.897)
        for (const d of [-0.105, -0.035, 0.035, 0.105])
          k.box(0xecaf3c, side * 1.35 + d, 0.017, z + 0.6, 0.026, 0.01, 0.894, 0.004)
        for (let i = 0; i < 3; i++)
          k.disc(directionDisc(side > 0), side * 0.852, 0.004, z + 0.409 + i * 0.411, 0.1095, [
            -R,
            0,
            side < 0 ? PI : 0,
          ])
      }
    }
  }
  // Each dot needs only the sides and the top cap. The underside is
  // embedded in the rubber strip. One instanced draw per visible section.
  const stud = new T.CylinderGeometry(0.0097, 0.012, 0.0058, 8)
  stud.setDrawRange(0, stud.groups[0].count + stud.groups[1].count)
  stud.clearGroups()
  const material = new T.MeshStandardMaterial({ color: 0xe3b642, roughness: 0.58 })
  const transform = new T.Matrix4()
  const sections = []
  const span = 4.5
  for (let s = START; s < END; s += span) {
    for (const side of [-1, 1]) {
      const points = dots.filter((pt) => pt[1] >= s && pt[1] < s + span && pt[0] * side > 0)
      const mesh = new T.InstancedMesh(stud, material, points.length)
      mesh.name = 'Raised tactile studs'
      mesh.receiveShadow = true
      mesh.castShadow = true
      points.forEach(([x, along], i) => mesh.setMatrixAt(i, transform.makeTranslation(x, 0.0139, -along)))
      mesh.position.x = offset
      scene.add(mesh)
      sections.push({ center: s + span * 0.5, mesh })
    }
  }
  return (s, level, x = 0) => {
    const limit = level === 'low' ? 6.25 : level === 'balanced' ? 9.5 : 14
    for (const section of sections)
      section.mesh.visible = Math.abs(s - section.center) < limit && Math.abs(x - offset) < 11
  }
}

const twinSpan = (s) => s < -26 || s > 77
function stanchions(k, s, surface, walk, local) {
  // Original built-up H posts. Two riveted flanges, a foot plate wrapped
  // in painted concrete and a thin cap below the roof truss.
  const bone = surface.shell(0xe2ddcd),
    under = detail(0x777971),
    mark = surface.shell(0x6baba5)
  const width = 1.347
  for (const t of [-1, 1]) {
    const x = width * t
    walk.block('steel column', x, s, 0.385, 0.415)
    k.at(x, 0, s, 0, () => {
      surface.contact(k, 0, 0, 0.485, 0.5)
      k.box(surface.wall(0xb1aca3), 0, 0.052, 0, 0.424, 0.104, 0.461, 0.009)
      k.box(steel(0x666057), 0, 0.119, 0, 0.369, 0.055, 0.382)
      k.box(bone, 0, 1.894, 0, 0.062, 3.511, 0.263)
      for (const d of [-1, 1]) {
        k.box(bone, 0, 1.868, d * 0.137, 0.239, 3.475, 0.033)
        k.box(under, 0, 0.205, d * 0.161, 0.245, 0.123, 0.016)
        for (const y of [0.932, 2.391]) k.box(mark, 0, y, d * 0.159, 0.243, 0.089, 0.014)
        for (const y of [0.47, 2.86, 3.33])
          for (const a of [-1, 1]) {
            k.disc(steel(0x948d81), a * 0.079, y, d * 0.156, 0.016, d < 0 ? 'front' : 'back', 8)
            if (y === 0.47)
              k.pipe(under, [a * 0.158, 0.147, d * 0.131], [a * 0.158, 0.179, d * 0.131], 0.018, 6)
          }
        k.box(bone, d * 0.116, 1.697, 0, 0.031, 2.891, 0.253)
        for (const y of [0.932, 2.391]) k.box(mark, d * 0.136, y, 0, 0.014, 0.089, 0.25)
        k.box(under, d * 0.143, 1.67, 0, 0.023, 1.126, 0.233)
        k.face(columnName(local), d * 0.158, 1.67, 0, 0.207, 1.114, d > 0 ? 'right' : 'left')
      }
      k.box(under, 0, 3.534, 0, 0.337, 0.076, 0.342)
      k.box(bone, 0, 3.462, 0, 0.256, 0.087, 0.319)
      for (const a of [-1, 1]) {
        k.beam(bone, [a * 0.068, 3.021, 0], [a * 0.797, 3.589, 0], 0.096, 0.204)
        k.beam(under, [a * 0.127, 2.989, 0], [a * 0.855, 3.552, 0], 0.019, 0.222)
      }
      if (s > 77 && s < 86) k.face(hazard(), 0, 2.726, -0.158, 0.23, 0.101)
    })
  }
}

function column(k, s, surface, walk, local) {
  const stairs = wellsAt(local).find((w) => (s - w.s) * w.dir > -0.8 && (s - w.s) * w.dir < OPENING + 0.8)
  if (local && stairs && !stairs.escalator && Math.abs(s - stairs.s) > 5) {
    // The rear posts rise from the service room, just behind the stone cap.
    for (const t of [-1, 1]) {
      const x = t * 1.31
      k.box(surface.shell(0xece3cf), x, 3.106, s - 0.376, 0.183, 1.019, 0.183)
      k.box(girder, x, 3.581, s - 0.191, 0.368, 0.093, 0.817)
      k.beam(girder, [x, 3.016, s - 0.373], [x, 3.615, s + 0.279], 0.079, 0.106)
    }
    return
  }
  if ((local && s === 66.32) || (local && stairs && !stairs.escalator) || (s > 77 && s < 132))
    return roundPosts(k, surface, walk, local, s, stairs)
  if (twinSpan(s)) return stanchions(k, s, surface, walk, local)
  if (stairs) {
    // The stair opening uses a pair of side supports instead of a centre post.
    for (const t of [-1, 1]) {
      const x = t * (stairs.half - 0.011)
      k.box(surface.shell(0xa29d8e), x, 2.239, s, 0.186, 2.878, 0.207, 0.009)
      k.box(surface.shell(0x817e74), x, 1.182, s, 0.214, 0.177, 0.245, 0.008)
      k.box(steel(0x796c5c), x, 3.515, s, 0.294, 0.165, 0.293)
      k.beam(girder, [x, 3.016, s], [t * 2.1, 3.673, s], 0.097, 0.117)
      for (const d of [-1, 1])
        k.face(hazard(), x, 2.788, s + 0.106 * d, 0.184, 0.116, d < 0 ? 'front' : 'back')
    }
    return
  }
  walk.block('column', 0, s, 0.67, 0.68)
  surface.contact(k, 0, s, 0.76, 0.72)
  k.box(surface.wall(0xbdb9a7), 0, 0.042, s, 0.79, 0.084, 0.78, 0.012)
  k.box(steel(0x5b4c43), 0, 0.108, s, 0.693, 0.055, 0.662, 0.008)
  k.box(surface.wall(0xe7e6d9), 0, 3.138, s, 0.535, 1.15, 0.53, 0.012)
  k.box(surface.shell(local ? 0xa6bdb9 : 0xb2c2b3), 0, 1.835, s, 0.542, 1.553, 0.537, 0.008)
  k.box(surface.wall(0xeee6cf), 0, 0.583, s, COLUMN_WIDTH, 0.822, 0.536, 0.01)
  k.box(surface.shell(local ? 0xba9129 : 0x579d96), 0, 1.032, s, 0.548, 0.096, 0.543, 0.008)
  k.box(0x505958, 0, 0.205, s, 0.557, 0.187, 0.562, 0.005)
  k.box(steel(0x786457), 0, 0.298, s, 0.568, 0.031, 0.569)
  k.box(surface.shell(0x70645c), 0, 3.597, s, 0.585, 0.176, 0.58, 0.008)
  const rand = random(711 + Math.round(s * 71))
  for (let i = 0; i < 4; i++)
    k.at(0, 0, s, R * i, () => {
      k.face(surface.wear.rim, 0, 0.482, -0.272, 0.523, 0.353)
      k.face(surface.wear.chips, rand() * 0.34 - 0.17, 0.432 + rand() * 0.323, -0.272, 0.156, 0.18)
      k.face(surface.wear.runoff, rand() * 0.38 - 0.19, 2.43, -0.274, 0.195, 0.347)
      k.face(hazard(), 0, 2.692, -0.276, 0.55, 0.194)
      if (i % 2 === 1) {
        k.box(enamel(0x334239), 0, 1.767, -0.285, 0.22, 1.145, 0.032, 0.007)
        k.face(columnName(local), 0, 1.767, -0.313, 0.204, 1.129)
      } else {
        k.box(detail(0x30433b), 0, 2.394, -0.277, 0.18, 0.218, 0.016)
        k.face(
          print('jcsmall' + local, 160, 198, (c) => {
            rect(c, 0, 0, 160, 198, '#22332b')
            text(c, local ? 'JB' : 'JC', 80, 47, 53, '#fff', 600, 0, EN)
            text(c, local ? '06' : '07', 80, 134, 92, '#fff', 700, 0, EN)
          }),
          0,
          2.394,
          -0.286,
          0.157,
          0.197,
        )
      }
      for (const t of [-1, 1]) {
        k.box(steel(0x807569), 0.191 * t, 0.2, -0.295, 0.021, 0.155, 0.058)
        k.pipe(detail(0x4f4941), [0.284 * t, 0.135, -0.287], [0.284 * t, 0.153, -0.287], 0.015, 6)
      }
      k.box(steel(0x4a4847), 0, 3.519, -0.301, 0.544, 0.036, 0.029)
    })
}

function canopy(k, surface, walk, local) {
  const { START, END } = extent(local)
  const rows = columnsAt(local)
  for (const s of rows) column(k, s, surface, walk, local)
  const start = START + 1.7,
    end = END - 1.7
  if (local) return butterfly(k, surface, rows, start, end, true)
  const roofStart = -26.701,
    roofEnd = 77.303
  butterfly(k, surface, rows, start, roofStart - 0.007, false)
  butterfly(k, surface, rows, roofEnd + 0.007, end, false)
  const COLUMNS = rows.filter((s) => s > roofStart && s < roofEnd)
  const len = roofEnd - roofStart,
    middle = (roofStart + roofEnd) * 0.5
  for (const s of [roofStart, roofEnd]) {
    for (const t of [-1, 1]) {
      k.box(surface.shell(0x948c7c), t * 2.162, 4.02 + 0.115 * 2.162, s, 3.941, 0.112, 0.172, 0, [
        0,
        0,
        0.1145 * t,
      ])
      k.box(steel(0x817a70), t * 2.014, 4.073, s, 4.08, 0.147, 0.083)
      k.box(steel(0x817a70), t * 3.374, 4.227, s, 1.458, 0.209, 0.075)
    }
  }
  k.box(surface.shell(0x958f84, 2.4), 0, 4.047, middle, 8.245, 0.079, len)
  // Narrow standing seams visible between purlins.
  for (let x = -4.02; x < 4.06; x += 0.173) {
    k.box(detail(0x615e57), x, 3.997, middle, 0.033, 0.043, len - 0.072)
  }
  for (const x of [-eave, -3.54, -2.55, -1.62, -0.64, 0.64, 1.62, 2.55, 3.54, eave]) {
    const outside = Math.abs(x) > 4
    const color = outside ? 0x88827e : 0x928d82
    k.box(surface.shell(color, 2.2), x, 3.897, middle, 0.042, 0.23, len - 0.044)
    k.box(color, x, 3.775, middle, outside ? 0.191 : 0.12, 0.029, len - 0.022)
    k.box(color, x, 3.994, middle, 0.123, 0.026, len - 0.026)
    if (outside)
      k.box(
        surface.wall(local ? 0x5f998b : 0xa09986),
        x + Math.sign(x) * 0.074,
        3.935,
        middle,
        0.063,
        0.315,
        len + 0.015,
      )
  }
  for (const [index, s] of COLUMNS.entries()) {
    const next = COLUMNS[index + 1] ?? s + 6
    for (const at of [s, (s + next) / 2]) {
      if (at > roofEnd) continue
      const primary = s === at
      k.box(surface.shell(girder), 0, primary ? 3.733 : 3.847, at, 8.098, primary ? 0.309 : 0.13, 0.047)
      k.box(girder, 0, primary ? 3.587 : 3.788, at, 8.143, 0.031, primary ? 0.203 : 0.122)
      k.box(girder, 0, 3.895, at, 8.14, 0.03, 0.17)
    }
    for (const t of [-1, 1]) {
      if (!twinSpan(s) && !platformCuts(local).some(([a, b]) => s > a - 0.3 && s < b + 0.3))
        k.beam(girder, [t * 0.238, 3.147, s], [t * 1.33, 3.629, s], 0.103, 0.144)
      k.box(detail(0x48433d), t * 0.42, 3.574, s, 0.33, 0.09, 0.264)
      for (const x of [0.391, 1.388, 2.585, 3.86]) {
        k.box(0x575653, x * t, 3.734, s, 0.037, 0.302, 0.185)
        for (const z of [-0.134, 0.134]) {
          k.box(detail(0x686360), x * t, 3.587, s + z, 0.193, 0.017, 0.101)
          for (const u of [-0.06, 0.06])
            k.pipe(detail(0x45403f), [x * t + u, 3.594, s + z], [x * t + u, 3.56, s + z], 0.02, 6)
        }
      }
    }
  }
  // Ladder trays, pipes, wire clamps and junctions below the rafters.
  for (const x of [-1.1, 0.98]) {
    for (const t of [-1, 1]) k.box(0x6b6e72, x + t * 0.157, 3.48, middle, 0.032, 0.102, len)
    for (const s of COLUMNS) {
      k.box(steel(0x656259), x, 3.412, s, 0.454, 0.033, 0.056)
      for (const t of [-1, 1])
        k.pipe(steel(0x72685a), [x + t * 0.19, 3.372, s], [x + t * 0.19, 3.6, s], 0.011, 6)
    }
    for (let s = roofStart; s < roofEnd; s += 0.29) k.box(detail(0x61676d), x, 3.459, s, 0.31, 0.024, 0.039)
    for (const t of [-0.08, 0, 0.08])
      k.pipe(0x232b39, [x + t, 3.506, roofStart], [x + t, 3.506, roofEnd], 0.031, 8)
  }
  // Feeds for the fluorescent fittings. Cross ties and junction boxes
  // break up the long straight runs of steel and cable tray.
  const leads = detail(0x1c2229)
  for (let s = roofStart + 1.62; s < roofEnd; s += 6) {
    for (const d of [-1, 1]) {
      k.box(surface.shell(0x71706b), d * 2.551, 3.679, s, 0.199, 0.151, 0.344, 0.016)
      k.box(steel(0x74746e), d * 2.551, 3.594, s, 0.223, 0.027, 0.361)
      for (const shift of [-0.058, 0.056]) {
        const at = (t) => [
          d * (1.121 + t * 1.431),
          3.507 + 0.157 * t - 0.097 * Math.sin(t * PI),
          s + shift + 0.069 * Math.sin(t * 7),
        ]
        for (let j = 0; j < 5; j++) k.pipe(leads, at(j / 5), at((j + 1) / 5), 0.013, 5, 0.013, true)
      }
      k.pipe(leads, [d * 2.6, 3.646, s], [d * 2.911, 3.499, s + 0.17], 0.015, 6)
      k.pipe(leads, [d * 2.911, 3.499, s + 0.17], [d * 3.167, 3.488, s + 0.422], 0.015, 6)
    }
  }
  for (const [x, y, r] of [
    [0.472, 3.384, 0.081],
    [-0.447, 3.387, 0.054],
    [1.396, 3.532, 0.027],
    [-1.462, 3.528, 0.031],
  ]) {
    k.pipe(surface.shell(0xa69f95), [x, y, roofStart], [x, y, roofEnd], r, 12)
    for (let s = roofStart + 0.63; s < roofEnd; s += 3) {
      k.pipe(steel(0x575757), [x, y, s], [x, y, s + 0.077], r + 0.011, 10)
      k.box(detail(0x595653), x, y + 0.12, s, 0.027, 0.241, 0.044)
    }
  }
  const tube = glow(0xf0fff9, 5.92)
  for (const side of [-1, 1])
    for (let s = roofStart + 1.33; s < roofEnd - 1.2; s += 3) {
      const x = side * 3.186
      for (const offset of [-0.81, 0.81]) k.box(0x635e5c, x, 3.657, s + offset, 0.032, 0.301, 0.044)
      k.box(0x79746f, x, 3.482, s, 0.192, 0.073, 2.42)
      k.box(enamel(0xd4d2c5), x, 3.441, s, 0.212, 0.02, 2.355)
      for (const offset of [-1.139, 0, 1.139]) k.box(0xbfbcb0, x, 3.407, s + offset, 0.184, 0.076, 0.055)
      for (const off of [-0.049, 0.049]) {
        k.pipe(tube, [x + off, 3.391, s - 1.119], [x + off, 3.391, s + 1.119], 0.021, 8)
      }
    }
}

export function buildPlatform(scene, surface, world, offset = 0) {
  const k = new Kit('Slab and boarding lines', 32)
  const walk = world.zone(offset)
  let update
  k.at(offset, 0, 0, 0, () => {
    platformTiles(k, surface, !!offset)
    update = tactile(scene, k, surface, offset)
  })
  k.finish(scene)
  const roof = new Kit(offset ? 'Local canopy' : 'Canopy and structure', 32)
  roof.at(offset, 0, 0, 0, () => canopy(roof, surface, walk, !!offset))
  roof.finish(scene)
  platformRoom(scene, surface, walk, offset)
  return update
}
