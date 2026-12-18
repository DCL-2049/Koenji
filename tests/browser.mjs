import { sweptBuses } from './swept.mjs'
import { checkDepth } from './depth.mjs'
import { chromium } from 'playwright-core'
import { routes, FLEET } from '../src/road.js'
import { preview } from 'vite'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import {
  RADIUS,
  SPAWN,
  DURATION,
  tourPose,
  ISLANDS,
  LOWER_WELLS,
  wellsAt,
  GATE_LINE,
  fareLanes,
  PLAZA,
  MID,
  RUN,
  LOCAL,
  NORTH_END,
  SOUTH_END,
  DEPTH,
  EYE,
  TRANSFER_START,
  TRANSFER_DURATION,
} from '../src/walk.js'

const offline = process.argv.includes('--offline')
const server =
  offline || process.env.STATION_URL
    ? null
    : await preview({ logLevel: 'error', preview: { host: '127.0.0.1', port: 0 } })
const base = offline
  ? pathToFileURL('Koenji.html').href
  : process.env.STATION_URL || server.resolvedUrls.local[0]
const errors = []
let browser

async function open(options, query = '', simulateLegacy = false) {
  const page = await browser.newPage(options)
  if (simulateLegacy) {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'gpu', { value: undefined })
      // Exercise depth precision on older WebGL 2 devices without clip control.
      const gl = WebGL2RenderingContext.prototype
      const list = gl.getSupportedExtensions
      const get = gl.getExtension
      gl.getSupportedExtensions = function () {
        return list.call(this)?.filter((name) => name !== 'EXT_clip_control') ?? null
      }
      gl.getExtension = function (name) {
        return name === 'EXT_clip_control' ? null : get.call(this, name)
      }
      Object.defineProperty(HTMLCanvasElement.prototype, 'requestPointerLock', { value: undefined })
    })
  }
  if (offline) {
    await page.context().setOffline(true)
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url())
    })
  }
  page.on('pageerror', (e) => errors.push(e.stack))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(base + '?debug&' + query)
  await page.waitForFunction(() => window.station?.display, null, { timeout: 60000 })
  await page.locator('#arrival').waitFor({ state: 'hidden' })
  const fonts = await page.evaluate(() => Array.from(document.fonts, (f) => f.status))
  assert.ok(fonts.length > 0 && fonts.every((status) => status === 'loaded'), 'station fonts')
  console.log(
    offline ? 'Loaded offline' : 'Loaded',
    await page.evaluate(() => [
      station.display.renderer.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL2',
      station.display.quality,
      innerWidth,
      innerHeight,
    ]),
  )
  return page
}
const flights = [...ISLANDS.flatMap((x) => wellsAt(x).map((w) => ({ ...w, x }))), ...LOWER_WELLS]
const pose = (p) => p.evaluate(() => ({ ...station.walk.pose }))

// Measure the generated geometry so a change to either fixture cannot put
// the cabinet back across the vertical station name.
async function checkColumnFixtures(p) {
  const fixtures = await p.evaluate(() => {
    const { world, scene } = station
    return world.solids
      .filter((b) => b.name === 'fire cabinet')
      .map((box) => {
        const s = (box.near + box.far) / 2
        const local = box.right < -8
        const groups = local
          ? ['Local seating', 'Local canopy']
          : ['Seating, stairs and personal effects', 'Canopy and structure']
        let bottom = Infinity,
          top = -Infinity,
          front = -Infinity,
          plaque = Infinity
        for (const group of groups) {
          for (const mesh of scene.getObjectByName(group).children) {
            // Exclude the transparent floor shadows underneath nearby benches.
            if (mesh.material.transparent) continue
            const pos = mesh.geometry.attributes.position
            for (let i = 0; i < pos.count; i++) {
              if (Math.abs(-pos.getZ(i) - s) > 0.22) continue
              const x = local ? -15.51 - pos.getX(i) : pos.getX(i),
                y = pos.getY(i)
              if (x <= 0.28 || x > 0.65 || y > 2.5) continue
              if (group === groups[1]) {
                if (y > 0.5) plaque = Math.min(plaque, y)
              } else {
                top = Math.max(top, y)
                bottom = Math.min(bottom, y)
                front = Math.max(front, x)
              }
            }
          }
        }
        return { s, bottom, top, front, plaque, edge: local ? -15.51 - box.left : box.right }
      })
  })
  assert.equal(fixtures.length, 8)
  for (const { s, bottom, top, front, plaque, edge } of fixtures) {
    assert.ok(bottom < top && bottom > 0.314 && top < 0.984, 'cabinet outside white panel at ' + s)
    assert.ok(Number.isFinite(plaque) && plaque - top >= 0.2, 'cabinet crowds station sign at ' + s)
    assert.ok(front <= edge && edge - front < 0.01, 'cabinet collider misses handle at ' + s)
  }
}

