import { Kit, PI, random, detail, paint, finish, steel, enamel, glow, city, lit } from './kit.js'
import { canvas, texture, rect, stroke, text, print } from './surface.js'
import { START, END, ISLANDS, LOCAL, limits, wellsAt, liftAt, OPENING, DEPTH, BRIDGE } from './walk.js'

function gravel() {
  const c = canvas(768)
  const rand = random(51)
  rect(c, 0, 0, 768, 768, '#423c39')
  for (let j = 0; j < 13200; j++) {
    const x = rand() * 768,
      y = rand() * 768
    const r = rand() * 5 + 2
    const v = 51 + rand() * 69
    const color = (t) => 'rgb(' + v * t + ',' + (v - 6) * t + ',' + (v - 12) * t + ')'
    const points = Array.from({ length: 5 }, (_, i) => [
      x + (1 + rand() * 0.5) * r * Math.cos(i * 1.2566 + 0.15),
      y + (0.6 + rand() * 0.6) * r * Math.sin(i * 1.2566),
    ])
    c.fillStyle = color(0.72)
    c.beginPath()
    for (const p of points) c.lineTo(...p)
    c.fill()
    stroke(c, points.slice(2, 5), color(1.33), r * 0.3)
  }
  return finish({ map: texture(c, true), roughness: 0.99 }, { casts: false })(0xffffff, 3.7)
}

// On the hotel side there is a narrow band of daylight above the
// acoustic screen. Rolled channels carry corrugated and smooth infill
// between steel posts. Bake the flutes into the atlas for stable mipmaps.
function acousticScreen(k, surface) {
  function infill(flat) {
    return print(flat ? 'lower liner' : 'corrugated sound baffle', 640, 384, (c, w, h) => {
      const rand = random(flat ? 609 : 833)
      rect(c, 0, 0, w, h, flat ? '#d1d3d1' : '#b7b8b2')
      const pitch = flat ? 80 : 10
      for (let j = 0; j < w; j += pitch) {
        if (!flat) {
          rect(c, j + 1, 0, 2, h, '#a8aaa3')
          rect(c, j + 3, 0, 3, h, '#c2c2bc')
          rect(c, j + 6, 0, 1, h, '#d3d3cd')
        }
        if (flat || j % 80 === 0) {
          rect(c, j, 0, 1.75, h, 'rgba(48,44,38,.35)')
          rect(c, j + 2, 0, 1.5, h, 'rgba(255,254,247,.65)')
        }
      }
      for (let n = 0; n < 490; n++) {
        const x = rand() * w
        rect(c, x, 0, 0.5 + rand() * 4, h * (rand() + 0.35), 'rgba(60,51,33,' + rand() * 0.068 + ')')
      }
      const band = flat ? h / 3 : h / 4
      for (let y = 0; y < h; y += band) {
        const shade = c.createLinearGradient(0, y, 0, y + band)
        shade.addColorStop(0, '#231e1895')
        shade.addColorStop(0.28, '#2d271f0c')
        shade.addColorStop(0.75, '#fffce708')
        shade.addColorStop(1, '#35201123')
        rect(c, 0, y, w, band, shade)
        for (let j = 0; j < 8; j++) {
          const x = j * 80 + 4
          rect(c, x, y + 6, 3, 2.6, '#676455')
          rect(c, x, y + 8, 2, 1 + rand() * 11, '#86572855')
        }
      }
      for (const x of [0, w]) {
        const shadow = c.createLinearGradient(x, 0, x ? x - 38 : 38, 0)
        shadow.addColorStop(0, '#403e2db0')
        shadow.addColorStop(1, '#4d423300')
        rect(c, x ? x - 38 : x, 0, 38, h, shadow)
      }
    })
  }
  const lining = infill(true),
    rib = infill(false)
  const rail = paint(0xc9c9be),
    web = surface.shell(0xa2a39a)
  const pitch = 3.8,
    east = -11.8,
    count = 14
  const base = paint(0x728580)
  for (const y of [-0.927, -0.512])
    k.box(base, 8.356, y, east + pitch * count * 0.5, 0.264, 0.382, count * pitch)
  for (let i = 0; i <= count; i++) {
    const s = east + i * pitch
    k.box(web, 8.38, 1.334, s, 0.181, 3.925, 0.062)
    for (const x of [8.264, 8.473]) k.box(rail, x, 1.334, s, 0.053, 3.925, 0.147)
    k.box(base, 8.364, -0.491, s, 0.297, 0.439, 0.264)
    for (const y of [-0.265, 0.659, 1.59, 2.532, 3.234]) {
      k.box(rail, 8.252, y, s, 0.105, 0.152, 0.192)
      for (const dz of [-0.058, 0.058]) k.disc(detail(0x747269), 8.196, y, s + dz, 0.022, 'left', 8)
    }
    if (i === count) break
    const mid = s + pitch / 2
    k.box(web, 8.429, 1.466, mid, 0.075, 3.579, pitch - 0.068)
    for (const j of [0, 1]) {
      const smooth = j === 0 && i % 6 !== 1
      const h = j ? 2.048 : 1.536
      k.face(smooth ? lining : rib, 8.381, j ? 2.256 : 0.464, mid, pitch - 0.08, h, 'left')
    }
    for (let j = 0; j <= 7; j++) {
      if (i % 6 !== 1 && (j === 1 || j === 2)) continue
      const y = -0.304 + j * 0.512
      k.box(j === 0 ? base : rail, 8.315, y, mid, 0.149, 0.049, pitch - 0.162)
      k.box(detail(0xaaada8), 8.293, y + 0.041, mid, 0.04, 0.046, pitch - 0.17)
    }
  }
}

