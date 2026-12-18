// The station glazing reuses the same four static panoramas and eight
// elevations of the trains and station. Pre-render the source views once with this
// scene's WebGPU path (npm run probes). The view ray, room projection,
// carriage offset and lighting still update in the running simulation.
import * as T from 'three/webgpu'

const assets =
  typeof document === 'undefined'
    ? {}
    : import.meta.glob('./probes.webp', { eager: true, query: '?inline', import: 'default' })

import { sheetLayout } from './probeSheet.js'

// Use a non-linear eight-bit encoding with headroom for the luminous
// signs. Restore linear HDR before mip generation so the ceiling strips
// still produce correct highlights in the brushed steel and terrazzo.
export async function loadProbes(quality) {
  const src = assets['./probes.webp']
  if (!src) return null
  const image = new Image()
  image.src = src
  await image.decode()
  const { width, height, pieces } = sheetLayout()
  if (image.naturalWidth !== width || image.naturalHeight !== height) return null
  const scale = quality === 'high' ? 1 : 0.5
  const canvas = document.createElement('canvas')
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
  const half = new Uint16Array(256)
  for (let i = 0; i < 256; i++) half[i] = T.DataUtils.toHalfFloat((i / 255) ** 2.2 * 5)
  function face({ x, y, w, h }) {
    const { data, width, height } = ctx.getImageData(x * scale, y * scale, w * scale, h * scale)
    const linear = new Uint16Array(data.length)
    for (let i = 0; i < data.length; i += 4) {
      linear[i] = half[data[i]]
      linear[i + 1] = half[data[i + 1]]
      linear[i + 2] = half[data[i + 2]]
      linear[i + 3] = 0x3c00
    }
    return new T.DataTexture(linear, width, height, T.RGBAFormat, T.HalfFloatType)
  }
  const probes = pieces.map((views, i) => {
    if (i < 2 && quality === 'low') return null
    const image = views.length === 6 ? new T.CubeTexture(views.map(face)) : face(views[0])
    image.name = 'Kōenji reflection ' + i
    image.type = T.HalfFloatType
    image.magFilter = T.LinearFilter
    image.minFilter = T.LinearMipmapLinearFilter
    image.generateMipmaps = true
    image.needsUpdate = true
    return image
  })
  canvas.width = canvas.height = 1
  return probes
}
