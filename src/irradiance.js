// Bake pools of indirect light into a small 3D grid. These are the actual
// fittings used by the geometry, including the irregular rows at the wells.
// Cost on the GPU is one trilinear sample, independent of the lamp count.
import { Data3DTexture, DataTexture, LinearFilter, RedFormat } from 'three/webgpu'
import { vec2, vec3, texture, texture3D } from 'three/tsl'
import { DEPTH, MID, LOCAL, GATE_LINE, LOWER_WELLS, RUN, ISLANDS, wellsAt } from './layout.js'
const width = 208,
  length = 320,
  height = 32,
  scale = 4,
  baseX = -30,
  baseS = -11,
  baseY = -9.5
const stepY = 0.3125
const volume = new Data3DTexture(new Uint8Array(width * length * height * 4), width, length, height)
volume.minFilter = volume.magFilter = LinearFilter
const planes = [false, true].map(() => {
  const t = new DataTexture(new Uint8Array(width * 4 * length * 4), width * 4, length * 4, RedFormat)
  t.minFilter = t.magFilter = LinearFilter
  return t
})
const storage = volume.image.data
const ceilingGlow = [1, 0.921, 0.726],
  tube = [0.842, 0.937, 1],
  paper = [1, 0.865, 0.682]
const green = [0.139, 1, 0.484],
  lemon = [1, 0.722, 0.147],
  vermilion = [1, 0.208, 0.104]
const dimX = width / scale,
  dimS = length / scale,
  dimY = height * stepY
const coord = (x, s) => vec2(x.sub(baseX).div(dimX), s.sub(baseS).div(dimS))
export function irradiance(p) {
  const xz = coord(p.x, p.z.negate())
  return texture3D(volume, vec3(xz, p.y.sub(baseY).div(dimY)))
}
export function shine(x, s, mid = false) {
  const uv = coord(x, s)
  const projected = texture(planes[+mid], uv)
  const bound = uv.sub(0.5).abs()
  const edge = bound.x.max(bound.y).smoothstep(0.468, 0.499).oneMinus()
  return projected.r.mul(edge)
}
// Compact ellipsoid with a soft boundary. Colour is linear light.
function add(x, y, s, rx, ry, rs, power, tint = ceilingGlow) {
  const cx = (x - baseX) * scale - 0.5,
    cz = (s - baseS) * scale - 0.5,
    cy = (y - baseY) / stepY - 0.5
  const nx = rx * scale,
    nz = rs * scale,
    ny = ry / stepY
  const left = Math.max(0, Math.ceil(cx - nx)),
    right = Math.min(width - 1, Math.floor(cx + nx))
  const near = Math.max(0, Math.ceil(cz - nz)),
    far = Math.min(length - 1, Math.floor(cz + nz))
  const bottom = Math.max(0, Math.ceil(cy - ny)),
    top = Math.min(height - 1, Math.floor(cy + ny))
  for (let j = bottom; j <= top; j++) {
    const v = 1 - ((j - cy) / ny) ** 2
    for (let z = near; z <= far; z++) {
      const a = v - ((z - cz) / nz) ** 2
      if (a <= 0) continue
      let offset = ((j * length + z) * width + left) * 4
      for (let i = left; i <= right; i++, offset += 4) {
        const f = a - ((i - cx) / nx) ** 2
        if (f <= 0) continue
        const w = f * f * power * 68
        for (let channel = 0; channel < 3; channel++) {
          const t = offset + channel
          storage[t] = Math.min(255, storage[t] + w * tint[channel] + 0.5)
        }
      }
    }
  }
}
// Project a softened image of the luminaire onto the reflection lookup.
// Treat the mezzanine and street ceiling independently even above a stair.
function imprint(mid, x, s, rx = 0.758, rs = 0.758, strength = 1) {
  const target = planes[+mid].image.data
  const m = width * 4,
    n = length * 4,
    px = (x - baseX) * 16 - 0.5,
    ps = (s - baseS) * 16 - 0.5
  const w = 16 * rx,
    h = 16 * rs
  for (let j = Math.max(0, Math.ceil(ps - h)); j <= Math.min(n - 1, ps + h); j++)
    for (let i = Math.max(0, Math.ceil(px - w)); i <= Math.min(m - 1, px + w); i++) {
      const r = ((i - px) / w) ** 2 + ((j - ps) / h) ** 2
      if (r < 1) target[j * m + i] = Math.min(255, target[j * m + i] + (1 - r) ** 3 * 255 * strength)
    }
}
export function downlightAt(x, s, mid = false, h = mid ? 2.48 : 3.48) {
  const floor = mid ? -MID : -DEPTH
  const y = floor + h
  imprint(mid, x, s)
  add(x, y - 0.925, s, 1.834, 2.964, 1.834, 0.694)
  add(x, y - 0.427, s, 0.986, 1.369, 0.986, 0.624)
  add(x, floor + 0.119, s, 2.32, 2.71, 2.32, 0.421, mid ? [1, 0.858, 0.599] : ceilingGlow)
}
// A recessed line in the shopping passage has an elongated highlight.
// Stamp it at closer intervals than the downlights so it reads as one strip.
export function tubeAt(x, s, span) {
  for (let v = s - span / 2 + 0.176; v < s + span / 2; v += 0.351) {
    imprint(false, x, v, 0.483, 0.66, 0.674)
    add(x, 3.24 - DEPTH, v, 1.093, 1.147, 1.107, 0.337, tube)
    add(x, 1.958 - DEPTH, v, 1.841, 2.398, 1.83, 0.176, tube)
  }
  add(x, 0.193 - DEPTH, s, 2.17, 1.782, span - 0.186, 0.362, tube)
}