// Low inner face of the south parapet visible between local services.
// A station-side metal lining covers the open maintenance rail opposite
// the plaza. Keep the stainless coping just above the dark infill.
function southParapet(k) {
  const rand = random(846)
  const plate = print('stained viaduct liner', 768, 280, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, '#504941')
    grad.addColorStop(0.092, '#272729')
    grad.addColorStop(0.61, '#353235')
    grad.addColorStop(1, '#15161b')
    rect(c, 0, 0, w, h, grad)
    for (let i = 0; i < 536; i++) {
      const x = rand() * w
      rect(c, x, 0, rand() * 6, h * (0.03 + rand() * 1.84), rand() > 0.4 ? '#06060719' : '#b2884d0b')
    }
    for (let i = 0; i < 12821; i++) {
      const y = rand() * h
      rect(c, rand() * w, y, rand() * 1.99, rand() * 2.76, y < 42 ? '#ccb08851' : '#ecdbca0f')
    }
    for (const t of [13, 747]) {
      for (const y of [24, 137, 240]) {
        rect(c, t - 2, y - 3, 8, 10, '#121416')
        rect(c, t, y - 4, 5, 6, '#7f7464')
        rect(c, t - 2, y + 5, 4, 9 + rand() * 42, '#76533854')
      }
    }
  })
  const ink = detail(0x272421),
    rim = steel(0xb8a784)
  const x = -23.544
  for (let i = 0; i < 17; i++) {
    const s = 26.856 + i * 3
    k.box(ink, x, 0.079, s, 0.121, 0.949, 2.984)
    k.face(plate, x + 0.066, 0.079, s, 2.979, 0.937, 'right')
    k.box(rim, x, 0.558, s, 0.147, 0.032, 2.995)
    k.box(steel(0x595049), x - 0.09, 0.059, s + 1.451, 0.071, 0.973, 0.081)
    if (i % 2 === 1) {
      const id = print('viaduct bay ' + i, 93, 167, (c, w, h) => {
        rect(c, 0, 0, w, h, '#e2d2b1')
        rect(c, 5, 5, w - 10, h - 10, '#756652')
        rect(c, 8, 8, w - 16, h - 16, '#e2d2b1')
        text(c, '1', 46, 43, 63, '#352e26', 747, 66)
        text(c, String(8 + Math.floor(i / 2)), 46, 111, 61, '#352e26', 724, 71)
      })
      k.face(id, x + 0.076, 0.364, s - 0.596, 0.123, 0.224, 'right')
    }
  }
}

