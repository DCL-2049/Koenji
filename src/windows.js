import { canvas, rect, circle, gradient, texture, stroke } from './surface.js'
import { finish, random } from './kit.js'

// Individual rooms, with transoms, blinds, shop shelves and curtains.
// Specular glass stays darker near the slab, and a subset of the rooms
// light up in the evening. Night lighting does not repaint either atlas.
function windowLight(map, lit, roughness, delay) {
  const surface = finish(
    {
      map: texture(map, true),
      emissiveMap: texture(lit, true),
      emissive: 0xffffff,
      emissiveIntensity: 0,
      metalness: 0.21,
      roughness,
    },
    { casts: false, receives: true },
  )
  surface().mat.userData.windowLight = delay
  surface().mat.userData.exterior = true
  return surface
}

function room(c, l, x, y, w, h, rand, office, night) {
  c.save()
  l.save()
  for (const k of [c, l]) {
    k.translate(x, y)
    k.scale(w / 200, h / 160)
    k.beginPath()
    k.rect(0, 0, 200, 160)
    k.clip()
  }
  const slot = rand()
  const pick = (arr) => arr[Math.floor(rand() * arr.length)]
  let sky = pick(['#b3c9d8', '#7c989e', '#91afbf', '#525e6a', '#bfccc9', '#b6b4aa', '#72858a'])
  const tint = pick(['#ffd492', '#f9dec8', '#fff1d7', '#c0dfeb', '#bcc9d3', '#f7dcb2'])
  const steel = pick(['#515556', '#4b4845', '#303637', '#757779'])
  rect(c, 0, 0, 200, 160, gradient(c, 0, 160, sky, '#686f72', '#424953', '#292b29'))
  if (night) rect(l, 0, 0, 200, 160, gradient(l, 0, 160, tint, tint, '#575659'))
  // Interior silhouettes behind the reflection.
  for (let j = 0; j < 9; j++) {
    const u = rand() * 237 - 37,
      v = 78 + rand() * 91,
      size = rand() * 71
    rect(c, u, v, size, 164 - v, '#20242433')
    rect(l, u, v, size, 164 - v, '#10100943')
    if (rand() < 0.5) for (let q = 0; q < 4; q++) rect(c, u + 5, v + q * 14 + 4, size * 0.52, 4, '#a2a99f25')
  }
  if (slot < 0.21) {
    for (const k of [l, c]) {
      rect(k, 20, 27, 122, 5, k === l ? (night ? '#fffefb' : '#131415') : '#ffeeda56')
      rect(k, 76, 50, 67, 3, k === l ? (night ? '#fcfbe2' : '#060505') : '#dfe6d35c')
    }
  } else if (slot < 0.54) {
    const drop = 54 + 90 * rand()
    rect(c, 0, 0, 200, drop, '#d4d3bc98')
    for (let j = 0; j < drop; j += 4) rect(c, 0, j, 200, 1.63, '#43392f44')
    rect(l, 0, 0, 200, drop, '#291f1890')
    for (const u of [14, 168]) rect(c, u, 3, 0.94, drop, '#47372e37')
  } else if (slot < 0.83 || !office) {
    const open = 14 + rand() * 67
    for (const a of [-1, 1]) {
      let depth = -2
      while (depth < open) {
        const u = a === 1 ? depth : 201 - depth
        rect(c, u, 0, 7, 160, gradient(c, 7, 0, '#d5d7bf6c', '#fffbe2ad', '#48473f72'))
        rect(l, u, 0, 6, 160, '#211a1923')
        depth += 5 + rand() * 3
      }
    }
  }
  const count = office ? 3 : 2
  for (let j = 1; j < count; j++)
    for (const k of [c, l]) {
      rect(k, (200 * j) / count - 2, 0, 4, 160, k === c ? steel : '#0d0b09')
      if (k === c) rect(k, (200 * j) / count - 2, 0, 1, 160, '#dddcc2')
    }
  if (office || rand() < 0.18) for (const k of [c, l]) rect(k, 0, 41, 200, 3, k === c ? steel : '#080806')
  if (rand() < 0.139) {
    // Red rescue-window triangle on higher commercial floors.
    stroke(
      c,
      [
        [24, 120],
        [36, 143],
        [48, 120],
        [24, 120],
      ],
      '#a43828',
      3,
    )
    stroke(
      c,
      [
        [24, 120],
        [36, 143],
        [48, 120],
      ],
      '#ff604d',
      1.6,
    )
  }
  rect(c, 0, 0, 200, 41, gradient(c, 0, 41, '#0e0d108f', '#19212b00'))
  rect(c, 0, 0, 22, 160, gradient(c, 22, 0, '#16171970', '#15182300'))
  c.restore()
  l.restore()
}

