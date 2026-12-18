// Capture linear reflection plates before the post-process. WebGPU uses
// the same cube convention as ordinary image-based Three.js CubeTextures.
import { chromium } from 'playwright-core'
import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { sheetLayout } from '../src/probeSheet.js'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  page.on('pageerror', (e) => console.error(e.message))
  await page.context().setOffline(true)
  await page.goto(pathToFileURL('Koenji.html').href + '?debug&liveProbes&quality=high&paused')
  await page.waitForFunction(() => window.station?.display, null, { timeout: 150000 })
  const data = await page.evaluate(async ({ width, height, pieces }) => {
    const { display, captures } = station,
      r = display.renderer
    if (!r.backend.isWebGPUBackend) throw Error('Baking the reference directions requires WebGPU.')
    if (captures.length !== pieces.length) throw Error('Missing reflection cameras.')
    await r.setAnimationLoop(null)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d', { alpha: false })
    const lut = new Uint8ClampedArray(65536)
    for (let j = 0; j < 0x7c00; j++) {
      const mant = (j & 1023) / 1024,
        exp = j >> 10
      const value = exp ? (1 + mant) * 2 ** (exp - 15) : mant * 2 ** -14
      lut[j] = 255 * (value / 5) ** (1 / 2.2)
    }
    for (const [i, target] of captures.entries()) {
      for (const [face, { x, y, w, h }] of pieces[i].entries()) {
        if (w !== target.width || h !== target.height) throw Error('Wrong reflection size at index ' + i)
        const linear = await r.readRenderTargetPixelsAsync(target, 0, 0, w, h, 0, face)
        const pixels = ctx.createImageData(w, h),
          b = pixels.data
        if (linear.length !== b.length || linear.BYTES_PER_ELEMENT !== 2) throw Error('Expected half floats.')
        for (let j = 0; j < b.length; j += 4) {
          b[j] = lut[linear[j]]
          b[j + 1] = lut[linear[j + 1]]
          b[j + 2] = lut[linear[j + 2]]
          b[j + 3] = 255
        }
        ctx.putImageData(pixels, x, y)
      }
    }
    return canvas.toDataURL('image/webp', 0.952)
  }, sheetLayout())
  if (!data.startsWith('data:image/webp;base64,')) throw Error('WebP not supported.')
  const file = Buffer.from(data.split(',')[1], 'base64')
  writeFileSync('src/probes.webp', file)
  console.log('Wrote', file.length, 'bytes of HDR reflection views. Run npm run build again to package them.')
} finally {
  await browser.close()
}