function track(k, surface) {
  southParapet(k)
  acousticScreen(k, surface)
  const stone = gravel()
  const length = END - START + 276,
    z = (START + END) / 2
  const rng = random(27)
  for (const x of [6.03, -6.03, -9.48, LOCAL - 6.03]) {
    k.box(surface.wall(0x736e63), x, -1.713, z, 3.95, 0.31, length)
    k.face(stone, x, -1.55, z, 3.71, length, 'top')
    for (const side of [-1, 1]) {
      const rail = x + side * 0.569
      k.box(steel(0x75422c), rail, -1.253, z, 0.031, 0.14, length)
      k.box(steel(0x805745), rail, -1.332, z, 0.151, 0.036, length)
      k.box(steel(0xb3a390), rail, -1.167, z, 0.071, 0.049, length)
      k.box(steel(0xc2c4c3), rail, -1.142, z, 0.052, 0.007, length)
      k.box(city(0x383639), x + side * 1.543, -1.48, z, 0.135, 0.185, length)
      for (const h of [-1.375, -1.29])
        k.pipe(
          city(0x4a4845),
          [x + side * 1.584, h, z - length / 2],
          [x + side * 1.584, h, z + length / 2],
          0.033,
          6,
        )
    }
    for (let s = START - 115; s < END + 115; s += 0.625) {
      k.box(detail(rng() > 0.6 ? 0x655e54 : 0x797369), x, -1.438, s, 2.038, 0.183, 0.239)
      if (s < START - 15 || s > END + 15 || x < -8) continue
      for (const side of [-1, 1])
        for (const t of [-1, 1]) {
          k.box(detail(0x443833), x + side * 0.569 + t * 0.086, -1.328, s, 0.077, 0.063, 0.116)
        }
    }
  }
  for (const x of [8.02, -23.54]) {
    k.box(surface.wall(0x746f63), x, -1.21, z, 0.261, 1.619, length)
    k.box(surface.wall(0x958d81), x, -0.42, z, 0.39, 0.107, length)
    for (let s = START - 115; s < END + 115; s += 3) {
      k.box(steel(0x7e766c), x, -0.131, s, 0.066, 0.612, 0.059)
    }
    k.box(steel(0x786a5c), x, 0.175, z, 0.068, 0.051, length)
    k.box(0x373538, x, -0.082, z, 0.032, 0.029, length)
  }
  // Continue the viaduct underneath both islands and out beyond the stops.
  const beam = surface.wall(0x5c5a58)
  // Both headrooms extend below the upper slabs. Leave an additional
  // two metres of clearance under the deep rail girders at each throat.
  const start = z - length / 2,
    end = start + length
  const strip = (left, right, a, b) =>
    k.box(beam, (left + right) * 0.5, -2.373, (a + b) * 0.5, right - left, 0.988, b - a)
  for (const x of ISLANDS) {
    // The mezzanine spans the whole formation. Keep the deep girders
    // outside the room and give each shaft a true vertical aperture.
    for (const t of [-1, 1]) {
      const a = Math.min(x + t * 1.76, x + t * 7.755),
        b = Math.max(x + t * 1.76, x + t * 7.755)
      strip(a, b, start, BRIDGE.near - 0.47)
      strip(a, b, BRIDGE.far + 0.47, end)
    }
    const [east, west] = wellsAt(x),
      lift = liftAt(x)
    const near = Math.min(east.s - 0.06, BRIDGE.near - 0.47),
      far = Math.max(west.s + 0.06, BRIDGE.far + 0.47)
    // The rapid shaft straddles the end of the eastern girder. Cut a
    // partial overlap too, even when the shaft centre is clear of it.
    for (const [a, b] of [
      [start, near],
      [far, end],
    ]) {
      const left = Math.min(b, lift - 1.2),
        right = Math.max(a, lift + 1.2)
      if (left > a) strip(x - 1.76, x + 1.76, a, left)
      if (right < b) strip(x - 1.76, x + 1.76, right, b)
    }
    for (const side of [-1, 1]) {
      const ext = x === 0 ? 1 : -1
      if (side === ext)
        strip(
          Math.min(x + ext * 7.755, x + ext * 8.08),
          Math.max(x + ext * 7.755, x + ext * 8.08),
          start,
          end,
        )
    }
  }
  for (const dir of [-1, 1]) {
    const end = dir === 1 ? END : START
    k.at(0, 0, end, dir === 1 ? 0 : PI, () => approach(k, surface, stone, dir))
  }
}

const wire = lit(0x312d28),
  cable = paint(0x211f20)
const iron = paint(0x53514e)
function line(k, x, height, s, length, sag, thickness = 0.014, style = wire) {
  const parts = sag === 0 ? 1 : 10
  const at = (t) => [x, height - sag * 4 * t * (1 - t), s + length * t]
  for (let j = 0; j < parts; j++)
    k.pipe(style, at(j / parts), at((j + 1) / parts), thickness, 5, thickness, true)
}