async function walking(p) {
  await checkColumnFixtures(p)
  const geometry = await p.evaluate(() => {
    const { solids } = station.world
    const issues = []
    for (let i = 0; i <= 1200; i++) {
      const q = station.tourPose(i / 60)
      const player = { ...q }
      station.world.move(player, 0, 0)
      if (Math.hypot(q.x - player.x, q.s - player.s) > 0.0001) issues.push(i)
    }
    return { issues, solids }
  })
  assert.deepEqual(geometry.issues, [], 'cinematic enters a collider')
  for (const tag of [
    'column',
    'drinks',
    'recycling',
    'bench',
    'stairs and guard rails',
    'station guide',
    'fire cabinet',
    'umbrella',
  ]) {
    const box = geometry.solids.find((b) => b.name === tag)
    assert.ok(box)
    const p0 = { x: 3.52, s: (box.near + box.far) / 2 }
    const player = await p.evaluate((q) => {
      station.world.move(q, -7.4, 0)
      return q
    }, p0)
    assert.ok(player.x >= box.right + RADIUS - 0.001, 'collision failed for ' + tag)
  }
  await p.mouse.click(560, 358)
  await p.waitForFunction(
    () =>
      document.pointerLockElement === document.querySelector('canvas') &&
      document.body.classList.contains('locked'),
    null,
    { timeout: 5000 },
  )
  const old = await pose(p)
  await p.mouse.move(641, 394, { steps: 6 })
  await p.waitForTimeout(100)
  const turned = await pose(p)
  assert.ok(
    Math.abs(turned.yaw - old.yaw) > 0.001 && Math.abs(turned.pitch - old.pitch) > 0.001,
    'mouse did not move',
  )
  await p.keyboard.press('r')
  await p.keyboard.down('w')
  await p.waitForTimeout(450)
  const a = await pose(p)
  await p.waitForTimeout(700)
  const b = await pose(p)
  await p.keyboard.down('Shift')
  await p.waitForTimeout(730)
  const c = await pose(p)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  console.log(
    'Distance in steady walk and acceleration into a run',
    (b.s - a.s).toFixed(2),
    (c.s - b.s).toFixed(2),
  )
  assert.ok(b.s - a.s > 0.63 && b.s - a.s < 1.48)
  assert.ok(c.s - b.s > 1.41 && c.s - b.s < 2.66)
  await p.keyboard.down('ArrowRight')
  await p.waitForTimeout(580)
  await p.keyboard.up('ArrowRight')
  assert.ok((await pose(p)).x > c.x + 0.28)
  await p.keyboard.press('Escape')
  await p.waitForFunction(() => !document.pointerLockElement && !document.body.classList.contains('locked'))
  await p.keyboard.press('r')
  assert.deepEqual(await pose(p), SPAWN)
  await p.keyboard.press('c')
  await p.waitForFunction(() => station.walk.touring)
  await p.waitForTimeout(750)
  await p.keyboard.press('c')
  assert.equal(await p.evaluate(() => station.walk.touring), false)
  assert.ok((await pose(p)).s > SPAWN.s && (await pose(p)).s < SPAWN.s + 1.1)
  console.log('Walk, turn, run, arrow keys, reset, cinematic interruption and colliders passed')
}

async function walkingCadence(p) {
  // Sample a start, a shift into running and a stop on the same stretch of
  // platform. Slow GPU frames must carry the full elapsed time into motion.
  const traces = await p.evaluate(() => {
    const { walk } = station
    const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code }))
    const sample = (fps) => {
      walk.home()
      const origin = { ...walk.pose }
      const distance = () => {
        for (let n = 0; n < fps; n++) walk.tick(1 / fps)
        return Math.hypot(walk.pose.x - origin.x, walk.pose.s - origin.s)
      }
      key('keydown', 'KeyW')
      const walking = distance()
      key('keydown', 'ShiftLeft')
      const running = distance()
      key('keyup', 'KeyW')
      key('keyup', 'ShiftLeft')
      return [walking, running, distance()]
    }
    const result = [4, 8, 12, 30, 60, 144].map(sample)
    walk.home()
    return result
  })
  const [walk, run, rest] = traces[0]
  assert.ok(walk > 1.24 && walk < 1.25)
  assert.ok(run - walk > 2.81 && run - walk < 2.83)
  assert.ok(rest - run > 0.21 && rest - run < 0.22)
  for (const trace of traces)
    assert.ok(
      trace.every((d, i) => Math.abs(d - traces[0][i]) < 1e-6),
      'speed changed with frame rate',
    )
  console.log('Walking, sprinting and braking agree from 4 to 144 simulated frames per second')
}

async function desktopFallback() {
  const p = await open({ viewport: { width: 960, height: 540 } }, 'quality=low', true)
  assert.equal(await p.evaluate(() => station.display.renderer.backend.isWebGLBackend), true)
  assert.ok(
    await p.evaluate(() => !station.camera.reversedDepth && station.display.renderer.logarithmicDepthBuffer),
  )
  await p.mouse.move(480, 270)
  await p.mouse.down()
  await p.mouse.move(318, 360, { steps: 5 })
  await p.mouse.up()
  const q = await pose(p)
  assert.ok(q.yaw > 0.37 && q.pitch < -0.16)
  await p.keyboard.press('r')
  assert.deepEqual(await pose(p), SPAWN)
  await p.close()
  console.log('WebGL 2 fallback without clip control and mouse drag without pointer lock passed')
}

async function trains(p) {
  await p.waitForFunction(() => station.sound.state.ready && station.sound.state.context === 'running')
  await p.keyboard.press('r')
  const cue = async (key, name) => {
    await p.keyboard.press(key)
    await p.waitForFunction((clip) => station.sound.state.voices.includes(clip), name, { timeout: 6000 })
    const state = await p.evaluate(() => station.train.states.map((s) => [s.doors, s.gates]))
    return state
  }
  assert.deepEqual((await cue('t', '3depart3'))[0], [1, 1])
  await p.keyboard.press('m')
  assert.equal(await p.locator('#sound').getAttribute('aria-pressed'), 'false')
  await p.keyboard.press('m')
  assert.equal(await p.locator('#sound').getAttribute('aria-pressed'), 'true')
  await cue('t', '4approach4')
  assert.deepEqual((await cue('t', '4depart4'))[1], [1, 1])
  await p.keyboard.press('t')
  assert.ok(await p.evaluate(() => station.train.states[0].run.express))
  const result = await p.evaluate(async () => {
    const play = async (yaw) => {
      const ctx = new OfflineAudioContext(2, 48000, 24000)
      const out = station.makeMix(ctx, await station.recordings(ctx))
      for (let i = 0; i < 60; i++) {
        out.update(21 + i / 30, station.traffic(21 + i / 30), { x: 1.2, s: 12, yaw }, i / 30)
      }
      const audio = await ctx.startRendering()
      return [0, 1].map((ch) => {
        const data = audio.getChannelData(ch)
        return Math.sqrt(data.reduce((sum, x) => sum + x * x, 0) / data.length)
      })
    }
    return [await play(0), await play(Math.PI)]
  })
  for (const channels of result) assert.ok(channels.every((v) => v > 0.003 && v < 0.25))
  assert.ok(result[0][0] > result[0][1] && result[1][0] < result[1][1], 'stereo field failed to rotate')
  await p.keyboard.press('r')
  console.log('Train cues, mute and re-enable, stops and stereo field passed', result)
}

