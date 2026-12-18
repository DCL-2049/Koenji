import * as T from 'three/webgpu'
import { Kit, PI, R, random, finish, detail, steel, polish, paint, enamel, glow } from './kit.js'
import { canvas, texture, print, text, vertical, gradient, rect, stroke, EN } from './surface.js'
import { BENCHES, limits, COLUMN_WIDTH } from './walk.js'

function woodFinish() {
  const c = canvas(512)
  const rand = random(740)
  rect(c, 0, 0, 512, 512, gradient(c, 0, 512, '#bc8253', '#e7a561', '#c27a37', '#eba858'))
  for (let i = 0; i < 1100; i++) {
    const y = rand() * 512,
      x = rand() * 610 - 150
    const len = rand() * 725
    c.beginPath()
    c.moveTo(x, y)
    c.bezierCurveTo(x + 40, y + 1, x + 80, y + 6 * rand(), x + len, y + rand() * 5)
    c.lineWidth = rand() * 2
    c.strokeStyle = rand() < 0.44 ? '#83422240' : '#ffde9426'
    c.stroke()
  }
  return finish({ map: texture(c, true), metalness: 0.035, roughness: 0.32 })
}

// Bent, laminated seat profile with a rolled lower lip and curved side edges.
function seatShell() {
  const spine = new T.CatmullRomCurve3(
    [
      [0.335, 0.372],
      [0.345, 0.426],
      [0.298, 0.457],
      [0.095, 0.439],
      [-0.082, 0.421],
      [-0.164, 0.445],
      [-0.218, 0.54],
      [-0.262, 0.7],
      [-0.314, 0.917],
      [-0.34, 0.952],
    ].map(([z, y]) => new T.Vector3(0, y, z)),
  )
  const p = [],
    idx = [],
    uv = [],
    rings = 22,
    m = 9
  const cross = [-0.316, -0.302, -0.264, -0.164, 0, 0.164, 0.264, 0.302, 0.316]
  const stride = (rings + 1) * m
  for (let side = 0; side <= 1; side++) {
    for (let j = 0; j <= rings; j++) {
      const t = j / rings
      const center = spine.getPointAt(t)
      const vec = spine.getTangentAt(t)
      for (let i = 0; i < m; i++) {
        const x = cross[i]
        const curve = 0.021 * (x / 0.316) ** 2
        const offset = curve - side * 0.031 - (Math.abs(x) > 0.309 ? 0.008 : 0)
        p.push(
          x * (1 - 0.095 * Math.pow(Math.abs(t * 2 - 1), 20)),
          center.y - vec.z * offset,
          center.z + vec.y * offset,
        )
        uv.push(x / 0.64 + 0.5, t)
        const a = j * m + i + side * stride
        if (i && j) {
          const b = a - m
          if (!side) idx.push(b - 1, b, a, b - 1, a, a - 1)
          else idx.push(b, b - 1, a - 1, b, a - 1, a)
        }
      }
    }
  }
  function edge(a, b) {
    idx.push(a, b, b + stride, a, b + stride, a + stride)
  }
  for (let j = 0; j < rings; j++) {
    edge(j * m, (j + 1) * m)
    edge((j + 2) * m - 1, (j + 1) * m - 1)
  }
  for (let i = 0; i < m - 1; i++) {
    edge(i + 1, i)
    edge(rings * m + i, rings * m + i + 1)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function benches(k, surface, walk, offset) {
  const frame = enamel(0x3b3631),
    shoe = steel(0x4d4540)
  const timber = woodFinish()
  const shell = seatShell()
  const { start, end } = limits(offset)
  for (const [number, s] of BENCHES.entries()) {
    if (
      (!offset && s === 35.25) ||
      s < start + 1.9 ||
      s > end - 2.4 ||
      (offset && (s === 53.19 || s === -48.55))
    )
      continue
    const dir = number % 3 === 1 ? -1 : 1
    const x = 0.17 * dir
    walk.block('bench', x, s, 0.82, 3.44)
    surface.contact(k, x, s, 0.73, 2.93)
    k.at(x, 0, s, dir * R, () => {
      for (const z of [-0.158, 0.162]) k.box(frame, 0, 0.323, z, 3.39, 0.084, 0.079, 0.008)
      for (const a of [-1.33, 0, 1.33]) {
        surface.contact(k, a, 0, 0.227, 0.766)
        k.box(shoe, a, 0.052, 0, 0.15, 0.081, 0.745, 0.013)
        k.box(frame, a, 0.184, 0.03, 0.112, 0.28, 0.153, 0.008)
        k.box(frame, a, 0.304, 0, 0.13, 0.054, 0.573, 0.008)
        for (const z of [-0.29, 0.29]) {
          k.pipe(detail(0xaca9a6), [a, 0.09, z], [a, 0.106, z], 0.024, 6)
          k.box(detail(0x1e1d1b), a, 0.015, z, 0.164, 0.024, 0.151)
        }
      }
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.676
        k.put(shell, timber(i % 2 ? 0xffe6bf : 0xfff3d6), a, 0, 0)
        for (const t of [-1, 1]) {
          k.box(shoe, a + t * 0.197, 0.376, 0.01, 0.042, 0.053, 0.498, 0.007)
          k.beam(frame, [a + t * 0.197, 0.336, 0.191], [a + t * 0.197, 0.822, 0.331], 0.042, 0.033)
          for (const [y, z] of [
            [0.579, 0.224],
            [0.841, 0.294],
          ]) {
            k.pipe(detail(0xb7ab96), [a + t * 0.197, y, z - 0.013], [a + t * 0.197, y, z + 0.068], 0.008, 8)
          }
        }
      }
      for (const a of [-1.69, -1.014, -0.338, 0.338, 1.014, 1.69]) {
        k.pipe(frame, [a, 0.345, -0.162], [a, 0.635, -0.206], 0.022, 10)
        k.pipe(frame, [a, 0.326, 0.158], [a, 0.649, 0.239], 0.021, 10)
        k.box(frame, a, 0.633, -0.004, 0.059, 0.052, 0.506, 0.019)
        k.box(timber(0x875742), a, 0.664, -0.011, 0.069, 0.035, 0.493, 0.014)
      }
    })
  }
}

function extinguisher(k, surface, walk, s, side) {
  // Centre the housing on the white panel between the plinth and green band.
  // Its back is flush with the column. The collider includes the handle.
  const height = 0.6
  walk.block('fire cabinet', side * 0.401, s, 0.262, 0.433)
  k.at(side * 0.381, 0.65, s, side * R, () => {
    k.box(surface.shell(0xbf1d26), 0, 0, 0, 0.421, height, 0.222, 0.014)
    k.box(detail(0x4c1417), 0, 0, -0.111, 0.391, height - 0.049, 0.007)
    k.box(enamel(0xc4222c), 0, 0, -0.119, 0.383, height - 0.053, 0.021, 0.004)
    k.face(
      print(
        'fire',
        344,
        304,
        (c, w, h) => {
          rect(c, 0, 0, w, h, '#b41322')
          text(c, '消 火 器', 172, 72, 73, '#fff', 700, 300)
          text(c, 'FIRE EXTINGUISHER', 172, 159, 27, '#fff', 600, 308, EN)
          rect(c, 41, 205, 262, 51, '#efefe5')
          text(c, '高円寺駅', 172, 225, 25, '#ae1624', 650)
        },
        0.1,
      ),
      0,
      0.038,
      -0.131,
      0.314,
      0.277,
    )
    k.box(polish(0xcdc6b3), 0.147, -0.009, -0.137, 0.02, 0.113, 0.025)
    k.box(detail(0x67111b), 0, -0.21, -0.131, 0.224, 0.013, 0.005)
    k.face(
      print('fire side', 92, 432, (c) => {
        rect(c, 0, 0, 92, 432, '#b41322')
        vertical(c, '消火器', 46, 41, 68, '#fff', 107)
      }),
      -0.212,
      0,
      0,
      0.132,
      0.519,
      'left',
    )
  })
}

function umbrella(k, s, walk, surface) {
  const shaft = steel(0x646364)
  const handle = enamel(0x78432a)
  const navy = paint(0x182038)
  const rubber = enamel(0x231d21)
  const lean = PI / 10,
    hook = 0.046,
    grip = 0.018,
    height = 0.842,
    tip = 0.014
  const wall = COLUMN_WIDTH / 2
  // Place the hook tangent to the column. Rotate the offset from the tip
  // to the centre of the hook, then subtract it to locate the foot.
  const foot = wall + hook + grip + height * Math.sin(lean) - hook * Math.cos(lean)
  const touch = tip + height * Math.cos(lean) + hook * Math.sin(lean)
  walk.block('umbrella', (wall + foot + tip) / 2, s, foot + tip - wall, 0.128)
  surface.pointContact(k, foot, 0.001, s, 0.053)
  surface.pointContact(k, wall + 0.001, touch, s, 0.049, 'right')
  k.sphere(rubber, foot, tip, s, tip, tip, tip, 16)
  k.at(foot, tip, s, [0, 0, lean], () => {
    k.pipe(shaft, [0, 0, 0], [0, 0.808, 0], 0.009, 12)
    k.pipe(rubber, [0, 0, 0], [0, 0.039, 0], tip, 16, 0.011)
    k.pipe(navy, [0, 0.069, 0], [0, 0.705, 0], 0.022, 10, 0.047)
    for (let j = 0; j < 10; j++) {
      const a = (j * PI) / 5
      const x = Math.cos(a),
        z = Math.sin(a)
      k.pipe(
        paint(j % 2 ? 0x2b3246 : 0x151827),
        [0.019 * x, 0.104, 0.019 * z],
        [0.042 * x, 0.688, 0.042 * z],
        0.004,
        5,
        0.011,
      )
      k.pipe(shaft, [0.042 * x, 0.689, 0.042 * z], [0.042 * x, 0.714, 0.042 * z], 0.002, 6)
    }
    k.pipe(enamel(0x383946), [0, 0.518, 0], [0, 0.571, 0], 0.047, 16)
    k.pipe(shaft, [0, 0.672, 0], [0, 0.689, 0], 0.05, 12)
    k.disc(polish(0xe2ba78), 0, 0.544, -0.048, 0.009)
    // Match the cross sections at both ends of the bend. The open-ended
    // stems meet the curve without a visible cap or a gap at the joint.
    const sides = 16
    k.pipe(handle, [0, 0.765, 0], [0, height, 0], grip, sides, grip, true)
    k.put(new T.TorusGeometry(hook, grip, sides, 40, PI), handle, hook, height, 0)
    k.pipe(handle, [2 * hook, 0.819, 0], [2 * hook, height, 0], grip, sides, grip, true)
    k.sphere(handle, 2 * hook, 0.819, 0, grip, grip, grip, sides)
    k.pipe(polish(0xd6baa0), [0, 0.743, 0], [0, 0.765, 0], 0.0185, sides)
  })
}

export function buildFurniture(scene, surface, world, offset = 0) {
  const walk = world.zone(offset)
  const k = new Kit(offset ? 'Local seating' : 'Seating, stairs and personal effects', 37)
  k.at(offset, 0, 0, 0, () => {
    benches(k, surface, walk, offset)
    for (const s of [10.04, -21.7, offset ? 44.3 : 50.3, offset ? 73.5 : 74.3])
      extinguisher(k, surface, walk, s, offset ? -1 : 1)
    if (!offset) umbrella(k, 44.384, walk, surface)
  })
  k.finish(scene)
}
