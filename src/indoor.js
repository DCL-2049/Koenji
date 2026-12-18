import { shine } from './irradiance.js'
import * as T from 'three/webgpu'
import { positionWorld, cameraPosition, normalWorldGeometry, vec3, vec2, texture as sample } from 'three/tsl'
import { canvas, texture, rect, noise, dataTexture } from './surface.js'
import { random, finish } from './kit.js'
import { DEPTH, LOCAL, GATE_LINE, MID, HALL_AXIS } from './layout.js'

// The floor and walls get a soft, metre-scale ambient term even on the fast
// preset. Stamp each footprint once at load rather than sampling a long
// list of lights and colliders every frame. Short grilles occlude less sky.
const size = 1024
const halfWidth = 22.6
export function bakeShading(floor, boxes, start = -10) {
  const toPixel = size / 52
  const data = new Uint8Array(size * size).fill(255)
  for (const { name, left, right, near, far } of boxes) {
    const x0 = (left - LOCAL / 2 + halfWidth) * toPixel,
      x1 = (right - LOCAL / 2 + halfWidth) * toPixel
    const y0 = (near - start) * toPixel,
      y1 = (far - start) * toPixel
    const big = name.includes('wall') || name.includes('rooms')
    const spread = (big ? 2 : 0.91) * toPixel
    const fade = name.includes('gate') ? 0.36 : big ? 0.97 : 0.78
    const bottom = Math.min(size - 1, Math.ceil(y1 + spread)),
      end = Math.min(size - 1, Math.ceil(x1 + spread))
    for (let y = Math.max(0, Math.floor(y0 - spread)); y <= bottom; y++) {
      const dy = Math.max(0, y0 - y, y - y1)
      for (let x = Math.max(0, Math.floor(x0 - spread)); x <= end; x++) {
        const dx = Math.max(0, x0 - x, x - x1)
        const d = Math.sqrt(dx * dx + dy * dy) / spread
        const v = fade * (0.53 * Math.exp(-d * 10) + 0.235 * Math.exp(-d * 3.5))
        const j = y * size + x
        data[j] = Math.max(48, Math.round(data[j] * (1 - v)))
      }
    }
  }
  const ao = new T.DataTexture(data, size, size, T.RedFormat)
  ao.magFilter = T.LinearFilter
  ao.minFilter = T.LinearMipmapLinearFilter
  ao.generateMipmaps = true
  ao.needsUpdate = true
  const p = positionWorld
  const shade = sample(ao, vec2(p.x.sub(LOCAL / 2).add(halfWidth), p.z.negate().sub(start)).div(52)).r
  floor.mat.userData.hallFloor = true
  const stone = sample(floor.mat.map)
  floor.mat.roughnessNode = stone.a
  // A second pass over the aggregate at a different scale breaks up
  // repeated shoe marks and the small variations between tile batches.
  const stain = sample(floor.mat.map, p.xz.mul(0.092)).g
  floor.mat.colorNode = stone.rgb.mul(shade).mul(stain.mul(0.33).add(0.896))
  floor.mat.emissiveNode = floor.mat.emissiveNode.mul(shade)
}

// The polished steel shrouds and columns reflect the light ceiling, green
// gate header, dark kick plates and long roof slots at glancing angles.
export function brushedAlloy() {
  const c = canvas(256)
  const rand = random(529)
  rect(c, 0, 0, 256, 256, '#eeeef1')
  for (let i = 0; i < 826; i++) {
    rect(
      c,
      rand() * 313 - 133,
      rand() * 255,
      rand() * 307,
      0.5 + rand() * 0.5,
      rand() > 0.5 ? '#ffffff30' : '#3e3b3615',
    )
  }
  const mat = new T.MeshStandardNodeMaterial({
    vertexColors: true,
    map: texture(c, true),
    metalness: 0.62,
    roughness: 0.27,
  })
  mat.userData = { casts: false, receives: true, brushed: true }
  const p = positionWorld
  const direction = p.sub(cameraPosition).normalize().reflect(normalWorldGeometry)
  const horizon = direction.y.mul(1.91).add(p.y.add(DEPTH - 1.6).mul(0.29))
  const ceiling = horizon.smoothstep(-0.25, 0.68)
  const glints = direction.x.add(direction.z.mul(0.39)).mul(8.44).cos().mul(0.5).add(0.5)
  const lights = glints.pow(11).mul(0.169).add(glints.mul(0.091)).add(0.065)
  const sign = p.z.add(GATE_LINE).abs().mul(-0.38).exp().mul(horizon.sub(0.295).abs().mul(-5).exp())
  mat.emissiveNode = vec3(1, 0.978, 0.893)
    .mul(lights.mul(ceiling.add(0.383)))
    .add(vec3(0.051, 0.205, 0.086).mul(sign))
  return { mat, color: 0xc9cbc8, tile: 0.475 }
}