async function listeningView() {
  const p = await open({ viewport: { width: 1152, height: 648 } }, 'quality=low&view=trains')
  assert.ok(await p.evaluate(() => !station.sound.state.enabled && station.train.time === 16.35))
  await p.locator('#sound').click()
  await p.waitForFunction(() => station.sound.state.voices?.includes('3open'), null, { timeout: 9000 })
  await p.waitForFunction(() => station.sound.state.voices?.includes('3depart3'), null, { timeout: 9000 })
  await p.keyboard.press('m')
  await p.reload()
  await p.waitForFunction(() => window.station?.display)
  await p.locator('#arrival').waitFor({ state: 'hidden' })
  await p.locator('#sound').press('Enter')
  await p.waitForFunction(() => station.sound.state.voices?.includes('3open'), null, { timeout: 9000 })
  await p.close()
  console.log('Listening bookmark, opening and departure cues and keyboard activation passed')
}

async function shopDoors(p) {
  const result = await p.evaluate(() => {
    const parent = station.scene.getObjectByName('Public passage shops')
    const run = parent.parent.userData.entries
    const stats = []
    for (const kind of ['newdays', 'bakery', 'cafe']) {
      const pair = parent.children.filter((leaf) => leaf.name === 'Sliding glass · ' + kind)
      const x = (pair[0].position.x + pair[1].position.x) * 0.5
      const door = pair[0].position.z
      for (const speed of [1.4, 3]) {
        for (const way of [-1, 1]) {
          let largest = 0,
            gap = 0,
            atMat = 0
          for (let j = 0; j < 60 * (8 / speed + 3); j++) {
            const at = 4 - Math.min(8, (j / 60) * speed)
            run({ x, y: -7.25, z: door + at * way }, j / 60)
            const opening = Math.abs(pair[0].position.x - pair[1].position.x) - 1.03
            if (j) largest = Math.max(largest, Math.abs(opening - gap))
            gap = opening
            if (Math.abs(at) < 0.1) atMat = gap
          }
          stats.push({ kind, speed, way, atMat, largest, gap })
        }
      }
    }
    return stats
  })
  assert.equal(result.length, 12)
  for (const move of result) {
    assert.ok(move.atMat > 1.94 && Math.abs(move.gap) < 0.004 && move.largest < 0.11, JSON.stringify(move))
  }
}