export function glazing() {
  const c = canvas(1248, 1024),
    lit = canvas(1248, 1024)
  const rand = random(165)
  rect(c, 0, 0, 1248, 1024, '#303231')
  rect(lit, 0, 0, 1248, 1024, '#000')
  for (let j = 0; j < 30; j++)
    room(c, lit, (j % 5) * 249 + 1, Math.floor(j / 5) * 170 + 1, 247, 168, rand, j >= 15, rand() < 0.416)
  const material = windowLight(c, lit, 0.236, 0.03)
  material().mat.userData.skyline = true
  return (index, office = false, tint = 0xffffff) => {
    const j = (index % 15) + (office ? 15 : 0)
    return {
      ...material(tint),
      uv: [((j % 5) * 249 + 4) / 1248, 1 - (Math.floor(j / 5) * 170 + 164) / 1024, 241 / 1248, 160 / 1024],
    }
  }
}

export function backgroundSkins() {
  const rng = random(55461),
    slots = []
  for (let type = 0; type < 5; type++) {
    const c = canvas(768),
      l = canvas(768)
    rect(c, 0, 0, 768, 768, '#dbd8d2')
    rect(l, 0, 0, 768, 768, '#000')
    for (let i = 0; i < 5000; i++) rect(c, rng() * 768, rng() * 768, 2 + rng() * 4, rng() * 52, '#70645d0b')
    const sy = 192
    for (let j = 0; j < 4; j++) {
      const y = sy * j
      if (type !== 3) {
        rect(c, 0, y, 768, 2, '#b3b0a6')
        rect(c, 0, y + 3, 768, 28, gradient(c, 0, 28, '#716b627d', '#36342b00'))
      }
      for (let i = 0; i < 4; i++) {
        const x = i * 192
        const w = [112, 174, 144, 79, 169][type],
          h = [87, 93, 132, 81, 106][type],
          yp = y + [53, 42, 21, 27, 42][type]
        const u = x + (192 - w) * 0.5
        const blank = type === 3 && rng() < 0.32
        if (blank) continue
        rect(c, u - 5, yp - 6, w + 10, h + 12, '#777773')
        rect(c, u - 2, yp, w + 4, h + 5, '#2f302e')
        room(c, l, u, yp, w, h, rng, type === 1 || type === 4, rng() < 0.353)
        rect(c, u - 3, yp + h, w + 6, 4, '#d2ceca')
        if (type === 0 && rng() > 0.4) {
          rect(c, u - 31, yp + h - 24, 34, 27, '#49474061')
          rect(c, u - 29, yp + h - 27, 34, 24, '#aeaca5')
          circle(c, u - 17, yp + h - 15, 9, '#525458')
        }
        if (type === 0 || type === 2) {
          rect(c, x + 5, y + 164, 182, 11, '#a49e96')
          rect(c, x + 5, y + 118, 182, 4, '#494d50')
          rect(c, x + 5, y + 115, 182, 3, '#e4e0d7')
          rect(c, x + 5, y + 121, 182, 44, '#3d393638')
          for (let q = 0; q < 17; q++) rect(c, x + 6 + q * 11, y + 122, 2, 44, '#807f77')
          rect(l, x, y + 118, 192, 61, '#00000060')
        }
        rect(c, x + 1, y, 2, 192, '#53473f41')
      }
    }
    slots.push(windowLight(c, l, 0.59, type * 0.026))
  }
  return slots
}

