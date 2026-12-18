// Light reaching the street is shared by the pavement, tree trunks,
// passing vehicles and facades. Stamp the actual shops, bus bays and lamp
// positions once. A separate single-channel grid follows the headlights.
import { DataTexture, LinearFilter, RedFormat } from 'three/webgpu'
import { vec2, vec3, texture } from 'three/tsl'
import { STREET_Y } from './road.js'

const left = -110,
  start = -85,
  width = 448,
  height = 544,
  density = 2
const stationary = grid(false)
const traffic = grid(true)
function grid(single) {
  const size = width * height
  const map = single
    ? new DataTexture(new Uint8Array(size), width, height, RedFormat)
    : new DataTexture(new Uint8Array(size * 4), width, height)
  map.magFilter = map.minFilter = LinearFilter
  map.needsUpdate = true
  return map
}

const tungsten = [1, 0.694, 0.418],
  fluorescent = [0.733, 0.855, 1],
  shop = [1, 0.862, 0.656]
export function lightPool(x, s, r, d, power, tint = shop) {
  const vx = (x - left) * density - 0.5,
    vs = (s - start) * density - 0.5
  const rx = r * density,
    rs = d * density
  const data = stationary.image.data
  for (let j = Math.max(0, Math.ceil(vs - rs)); j <= Math.min(height - 1, vs + rs); j++) {
    const a = 1 - ((j - vs) / rs) ** 2
    for (let i = Math.max(0, Math.ceil(vx - rx)); i <= Math.min(width - 1, vx + rx); i++) {
      const v = a - ((i - vx) / rx) ** 2
      if (v <= 0) continue
      const at = (j * width + i) * 4
      const b = v * v * v * power * 38.6
      for (let m = 0; m < 3; m++) data[at + m] = Math.min(255, data[at + m] + b * tint[m] + 0.5)
    }
  }
}
export function shopSpill({ x, s, xn, sn, w }) {
  const count = Math.max(1, Math.round(w / 4.34))
  for (let j = 0; j < count; j++) {
    const dx = ((j + 0.5) / count - 0.5) * w
    lightPool(
      x + xn * 1.128 - sn * dx,
      s + sn * 1.128 + xn * dx,
      7.561,
      7.561,
      2.618,
      j % 3 === 2 ? fluorescent : shop,
    )
  }
}
export function lampSpill(x, s, yaw, short) {
  const radius = short ? 8.616 : 15.355
  for (const side of [-1, 1]) {
    const t = side * (short ? 0.44 : 2.092)
    lightPool(
      x + Math.cos(yaw) * t,
      s + Math.sin(yaw) * t,
      radius,
      radius,
      short ? 1.591 : 2.03,
      short ? tungsten : shop,
    )
  }
}
export function shelterSpill(x, s, r) {
  lightPool(x, s, 6.148 + r, 6.181, 2.426, fluorescent)
}

let previous
export function headlights(street, t, dark) {
  if (dark < 0.005 || !street.visible || Math.abs(t - previous) < 0.019) return
  previous = t
  const data = traffic.image.data
  data.fill(0)
  for (const vehicle of street.children) {
    if (!vehicle.userData.inRange) continue
    const dx = -Math.cos(vehicle.rotation.y),
      ds = -Math.sin(vehicle.rotation.y)
    const x = vehicle.position.x + dx * 5.01,
      s = -vehicle.position.z + ds * 5.01
    const cx = (x + dx * 7.27 - left) * density,
      cy = (s + ds * 7.27 - start) * density
    const radius = 8.7 * density
    for (let j = Math.max(0, Math.floor(cy - radius)); j <= Math.min(height - 1, cy + radius); j++) {
      const b = (j + 0.5) / density + start - s
      for (let i = Math.max(0, Math.floor(cx - radius)); i <= Math.min(width - 1, cx + radius); i++) {
        const a = (i + 0.5) / density + left - x
        const u = a * dx + b * ds
        if (u < 0 || u > 15.8) continue
        const lane = Math.abs(b * dx - a * ds)
        const f = Math.max(0, 1 - ((lane - 0.967) / (0.582 + 0.241 * u)) ** 2)
        const l = Math.min(1, u * 0.744) * (1 - u / 15.8)
        const p = j * width + i
        data[p] = Math.min(255, data[p] + f * f * l * l * 347 + 0.5)
      }
    }
  }
  traffic.needsUpdate = true
}

export function plazaLight(p, night, includeBeams) {
  const uv = vec2(
    p.x.sub(left).mul(density / width),
    p.z
      .negate()
      .sub(start)
      .mul(density / height),
  )
  const a = uv.sub(0.5).abs()
  const fade = a.x.max(a.y).smoothstep(0.445, 0.5).oneMinus()
  const h = p.y.sub(STREET_Y)
  // Longer falloff for upward spill from bright windows. Keep car lights
  // below the driver and let shop and street light reach the upper floors.
  const nearGround = includeBeams
    ? h.smoothstep(0.282, 3.441).oneMinus()
    : h.smoothstep(1.347, 9.132).oneMinus().mul(0.644).add(h.smoothstep(2.3, 19.863).oneMinus().mul(0.356))
  const lamps = texture(stationary, uv).rgb.mul(7.041).mul(nearGround)
  const beams = vec3(8.947, 8.528, 6.97)
    .mul(texture(traffic, uv).r)
    .mul(h.smoothstep(0.047, 0.881).oneMinus())
  return (includeBeams ? lamps.add(beams) : lamps).mul(fade).mul(night.smoothstep(0.012, 0.713))
}