async function transferAndBoard(p) {
  const result = await p.evaluate(
    ({ local, start, duration, flights, fareLanes, gateS, plazaS, run, north, south, radius }) => {
      const { walk, camera, world, train } = station
      const set = (x, s, lower = false, mezz = false) => {
        walk.home()
        walk.setCamera({ x, s, yaw: 0, pitch: 0, lower, mezz })
      }
      const move = (code, seconds) => {
        if (code) window.dispatchEvent(new KeyboardEvent('keydown', { code }))
        for (let n = 0; n < seconds * 60; n++) walk.tick(1 / 60)
        if (code) window.dispatchEvent(new KeyboardEvent('keyup', { code }))
        for (let n = 0; n < 37; n++) walk.tick(1 / 60)
        return { ...walk.pose, y: camera.position.y }
      }
      const all = [],
        lifts = []
      for (const well of flights) {
        const { x, s, dir, lower, escalator } = well
        for (const travel of [1, -1]) {
          const up = travel < 0
          const lane = x + (escalator ? -dir * travel * 0.732 : 0.637)
          const origin = s + dir * (up ? run + 0.497 : -0.497)
          const where = lower ? (up ? 'lower' : 'mezz') : up ? 'mezz' : 'deck'
          set(lane, origin, where === 'lower', where === 'mezz')
          const key = dir * travel > 0 ? 'KeyW' : 'KeyS'
          let at
          if (escalator) {
            move(key, 0.86)
            at = move(null, 16.84)
            move(key, 0.66)
          } else at = move(key, 5.56)
          all.push({ well, travel, at })
        }
      }
      // Exercise both entry sides and both directions, including a call
      // from an empty lobby and the manual return control inside the cab.
      for (const lift of station.lifts.all) {
        const { x, s } = lift
        for (const visiting of [1, 0]) {
          const entry = (x ? 1 : -1) * (visiting ? 1 : -1)
          const inKey = entry > 0 ? 'KeyS' : 'KeyW'
          const outKey = entry > 0 ? 'KeyW' : 'KeyS'
          lift.visit(1)
          set(x, s + entry * 2.587, !visiting)
          const waiting = move(null, visiting ? 1.163 : 8.23)
          const open = lift.state.open
          const inside = move(inKey, 1.864)
          const leaving = move(null, 1.53)
          // Attempt to walk through the moving doors.
          const midway = move(inKey, 2.416)
          const part = lift.state
          const arrived = move(null, 6.91)
          const dest = lift.state
          const back = move('KeyE', 0.108)
          const returned = move(null, 9.718)
          const outside = move(outKey, 2.103)
          lifts.push({
            x,
            s,
            visiting,
            entry,
            waiting,
            open,
            inside,
            leaving,
            midway,
            part,
            arrived,
            dest,
            back,
            returned,
            outside,
          })
          lift.visit(1)
        }
      }
      set(local / 2, gateS + 5.712, true)
      const plaza = [move('KeyS', 13.391), move('KeyD', 21.31), move('KeyA', 36)]
      const missed = []
      for (const side of [1, -1]) {
        const base = side > 0 ? 0 : local
        const exit = side > 0 ? north : south
        for (const offset of [-2.03, -1.13, 0, 0.95, 2.05]) {
          for (const angle of [-0.44, 0, 0.44]) {
            const q = { x: base + side * (exit - 1.31), s: plazaS + offset, lower: true }
            world.move(q, side * 4.1, angle)
            if (!q.lower || side * (q.x - base) > exit - 0.071 - radius + 0.0001) missed.push(q)
          }
        }
      }
      set(local - 4.848, plazaS, true)
      const cafe = [move('KeyW', 8.91), move('KeyS', 7.1)]
      set(local / 2 - 2.975, plazaS, true)
      const market = [move('KeyS', 9.2), move('KeyW', 7.55)]
      set(local / 2 + 2.975, plazaS, true)
      const bakery = [
        move('KeyS', 3.6),
        move('KeyA', 0.97),
        move('KeyS', 4.6),
        move('KeyW', 3.749),
        move('KeyD', 0.97),
        move('KeyW', 3.43),
      ]
      const lanes = []
      for (const { number: lane, x: cx } of fareLanes) {
        const q = { x: cx, s: gateS - 1.77, lower: true }
        world.move(q, 0, 3.54)
        const first = { ...q }
        world.move(q, 0, -3.54)
        if (
          Math.abs(first.s - gateS - 1.77) > 0.001 ||
          Math.abs(first.x - cx) > 0.001 ||
          Math.abs(q.s - gateS + 1.77) > 0.001
        )
          lanes.push([lane, first, q])
      }
      const lockers = []
      for (const x of [2.69, 4.842, 6.72]) {
        set(x, plazaS + 0.78, true)
        lockers.push(move('KeyW', 3.42))
      }
      set(-3.01, 25)
      train.reset(20)
      const aboard = move('KeyA', 2.17)
      for (let f = 0; f < 1800; f++) train.tick(1 / 60, walk.pose.aboard)
      const states = train.states.map((s) => ({ t: s.t, doors: s.doors, gates: s.gates }))
      const nextCar = move('KeyW', 14.4)
      const outside = move('KeyD', 2.3)
      train.tick(15)
      const gone = train.states[0].speed
      const blocked = []
      let visited = 0
      for (const line of train.states.map((s) => s.line)) {
        const id = line.platform
        train.reset(line.runs[0].start + 22)
        for (const [i, { s }] of line.doors.entries()) {
          visited++
          const u = { s, x: line.x + line.face * 2.72 }
          world.move(u, -line.face * 2.72, 0, train.states)
          if (Math.abs(u.x - line.x) > 0.03 || u.aboard !== id) blocked.push([id, i, 'in', s, u])
          world.move(u, line.face * 2.72, 0, train.states)
          if (u.aboard || Math.abs(u.x - line.x - line.face * 2.72) > 0.03) blocked.push([id, i, 'out', s, u])
        }
      }
      // Replay the guided walk through actual collisions at 60 Hz.
      let prev = station.transferPose(0),
        actual = { ...prev }
      const hits = []
      train.reset(start)
      for (let i = 1; i <= Math.ceil(duration * 60); i++) {
        const b = station.transferPose(i / 60)
        world.move(actual, b.x - prev.x, b.s - prev.s, train.states)
        if (
          Math.hypot(actual.x - b.x, actual.s - b.s) > 0.0001 ||
          !!actual.lower !== !!b.lower ||
          !!actual.mezz !== !!b.mezz ||
          actual.aboard !== b.aboard
        )
          hits.push(i)
        train.tick(1 / 60, b.aboard)
        prev = b
      }
      walk.home()
      return {
        all,
        visited,
        lifts,
        plaza,
        cafe,
        market,
        bakery,
        missed,
        lockers,
        lanes,
        aboard,
        states,
        nextCar,
        outside,
        gone,
        blocked,
        hits,
        actual,
      }
    },
    {
      local: LOCAL,
      start: TRANSFER_START,
      duration: TRANSFER_DURATION,
      flights,
      fareLanes,
      gateS: GATE_LINE,
      plazaS: PLAZA,
      run: RUN,
      north: NORTH_END,
      south: SOUTH_END,
      radius: RADIUS,
    },
  )
  const deck = (q) => Math.abs(q.y - EYE) < 0.006 && !q.lower && q.liftY == null
  const lower = (q) => Math.abs(q.y - (EYE - DEPTH)) < 0.006 && q.lower && q.liftY == null
  const mid = (q) => Math.abs(q.y - (EYE - MID)) < 0.022 && q.mezz && !q.lower
  assert.equal(result.all.length, 12)
  for (const { well, travel, at } of result.all) {
    const test = well.lower ? (travel > 0 ? lower : mid) : travel > 0 ? mid : deck
    assert.ok(test(at), JSON.stringify({ well, travel, at }))
  }
  assert.equal(result.lifts.length, 4)
  for (const lift of result.lifts) {
    const there = lift.visiting ? lower : deck,
      back = lift.visiting ? deck : lower
    const info = JSON.stringify(lift)
    assert.equal(lift.open, 1, info)
    assert.ok(Math.abs(lift.inside.s - lift.s) < 0.18 && back(lift.inside), info)
    assert.ok(
      lift.leaving.liftY != null && lift.midway.liftY < -0.3 && lift.midway.liftY > -0.97 * DEPTH,
      info,
    )
    assert.ok(lift.part.riding && !lift.part.open && Math.abs(lift.midway.s - lift.s) < 0.493, info)
    assert.ok(there(lift.arrived) && lift.dest.open === 1 && lift.dest.level !== lift.visiting, info)
    assert.ok(lift.back.liftY != null && back(lift.returned) && back(lift.outside), info)
    assert.ok((lift.outside.s - lift.s) * lift.entry > 2.1, info)
  }
  assert.equal(result.visited, 168)
  assert.ok(result.plaza.every(lower), JSON.stringify(result.plaza))
  const stop = 0.071 + RADIUS
  assert.ok(
    Math.abs(result.plaza[1].x - (NORTH_END - stop)) < 0.002 &&
      Math.abs(result.plaza[2].x - (LOCAL - SOUTH_END + stop)) < 0.002,
    'Folding gates stop movement at both exit thresholds ' + JSON.stringify(result.plaza),
  )
  assert.deepEqual(result.lanes, [], 'Each fare lane remains clear in both directions')
  assert.ok(
    result.lockers.every((q) => Math.abs(q.s - 5.37) < 0.01),
    JSON.stringify(result.lockers),
  )
  assert.deepEqual(result.missed, [], 'An oblique path escaped the exit gate')
  for (const path of [result.cafe, result.market, result.bakery]) {
    assert.ok(path.every(lower) && Math.abs(path.at(-1).s - PLAZA) < 0.68, JSON.stringify(path))
  }
  assert.ok(
    Math.abs(result.cafe[0].s - 12.266) < 0.05 &&
      Math.abs(result.market[0].s + 8.535) < 0.05 &&
      Math.abs(result.bakery[2].s + 8.153) < 0.05,
    JSON.stringify([result.cafe, result.market, result.bakery]),
  )
  assert.ok(result.aboard.aboard === 3 && result.states[0].gates === 1 && result.states[0].doors === 1)
  assert.ok(result.states[1].t > 18.9 && result.nextCar.aboard === 3 && result.nextCar.s > 44.9)
  assert.ok(!result.outside.aboard && result.gone > 0)
  assert.deepEqual(result.blocked, [])
  assert.deepEqual(result.hits.slice(0, 4), [])
  assert.equal(result.actual.aboard, 2)
  await p.keyboard.press('g')
  await p.waitForFunction(() => station.walk.guiding)
  await p.keyboard.press('g')
  assert.equal(await p.evaluate(() => station.walk.touring), false)
  await p.keyboard.press('r')
  console.log(
    'All six flights, four round trips by lift, eight lanes, 30 exit approaches, three shops, guided route, 168 doorways and hold while aboard passed',
  )
}

