// Offline, deterministic export of the same camera and train simulation as C.
// Wait for each frame instead of recording the monitor's refresh cadence.
import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { DURATION } from '../src/walk.js'
import { soundtrack, encodeAAC } from './soundtrack.mjs'
import { railCamera } from './platforms.mjs'
import { stationShot, STATION_DURATION } from './sequence.mjs'
import { streetShot, STREET_DURATION } from './streets.mjs'

const streets = process.argv.includes('--streets')
const rail = process.argv.includes('--trains')
const whole = process.argv.includes('--station')
const width = 1920,
  height = 1080,
  fps = whole || rail || streets ? 30 : 60
const seconds = streets ? STREET_DURATION : whole ? STATION_DURATION : rail ? 75 : DURATION
const total = Math.round(seconds * fps)
const shot = streets ? streetShot : whole ? stationShot : rail ? railCamera : null
const shots = shot ? Array.from({ length: seconds * 60 }, (_, i) => shot(i / 60)) : null
const destination = streets
  ? 'Koenji-streets.mp4'
  : whole
    ? 'Koenji-station.mp4'
    : rail
      ? 'Koenji-trains.mp4'
      : 'Koenji-tour.mp4'
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true })
try {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'no-preference' })
  await page.context().setOffline(true)
  page.on('console', (msg) => {
    if (msg.type() === 'log') console.log(msg.text())
  })
  await page.goto(pathToFileURL('Koenji.html').href + '?debug&quality=high')
  await page.waitForFunction(() => window.station?.view, null, { timeout: 60000 })

  const description = await page.evaluate(
    async ({ width, height, fps, total, seconds, shots }) => {
      const { display, view } = station
      await display.renderer.setAnimationLoop(null)
      const config = {
        codec: 'avc1.64002A',
        width,
        height,
        framerate: fps,
        bitrate: shots ? 9650000 : 19300000,
        latencyMode: 'quality',
        avc: { format: 'avc' },
      }
      if (!window.VideoEncoder || !(await VideoEncoder.isConfigSupported(config)).supported) {
        throw new Error('The video export needs a browser with H.264 High 4.2 encoding at 1080p60.')
      }
      const canvas = new OffscreenCanvas(width, height)
      const ctx = canvas.getContext('2d', { alpha: false })
      ctx.imageSmoothingQuality = 'high'
      const frames = []
      let avcConfig, failure
      function base64(bytes) {
        let str = ''
        for (let i = 0; i < bytes.length; i += 12000)
          str += String.fromCharCode(...bytes.subarray(i, i + 12000))
        return btoa(str)
      }
      const encoder = new VideoEncoder({
        output(packet, meta) {
          const bytes = new Uint8Array(packet.byteLength)
          packet.copyTo(bytes)
          const i = Math.round((packet.timestamp * fps) / 1e6)
          frames.push({ i, key: packet.type === 'key', content: base64(bytes) })
          const header = meta.decoderConfig?.description
          if (header) avcConfig = base64(new Uint8Array(header))
        },
        error(e) {
          failure = e
        },
      })
      encoder.configure(config)
      // Integrate the real lift twice per 30 fps image. Preserve both
      // 60 Hz floor samples so its call and arrival match the sound.
      const liftSamples = []
      let rider
      function stepLift(index) {
        const p = shots[index]
        if (!p?.elevator) return
        if (!rider) {
          station.lifts.all[0].visit(1)
          rider = {}
        }
        rider.x = p.x
        rider.s = p.s
        station.lifts(1 / 60, rider)
        p.lower = !!rider.lower
        p.liftY = rider.liftY
        liftSamples.push([index, p.lower, p.liftY])
      }
      const timestamp = (i) => Math.round((i * 1e6) / fps)
      for (let i = 0; i < total; i++) {
        while (!failure && encoder.encodeQueueSize > 4) await new Promise((r) => setTimeout(r, 4))
        if (failure) throw failure
        await new Promise(requestAnimationFrame)
        if (shots) {
          stepLift(2 * i - 1)
          stepLift(2 * i)
          const p = shots[2 * i]
          if (station.camera.zoom !== (p.zoom ?? 1)) {
            station.camera.zoom = p.zoom ?? 1
            station.camera.updateProjectionMatrix()
          }
          station.sky.frame(p.elapsed ?? i / fps, p.minute)
          view(p, p.clock ?? i / fps)
        } else view((seconds * i) / (total - 1))
        ctx.drawImage(display.renderer.domElement, 0, 0, width, height)
        const frame = new VideoFrame(canvas, {
          timestamp: timestamp(i),
          duration: timestamp(i + 1) - timestamp(i),
        })
        encoder.encode(frame, { keyFrame: i % (fps * 2) === 0 })
        frame.close()
        if ((i + 1) % 120 === 0) console.log('Rendered ' + (i + 1) + ' of ' + total)
      }
      await encoder.flush()
      encoder.close()
      if (failure) throw failure
      if (!avcConfig || frames.length !== total) throw new Error('Incomplete AVC stream')
      window.packets = frames
      if (rider && !rider.lower) throw Error('Lift did not reach 1F')
      window.liftSamples = liftSamples
      return avcConfig
    },
    { width, height, fps, total, seconds, shots },
  )

  const packets = []
  for (let from = 0; from < total; from += 48) {
    const batch = await page.evaluate((i) => window.packets.slice(i, i + 48), from)
    for (const frame of batch) {
      assert.equal(frame.i, packets.length, 'This H.264 encoder reordered the frames. Try another browser.')
      packets.push({ key: frame.key, bytes: Buffer.from(frame.content, 'base64') })
    }
  }
  assert.equal(packets.length, total)
  assert.ok(packets[0].key)
  for (const [index, lower, y] of await page.evaluate(() => window.liftSamples)) {
    shots[index].lower = lower
    shots[index].liftY = y
  }
  const audio = await encodeAAC(page, await soundtrack(page, seconds, 0, shots))
  const file = makeMovie(packets, Buffer.from(description, 'base64'), audio)
  writeFileSync(destination, file)
  console.log('Wrote ' + destination + ' (' + (file.length / 1048576).toFixed(2) + ' MiB)')
} finally {
  await browser.close()
}