function occlude(bounds, y, heightMeters) {
  // Folded partitions and low props only shade the floor. Tall cabinets,
  // walls and columns attenuate the ambient term up to the ceiling.
  for (const b of bounds) {
    if (
      !/wall|column|pier|abutment|lift shaft|ticket office|lockers|booth|rooms|display|restroom|stairs and guard|stairwell/.test(
        b.name,
      )
    )
      continue
    const xMin = (b.left - baseX) * scale - 0.5,
      xMax = (b.right - baseX) * scale - 0.5
    const sMin = (b.near - baseS) * scale - 0.5,
      sMax = (b.far - baseS) * scale - 0.5
    const from = Math.max(0, Math.floor((y - baseY) / stepY)),
      to = Math.min(height - 1, Math.floor((y + heightMeters - baseY) / stepY))
    const extent = 6
    for (let k = Math.max(0, Math.floor(sMin - extent)); k <= Math.min(length - 1, sMax + extent); k++) {
      const ds = Math.max(0, sMin - k, k - sMax)
      for (let i = Math.max(0, Math.floor(xMin - extent)); i <= Math.min(width - 1, xMax + extent); i++) {
        const dx = Math.max(0, xMin - i, i - xMax)
        const d = Math.sqrt(ds * ds + dx * dx)
        if (d >= extent) continue
        const amount = Math.round(230 * (1 - d / extent) ** 2)
        for (let j = from; j <= to; j++) {
          const index = ((j * length + k) * width + i) * 4 + 3
          storage[index] = Math.min(255, storage[index] + amount)
        }
      }
    }
  }
}