async function telescopingPanels(p) {
  const states = await p.evaluate(() => {
    const result = []
    for (const lift of station.lifts.all) {
      const root = station.scene.getObjectByName(lift.x ? 'Local elevator' : 'Rapid elevator')
      const sets = root.getObjectsByProperty('name', 'Closed doors')
      for (const level of [0, 1]) {
        for (const open of [false, true]) {
          lift.visit(level, open)
          const openings = []
          for (const closed of sets) {
            const moving = closed.parent.children.filter((o) => o.name.endsWith('glazed leaf') && o.visible)
            if (closed.visible && !moving.length) continue
            if (closed.visible || moving.length !== 4) throw new Error('Duplicate or missing lift door')
            const gap = Math.min(
              ...moving.flatMap((leaf) =>
                leaf.children
                  .filter((m) => m.isMesh)
                  .map((m) => {
                    const g = m.geometry
                    if (!g.boundingBox) g.computeBoundingBox()
                    const edge = leaf.position.x > 0 ? g.boundingBox.min.x : g.boundingBox.max.x
                    return Math.abs(leaf.position.x + edge)
                  }),
              ),
            )
            openings.push(2 * gap)
          }
          result.push({ count: sets.length, open, openings })
        }
      }
      lift.visit(1)
    }
    return result
  })
  assert.equal(states.length, 8)
  for (const { count, open, openings } of states) {
    assert.equal(count, 4)
    assert.equal(openings.length, open ? 2 : 0)
    for (const width of openings) assert.ok(width > 1.18 && width < 1.23, 'Doorway width ' + width)
  }
  console.log('Both lifts switch between closed panels and clear 1.2 m openings on each level')
}

async function shaftClearance(p) {
  // Ride tests check movement. These probes also catch beams or smaller
  // ceiling fittings which can pass right through a moving cabin.
  const hits = await p.evaluate((depth) => {
    const { scene, raycaster: ray, lifts } = station
    const found = new Set()
    ray.layers.enableAll()
    for (const lift of lifts.all) {
      lift.visit(1)
      const { x, s } = lift
      station.view({ x, s, liftY: -depth / 2, yaw: 0, pitch: 0 })
      scene.updateMatrixWorld(true)
      ray.near = 0
      ray.far = depth - 0.36
      ray.ray.direction.set(0, 1, 0)
      for (const a of [-0.65, 0.03, 0.65])
        for (const b of [-0.61, 0.033, 0.49, 0.639]) {
          ray.ray.origin.set(x + a, -depth + 0.11, -s + b)
          for (const { object, point } of ray.intersectObject(scene, true)) {
            found.add([x, object.parent.name, point.y.toFixed(3)].join(' '))
          }
        }
    }
    ray.far = Infinity
    return [...found]
  }, DEPTH)
  assert.deepEqual(hits, [], 'Station geometry inside either lift shaft')
  await p.keyboard.press('r')
  console.log('Both lift shafts clear of fixed geometry')
}