export function wallFinish(mid = false) {
  const c = canvas(1024)
  const rand = random(790)
  rect(c, 0, 0, 1024, 1024, '#857e75')
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 4; i++) {
      const v = Math.floor(207 + rand() * 11)
      rect(
        c,
        i * 256 + 0.64,
        j * 256 + 0.64,
        254.72,
        254.72,
        'rgb(' + v + ',' + (v - 3) + ',' + (v - 17) + ')',
      )
      rect(c, i * 256 + 1.5, j * 256 + 1.5, 254, 1, '#fffee799')
    }
  for (let j = 0; j < 74000; j++) {
    rect(
      c,
      rand() * 1024,
      rand() * 1024,
      1 + 3 * rand(),
      rand() * 2,
      rand() > 0.5 ? '#fff9ce17' : '#43322b15',
    )
  }
  const map = texture(c, true)
  const mat = new T.MeshStandardNodeMaterial({ vertexColors: true, map, roughness: 0.405, metalness: 0.078 })
  mat.userData = { casts: true, receives: true, roof: true }
  const h = positionWorld.y.add(mid ? MID : DEPTH)
  const shade = h
    .smoothstep(0.018, 1.12)
    .mul(h.smoothstep(mid ? 2.025 : 3.12, mid ? 2.63 : 3.63).oneMinus())
    .mul(0.43)
    .add(0.57)
  const x = positionWorld.x.sub(LOCAL / 2).abs()
  const s = positionWorld.z.negate()
  const nearGates = s.sub(GATE_LINE).abs().mul(-0.37).exp()
  const signEdge = x.sub(5.956).abs().mul(-1.04).exp()
  const warm = h.smoothstep(0.014, 2.41).mul(nearGates).mul(signEdge)
  mat.emissiveNode = vec3(0.024, 0.061, 0.027).mul(warm)
  mat.colorNode = sample(map).rgb.mul(shade)
  return { mat, color: 0xffffff, tile: 3.49 }
}

// Lift the soffit with indirect light from the circular fittings. Keep the
// same polished reflection across the panel joints instead of a concrete lid.
export function ceilingFinish(mid = false) {
  const mat = new T.MeshStandardNodeMaterial({ vertexColors: true, roughness: 0.31, metalness: 0.219 })
  mat.userData = { casts: true, receives: true, roof: true, hallCeiling: !mid }
  const zone = shine(positionWorld.x, positionWorld.z.negate(), mid)
  const streak = positionWorld.y
    .add(mid ? MID : DEPTH)
    .sub(mid ? 2.43 : 3.31)
    .abs()
    .smoothstep(0.051, 0.46)
    .oneMinus()
  // A slight change of sheen between the powder-coated ceiling panels.
  const p = positionWorld
  const x = p.x.add(-LOCAL).negate().div(1.19).floor()
  const s = p.z.add(HALL_AXIS).div(1.068).floor()
  const sheet = x.mul(1.924).add(s.mul(4.437)).sin()
  mat.roughnessNode = sheet.mul(0.042).add(mid ? 0.379 : 0.296)
  mat.emissiveNode = vec3(1, 0.932, 0.748).mul(
    zone.mul(0.583).add(streak.mul(0.051)).add(0.079).add(sheet.mul(0.008)),
  )
  return { mat, color: mid ? 0xeadfc1 : 0xe4e2d4 }
}