function insulator(k, x, y, s, scale = 1) {
  k.pipe(iron, [x, y, s], [x, y + 0.395 * scale, s], 0.021 * scale)
  for (let j = 0; j < 5; j++) {
    const a = y + (0.062 + j * 0.051) * scale
    k.pipe(detail(0x998f75), [x, a, s], [x, a + 0.042 * scale, s], 0.068 * scale, 8, 0.045 * scale)
  }
}

function catenary(k, surface) {
  const first = -172.42,
    pitch = 26
  for (let i = -2; i <= 20; i++) {
    const z = first + i * pitch
    for (const x of [7.94, -7.755, -23.44]) {
      const top = 6.617
      const middle = x === LOCAL / 2
      k.pipe(
        surface.wall(0x766f65),
        [x, -1.92, z],
        [x, top, z],
        middle ? 0.151 : 0.196,
        12,
        middle ? 0.12 : 0.146,
      )
      k.box(iron, x, -0.348, z, middle ? 0.356 : 0.566, 0.562, 0.564)
      for (const y of [1.62, 3.175, 5.724, 6.187])
        k.pipe(steel(0x62594d), [x, y, z], [x, y + 0.112, z], middle ? 0.161 : 0.184, 10)
      for (const t of [-1, 1]) {
        if ((x === 7.94 && t === 1) || (x === -23.44 && t === -1)) continue
        k.beam(iron, [x, 4.32, z], [x + t * 1.62, 5.789, z], 0.069, 0.078)
      }
      insulator(k, x, 6.56, z)
      if (i !== 20) line(k, x, 6.932, z, pitch, 0.213)
      k.box(iron, x, 3.659, z, 0.431, 0.062, 0.526)
      // Between lines 2 and 3 the footplate is narrow and the pegs
      // run along the tracks, clear of both moving car bodies.
      for (let j = 0; j < 9; j++) {
        const shift = (j % 2 ? 1 : -1) * 0.186
        k.box(
          detail(0x575047),
          x + (middle ? 0 : shift),
          1.25 + j * 0.31,
          z + (middle ? shift : 0),
          middle ? 0.032 : 0.216,
          0.026,
          middle ? 0.216 : 0.032,
        )
      }
    }
    for (const y of [5.797, 6.335])
      for (const dz of [-0.158, 0.158]) {
        k.box(iron, -7.755, y, z + dz, 31.415, 0.074, 0.072)
      }
    for (let j = 0; j < 46; j++) {
      const x = -23.44 + j * 0.682
      k.beam(
        iron,
        [x, j % 2 ? 5.794 : 6.326, z + 0.146],
        [x + 0.682, j % 2 ? 6.326 : 5.794, z + 0.146],
        0.054,
      )
      if (j % 2 === 0) k.box(iron, x, 5.829, z, 0.065, 0.069, 0.377)
    }
    for (const x of [6.03, -6.03, -9.48, LOCAL - 6.03]) {
      insulator(k, x, 5.38, z)
      k.pipe(iron, [x, 5.49, z], [x, 5.199, z], 0.035)
      k.pipe(iron, [x, 4.251, z], [x - 0.904, 5.772, z], 0.03)
      k.pipe(iron, [x - 0.34, 4.638, z], [x + 0.34, 4.221, z], 0.019)
      if (i === 20) continue
      line(k, x, 5.203, z, pitch, 0.492, 0.018, cable)
      line(k, x, 4.248, z, pitch, 0.022, 0.014)
      line(k, x + 0.13, 4.267, z, pitch, 0.028, 0.009)
      for (let t = 0.1; t < 1; t += 0.2)
        k.pipe(wire, [x, 5.205 - t * (1 - t) * 1.97, z + pitch * t], [x, 4.233, z + pitch * t], 0.009, 4)
    }
  }
}