// Cast short probes against the actual batched geometry. A second hit at
// the same depth can alternate with the first when the player moves.
async function contacts(p) {
  const result = await p.evaluate(
    ({ flights, run, mid }) => {
      const { view, raycaster: ray, scene, world } = station
      view(station.views.umbrella)
      scene.updateMatrixWorld(true)
      ray.layers.enableAll()
      const firstHit = (name) =>
        ray.intersectObject(scene.getObjectByName(name)).find((hit) => !hit.object.material.transparent).point

      // Compare the actual tessellated hook and foot against the column and deck.
      const box = world.solids.find((b) => b.name === 'umbrella')
      const s = (box.near + box.far) / 2
      let hook = Infinity,
        touch,
        tip = Infinity,
        end = 0
      for (const mesh of scene.getObjectByName('Seating, stairs and personal effects').children) {
        if (mesh.material.transparent) continue
        const v = mesh.geometry.attributes.position
        for (let i = 0; i < v.count; i++) {
          if (Math.abs(s + v.getZ(i)) > 0.075 || v.getY(i) > 1) continue
          const x = v.getX(i)
          if (x < hook) {
            hook = x
            touch = v.getY(i)
          }
          end = Math.max(end, x)
          tip = Math.min(tip, v.getY(i))
        }
      }
      ray.far = 0.6
      ray.ray.origin.set(0.72, touch, -s)
      ray.ray.direction.set(-1, 0, 0)
      const wall = firstHit('Canopy and structure').x
      ray.ray.origin.set(end, 0.1, -s)
      ray.ray.direction.set(0, -1, 0)
      const floor = firstHit('Slab and boarding lines').y

      // A trim face flush with the stair wall flickers when walking past.
      view(station.views.transfer)
      scene.updateMatrixWorld(true)
      const offsets = []
      for (const { x, s, half, lower, dir } of flights) {
        for (const side of [-1, 1]) {
          const face = (h) => {
            ray.ray.origin.set(
              x + side * (half + 0.182),
              -(lower ? 2 : 1) * mid + h,
              -s - dir * (run - 0.188),
            )
            ray.ray.direction.set(-side, 0, 0)
            return firstHit('階段 · station stairs').x
          }
          offsets.push((face(0.074) - face(0.212)) * side)
        }
      }
      ray.far = Infinity
      const posts = [world.solids, world.bridge, world.hall].map(
        (list) => list.filter((b) => b.name === 'handrail post').length,
      )
      return {
        hookGap: hook - wall,
        tipGap: tip - floor,
        contactY: touch,
        clearance: box.right - end,
        offsets,
        posts,
      }
    },
    { flights, run: RUN, mid: MID },
  )
  const info = JSON.stringify(result)
  assert.ok(result.contactY > 0.8 && result.contactY < 0.9, info)
  assert.ok(Math.abs(result.hookGap) < 0.0001 && Math.abs(result.tipGap) < 0.0001, info)
  assert.ok(result.clearance > -0.0001 && result.clearance < 0.01, info)
  assert.ok(result.offsets.length === 12 && result.offsets.every((d) => d > 0.021 && d < 0.023), info)
  assert.deepEqual(result.posts, [4, 7, 3])
  await p.keyboard.press('r')
  console.log('Checked hook and foot contact, handrail posts and all twelve stair corners')
}

async function surfaces(p) {
  const result = await p.evaluate(
    ({ local, depth }) => {
      const { camera, scene, raycaster: ray, view, world } = station
      ray.layers.enableAll()
      function depths(group, x, y, s, dx, dy, distance) {
        ray.ray.origin.set(x, y, -s)
        ray.ray.direction.set(dx, dy, 0)
        ray.far = distance
        return ray.intersectObjects(scene.getObjectsByProperty('name', group)).map((hit) => hit.distance)
      }
      view(station.views.carriage, 21)
      scene.updateMatrixWorld(true)
      const doors = [24.653, 25.347].map((s) =>
        depths('Platform 3 · cars', -7, 1.044, s + 0.037, -1, 0, 0.43),
      )
      view(station.views.stairs, 39)
      const decks = [
        [-1.76, 23.98],
        [-17.27, 54.656],
        [1.205, 29.674],
      ].map(([x, s]) =>
        ['Slab and boarding lines', '階段 · station stairs']
          .flatMap((name) => depths(name, x, 0.25, s, 0, -1, 0.33))
          .sort((a, b) => a - b),
      )
      view(station.views.office)
      const office = world.hall.find((o) => o.name === 'ticket office')
      const map = (s) => depths('Station concourse · 1F', local + 2.2, 1.62 - depth, s, -1, 0, 0.35)
      const atClearance = map(office.far + 0.08)
      const atMap = map(office.far + 0.34)
      // Probe outward-facing panes and the recessed backing on the
      // surveyed buildings, independent of the orientation of each facade.
      view(station.views.hotel, 0)
      const block = scene.getObjectByName('Measured street fronts')
      const panes = []
      for (const mesh of block.children) {
        if (mesh.material.userData.windowLight == null || panes.length >= 24) continue
        const { position: v, normal: n } = mesh.geometry.attributes
        const index = mesh.geometry.index.array
        const point = ray.ray.origin.clone()
        for (let i = 0; i < index.length && panes.length < 24; i += 48) {
          const start = index[i]
          ray.ray.origin.set(0, 0, 0)
          for (let j = 0; j < 3; j++)
            ray.ray.origin.addScaledVector(point.fromBufferAttribute(v, index[i + j]), 1 / 3)
          ray.ray.direction.fromBufferAttribute(n, start).normalize()
          ray.ray.origin.addScaledVector(ray.ray.direction, 0.03)
          ray.ray.direction.negate()
          // 30 mm in front of the glass plus a 73.5 mm reveal.
          ray.far = 0.118
          const hits = ray.intersectObject(block)
          if (hits.length >= 2 && hits[0].object === mesh)
            panes.push(hits.slice(0, 2).map((hit) => hit.distance))
        }
      }
      ray.far = Infinity
      return {
        doors,
        decks,
        atClearance,
        atMap,
        panes,
        reversed: camera.reversedDepth,
        logarithmic: station.display.renderer.logarithmicDepthBuffer,
      }
    },
    { local: LOCAL, depth: DEPTH },
  )
  assert.ok(result.reversed || result.logarithmic)
  for (const hits of result.doors) assert.ok(hits[1] - hits[0] > 0.009, JSON.stringify(hits))
  for (const hits of result.decks) {
    assert.ok(
      Math.abs(hits[0] - 0.25) < 0.0001 && (hits.length === 1 || hits[1] > 0.27),
      JSON.stringify(hits),
    )
  }
  assert.ok(!result.atClearance.length && result.atMap.length, JSON.stringify(result))
  assert.equal(result.panes.length, 24)
  for (const hits of result.panes) assert.ok(hits[1] - hits[0] > 0.01, JSON.stringify(hits))
  await p.keyboard.press('r')
  console.log('Checked train seals, deck seams, ticket office clearance and facade depth')
}

