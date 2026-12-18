// Optional. Combine the eight unaltered CC0 photographs in SOURCES.md
// into a small texture sheet. Each panel is typeset by the game itself.
import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2]
if (!dir) throw Error('Supply the folder with the eight JPEG files listed in SOURCES.md')
const files = [
  ['fuji', 'View from Nakanokuratouge.jpg'],
  ['hanabi', 'Okazaki-Hanabitaikai-2015-5.jpg'],
  ['aki', '蓼科高原 紅葉.JPG'],
  ['maru', 'Tokyo station night.jpg'],
  ['sakura', 'Sakura in Sen river Setagaya Tokyo 01.jpg'],
  ['sea', 'Enoshima Beach.jpg'],
  ['rapid', 'JRE Series-E233-T4 12cars.jpg'],
  ['e5', 'Hayabusa Shinkansen approaching to the platform of Sendai station from Tokyo.jpg'],
]
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const p = await browser.newPage()
  await p.context().setOffline(true)
  await p.evaluate(() => {
    const sheet = document.createElement('canvas')
    sheet.width = 1792
    sheet.height = 2816
    window.context = sheet.getContext('2d', { alpha: false })
    context.imageSmoothingQuality = 'high'
  })
  const atlas = {}
  for (const [i, [id, file]] of files.entries()) {
    const bytes = readFileSync(join(dir, file))
    atlas[id] = await p.evaluate(
      async ({ img, index }) => {
        const photo = new Image()
        photo.src = img
        await photo.decode()
        const w = photo.naturalWidth,
          h = photo.naturalHeight
        const scale = Math.min(886 / w, 695 / h)
        const rect = [
          (index % 2) * 896 + 5,
          Math.floor(index / 2) * 704 + 5,
          Math.round(w * scale),
          Math.round(h * scale),
        ]
        context.drawImage(photo, ...rect)
        return rect
      },
      { img: 'data:image/jpeg;base64,' + bytes.toString('base64'), index: i },
    )
  }
  const url = await p.evaluate(() => context.canvas.toDataURL('image/webp', 0.889))
  if (!url.startsWith('data:image/webp;base64,')) throw Error('Missing WebP support')
  const result = Buffer.from(url.split(',')[1], 'base64')
  writeFileSync('src/album.webp', result)
  writeFileSync('src/album.json', JSON.stringify(atlas) + '\n')
  console.log('Wrote', result.length, 'bytes to src/album.webp')
} finally {
  await browser.close()
}
