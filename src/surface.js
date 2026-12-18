import * as T from 'three/webgpu'
import { random, finish, rgb } from './kit.js'

export function canvas(w, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d', { willReadFrequently: true })
}

export function texture(c, repeat = false) {
  const t = new T.CanvasTexture(c.canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}

export const JP = '"Noto Sans JP Variable", "Yu Gothic", "Hiragino Sans", sans-serif'
export const EN = 'Arial, Helvetica, sans-serif'
export const COND = '"Arial Narrow", "Roboto Condensed", ' + EN
export function text(c, str, x, y, size, color, weight = 600, width, family = JP, align = 'center') {
  c.font = weight + ' ' + size + 'px ' + family
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(str, x, y, width || 1e5)
}

export function vertical(c, str, x, top, size, color, step = size, weight = 600) {
  for (let i = 0; i < str.length; i++) text(c, str[i], x, top + (i + 0.5) * step, size, color, weight)
}

export function rect(c, x, y, w, h, color, corner = 0) {
  c.fillStyle = color
  if (corner) {
    c.beginPath()
    c.roundRect(x, y, w, h, corner)
    c.fill()
  } else c.fillRect(x, y, w, h)
}

export function stroke(c, points, color, thickness = 2, close = false) {
  c.strokeStyle = color
  c.lineWidth = thickness
  c.beginPath()
  for (const pt of points) c.lineTo(...pt)
  if (close) c.closePath()
  c.stroke()
}

export function circle(c, x, y, r, fill, border, thickness = 1) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (border) {
    c.strokeStyle = border
    c.lineWidth = thickness
    c.stroke()
  }
}

export function gradient(c, w, h, ...colors) {
  const g = c.createLinearGradient(0, 0, w, h)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}

// Pack printed panels into atlases. Replicate the border to protect text and
// avoid adjacent signs bleeding through the mip chain at grazing angles.
const atlasPages = []
const styles = new Map()
class Atlas {
  constructor(size) {
    this.c = canvas(size)
    this.size = size
    this.map = texture(this.c)
    this.rows = []
    this.mats = new Map()
  }
  allocate(w, h) {
    let row = this.rows
      .filter((r) => r.h >= h && r.h < h * 1.8 && r.x + w <= this.size)
      .sort((a, b) => a.h - b.h)[0]
    if (!row) {
      const last = this.rows.at(-1)
      const y = last ? last.y + last.h : 0
      if (y + h > this.size || w > this.size) return
      row = { x: 0, y, h }
      this.rows.push(row)
    }
    const x = row.x
    row.x += w
    return [x, row.y]
  }
  material(emission) {
    // Unlit brightness lives in the vertex color, so the entire atlas
    // can share one material for every illuminated label.
    const key = emission < 0 ? -1 : emission
    if (!this.mats.has(key)) {
      const props = { map: this.map, roughness: 0.57, metalness: 0.02 }
      if (emission > 0)
        Object.assign(props, { emissive: 0xffffff, emissiveMap: this.map, emissiveIntensity: emission })
      const make = emission < 0 ? finish({ map: this.map }, { unlit: true }) : finish(props, { casts: false })
      this.mats.set(key, make)
    }
    const col = emission < 0 ? rgb(0xffffff).clone().multiplyScalar(-emission) : 0xffffff
    return this.mats.get(key)(col)
  }
}

export function print(id, w, h, draw, emission = 0) {
  // A compact indicator and its overhead version may share the wording.
  // Only reuse a print if the aspect, resolution and illumination match.
  const key = id + ':' + w + 'x' + h + ':' + emission
  if (styles.has(key)) return styles.get(key)
  const pad = 8
  let at, page
  for (page of atlasPages) {
    at = page.allocate(w + pad * 2, h + pad * 2)
    if (at) break
  }
  if (!at) {
    page = new Atlas(2048)
    atlasPages.push(page)
    at = page.allocate(w + pad * 2, h + pad * 2)
  }
  const [x, y] = [at[0] + pad, at[1] + pad]
  const c = canvas(w, h)
  draw(c, w, h)
  const src = c.canvas
  page.c.drawImage(src, x, y)
  page.c.drawImage(src, 0, 0, w, 1, x, y - pad, w, pad)
  page.c.drawImage(src, 0, h - 1, w, 1, x, y + h, w, pad)
  page.c.drawImage(src, 0, 0, 1, h, x - pad, y, pad, h)
  page.c.drawImage(src, w - 1, 0, 1, h, x + w, y, pad, h)
  page.map.needsUpdate = true
  const p = page.material(emission)
  p.uv = [(x + 0.5) / page.size, 1 - (y + h - 0.5) / page.size, (w - 1) / page.size, (h - 1) / page.size]
  styles.set(key, p)
  return p
}

