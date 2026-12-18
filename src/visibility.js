import { Data3DTexture, RedFormat, LinearFilter } from 'three/webgpu'
import { texture3D, vec3, uniform, positionWorld, normalWorldGeometry } from 'three/tsl'
import { zones } from './volumeLayout.js'

const fields =
  typeof document === 'undefined'
    ? {}
    : import.meta.glob(['./halls.webp', './platforms.webp'], {
        eager: true,
        query: '?inline',
        import: 'default',
      })
const volumes = zones.map(() => {
  const map = new Data3DTexture(new Uint8Array(1), 1, 1, 1)
  map.format = RedFormat
  map.magFilter = map.minFilter = LinearFilter
  map.needsUpdate = true
  return map
})
const weight = uniform(1)

// The packed slices store scalar obscurance in linear units. A single
// 8-bit channel leaves the light direction, colour and time of day free.
export async function loadVisibility(quality, renderer, amount) {
  weight.value = amount
  if (!amount) return
  const gl = renderer.backend.gl
  const maxDimension = gl
    ? gl.getParameter(gl.MAX_3D_TEXTURE_SIZE)
    : (renderer.backend.device?.limits.maxTextureDimension3D ?? 2048)
  for (const [i, zone] of zones.entries()) {
    const file = fields['./' + zone.name + '.webp']
    if (!file) continue
    const image = new Image()
    image.src = file
    await image.decode()
    const { size, columns } = zone
    const [nx, ny, nz] = size
    if (image.naturalWidth !== nx * columns || image.naturalHeight !== (ny * nz) / columns) continue
    let divisor = quality === 'low' ? 2 : 1
    while (Math.max(nx, ny) / divisor > maxDimension) divisor *= 2
    const w = nx / divisor,
      h = ny / divisor
    if (!Number.isInteger(w) || !Number.isInteger(h)) continue
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
    const data = new Uint8Array(w * h * nz)
    for (let z = 0; z < nz; z++) {
      ctx.drawImage(image, (z % columns) * nx, Math.floor(z / columns) * ny, nx, ny, 0, 0, w, h)
      const src = ctx.getImageData(0, 0, w, h).data
      const head = z * w * h
      for (let j = 0; j < w * h; j++) data[head + j] = src[j * 4]
    }
    canvas.width = canvas.height = 1
    const map = volumes[i]
    map.image = { data, width: w, height: h, depth: nz }
    map.needsUpdate = true
  }
}

// Offset along the geometric normal, never the perturbed shading normal.
// A painted panel and the sleeve behind it see exactly the same light.
export function ambientVisibility() {
  const p = positionWorld,
    n = normalWorldGeometry
  const f = zones.map(({ size, origin, step }, i) => {
    const u = p.add(n.mul(1.12 / step))
    const coord = vec3(u.x, u.z.negate(), u.y)
      .sub(vec3(...origin))
      .mul(vec3(...size.map((v) => step / v)))
    const mask = coord.sub(0.5).abs().sub(0.5)
    const distance = mask.mul(vec3(...size.map((v) => v / step)))
    const valid = distance.x.max(distance.y).max(distance.z).smoothstep(-0.356, -0.034).oneMinus()
    return texture3D(volumes[i], coord).r.mul(valid)
  })
  const value = f[0].max(f[1])
  return value.smoothstep(0.254, 0.748).mul(0.627).mul(weight).oneMinus().max(0.146)
}