export function bakeLighting(world) {
  occlude(world.hall, -DEPTH, 3.53)
  occlude(world.bridge, -MID, 2.49)
  // Coloured bounce around the lane header, paired guidance boxes and
  // self-service ticket bank. Sources use absolute station coordinates.
  for (let i = -2; i <= 2; i++) {
    const x = LOCAL * 0.5 + i * 1.056
    add(x, 2.53 - DEPTH, GATE_LINE - 0.412, 2.055, 1.73, 1.21, 0.553, green)
    add(x, 2.46 - DEPTH, GATE_LINE + 0.208, 1.746, 1.772, 1.06, 0.364, lemon)
    imprint(false, x, GATE_LINE + 1, 1.403, 0.384, 0.477)
  }
  for (let i = 0; i < 5; i++) {
    add(-13.192, 1.673 - DEPTH, 7.854 + i, 1.546, 2.518, 1.172, 1.552, tube)
    add(LOCAL * 0.5 - 2 * i + 4, 1.681 - DEPTH, -0.827, 2.426, 1.721, 2.169, 0.396, i >= 2 ? tube : paper)
  }
  for (const t of [-1, 1]) {
    add(LOCAL + 2.792, 1.834 - DEPTH, GATE_LINE + t * 0.863, 1.159, 1.533, 1.953, 1.054, tube)
    add(LOCAL + 3.096, 2.052 - DEPTH, GATE_LINE + t * 1.578, 1.339, 1.256, 1.335, 0.712, ceilingGlow)
  }
  // Frosted office ceiling, illuminated metal hood and the light cast
  // by the two LCD faces at the entrance to the staffed lane.
  add(-12.83, 1.523 - DEPTH, 14.7, 1.244, 2.372, 2.461, 2.63, tube)
  add(-12.81, 0.279 - DEPTH, 13.85, 1.083, 1.072, 1.836, 1.417, tube)
  add(-12.79, 3.29 - DEPTH, 12.849, 1.336, 1.172, 1.329, 2.279, ceilingGlow)
  add(-11.263, 1.232 - DEPTH, 13.26, 1.27, 1.859, 1.144, 1.079, [0.664, 0.872, 1])
  add(-12.71, 1.681 - DEPTH, 13.453, 1.377, 1.002, 1.113, 0.648, tube)
  // Warm accent spots in front of the florist, cooler spill from the
  // maps on the blue portal piers. Leave the bus apron to the street lights.
  for (const side of [1, -1]) {
    const bx = side === 1 ? 0 : LOCAL
    add(bx + side * 8.804, 2.529 - DEPTH, 2.092, 2.336, 1.92, 3.687, 0.54, [0.81, 1, 0.879])
    for (const s of [-0.661, 4.791])
      for (const j of [8.037, 12.131]) add(bx + side * j, 1.522 - DEPTH, s, 1.856, 2.081, 2.217, 0.554, tube)
  }
  for (let x = 13.458; x < 19.6; x += 1.08) {
    add(x, 1.082 - DEPTH, 5.123, 1.55, 1.855, 1.32, 2.682, [1, 0.737, 0.454])
    add(x, 2.366 - DEPTH, 5.407, 1.61, 1.338, 1.494, 0.918, [1, 0.588, 0.369])
  }
  // Pendant lights, the warmer pastry cases and cooler display refrigerators.
  for (const t of [-1, 1]) {
    for (const i of [1.174, 3.23, 5.36, 7.284]) {
      const x = LOCAL / 2 + 2.975 + t * 1.81,
        s = -1.091 - i
      add(x, 2.07 - DEPTH, s, 1.989, 2.962, 2.131, 1.05, [1, 0.703, 0.433])
      add(x + t * 0.54, 1.36 - DEPTH, s, 1.167, 1.481, 2.276, 0.788, paper)
      add(LOCAL / 2 - 2.975 + t * 1.471, 1.99 - DEPTH, s, 2.09, 3.124, 2.37, 0.833, tube)
    }
    add(LOCAL / 2 + 2.975 + t * 1.81, 1.783 - DEPTH, -1.041, 1.589, 1.61, 1.593, 0.75, paper)
    add(LOCAL / 2 - 2.975 + t * 1.31, 2.353 - DEPTH, -0.627, 1.874, 1.342, 1.688, 0.467, green)
  }
  for (const x of [-21.02, -19.63]) {
    add(x, 1.52 - DEPTH, 5.928, 1.952, 2.242, 2.412, 0.613, paper)
    add(x, 2.17 - DEPTH, 10.412, 2.668, 1.833, 2.573, 0.621, lemon)
  }
  for (const x of [2.246, 4.382, 5.818]) add(x, 2 - DEPTH, -1.272, 2.31, 2.697, 2.439, 0.578, paper)
  for (const x of ISLANDS) {
    const side = x ? -1 : 1
    add(x + side * 2.769, 1.395 - MID, 39.31, 2.004, 1.659, 2.962, 1.279, [1, 0.834, 0.492])
    add(x - side * 3.99, 2.352 - MID, 38.269, 0.645, 0.892, 0.629, 0.811, [0.824, 1, 0.644])
    add(x + side * 2.41, 1.393 - MID, 39.32, 2.241, 1.8, 3.464, 0.481, paper)
    add(x - side * 2.893, 2.159 - MID, 39.309, 1.181, 1.236, 4.171, 0.584, x ? lemon : vermilion)
    imprint(true, x - side * 2.9, 39.309, 0.415, 3.819, 0.535)
    for (const well of wellsAt(x)) flight({ ...well, x }, 0)
  }
  for (const well of LOWER_WELLS) flight(well, -MID)
  volume.needsUpdate = true
  for (const map of planes) map.needsUpdate = true
}
function flight(well, upper) {
  for (let j = 0; j <= 3; j++) {
    const u = (j + 0.47) / 4
    for (const t of [-1, 1]) {
      add(
        well.x + t * (well.half - 0.186),
        upper + 1.623 - MID * u,
        well.s + well.dir * RUN * u,
        1.548,
        1.556,
        1.661,
        0.521,
        tube,
      )
    }
  }
}