// Seamless value noise in pixel coordinates. The surfacing maps share a height
// field so chips, mortar lines and grit catch the grazing light consistently.
export function noise(n, span, rand) {
  const size = n / span
  const a = Float32Array.from({ length: size * size }, () => rand() - 0.5)
  return (x, y) => {
    const i = Math.floor(x / span),
      j = Math.floor(y / span)
    const l = (i + 1) % size,
      m = (j + 1) % size
    const u = x / span - i,
      v = y / span - j
    return (
      (a[i + j * size] * (1 - u) + a[l + j * size] * u) * (1 - v) +
      (a[i + m * size] * (1 - u) + a[l + m * size] * u) * v
    )
  }
}
export function dataTexture(data, n, gamma) {
  const tex = new T.DataTexture(data, n, n)
  if (gamma) tex.colorSpace = T.SRGBColorSpace
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

function patina(kind, n, strength, metalness, roughness) {
  const rand = random(9257 + n)
  const base = new Uint8ClampedArray(n * n * 4)
  const normal = new Uint8ClampedArray(base.length)
  const elevation = new Float32Array(n * n)
  const clouds = noise(n, 128, rand),
    mottles = noise(n, 32, rand),
    dust = noise(n, 8, rand)
  const grain = noise(n, 2, rand),
    streaks = noise(n, 4, rand)
  const slab = noise(n, 1, rand)
  const paving = kind === 'tile'
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i++) {
      const large = clouds(x, y),
        mid = mottles(x, y),
        fine = dust(x, y)
      const pin = grain(x, y),
        grains = rand() - 0.5
      const hole = rand() < 0.026 ? rand() - 0.69 : 0
      let val = 221 + large * 20 + mid * 13 + fine * 13 + pin * 10 + grains * 22 + hole * 63
      let height = pin * 0.6 + grains * 0.5 + hole * 1.5 + fine * 0.6
      let rust = 0
      if (paving) {
        const u = x % 128,
          v = y % 128
        const edge = Math.min(u, v, 128 - u, 128 - v) + grains * 0.43
        const tileId = slab(x >> 7, y >> 7)
        val += tileId * 8 + large * 18 + mid * 15 + fine * 14 + pin * 19 + grains * 25 + hole * 114
        val -= Math.max(0, 1 - edge / 5) * (10 + mid * 16)
        if (edge < 0.8) {
          val *= 0.71
          height -= 1.55
        } else if (edge < 1.65) {
          val *= 1.06
          height -= 0.53
        }
        if (mid + large * 0.7 < -0.46) {
          val *= 0.88 + grains * 0.05
          height -= 0.18
        }
        rust = (fine + mid + tileId) * 6
      }
      if (kind === 'asphalt') {
        const fleck = Math.min(1, Math.max(0, (grains + pin * 0.51 + mid * 0.194 - 0.381) * 4.6))
        val = 188 + large * 39 + mid * 38 + fine * 36 + pin * 34 + grains * 62 + hole * 133 + fleck * 42
        height = pin * 0.76 + grains * 0.537 + hole + fleck * 0.293
        rust = fine * 6 + mid * 13 + fleck * 12
      }
      if (kind === 'paint' || kind === 'wall') {
        const drip = Math.max(0, streaks(x, Math.floor(y / 20)) + mid * 0.32 + large * 0.46 - 0.26)
        rust = drip * 18
        val += 14 - drip * 53 - (rand() < 0.0009 ? 78 : 0)
      }
      const k = i * 4
      base[k] = val + rust * 0.26
      base[k + 1] = val
      base[k + 2] = val - rust
      base[k + 3] = 255
      elevation[i] = height
    }
  const wrap = n - 1
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i++) {
      const dx = elevation[((x - 1) & wrap) + y * n] - elevation[((x + 1) & wrap) + y * n]
      const dy = elevation[x + ((y - 1) & wrap) * n] - elevation[x + ((y + 1) & wrap) * n]
      normal[i * 4] = 128 + dx * strength
      normal[i * 4 + 1] = 128 + dy * strength
      normal[i * 4 + 2] = normal[i * 4 + 3] = 255
    }
  const map = dataTexture(new Uint8Array(base.buffer), n, true)
  return finish({
    map,
    normalMap: dataTexture(new Uint8Array(normal.buffer), n),
    metalness,
    roughness,
    roughnessMap: map,
  })
}

