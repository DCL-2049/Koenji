import assert from 'node:assert/strict'

import { views as places, timetableFor } from '../src/bookmarks.js'
import { SPAWN, tourPose, LOCAL, PLAZA, wellsAt, LOWER_WELLS, RUN, carAt, lines } from '../src/walk.js'

// Freeze each view and nudge the near clip plane. Projection on screen stays
// fixed but tiny depth rounding errors change. Competing surfaces will trade
// places, even where there's no way to spot the conflict in a still image.
const views = Object.fromEntries(
  Object.entries(places).map(([k, p]) => [k, { clock: timetableFor(k), ...p }]),
)
views.spawn = { ...SPAWN, clock: 0 }
views.board = { ...tourPose(20), clock: 20 }
views.midTour = { ...tourPose(10.046), clock: 10.046 }
for (const [id, pose] of Object.entries({
  localClerestory: [20, -13.11, 46.918, 0.887, 0.128],
  localStairRoof: [8, -15.532, 64.64, 3.138, 0.117],
  olderBays: [0, 0.11, 122.65, 3.144, 0.084],
  endFrame: [0, 1.07, 78.921, 3.257, 0.727],
  rapidClerestory: [20, -2.695, 33.284, -0.912, 0.104],
  serviceEnd: [20, 0.997, 31.316, -0.087, -0.081],
  stationRoom: [20, -2.717, 37.284, -1.843, -0.062],
  hook: [25, 0.685, 42.929, 0.146, -0.633],
  seats: [21, 1.8, 52.6, 2.56, -0.13],
  gate: [24, 2.47, 66.272, -1.22, -0.35],
  clinic: [22, 2.4, 58, -1.34, 0.043],
  northBlocks: [2, 3.13, 72.6, -1.25, 0.08],
  southBlocks: [15, -18.462, 36.7, 1.27, 0.04],
  northEast: [0, 2.89, -26, -0.272, 0.05],
  southEast: [15, -18.28, 3, 2.822, -0.03],
  northWest: [0, 3.3, 81, -2.6, 0.005],
  southWest: [0.1, -18.546, -16, 0.502, 0.053],
  endNE: [0, 3.21, -76, 2.937, -0.041],
  endNW: [6, 3.2, 168, -0.284, 0.014],
  endSE: [12, -18.52, -56, 2.91, 0.03],
  endSW: [10, -18.5, 146, 0.39, 0],
  northCurb: [4, 3.23, 51, -1.46, -0.34],
  southCurb: [5, -18.7, 61, 1.39, -0.33],
  liftCabinet: [22, -0.231, 14.748, -1.4, -0.37],
  liftDoor: [22, 0.193, 14.624, 3.104, -0.267],
  bakerySign: [21, -4.575, 3.291, -3.099, 0.071, true],
  bakeryEntry: [22, -5.025, 0.883, -3.179, -0.038, true],
  sandwich: [21, -13, 1.883, 3.346, 0.045, true],
  aisle: [21, -11.019, -2.81, 3.099, -0.089, true],
  cafeDoor: [20, -19.947, 4.814, 0.134, 0.021, true],
  cafeTables: [20, -20.311, 8.774, 0.063, -0.145, true],
  restroom: [20, 1.16, 18.884, -2.808, -0.058, true],
  clock: [23, -5.972, 10.335, -0.914, 0.165, true],
  mTable: [20, -7.481, 41.167, 0.593, 0.192, 'm'],
  mBanner: [20, 0.17, 39.697, -1.718, -0.097, 'm'],
  mEsc: [19, -10.852, 31.739, 3.17, -0.423, 'm'],
  mWalls: [20, -15.25, 36.31, 0.164, -0.038, 'm'],
  mapHall: [21, -11.502, 18.077, 1.737, 0.094, true],
  readers: [22, -7.78, 18.664, 3.236, 0.146, true],
  flowersNear: [9, 16.363, 3.683, 0.422, -0.221, true],
  entryPier: [20, 9.313, 2.86, 1.116, -0.086, true],
  gateEntry: [22, -11.653, 9.605, -0.463, 0.068, true],
  gateLane: [22, -6.455, 13.102, -0.287, -0.58, true],
  ticketExit: [22, -4.46, 19.27, 2.847, 0.051, true],
  readerTop: [22, -4.598, 14.17, -0.615, -1.005, true],
  flowerFace: [9, 19.599, 2.846, 0.841, -0.231, true],
  gateView: [21, 8.18, 1.84, -1.504, 0.065, true],
  nBays: [21, 18.912, 0.611, -0.889, 0.045, true],
  sBays: [2, -27.276, 3.819, 1.434, 0.065, true],
  northWindow: [25, 7.156, PLAZA - 2.41, -1.162, -0.065, true],
  southWindow: [5, -22.72, PLAZA - 2.482, 1.335, -0.039, true],
})) {
  const [clock, x, s, yaw, pitch, level] = pose
  views[id] = { clock, x, s, yaw, pitch, lower: level === true, mezz: level === 'm' }
}
for (const [i, well] of [
  ...[0, LOCAL].flatMap((x) => wellsAt(x).map((w) => ({ x, ...w }))),
  ...LOWER_WELLS,
].entries()) {
  for (const t of [-1, 1]) {
    const { x, s, dir, half, lower } = well
    views['skirt' + i + '-' + t] = {
      clock: 22,
      x: x + t * (half - (lower ? 0.42 : 0.347)),
      s: s + dir * (RUN + 1.743),
      pitch: -0.628,
      yaw: (dir === 1 ? Math.PI : 0) - t * dir * 0.348,
      mezz: !lower,
      lower: !!lower,
    }
  }
}
for (const line of lines) {
  const rapid = line.platform > 2
  const id = line.platform,
    n = rapid ? 6 : 3,
    door = carAt(line, n) - 7.5
  const clock = [0, 27, 77, 22, 52][id],
    aboard = { x: line.x, s: door, clock, aboard: id }
  views['window' + id] = { ...aboard, yaw: Math.PI * 0.475 * line.face, pitch: -0.315 }
  views['openDoor' + id] = { ...aboard, yaw: -Math.PI * 0.516 * line.face, pitch: -0.1 }
  views['boarding' + id] = {
    ...aboard,
    aboard: undefined,
    x: line.x + line.face * 2.88,
    yaw: line.face * 1.57,
    pitch: -0.175,
  }
  views['gangway' + id] = { ...aboard, s: door + 15.1, yaw: 0.19, pitch: -0.13 }
  if (rapid) {
    views['greenDoor' + id] = { ...aboard, s: carAt(line, 5) + 7.5, yaw: 3.16, pitch: -0.022 }
    views['greenSteps' + id] = {
      ...aboard,
      s: carAt(line, 4) - 5.713,
      x: line.x - 0.661,
      deck: 'lower',
      yaw: -0.063,
      pitch: -0.421,
    }
  }
}