function electric(k, surface) {
  const x = 8.996
  // Leave a continuous crossing at the north entrance.
  const poleAt = (i) => -68.017 + 22 * i + (i === 3 ? -6.4 : 0)
  for (let i = -4; i <= 15; i++) {
    const s = poleAt(i),
      pitch = poleAt(i + 1) - s
    k.pipe(surface.wall(0x68645e), [x, -DEPTH - 0.16, s], [x, 7.651, s], 0.199, 12, 0.122)
    for (const y of [2.65, 3.842, 4.168, 5.903, 7.368]) {
      k.pipe(iron, [x, y, s], [x, y + 0.111, s], 0.178, 10)
      k.box(iron, x, y + 0.051, s, y > 7 ? 2.678 : 0.763, 0.081, 0.104)
    }
    if (i % 3 !== 0)
      k.at(0, -0.464, 0, 0, () => {
        k.box(steel(0x585453), x, 4.627, s, 1.439, 0.092, 0.374)
        k.box(surface.shell(0x575454), x - 0.216, 3.992, s, 0.386, 0.536, 0.434, 0.019)
        for (const t of [-1, 1]) {
          const a = x + 0.422 * t
          const zinc = surface.shell(0x635e58)
          k.pipe(zinc, [a, 4.647, s], [a, 5.713, s], 0.257, 18)
          for (const dy of [4.667, 5.606, 5.702]) k.pipe(iron, [a, dy, s], [a, dy + 0.038, s], 0.273, 16)
          k.pipe(zinc, [a, 5.738, s], [a, 5.811, s], 0.262, 18, 0.114)
          k.box(detail(0x807669), a - 0.257, 5.011, s, 0.015, 0.178, 0.096)
          insulator(k, a, 5.802, s, 0.55)
          k.pipe(cable, [a, 5.973, s], [x + t * 1.014, 7.664, s + 0.026], 0.017)
          k.pipe(wire, [a, 5.98, s], [x, 6.152, s - 0.456], 0.022)
          k.pipe(wire, [x, 6.152, s - 0.456], [x, 4.012, s - 0.126], 0.018)
        }
      })
    for (const dx of [-1.095, -0.27, 0.671, 1.117]) {
      insulator(k, x + dx, 7.437, s, 0.86)
      if (i < 15) line(k, x + dx, 7.76, s, pitch, 0.488, 0.012)
    }
    if (i === 15) continue
    for (const [dx, y, dip, r] of [
      [-0.343, 4.215, 0.591, 0.038],
      [0.26, 4.02, 0.653, 0.025],
      [0.083, 4.109, 0.589, 0.014],
      [-0.21, 2.713, 0.574, 0.018],
      [0.137, 2.92, 0.25, 0.018],
      [0.457, 1.92, 0.538, 0.016],
      [-0.02, 6.466, 0.39, 0.016],
    ]) {
      line(k, x + dx, y, s, pitch, dip, r, r > 0.026 ? cable : wire)
    }
    // A service drop ends in a junction box on the parapet.
    if (i % 2 === 0) {
      k.box(iron, 8.126, -0.719, s - 2.681, 0.233, 0.377, 0.42)
      for (const a of [-0.046, 0.046]) {
        k.pipe(wire, [x + a, 3.793, s], [x + a, 0.593, s], 0.019)
        k.pipe(wire, [x + a, 0.593, s], [8.22, -0.645, s - 2.681 + a], 0.02)
      }
    }
  }
}

function signal(k, s, sign, offset = 0) {
  const x = offset + sign * 4.073
  k.box(0x837d77, x, -0.266, s, 0.69, 0.652, 0.608)
  k.pipe(iron, [x, 0.031, s], [x, 3.62, s], 0.082)
  k.at(x, 3.125, s, sign > 0 ? 0 : PI, () => {
    k.box(0x232426, 0, 0, 0, 0.502, 1.381, 0.205, 0.091)
    for (const y of [-0.394, 0, 0.394]) {
      k.pipe(enamel(0x242525), [0, y, -0.095], [0, y, -0.18], 0.165, 16)
      k.box(0x19191a, 0, y + 0.166, -0.203, 0.334, 0.034, 0.272)
      k.disc(y === 0.394 ? glow(0x7af9aa, 2.88) : enamel(0x302e29), 0, y, -0.184, 0.12)
    }
  })
}

export function railway(scene, surface, skyline) {
  const beds = new Kit('Ballast, sleepers and running rails', 40)
  track(beds, surface)
  beds.finish(scene)
  const overhead = new Kit('Catenary, signals and utility circuits', 56)
  catenary(overhead, surface)
  electric(overhead, surface)
  signal(overhead, START - 3.28, -1)
  signal(overhead, END + 3.28, 1)
  signal(overhead, limits(true).start - 3.28, -1, LOCAL)
  signal(overhead, limits(true).end + 3.28, 1, LOCAL)
  overhead.finish(scene)
}