// Constant-frame-rate AVC and stereo AAC-LC. Both indices and the short
// audio stream precede the video payload for progressive playback.
function makeMovie(packets, avc, audio) {
  const str = (text) => Buffer.from(text, 'ascii')
  const zero = (n) => Buffer.alloc(n)
  function u32(...values) {
    const b = zero(values.length * 4)
    values.forEach((x, i) => b.writeUInt32BE(x, i * 4))
    return b
  }
  function u16(...values) {
    const b = zero(values.length * 2)
    values.forEach((x, i) => b.writeUInt16BE(x, i * 2))
    return b
  }
  function box(kind, ...parts) {
    const size = 8 + parts.reduce((n, b) => n + b.length, 0)
    return Buffer.concat([u32(size), str(kind), ...parts])
  }
  const full = (kind, ...parts) => box(kind, u32(0), ...parts)
  const matrix = u32(65536, 0, 0, 0, 65536, 0, 0, 0, 1 << 30)
  const n = packets.length,
    rate = fps * 1000,
    duration = n * 1000
  const keys = packets.flatMap((f, i) => (f.key ? [i + 1] : []))
  const ftyp = box('ftyp', str('isom'), u32(512), str('isomiso2avc1mp41'))
  const mvhd = full('mvhd', u32(0, 0, rate, duration, 65536), u16(256), zero(10), matrix, zero(24), u32(3))
  const tkhd = box(
    'tkhd',
    u32(7, 0, 0, 1, 0, duration),
    zero(8),
    u16(0, 0, 0, 0),
    matrix,
    u32(width << 16, height << 16),
  )
  const mdhd = full('mdhd', u32(0, 0, rate, duration), u16(0x55c4, 0))
  const hdlr = full('hdlr', u32(0), str('vide'), zero(12), str('Station\0'))
  const dinf = box('dinf', full('dref', u32(1), box('url ', u32(1))))
  const avc1 = box(
    'avc1',
    zero(6),
    u16(1),
    zero(16),
    u16(width, height),
    u32(72 << 16, 72 << 16, 0),
    u16(1),
    zero(32),
    u16(24, 65535),
    box('avcC', avc),
  )
  const stsd = full('stsd', u32(1), avc1)
  const stts = full('stts', u32(1, n, 1000))
  const stss = full('stss', u32(keys.length, ...keys))
  const stsc = full('stsc', u32(1, 1, n, 1))
  const stsz = full('stsz', u32(0, n, ...packets.map((p) => p.bytes.length)))
  const aac = Buffer.concat(audio.packets)
  const credits = Buffer.from(
    readFileSync('SOURCES.md', 'utf8').split('## Station layout')[0] +
      '\n' +
      readFileSync('src/audio/CREDITS.txt', 'utf8'),
  )
  const comment = box('udta', box('\xa9cmt', u16(credits.length, 0x55c4), credits))
  function audioTrack(offset) {
    const f = audio.packets.length
    const head = box('tkhd', u32(7, 0, 0, 2, 0, duration), zero(8), u16(0, 0, 256, 0), matrix, zero(8))
    const info = full('mdhd', u32(0, 0, 48000, audio.samples), u16(0x2a0e, 0))
    const handler = full('hdlr', u32(0), str('soun'), zero(12), str('Station sound\0'))
    const desc = (tag, ...parts) => {
      const payload = Buffer.concat(parts)
      assert.ok(payload.length < 128)
      return Buffer.concat([Buffer.from([tag, payload.length]), payload])
    }
    const asc = desc(5, audio.asc)
    const decoder = desc(4, Buffer.from([0x40, 0x15, 0, 8, 0]), u32(192000, 160000), asc)
    const esds = full('esds', desc(3, u16(2), zero(1), decoder, desc(6, Buffer.from([2]))))
    const mp4a = box('mp4a', zero(6), u16(1), zero(8), u16(2, 16, 0, 0), u32(48000 * 65536), esds)
    const last = audio.samples - (f - 1) * 1024
    assert.ok(last > 0 && last <= 1024, 'AAC sample count mismatch')
    const table = box(
      'stbl',
      full('stsd', u32(1), mp4a),
      full('stts', u32(2, f - 1, 1024, 1, last)),
      full('stsc', u32(1, 1, f, 1)),
      full('stsz', u32(0, f, ...audio.packets.map((p) => p.length))),
      full('stco', u32(1, offset)),
    )
    const minf = box('minf', full('smhd', zero(4)), dinf, table)
    return box('trak', head, box('mdia', info, handler, minf))
  }
  function moov(offset) {
    const stbl = box('stbl', stsd, stts, stss, stsc, stsz, full('stco', u32(1, offset + aac.length)))
    const minf = box('minf', box('vmhd', u32(1), u16(0, 0, 0, 0)), dinf, stbl)
    return box('moov', mvhd, box('trak', tkhd, box('mdia', mdhd, hdlr, minf)), audioTrack(offset), comment)
  }
  const header = moov(ftyp.length + moov(0).length + 8)
  return Buffer.concat([ftyp, header, box('mdat', aac, ...packets.map((p) => p.bytes))])
}