// Create transparent masks for irregular local wear. Reuse the same sheet
// across the platform so small scuffs don't each add a draw call.
function wearSheet() {
  const size = 384,
    c = canvas(size * 2),
    rand = random(3461)
  const white = '#ffffff'
  const dab = (x, y, a, b, alpha, angle = 0) => {
    c.globalAlpha = alpha
    c.fillStyle = white
    c.beginPath()
    c.ellipse(x, y, a, b, angle, 0, Math.PI * 2)
    c.fill()
  }
  function slot(n, draw) {
    c.save()
    c.translate((n % 2) * size, n > 1 ? size : 0)
    c.beginPath()
    c.rect(6, 6, size - 12, size - 12)
    c.clip()
    draw()
    c.restore()
  }
  // Heel swipes. Individual rubber traces run parallel to one another.
  slot(0, () => {
    for (let j = 0; j < 3; j++) {
      const x = 175 + rand() * 61,
        y = 90 + rand() * 213,
        a = rand() * 0.52 - 0.26
      for (let i = 0; i < 47; i++) {
        const dx = rand() * 124 - 62
        dab(x + dx, y + dx * a + (rand() - 0.5) * 27, 11 + rand() * 55, 1.5 * rand(), 0.213 * rand(), a)
      }
    }
  })
  // Faint edges at the base of painted panels, with pitting above them.
  slot(1, () => {
    const g = c.createLinearGradient(0, 0, 0, size - 7)
    g.addColorStop(0, '#ffffff00')
    g.addColorStop(0.56, '#ffffff11')
    g.addColorStop(1, '#ffffff40')
    rect(c, 0, 0, size, size, g)
    for (let i = 0; i < 3400; i++) {
      dab(rand() * size, 377 - rand() ** 2 * 304, 1.39 * rand(), 3 * rand(), 0.35 * rand())
    }
  })
  // Rain tracks from a screw or a narrow casing seam.
  slot(2, () => {
    for (let i = 0; i < 170; i++) {
      const u = rand() - 0.5,
        w = 42 * u ** 2 + rand() * 27
      const l = 19 + rand() ** 2 * 154
      dab(192 + u * 112, 19 + l, w, l, 0.013 * (1 + rand()), u * 0.037)
    }
    for (let i = 0; i < 23; i++) {
      const y = 32 + rand() ** 2 * 143
      dab(163 + 58 * rand(), y + 12, 1 + 3 * rand(), y, 0.048 + rand() * 0.138)
    }
  })
  // Worn patches where colour has rubbed off. Keep them asymmetric.
  slot(3, () => {
    for (let i = 0; i < 26; i++) {
      const x = 27 + 329 * rand(),
        y = 192 + (rand() - 0.5) * 181
      for (let j = 0; j < 38; j++) {
        dab(x + (rand() - 0.5) * 41, y + (rand() - 0.5) * 70, rand() * 6, 1 + rand() * 7, rand() * 0.31)
      }
    }
  })
  const make = finish({ map: texture(c), transparent: true, depthWrite: false }, { unlit: true })
  function mask(slot, color) {
    const style = make(color)
    style.uv = [(slot % 2) * 0.5 + 0.005, slot < 2 ? 0.505 : 0.005, 0.49, 0.49]
    return style
  }
  return {
    rub: mask(0, 0x120f0d),
    rim: mask(1, 0x332820),
    runoff: mask(2, 0x30190b),
    chips: mask(3, 0x39322e),
  }
}

export function surfaces() {
  const pavement = patina('asphalt', 1024, 32, 0.016, 1)
  const wall = patina('wall', 512, 13, 0, 1)
  const shell = patina('paint', 512, 5, 0.18, 0.67)
  const c = canvas(128)
  const img = c.createImageData(128, 128)
  for (let y = 0, i = 0; y < 128; y++)
    for (let x = 0; x < 128; x++, i++) {
      const a = Math.max(0, Math.abs(x - 63.5) / 64 - 0.47)
      const b = Math.max(0, Math.abs(y - 63.5) / 64 - 0.47)
      const z = Math.sqrt(a * a + b * b)
      img.data[i * 4 + 3] = 175 * Math.exp(-9 * z) + 48 * Math.exp(-3.8 * z)
    }
  c.putImageData(img, 0, 0)
  const shadow = finish({ map: texture(c), transparent: true, depthWrite: false }, { unlit: true })()
  const spot = canvas(96)
  const fade = spot.createRadialGradient(48, 48, 0, 48, 48, 48)
  fade.addColorStop(0, 'rgba(0,0,0,.76)')
  fade.addColorStop(0.26, 'rgba(0,0,0,.47)')
  fade.addColorStop(0.61, 'rgba(0,0,0,.12)')
  fade.addColorStop(1, 'rgba(0,0,0,0)')
  rect(spot, 0, 0, 96, 96, fade)
  const soft = finish({ map: texture(spot), transparent: true, depthWrite: false }, { unlit: true })()
  return {
    wear: wearSheet(),
    pavement: pavement(0x807a77, 3.18),
    wall: (color, tile = 1.4) => wall(color, tile),
    shell: (color, tile = 1.3) => shell(color, tile),
    pointContact(k, x, y, s, radius, side = 'top') {
      k.face(soft, x, y, s, 2 * radius, 2 * radius, side)
    },
    contact(k, x, s, w, d, y = 0.003, pad = 0.09) {
      k.face(shadow, x, y, s, w * 1.89 + pad, d * 1.89 + pad, 'top')
    },
  }
}