// The room behind each window is rendered as the interior of a box.
// One small sheet holds back walls and side walls for apartments and
// offices. The view-dependent ceiling and floor are shaded in the material.
export function interiors() {
  const c = canvas(1152, 768)
  const r = random(46553),
    size = 192
  const pick = (a) => a[Math.floor(r() * a.length)]
  const trim = '#4a4742',
    wood = '#80675a'
  const file = () => pick(['#94a5a8', '#a38665', '#6e7981', '#6c5553', '#9b9585', '#cec8bd'])
  for (let i = 0; i < 24; i++) {
    c.save()
    c.translate((i % 6) * size, Math.floor(i / 6) * size)
    c.beginPath()
    c.rect(0, 0, size, size)
    c.clip()
    const office = i >= 12
    const wall = pick(['#dfd8bd', '#a2a6a0', '#e9e2cd', '#e0dfd6', '#b8b6a5'])
    rect(c, 0, 0, size, size, gradient(c, 0, size, '#676867', wall, wall, '#8f8a76'))
    rect(c, 0, 5, size, 4, '#514740')
    rect(c, 0, 182, size, 9, wood)
    for (const x of [0, 64, 128, 191]) rect(c, x, 0, 1, 192, '#8378613c')
    if (i % 3 === 0) {
      rect(c, 91, 16, 57, 23, '#605541')
      rect(c, 92, 17, 55, 18, '#ded9c8')
      for (let j = 0; j < 4; j++) rect(c, 94, 30 + j * 1.9, 51, 0.9, '#615846')
    }
    if (i % 4 === 0) {
      circle(c, 59, 46, 11, '#f0e8da', '#33393b', 2)
      stroke(
        c,
        [
          [53, 48],
          [59, 46],
          [62, 39],
        ],
        trim,
        1.5,
      )
    }
    if (i % 4 === 1 || i % 6 === 2) {
      rect(c, 137, 44, 49, 139, wood)
      rect(c, 141, 48, 41, 134, office ? '#aeb3af' : '#a48160')
      if (office) rect(c, 147, 56, 29, 42, '#596467')
      circle(c, 145, 119, 2, '#464341')
    } else if (i % 3 !== 1) {
      rect(c, 113, 51, 44, 34, trim)
      rect(c, 115, 53, 40, 30, '#f0ebda')
      rect(c, 119, 57, 32, 21, gradient(c, 0, 126, '#5c808e', '#b9c9c3', '#6b7572', '#824e2c'))
    }
    if (office || r() < 0.72) {
      const ox = r() < 0.5 ? 8 : 89
      const rows = office ? 4 : 3
      rect(c, ox, 177 - rows * 27, 82, rows * 27 + 7, office ? '#44403d' : wood)
      for (let j = 0; j < rows; j++) {
        const y = 176 - j * 27
        rect(c, ox + 2, y - 24, 78, 24, '#39383a')
        for (let x = ox + 3; x < ox + 71; ) {
          const w = 2 + r() * 7,
            h = 11 + r() * 12
          rect(c, x, y - h, w, h, file())
          rect(c, x + 1, y - h * 0.73, w - 2, 3, '#d4d5cd6c')
          x += w + 1
        }
      }
    }
    if (office) {
      for (const x of [7, 108]) {
        rect(c, x, 147, 78, 7, '#b3ada2')
        rect(c, x + 3, 153, 67, 35, '#807971')
        rect(c, x + 31, 134, 5, 14, trim)
        rect(c, x + 9, 110, 46, 31, '#303335', 2)
        rect(c, x + 11, 112, 42, 26, r() > 0.6 ? '#859fa4' : '#505359')
        rect(c, x + 47, 135, 4, 1, '#cecdc6')
      }
    } else {
      const x = r() * 80
      rect(c, x, 151, 105, 41, '#5d5149', 5)
      for (const u of [x + 8, x + 57]) rect(c, u, 145, 43, 28, file(), 3)
    }
    for (const t of [0, 1]) {
      const x = t * size
      const side = c.createLinearGradient(x, 0, x + (t ? -31 : 31), 0)
      side.addColorStop(0, '#241c1f86')
      side.addColorStop(1, '#241c1f00')
      rect(c, x, 0, t ? -31 : 31, size, side)
    }
    c.restore()
  }
  const t = texture(c)
  t.name = 'Window interiors'
  return t
}