function approach(k, surface, stone, dir) {
  const oxide = city(0x675747),
    concrete = surface.wall(0x91897d, 1.8)
  const zinc = city(0x96948b)
  for (const [offset, width] of [
    [0, 8.181],
    [LOCAL * dir, 8.181],
  ]) {
    const shift = offset ? (dir > 0 ? limits(true).end - END : START - limits(true).start) : 0
    k.at(offset, 0, shift, 0, () => {
      k.face(stone, 0, -1.731, 63.5, width, 127, 'top')
      for (const x of [width * 0.46, -width * 0.46]) {
        k.box(concrete, x, -1.481, 63, 0.289, 0.626, 126)
        k.box(zinc, x, -1.142, 63, 0.347, 0.066, 126)
        k.pipe(oxide, [x, -0.439, 1], [x, -0.439, 100], 0.027, 6)
        k.pipe(oxide, [x, -0.713, 1], [x, -0.713, 100], 0.021, 6)
        for (let i = 1; i <= 101; i += 2.5) k.box(oxide, x, -0.758, i, 0.057, 0.742, 0.054)
        for (let i = 3; i < 58; i += 2.2) k.box(city(0x60594e), x, -1.086, i, 0.351, 0.029, 0.053)
      }
      for (const x of [-0.68, 0.68]) {
        k.box(concrete, x, -1.048, 49.088, 0.86, 1.37, 98)
        k.box(city(0x3f3e39), x, -0.342, 49.1, 0.83, 0.044, 98)
        for (let i = 0; i < 75; i++) {
          k.box(zinc, x, -0.269, i * 1.3 + 0.67, 0.837, 0.104, 1.271)
          k.box(detail(0x53524f), x, -0.215, i * 1.3 + 0.897, 0.082, 0.004, 0.126)
        }
      }
      for (let i = 0; i < 3; i++) {
        const x = i * 0.058 - 0.058
        k.pipe(city(0x383838), [x, -0.354, 0.2], [x, -0.354, 96], 0.038, 6)
      }
      for (const t of [-1, 1]) {
        const x = 2.31 * t
        k.box(city(0x6e695e), x, -1.627, 43.5, 0.349, 0.299, 86.996)
        for (let i = 0; i < 3; i++) {
          k.pipe(
            city(0x363535),
            [x + i * 0.124 - 0.149, -1.448, 0.12],
            [x + i * 0.124 - 0.149, -1.448, 87],
            0.054,
            6,
          )
        }
        for (let i = 1; i < 56; i += 2.211) k.box(city(0x817563), x, -1.399, i, 0.36, 0.05, 0.1)
      }
      for (let i = 0; i < 5; i++) {
        const t = i % 2 ? -1 : 1
        const x = t * 2.254,
          s = 3.273 + i * 7.531,
          h = i === 0 ? 1.737 : 2.738
        k.box(concrete, x, -1.165, s, 1.376, 1.117, 2.074)
        k.box(surface.shell(0xb4b3a7), x, -0.653 + h / 2, s, 1.068, h, 1.337, 0.029)
        k.box(sillColor, x, h - 0.634, s, 1.193, 0.091, 1.416, 0.02)
        k.box(city(0x74736d), x, -0.624 + h * 0.456, s - 0.68, 0.946, h * 0.873, 0.043)
        for (const j of [-1, 1]) {
          k.box(
            surface.shell(0xb6b6ae),
            x + 0.229 * j,
            -0.624 + h * 0.458,
            s - 0.702,
            0.449,
            h * 0.861,
            0.035,
          )
          k.box(detail(0x494846), x + 0.062 * j, 0.231, s - 0.733, 0.043, 0.131, 0.042)
          for (let u = 0; u < 6; u++)
            k.box(city(0x817d76), x + 0.229 * j, -0.349 + u * 0.038, s - 0.731, 0.291, 0.016, 0.027)
        }
        k.face(
          print('substation tag', 256, 89, (c, w, h) => {
            rect(c, 0, 0, w, h, '#faf2d7')
            text(c, '高円寺　07', 128, 39, 40, '#474849', 600)
          }),
          x + 0.216,
          h - 0.929,
          s - 0.724,
          0.338,
          0.117,
        )
        for (let j = 0; j < 2; j++)
          k.pipe(oxide, [x + 0.577, -0.103, s + j * 0.2], [x + 0.577, -1.494, s + j * 0.2], 0.067)
      }
    })
  }
}
const sillColor = city(0x726e65)
