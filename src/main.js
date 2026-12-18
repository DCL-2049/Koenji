import * as T from 'three/webgpu'
import { createDisplay, qualities } from './light.js'
import { packShadows } from './shadow.js'
import { surfaces } from './surface.js'
import { clearPrimitives, detailController } from './kit.js'
import { buildPlatform } from './platform.js'
import { buildGates } from './gates.js'
import { buildFurniture } from './furniture.js'
import { railway } from './railway.js'
import { cityLight } from './cityLight.js'
import { town } from './town.js'
import { buildBuses } from './buses.js'
import { buildDrinks } from './drinks.js'
import { buildTrain } from './train.js'
import { loadProbes } from './optics.js'
import { capturePlatform } from './reflections.js'
import { buildSigns } from './signs.js'
import { buildTransfers } from './transfers.js'
import { loadAlbum } from './posterArt.js'
import { loadVisibility } from './visibility.js'
import { bakeLighting } from './irradiance.js'
import { views, timetableFor } from './bookmarks.js'
import { buildLifts } from './lifts.js'
import { buildHall } from './hall.js'
import {
  ISLANDS,
  LOCAL,
  MID,
  DEPTH,
  PLAZA,
  EXIT_PLANE,
  LOWER_WELLS,
  wellsAt,
  OPENING,
  WalkSpace,
  tourPose,
  transferPose,
} from './walk.js'
import { controls } from './controls.js'
import { stationAudio, makeMix, recordings } from './audio.js'
import { services, serviceAt } from './service.js'

const query = new URLSearchParams(location.search)
const el = (id) => document.getElementById(id)
const progress = (amount) => {
  el('progress').style.width = amount + '%'
  if (query.has('debug')) performance.mark('Kōenji ' + amount + '%')
}
// Let the browser paint the loading indicator between geometry batches.
const stage = async (n) => {
  progress(n)
  await new Promise((resolve) => setTimeout(resolve, 18))
}