async function buses(p) {
  const results = await p.evaluate(
    ({ routes: lines, FLEET, plaza }) => {
      const { sky, scene, view } = station
      const saved = [sky.elapsed, sky.minute]
      const samples = []
      for (const line of lines) {
        const north = line.side > 0
        const group = north ? 'North' : 'South'
        const pose = {
          x: north ? 19.426 : -27.143,
          s: plaza,
          lower: true,
          yaw: (-line.side * Math.PI) / 2,
          pitch: -0.1,
        }
        function at(through, t, slot = 0) {
          sky.frame(t, 1260)
          view(pose, 21)
          const target = scene.getObjectsByProperty('name', group + (through ? ' inbound' : ' curbside'))[
            slot
          ]
          return {
            x: target.position.x,
            s: -target.position.z,
            visible: target.visible && target.parent.visible,
            wheel: target.getObjectByName('Rear axle').rotation.z,
            entry: target.getObjectByName('Front L').rotation.y,
            exit: target.getObjectByName('Exit R').position.x,
          }
        }
        const arrival = line.first + line.headway * FLEET
        samples.push([
          at(false, arrival - 2.5),
          at(false, arrival + 3),
          at(false, arrival + 10),
          at(true, line.pass - 1),
          at(true, line.pass + 1),
          at(false, arrival - line.headway + 3, FLEET - 1),
        ])
      }
      sky.frame(...saved)
      return samples
    },
    { routes, FLEET, plaza: PLAZA },
  )
  for (const [i, [before, atStop, after, inbound, outbound, repeat]] of results.entries()) {
    const { side, stop } = routes[i]
    assert.ok([before, atStop, after, inbound, outbound].every((o) => o.visible))
    assert.ok(side * (atStop.s - before.s) > 2 && side * (after.s - atStop.s) > 2)
    assert.ok(Math.abs(atStop.s - stop) < 1e-6)
    assert.ok(before.wheel < atStop.wheel && atStop.wheel < after.wheel)
    assert.equal(before.entry + after.entry, 0)
    assert.ok(atStop.entry > 1 && atStop.exit - before.exit > 0.5)
    assert.ok(side * (outbound.s - inbound.s) < -12 && !inbound.entry)
    assert.deepEqual(repeat, atStop)
  }
  await p.keyboard.press('r')
  console.log('Curb stops, rotating axles, folding entry, sliding exit and passing buses at both exits')
}

async function daylight(p, touch = false) {
  if (touch) await p.locator('#time').tap()
  else await p.keyboard.press('l')
  await p.locator('#settings').waitFor({ state: 'visible' })
  const press = async (selector) => (touch ? p.locator(selector).tap() : p.locator(selector).click())
  assert.equal(await p.locator('#speed').inputValue(), '3')
  const cycle = await p.evaluate(() => {
    const { sky } = station
    const { minute, elapsed } = sky
    sky.tick(20)
    const advance = sky.minute - minute
    sky.tick(8 * 3600 - 20)
    const drift = sky.minute - minute
    sky.frame(elapsed, minute)
    return [advance, drift]
  })
  assert.ok(Math.abs(cycle[0] - 1) < 1e-8 && Math.abs(cycle[1]) < 1e-8, JSON.stringify(cycle))
  await press('#pause')
  await press('[data-minute="1320"]')
  const night = await p.evaluate(() => [
    station.sky.speed,
    station.sky.minute,
    station.sky.night.value,
    station.display.lights.sun.intensity,
  ])
  assert.deepEqual(night, [0, 1320, 1, 0])
  await press('[data-minute="720"]')
  assert.ok(await p.evaluate(() => station.sky.minute === 720 && station.display.lights.sun.intensity > 8))
  await p.locator('#minute').press('ArrowLeft')
  assert.equal(await p.evaluate(() => station.sky.minute), 719)
  const v = await p.evaluate(() => {
    const volume = document.getElementById('volume')
    const panel = document.getElementById('settings').getBoundingClientRect()
    volume.value = '59'
    volume.dispatchEvent(new Event('input'))
    return [station.sound.volume, panel.left >= 0, panel.bottom <= innerHeight]
  })
  assert.deepEqual(v, [0.59, true, true])
  await p.locator('#speed').selectOption('600')
  await p.waitForFunction(() => station.sky.speed === 600 && station.sky.minute > 720)
  await press('#openingLight')
  assert.ok(await p.evaluate(() => station.sky.speed === 3 && Math.abs(station.sky.minute - 1047) < 1))
  assert.equal(await p.locator('#speed').inputValue(), '3')
  if (touch) await press('#closeSettings')
  else await p.keyboard.press('Escape')
  await p.locator('#settings').waitFor({ state: 'hidden' })
  console.log('Clock, presets, pause, speed and volume passed')
}

async function presets(p) {
  for (const quality of ['balanced', 'low', 'high', 'balanced', 'low', 'high']) {
    await p.keyboard.press('q')
    await p.waitForFunction((q) => station.display.quality === q, quality)
    await p.waitForTimeout(195)
    assert.ok(await p.evaluate(() => station.display.renderer.info.render.triangles > 10000))
  }
  console.log('Two full quality cycles passed')
}

async function touch(p) {
  assert.equal(await p.evaluate(() => station.display.renderer.backend.isWebGLBackend), true)
  await p.locator('#joystick').waitFor({ state: 'visible' })
  const joy = await p.locator('#joystick').boundingBox()
  const session = await p.context().newCDPSession(p)
  const emit = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  const move = { x: joy.x + joy.width / 2, y: joy.y + joy.height / 2, id: 1 }
  const view = { x: 299, y: 376, id: 2 }
  await emit('touchStart', [move])
  await emit('touchStart', [move, view])
  await emit('touchMove', [
    { ...move, y: move.y - 48 },
    { ...view, x: 225, y: 413 },
  ])
  await p.waitForTimeout(710)
  await emit('touchEnd', [])
  const a = await pose(p)
  assert.ok(a.s - SPAWN.s > 0.35 && a.yaw > 0.22 && a.pitch < -0.1, JSON.stringify(a))
  await p.waitForTimeout(475)
  const b = await pose(p)
  assert.ok(b.s - a.s < 0.24)
  await p.waitForFunction(() => station.sound.state.ready && station.sound.state.enabled)
  await p.locator('#sound').tap()
  assert.equal(await p.evaluate(() => station.sound.state.enabled), false)
  await p.locator('#sound').tap()
  await p.locator('#next').tap()
  await p.waitForFunction(() => station.sound.state.voices?.includes('3depart3'))
  await p.setViewportSize({ width: 844, height: 390 })
  await p.waitForFunction(() => station.camera.aspect > 2)
  await p.locator('#tour').tap()
  await p.waitForFunction(() => station.walk.touring)
  await p.touchscreen.tap(411, 201)
  await p.waitForFunction(() => !station.walk.touring)
  console.log('Simultaneous movement and look, release, rotation and tour tap passed')
}