export async function checkDepth(open) {
  const problems = []
  const options = { viewport: { width: 1024, height: 576 } }
  for (const [query, legacy] of [
    ['quality=high', false],
    ['quality=balanced&webgl', false],
    ['quality=balanced&webgl', true],
  ]) {
    const p = await open(options, query, legacy)
    const results = await p.evaluate(async (views) => {
      const { display, camera, draw, view, sky } = station
      await display.renderer.setAnimationLoop(null)
      const canvas = display.renderer.domElement
      const { width, height } = canvas
      const ctx = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true })
      const near = camera.near
      const min = new Uint8Array(width * height)
      const max = new Uint8Array(width * height)
      const results = []
      for (const [name, { clock, ...pose }] of Object.entries(views)) {
        station.lifts.all[0].visit(name === 'elevator' ? 0 : 1, name === 'lift')
        sky.frame(name.startsWith('south') ? 25.25 : 5.1, 1047)
        view(pose, clock)
        min.fill(255)
        max.fill(0)
        for (const factor of [1, 0.9832, 1.00721, 0.955, 1.01234, 1.0834, 0.998135]) {
          await new Promise(requestAnimationFrame)
          camera.near = near * factor
          camera.updateProjectionMatrix()
          draw()
          ctx.drawImage(canvas, 0, 0)
          const pixels = ctx.getImageData(0, 0, width, height).data
          for (let i = 0; i < min.length; i++) {
            const j = 4 * i
            const level = Math.round(0.213 * pixels[j] + 0.715 * pixels[j + 1] + 0.072 * pixels[j + 2])
            min[i] = Math.min(min[i], level)
            max[i] = Math.max(max[i], level)
          }
        }
        // Ignore single edge pixels. Report clusters inside overlapping
        // 48px squares so a long seam can't hide on a tile boundary.
        const cols = Math.ceil(width / 24) + 1
        const grid = new Uint16Array(cols * (Math.ceil(height / 24) + 1))
        let changed = 0,
          bright = 0
        for (let i = 0; i < max.length; i++) {
          if (max[i] >= 64) bright++
          if (max[i] - min[i] < 21) continue
          changed++
          const cell = Math.floor(i / width / 24) * cols + Math.floor((i % width) / 24)
          grid[cell]++
          grid[cell + 1]++
          grid[cell + cols]++
          grid[cell + cols + 1]++
        }
        const peak = Math.max(...grid)
        const pos = grid.indexOf(peak)
        results.push({ name, changed, bright, peak, x: (pos % cols) * 24, y: Math.floor(pos / cols) * 24 })
        camera.near = near
        camera.updateProjectionMatrix()
      }
      return results
    }, views)
    await p.close()
    const unstable = results.filter((r) => r.bright < 100 || r.peak >= 24)
    console.log(
      legacy ? 'Without clip control' : 'Default depth',
      results.length,
      'views, largest patch count',
      Math.max(...results.map((r) => r.peak)),
    )
    if (unstable.length) console.log('Inspect', JSON.stringify(unstable))
    problems.push(...unstable)
  }
  assert.deepEqual(problems, [], 'Blank image or unstable depth at the reported screen coordinates')
}