async function load() {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(62, innerWidth / innerHeight, 0.037, 324)
  const canvas = el('station')
  const world = new WalkSpace()
  let quality = query.get('quality')
  if (!quality) {
    try {
      quality = localStorage.getItem('koenji.quality')
    } catch {
      /* local storage disabled */
    }
  }
  if (!qualities.includes(quality)) quality = matchMedia('(pointer: coarse)').matches ? 'balanced' : 'high'
  // Canvas text is baked once, so all local type segments must be ready first.
  const fonts = Promise.all([
    loadAlbum(),
    Promise.allSettled(Array.from(document.fonts, (face) => face.load())),
  ])
  const live = query.has('noReflection') || query.has('liveProbes')
  const probes = live ? null : loadProbes(quality).catch(() => null)
  progress(15)
  const display = await createDisplay(canvas, scene, camera, quality, query.has('webgl'))
  const amount = query.has('noVisibility') ? 0 : 1
  const visibility = loadVisibility(quality, display.renderer, amount).catch(() => {})
  const surface = surfaces()
  await stage(22)
  await fonts
  const upper = new T.Group()
  upper.name = 'Platforms and tracks · 2F'
  scene.add(upper)
  const decks = ISLANDS.map((x) => buildPlatform(upper, surface, world, x))
  const signs = buildSigns(upper, surface, world, ISLANDS)
  const gates = ISLANDS.map((x) => buildGates(upper, surface, x))
  railway(upper, surface, scene)
  await stage(32)
  const train = buildTrain(
    upper,
    surface,
    (platform, open) => {
      gates[platform < 3 ? 1 : 0](platform, open)
    },
    display.lights.sun,
  )
  for (const x of ISLANDS) {
    buildDrinks(upper, surface, world, x)
    buildFurniture(upper, surface, world, x)
  }
  await stage(42)
  const treads = buildTransfers(scene, surface, world)
  const lifts = buildLifts(scene, surface, world)
  const hall = buildHall(scene, surface, world, signs.boards)
  bakeLighting(world)
  await stage(51)
  const city = town(scene, surface)
  const districtLight = cityLight(city, display.renderer, display.lights.sun, quality)
  const updateDetail = detailController(scene)
  // The rolling buses share their buffers across a lane. Keep their
  // rotating wheels and translating doors outside the static detail pass.
  const buses = buildBuses(scene, surface)
  clearPrimitives()
  const sound = stationAudio()
  const sky = display.lights.sky
  sky.lamps()
  if (query.has('hour')) sky.set(Number(query.get('hour')) * 60)
  if (query.has('paused')) sky.pause(true)
  districtLight()
  const walk = controls(canvas, camera, world, display, train, sound, lifts, sky)
  // Seen from a stair flight the entire upper station must project through
  // that flight's deck opening. Include the thickness of the platform slab
  // and a small margin to keep the rim visible even at grazing angles.
  function opening(center, { s, half, dir }, height) {
    const end = s + dir * OPENING
    const box = new T.Box3(
      new T.Vector3(center - half - 0.237, height - 0.336, -Math.max(s, end) - 0.239),
      new T.Vector3(center + half + 0.237, height + 0.128, -Math.min(s, end) + 0.239),
    )
    return { center, half, box, s, dir }
  }
  const upperOpenings = ISLANDS.flatMap((x) => wellsAt(x).map((w) => opening(x, w, 0)))
  const lowerOpenings = LOWER_WELLS.map((w) => opening(w.x, w, -MID))
  const frustum = new T.Frustum(),
    projection = new T.Matrix4()
  // Test the full width of the first row of blue piers. This includes the
  // side passages, even from directly beside the glass shopfronts.
  const streetWindows = [EXIT_PLANE, LOCAL - EXIT_PLANE].map(
    (x) =>
      new T.Box3(
        new T.Vector3(x - 0.44, -DEPTH - 0.1, -PLAZA - 4.47),
        new T.Vector3(x + 0.44, -DEPTH + 3.22, -PLAZA + 4.99),
      ),
  )
  function portals(x, y, s, lift) {
    if (y >= -0.408) return [true, false]
    camera.updateMatrixWorld()
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(projection, camera.coordinateSystem, camera.reversedDepth)
    // Continue showing each floor as long as its opening can fill even a
    // sliver of the frame. At eye height on the landing the slab soffit
    // cuts off the distant lip just over three metres beyond the stairs.
    const upstairs =
      (lift && y > -3.91) ||
      (y > -MID + 0.069 &&
        upperOpenings.some((a) => {
          const past = (s - a.s) * a.dir - OPENING
          const along = (Math.max(0, -1.901 - y) * OPENING) / 1.901
          if (past > along + 0.34 || past < -OPENING - 0.24) return false
          const reach = a.half * (1 + (2 * Math.max(0, past)) / OPENING) + 0.332
          return Math.abs(x - a.center) < reach && frustum.intersectsBox(a.box)
        }))
    const downstairs =
      y < -MID + 0.331 ||
      (lift && y < -1.41) ||
      lowerOpenings.some(
        (a) =>
          y < -0.718 &&
          s > 26.05 &&
          s < 44.22 &&
          Math.abs(x - a.center) < 9.38 &&
          frustum.intersectsBox(a.box),
      )
    return [upstairs, downstairs]
  }
  // Disable the first-person view of an occluded platform, but leave
  // the deck and canopy in the sun's depth pass. Otherwise high noon
  // can light an enclosed staircase the moment the roof leaves the view.
  const deckLayer = 1
  let streetMotion = false
  const draw = () => {
    signs.update(train.states, sky.minute, sky.rate)
    const { x, y, z } = camera.position
    const [upstairs, downstairs] = portals(x, y, -z, walk.pose.liftY != null)
    const sun = display.lights.sun
    const streets =
      upstairs ||
      x >= EXIT_PLANE ||
      x <= LOCAL - EXIT_PLANE ||
      (downstairs && y < -4.19 && streetWindows.some((window) => frustum.intersectsBox(window)))
    if (hall.visible !== downstairs || upper.userData.offstage === upstairs || streets !== city.visible)
      sun.shadow.needsUpdate = true
    sky.floor(!upstairs)
    if (upstairs) camera.layers.enable(deckLayer)
    else camera.layers.disable(deckLayer)
    upper.userData.offstage = !upstairs
    hall.visible = downstairs
    city.visible = streets
    if (streets) districtLight()
    hall.userData.shops.visible = downstairs && y < -3.681 && -z < 37.41
    if (downstairs) hall.userData.readers(camera.position)
    if (hall.userData.shops.visible) hall.userData.entries(camera.position, sky.elapsed)
    if (upstairs) for (const deck of decks) deck(-z, display.quality, x, y)
    treads(sky.elapsed, camera.position)
    const nearby = buses(sky.elapsed, camera.position, city.visible, sky.night.value)
    streetMotion = nearby && (y < -3.3 ? -z > -6 && -z < 9 : x > 2.1 || x < LOCAL - 2.1)
    if (upstairs) train.detail(camera.position, display.quality)
    updateDetail(camera.position, display.quality)
    display.draw()
  }
  await stage(61)
  signs.update(train.states, sky.minute, sky.rate)
  const backend = display.renderer.backend
  // Cover all three floors in the same precompile pass. One example of
  // each finish suffices even where hundreds of meshes share it.
  async function compilePass(fn) {
    if (!backend.parallel && !backend.isWebGPUBackend) return
    const skipped = [],
      samples = new Set(),
      disabled = []
    scene.traverseVisible((object) => {
      if (!object.isMesh || !object.frustumCulled) return
      const key = object.material.id * 2 + Number(object.receiveShadow)
      if (samples.has(key)) {
        disabled.push(object)
        object.visible = false
      } else {
        samples.add(key)
        object.frustumCulled = false
        skipped.push(object)
      }
    })
    try {
      await fn()
    } finally {
      for (const mesh of skipped) mesh.frustumCulled = true
      for (const mesh of disabled) mesh.visible = true
    }
  }
  const captures = []
  await visibility
  const baked = await probes
  if (!query.has('noReflection')) {
    if (!baked)
      await compilePass(async () => {
        const rt = new T.RenderTarget(16, 16, { type: T.HalfFloatType })
        const renderer = display.renderer
        renderer.setRenderTarget(rt)
        try {
          await renderer.compileAsync(scene, camera)
        } finally {
          renderer.setRenderTarget(null)
          rt.dispose()
        }
      })
    await stage(68)
    capturePlatform(display.renderer, scene, quality, train, sky, baked, captures)
  }
  upper.traverse((object) => {
    if (object.isMesh) object.layers.set(deckLayer)
  })
  packShadows(scene, display.lights.sun, 2)
  // Warm the actual postprocessed view in both directions under the
  // arrival screen. Without this, WebGL compiles several shader families
  // on the very first swipe, losing over a second of touch input.
  const first = { ...walk.pose }
  await stage(75)
  camera.layers.enable(deckLayer)
  await compilePass(display.compile)
  await stage(82)
  train.seek(20)
  for (const p of [
    { ...first, yaw: 1.27, pitch: -0.167 },
    { ...first, yaw: -1.94 },
    views.gates,
    views.elevator,
    views.hall,
    views.lift,
  ]) {
    walk.setCamera(p)
    draw()
  }
  train.seek(0)
  walk.setCamera(first)
  await stage(90)
  // Bookmarks only change the initial view. Reset and the tour keep the opening shot.
  const view = query.get('view')
  // The listening bookmark lets the visitor start the cue themselves.
  // A normal visit always has continuous traffic, even with audio off.
  let waiting = view === 'trains'
  if (Object.hasOwn(views, view)) {
    walk.setCamera(views[view])
    train.seek(timetableFor(view))
    if (view === 'buses') sky.frame(2.737, sky.minute)
    if (view === 'lift') lifts.all[0].visit(1, true)
    if (view === 'elevator') lifts.all[0].visit(0)
  }
  draw()
  progress(97)
  // Start the hint only when the GPU has finished compiling and drawing
  // the first frame, even on cold starts with no driver shader cache.
  if (backend.isWebGPUBackend) await backend.device.queue.onSubmittedWorkDone()
  else {
    const gl = display.renderer.getContext()
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
    gl.flush()
    while (fence && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED)
      await new Promise((resolve) => setTimeout(resolve, 12))
    if (fence) gl.deleteSync(fence)
  }
  let previous = performance.now(),
    lastDraw = 0
  const lastRotation = new T.Quaternion(),
    lastPosition = new T.Vector3()
  let lastSize = '',
    lastQuality = ''
  // Continuous camera paths sample absolute progress. Loading a pipeline
  // or switching the display cannot stretch the track or desync the cues.
  // The normal walking controller retains its separate collision timestep.
  document.addEventListener('visibilitychange', () => {
    previous = performance.now()
  })
  function frame(now) {
    // A delayed frame may have started before the C/G key was pressed.
    // Never charge that interval to the new walk or its synchronised train.
    const since = walk.touring ? Math.max(walk.startedAt, previous) : previous
    const delta = Math.max(0, (now - since) * 0.001)
    // A background tab or shader compilation stall should never make the
    // player jump across the hall. Ordinary long frames use substeps.
    const dt = walk.touring ? delta : Math.min(0.25, delta)
    previous = now
    if (document.hidden) return
    sky.tick(dt)
    const moving = walk.tick(dt)
    const traffic = !waiting && train.tick(dt, walk.pose.aboard)
    if (!waiting) sound.update(train, walk.pose, sky.elapsed)
    const size = innerWidth + 'x' + innerHeight
    if (
      moving ||
      traffic ||
      streetMotion ||
      lastSize !== size ||
      lastQuality !== display.quality ||
      !lastRotation.equals(camera.quaternion) ||
      !lastPosition.equals(camera.position) ||
      now - lastDraw > (walk.pose.lower || walk.pose.liftY != null ? 28 : 75)
    ) {
      draw()
      lastRotation.copy(camera.quaternion)
      lastPosition.copy(camera.position)
      lastDraw = now
      lastSize = size
      lastQuality = display.quality
    }
  }
  await display.renderer.setAnimationLoop(frame)
  requestAnimationFrame(() => {
    progress(100)
    el('arrival').classList.add('hide')
    walk.ready(waiting)
    if (waiting) {
      const start = (event) => {
        if (
          event.type === 'keydown' &&
          ![
            'KeyM',
            'KeyT',
            'KeyC',
            'KeyG',
            'KeyR',
            'KeyW',
            'KeyA',
            'KeyS',
            'KeyD',
            'ArrowLeft',
            'ArrowRight',
            'ArrowUp',
            'ArrowDown',
          ].includes(event.code)
        )
          return
        if (
          event.type !== 'keydown' &&
          event.target.closest('#quality,#fullscreen,#time,#settings,#plan,#guide')
        )
          return
        waiting = false
        document.body.classList.remove('waiting')
        el('hint').textContent = ''
        window.removeEventListener('pointerdown', start, true)
        window.removeEventListener('click', start, true)
        window.removeEventListener('keydown', start, true)
      }
      window.addEventListener('pointerdown', start, true)
      // Keyboard and assistive activation of a toolbar button can synthesize
      // a click with no preceding pointer event.
      window.addEventListener('click', start, true)
      window.addEventListener('keydown', start, true)
    }
    if (query.has('debug')) {
      window.station = {
        raycaster: new T.Raycaster(),
        captures,
        baked: !!baked,
        scene,
        camera,
        world,
        views,
        lifts,
        display,
        walk,
        draw,
        train,
        sky,
        tourPose,
        transferPose,
        sound,
        makeMix,
        recordings,
        traffic: (t) => services.map((line) => serviceAt(line, t)),
        view(p, time = 20) {
          const timed = typeof p === 'number'
          if (timed) sky.frame(p)
          train.reset(timed ? p : time)
          if (timed) walk.tourFrame(p, false)
          else walk.setCamera(p)
          draw()
        },
      }
    }
    document.documentElement.dataset.ready = 'yes'
  })
}
load().catch((error) => {
  console.error(error)
  const p = el('error')
  p.hidden = false
  p.textContent = 'Unable to start the 3D view. '
  if (!query.has('webgl')) {
    const link = document.createElement('a')
    link.href = '?webgl&quality=low'
    link.textContent = 'Try WebGL 2'
    p.append(link)
  } else p.append('Please enable hardware acceleration in a WebGL 2 browser.')
})