async function mapGuide(p, mobile = false) {
  const press = (key) => (mobile ? p.locator('#' + key).tap() : p.locator('#' + key).click())
  for (const [id, label] of [
    ['platform-room', '2F · Platforms 3 & 4'],
    ['transfer', 'M2F · Transfer'],
    ['gates', '1F · Concourse'],
    ['local', '2F · Platforms 1 & 2'],
    ['carriage', 'Train · Platform 3'],
  ]) {
    await p.evaluate((id) => station.view(station.views[id]), id)
    if (mobile) await press('plan')
    else await p.keyboard.press('p')
    await p.waitForFunction(
      (label) =>
        document.getElementById('guide').open && document.getElementById('here').textContent === label,
      label,
      { timeout: 4500 },
    )
    const base = await p.locator('#planPaper').boundingBox()
    if (mobile) await press('zoomIn')
    else await p.keyboard.press('=')
    const zoom = await p.locator('#planPaper').boundingBox()
    assert.ok(zoom.width > base.width)
    await press('centrePlan')
    const { fit, inView } = await p.evaluate(() => {
      const rect = (id) => document.getElementById(id).getBoundingClientRect()
      const area = rect('planScroll'),
        pin = rect('where'),
        dialog = rect('guide')
      const x = (pin.left + pin.right) / 2,
        y = (pin.top + pin.bottom) / 2
      return {
        fit:
          dialog.left >= -1 &&
          dialog.right <= innerWidth + 1 &&
          dialog.top >= -1 &&
          dialog.bottom <= innerHeight + 1,
        inView: x > area.left && x < area.right && y > area.top && y < area.bottom,
      }
    })
    assert.ok(fit && inView, 'Guide @ ' + id + ' ' + JSON.stringify({ fit, inView }))
    if (mobile) await press('closePlan')
    else await p.keyboard.press('Escape')
    await p.locator('#guide').waitFor({ state: 'hidden' })
    if (mobile && id === 'transfer') await p.setViewportSize({ width: 390, height: 844 })
  }
  console.log(
    'Three map levels, heading pin, zoom, centring and dismissal passed',
    mobile ? 'on touch' : 'on desktop',
  )
}

async function tour(p) {
  const result = await p.evaluate(async () => {
    const frames = []
    const start = performance.now()
    station.walk.toggleTour(true)
    let last = start
    while (station.walk.touring) {
      const t = await new Promise((r) => requestAnimationFrame(r))
      frames.push(t - last)
      last = t
      if (t - start > 32000) throw new Error('Tour timed out')
    }
    frames.sort((a, b) => a - b)
    return {
      ms: last - start,
      frames: frames.length,
      fps: (frames.length * 1000) / (last - start),
      p95: frames[Math.floor(frames.length * 0.95)],
      end: station.walk.pose,
    }
  })
  console.log('Full tour', result)
  assert.ok(Math.abs(result.ms - DURATION * 1000) < 900)
  assert.deepEqual(result.end, tourPose(DURATION))
}

async function fourBoards(p) {
  const panels = await p.evaluate(() => {
    const displays = new Map()
    station.scene.traverse((mesh) => {
      const m = mesh.material
      if (m && /^(Departure display|Platform matrix) [1-4]$/.test(m.name)) displays.set(m.name, m.map)
    })
    const capture = (t) => {
      station.view(station.views.hall, t)
      return Object.fromEntries(
        [...displays].map(([name, map]) => {
          const img = map.image
          const c = img.getContext('2d')
          const { data } = c.getImageData(0, img.height * 0.31, img.width, img.height * 0.62)
          let n = 0,
            signature = 1
          for (let i = 0; i < data.length; i += 36) {
            if (data[i] > 130 && data[i + 1] > 47 && data[i + 2] < 161) n++
            signature = Math.imul(signature ^ data[i], 16777619)
          }
          return [name, [n, signature]]
        }),
      )
    }
    return [capture(0), capture(23), capture(41), capture(67)]
  })
  for (let platform = 1; platform <= 4; platform++) {
    for (const name of ['Departure display ' + platform, 'Platform matrix ' + platform]) {
      for (const frame of panels) assert.ok(frame[name]?.[0] > 50, name + ' dark or missing')
      assert.ok(new Set(panels.map((frame) => frame[name][1])).size > 1, name + ' stopped updating')
    }
  }
  await p.keyboard.press('r')
  console.log('All four concourse boards and four platform matrices show and update their service')
}

async function runSuite() {
  const p = await open({ viewport: { width: 1920, height: 1080 } }, 'quality=high')
  await walking(p)
  await walkingCadence(p)
  await trains(p)
  await fourBoards(p)
  await shopDoors(p)
  await transferAndBoard(p)
  await surfaces(p)
  await telescopingPanels(p)
  await shaftClearance(p)
  await contacts(p)
  await buses(p)
  await sweptBuses(p)
  await daylight(p)
  await presets(p)
  if (!process.argv.includes('--quick')) await tour(p)
  await mapGuide(p)
  await p.close()
  const phone = await open(
    {
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
    },
    'webgl',
  )
  await touch(phone)
  await daylight(phone, true)
  await mapGuide(phone, true)
  await phone.close()
  if (!process.argv.includes('--quick')) {
    await desktopFallback()
    await listeningView()
  }
}

try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true })
  if (process.argv.includes('--depth')) await checkDepth(open)
  else await runSuite()
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.error(errors.slice(0, 3))
  await browser?.close()
  await server?.close()
}