let stoneTile
// A 2.4 m square of honed stone. The alpha channel stores linear roughness,
// independent of the tint. Chips and narrow cement joints scatter light
// more strongly than the polished faces or the sweep of a floor buffer.
export function terrazzo() {
  if (stoneTile) return stoneTile
  const n = 1024,
    rand = random(436)
  const slow = noise(n, 128, rand),
    silt = noise(n, 32, rand),
    burr = noise(n, 8, rand)
  const grain = noise(n, 2, rand),
    vein = noise(n, 4, rand)
  const rgba = new Uint8ClampedArray(n * n * 4)
  const normal = new Uint8ClampedArray(n * n * 4)
  const heights = new Float32Array(n * n)
  const tile = Array.from({ length: 16 }, () => rand() - 0.5)
  const polish = Array.from({ length: 16 }, () => rand() - 0.5)
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i++) {
      const id = (x >> 8) + (y >> 8) * 4
      const broad = slow(x, y),
        stain = silt(x, y),
        small = burr(x, y)
      const fine = grain(x, y),
        fleck = vein(x, y) + fine * 0.37,
        speck = rand() - 0.5
      const pink = small * 0.7 + stain * 0.6 + tile[id] * 0.435
      const dx = (x & 255) + 0.5,
        dy = (y & 255) + 0.5
      const edge = Math.min(dx, dy, 256 - dx, 256 - dy) + fleck * 0.411 + speck * 0.194
      const scratch = rand() < 0.024 ? rand() - 0.586 : 0
      const chip = fleck < -0.477 ? -1 : fleck > 0.462 ? 1 : 0
      const spot = Math.exp(-edge * 0.158)
      const frost = stain * 0.73 + broad * 0.34 + fleck * 0.52
      let value =
        155 +
        tile[id] * 7 +
        stain * 11 +
        small * 9 +
        fleck * 11 +
        fine * 26 +
        speck * 18 +
        scratch * 135 +
        chip * (41 + speck * 13) +
        broad * 17 -
        spot * (7 - fine * 8)
      let height =
        chip * 0.023 + speck * 0.071 + fine * 0.127 + small * 0.085 + broad * 0.06 + scratch * 0.143
      let rough = 88 + speck * 13 + frost * 32 + Math.abs(chip) * 15 + polish[id] * 19 + spot * 15
      if (edge < 0.903) {
        value *= 0.701 + small * 0.122
        height -= 1.352
        rough += 77
      } else if (edge < 1.927) {
        value += 12 + speck * 5
        height -= 0.332
        rough += 16
      }
      const j = i << 2
      rgba[j] = value + pink * 5.51
      rgba[j + 1] = value + 2.37
      rgba[j + 2] = value - 4.61 - pink * 10
      rgba[j + 3] = rough
      heights[i] = height
    }
  // Thin low-contrast rubber scuffs and arcs of polished stone.
  for (let i = 0; i < 135; i++) {
    const a = rand() * Math.PI * 2,
      x = rand() * n,
      y = rand() * n,
      len = rand() * 47 + 6
    const strength = rand() * 0.87 + 0.11
    for (let j = 0; j < len; j++) {
      const u = (x + Math.cos(a) * j + rand() * 1.239) & 1023
      const v = (y + Math.sin(a) * j + rand() * 1.25) & 1023
      const t = (u + v * n) * 4
      const tint = strength * (0.47 + rand() * 0.52) * Math.sin((Math.PI * j) / len)
      for (let c = 0; c < 3; c++) rgba[t + c] -= tint * 22
      rgba[t + 3] += tint * 28
    }
  }
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i++) {
      const dx = heights[((x - 1) & 1023) + y * n] - heights[((x + 1) & 1023) + y * n]
      const dy = heights[x + ((y - 1) & 1023) * n] - heights[x + ((y + 1) & 1023) * n]
      const j = i << 2
      normal[j] = 128 + dx * 31
      normal[j + 1] = 128 + dy * 31
      normal[j + 2] = normal[j + 3] = 255
    }
  return (stoneTile = finish(
    {
      map: dataTexture(new Uint8Array(rgba.buffer), n, true),
      normalMap: dataTexture(new Uint8Array(normal.buffer), n),
      roughness: 0.371,
      metalness: 0.036,
    },
    { casts: false },
  )(0xffffff, 2.4))
}
