import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import assert from 'node:assert/strict'

const dist = resolve('dist')
const read = (path) => readFileSync(path, 'utf8')
const data = (path, type) => 'data:' + type + ';base64,' + readFileSync(path).toString('base64')
const licenses = [
  read('SOURCES.md'),
  read('src/audio/CREDITS.txt'),
  'Three.js\n' + read('node_modules/three/LICENSE'),
  'Noto Sans JP and Noto Sans KR (variable fonts subset for station signs)\n' +
    read('src/NotoSansJP-OFL.txt'),
].join('\n\n')
writeFileSync(resolve(dist, 'THIRD-PARTY.txt'), licenses)
writeFileSync('THIRD-PARTY.txt', licenses)

const html = read(resolve(dist, 'index.html'))
  .replace(
    /(<audio id="recording"[^>]*src=")([^"]+)"/,
    (_, prefix, url) => prefix + data(resolve(dist, url), 'audio/mpeg') + '"',
  )
  .replace(
    /<link rel="icon" href="([^"]+)">/,
    (_, url) => '<link rel="icon" href="' + data(resolve(dist, url), 'image/svg+xml') + '">',
  )
  .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, url) => {
    const css = resolve(dist, url)
    const embedded = read(css).replace(
      /url\(["']?([^'")]+\.woff2)["']?\)/g,
      (_, path) => 'url(' + data(resolve(dirname(css), path), 'font/woff2') + ')',
    )
    return '<style>' + embedded + '</style>'
  })
  .replace(/<script type="module"[^>]*src="([^"]+)"><\/script>/, (_, url) => {
    const code = read(resolve(dist, url)).replace(/<\/script/gi, '<\\/script')
    return '<script type="module">' + code + '</script>'
  })
  .replace(
    '</body>',
    () => '<script type="text/plain" id="licenses">\n' + licenses + '\n</script>\n  </body>',
  )

assert.ok(!html.includes('="./assets/') && !html.includes('url(./') && html.includes('data:font/woff2'))
assert.ok(html.includes('<script type="module">') && html.includes('data:image/svg+xml'))
assert.ok(html.includes('data:audio/mpeg;base64,'))
writeFileSync('Koenji.html', html)
console.log('Wrote offline Koenji.html (' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB)')
