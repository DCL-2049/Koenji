import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js'
import {
  SPAWN,
  EYE,
  DURATION,
  clamp,
  floorFor,
  tourPose,
  islandAt,
  transferPose,
  TRANSFER_START,
  TRANSFER_DURATION,
} from './walk.js'
import { BELT_SPEED, onBelt } from './walk.js'
import { mapDialog } from './mapDialog.js'
import { settings } from './settings.js'
import { qualities } from './light.js'

export function controls(canvas, camera, world, display, train, sound, lifts, sky) {
  const el = (id) => document.getElementById(id)
  const ui = document.body.classList
  const stick = el('joystick')
  const lock = new PointerLockControls(camera, canvas)
  lock.pointerSpeed = 0.83
  lock.minPolarAngle = 0.1
  lock.maxPolarAngle = Math.PI - 0.1
  camera.rotation.order = 'YXZ'
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const pressed = new Set()
  let player = { ...SPAWN },
    vx = 0,
    vs = 0,
    step = 0,
    amplitude = 0
  let drag,
    joy,
    strafe = 0,
    forward = 0,
    elapsed = null,
    touch = matchMedia('(pointer: coarse)').matches
  let guiding = false,
    startedAt = 0
  let hideTimer,
    noticeTimer,
    hintTimer,
    retryAfter = 0
  const left = () => pressed.has('KeyA') || pressed.has('ArrowLeft')
  const right = () => pressed.has('KeyD') || pressed.has('ArrowRight')
  const up = () => pressed.has('KeyW') || pressed.has('ArrowUp')
  const down = () => pressed.has('KeyS') || pressed.has('ArrowDown')

  function setCamera(p, bob = 0) {
    player = { ...p }
    camera.position.set(p.x, floorFor(p) + EYE + bob, -p.s)
    camera.rotation.set(p.pitch, p.yaw, 0, 'YXZ')
  }
  function hint(waiting) {
    ui.toggle('waiting', waiting)
    ui.toggle('touch', touch)
    el('hint').classList.remove('faded')
    el('hint').textContent = waiting
      ? touch
        ? 'Tap for the Platform 3 departure'
        : 'Click for the Platform 3 departure · M sound'
      : touch
        ? 'Joystick to move · Drag to look'
        : 'Click to walk · WASD · Shift to run · P map · G transfer · L time · M sound'
    clearTimeout(hintTimer)
    if (!waiting)
      hintTimer = setTimeout(() => {
        el('hint').classList.add('faded')
      }, 4800)
  }
  function notice(msg) {
    el('notice').textContent = msg
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => {
      el('notice').textContent = ''
    }, 1600)
  }
  function reveal(ms = 2400) {
    ui.remove('quiet')
    clearTimeout(hideTimer)
    hideTimer = setTimeout(() => {
      if (!ui.contains('waiting') && (!el('tools').matches(':hover') || touch)) ui.add('quiet')
    }, ms)
  }
  function stop() {
    pressed.clear()
    drag = joy = null
    strafe = forward = vx = vs = amplitude = 0
    stick.firstElementChild.style.transform = ''
  }
  function preparePanel() {
    stop()
    if (elapsed !== null) toggleTour(false)
    if (lock.isLocked) lock.unlock()
    reveal()
  }
  const panel = settings(sky, sound, preparePanel, reveal)
  const guideMap = mapDialog(preparePanel, reveal, () => player)
  function toggleTour(start, guide = false) {
    start ??= elapsed === null || guide !== guiding
    stop()
    guiding = start && guide
    elapsed = start ? 0 : null
    lock.enabled = !start
    ui.toggle('film', start)
    ui.toggle('guided', guiding)
    for (const [name, active, label, key] of [
      ['tour', start && !guiding, 'Cinematic walk', 'C'],
      ['transfer', guiding, 'Guided platform transfer', 'G'],
    ]) {
      const item = el(name)
      item.title = (active ? 'Stop ' : '') + label + ' (' + key + ')'
      item.setAttribute('aria-label', item.title)
      item.setAttribute('aria-pressed', String(active))
    }
    el('hint').textContent = ''
    if (start) {
      startedAt = performance.now()
      train.reset(guiding ? TRANSFER_START : 0)
      setCamera(guiding ? transferPose(0) : tourPose(0))
      clearTimeout(hideTimer)
      ui.add('quiet')
    } else if (!lock.isLocked) reveal()
  }
  function home() {
    toggleTour(false)
    setCamera(SPAWN)
    train.reset()
  }
  function next() {
    if (elapsed !== null) toggleTour(false)
    if (player.aboard) return notice('Step back onto the platform to depart')
    const { line, run, departing } = train.next(!!islandAt(player.x))
    const info = run.express ? 'Passing through' : departing ? 'Departing' : 'Arriving'
    notice('Platform ' + line.platform + ' · ' + info + ' · ' + run.destination[1])
  }
  function audio() {
    notice(sound.toggle() ? 'Sound on' : 'Sound off')
  }
  function showQuality() {
    const name = { high: 'High', balanced: 'Balanced', low: 'Low' }[display.quality]
    el('quality').querySelector('span').textContent = name
    el('quality').setAttribute('aria-label', 'Quality ' + name + '. Change quality')
    return name
  }
  function quality() {
    const next = qualities[(qualities.indexOf(display.quality) + 1) % qualities.length]
    display.change(next)
    const name = showQuality()
    notice(name + ' quality')
    try {
      localStorage.setItem('koenji.quality', next)
    } catch {
      /* private browsing */
    }
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      notice('Fullscreen unavailable')
    }
  }
  for (const [id, fn] of Object.entries({
    home,
    tour: () => toggleTour(),
    transfer: () => toggleTour(undefined, true),
    next,
    sound: audio,
    quality,
    fullscreen,
  })) {
    el(id).onclick = () => {
      el(id).blur()
      if (['tour', 'transfer', 'home', 'next'].includes(id)) sound.unlock()
      fn()
    }
  }
  if (!document.fullscreenEnabled) el('fullscreen').remove()
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (guideMap.key(e) || panel.key(e)) return
    const code = e.code
    if (code.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    if (code === 'KeyM') return audio()
    if (
      code.startsWith('Arrow') ||
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyT', 'KeyC', 'KeyG'].includes(code)
    )
      sound.unlock()
    if (code === 'KeyE' && elapsed === null && lifts.request(player)) {
      sound.unlock()
      return
    }
    if (code === 'KeyT') return next()
    if (code === 'KeyC') return toggleTour()
    if (code === 'KeyG') return toggleTour(undefined, true)
    if (code === 'KeyR') home()
    if (code === 'KeyQ') quality()
    if (code === 'KeyF' && document.fullscreenEnabled) fullscreen()
    if (code === 'Escape') {
      if (elapsed !== null) toggleTour(false)
      if (lock.isLocked) lock.unlock()
    }
    pressed.add(code)
    if (left() || right() || up() || down()) {
      if (elapsed !== null) {
        toggleTour(false)
        pressed.add(code)
      }
      ui.add('quiet')
    }
  }
  window.addEventListener('keydown', key)
  window.addEventListener('keyup', (e) => pressed.delete(e.code))
  window.addEventListener('blur', stop)
  document.addEventListener('visibilitychange', stop)
  lock.addEventListener('lock', () => {
    retryAfter = 0
    drag = null
    ui.add('locked', 'quiet')
    el('hint').textContent = ''
  })
  lock.addEventListener('unlock', () => {
    stop()
    ui.remove('locked')
    if (elapsed !== null) toggleTour(false)
    reveal()
  })
  function allowDragging() {
    // A click immediately after Escape can be denied by the browser.
    // Keep drag-look working and allow a later click to capture again.
    retryAfter = performance.now() + 1200
    notice('Drag to look · WASD to walk')
  }
  document.addEventListener('pointerlockerror', allowDragging)
  window.addEventListener('pointermove', (e) => {
    if (!lock.isLocked && e.pointerType === 'mouse' && !drag) reveal()
  })
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || lock.isLocked || drag) return
    sound.unlock()
    if (elapsed !== null) {
      toggleTour(false)
      return
    }
    touch = e.pointerType !== 'mouse'
    ui.toggle('touch', touch)
    ui.add('quiet')
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, travel: 0 }
    canvas.setPointerCapture(e.pointerId)
    if (!touch && performance.now() >= retryAfter && canvas.requestPointerLock) {
      try {
        // The controls handle movement and lock state. Observe the request
        // promise as well so a sandboxed iframe can fall back to dragging.
        const result = canvas.requestPointerLock()
        result?.catch(allowDragging)
      } catch {
        allowDragging()
      }
    }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId || lock.isLocked) return
    const scale = touch ? 2.1 / Math.min(innerHeight, innerWidth) : 0.0032
    camera.rotation.y -= (e.clientX - drag.x) * scale
    camera.rotation.x = clamp(camera.rotation.x - (e.clientY - drag.y) * scale, -1.47, 1.47)
    drag.travel += Math.hypot(e.clientX - drag.x, e.clientY - drag.y)
    drag.x = e.clientX
    drag.y = e.clientY
  })
  canvas.addEventListener('pointerup', (e) => {
    if (
      elapsed === null &&
      e.button === 0 &&
      (lock.isLocked || (drag?.id === e.pointerId && drag.travel < 7))
    ) {
      if (lifts.request(player)) sound.unlock()
    }
  })
  canvas.addEventListener('lostpointercapture', (e) => {
    if (e.pointerId === drag?.id) drag = null
  })
  // Some mobile browsers only grant audio activation at the end of a tap.
  for (const target of [stick, canvas]) target.addEventListener('touchend', sound.unlock, { passive: true })
  function steer(e) {
    if (e.pointerId !== joy) return
    const b = stick.getBoundingClientRect()
    const x = e.clientX - b.x - b.width / 2,
      y = e.clientY - b.y - b.height / 2
    const amount = Math.hypot(x, y),
      scale = 1 / Math.max(amount, 45)
    strafe = x * scale
    forward = -y * scale
    stick.firstElementChild.style.transform = 'translate(' + strafe * 39 + 'px,' + -forward * 39 + 'px)'
  }
  stick.addEventListener('pointerdown', (e) => {
    if (joy != null) return
    sound.unlock()
    joy = e.pointerId
    stick.setPointerCapture(joy)
    steer(e)
  })
  stick.addEventListener('pointermove', steer)
  stick.addEventListener('lostpointercapture', (e) => {
    if (joy === e.pointerId) {
      strafe = forward = 0
      joy = null
      stick.firstElementChild.style.transform = ''
    }
  })

  function tourFrame(seconds, guide = guiding) {
    const duration = guide ? TRANSFER_DURATION : DURATION
    const bob = reduceMotion ? 0 : 0.006 * Math.sin(seconds * 9) * Math.sin((Math.PI * seconds) / duration)
    setCamera(guide ? transferPose(seconds) : tourPose(seconds), bob)
  }
  function tick(dt) {
    panel.refresh()
    guideMap.update()
    if (elapsed !== null) {
      const duration = guiding ? TRANSFER_DURATION : DURATION
      elapsed = Math.min(duration, elapsed + dt)
      tourFrame(elapsed)
      if (elapsed >= duration) {
        if (guiding) notice('Platform 2 · Step out to let the train depart')
        toggleTour(false)
      }
      return true
    }
    // Preserve the same foreground time as trains and lifts. Subdivide
    // delayed frames so belt edges and thresholds still get short steps.
    const count = Math.max(1, Math.ceil(dt * 30))
    let changed = false
    for (let i = 0; i < count; i++) changed = advance(dt / count) || changed
    return changed
  }
  function advance(dt) {
    const a = Number(right()) - Number(left()) + strafe,
      b = Number(up()) - Number(down()) + forward
    const speed =
      (pressed.has('ShiftLeft') || pressed.has('ShiftRight') ? 3 : 1.4) / Math.max(1, Math.hypot(a, b))
    const response = a || b ? 9 : 14
    const blend = -Math.expm1(-dt * response)
    const yaw = camera.rotation.y
    const u = Math.sin(yaw),
      v = Math.cos(yaw)
    // Integrate the exponential acceleration over the step. Using only
    // the final velocity would make starts and stops depend on frame rate.
    const targetX = (a * v - b * u) * speed
    const targetS = (b * v + a * u) * speed
    const dvx = (targetX - vx) * blend
    const dvs = (targetS - vs) * blend
    const dx = targetX * dt - dvx / response
    const ds = targetS * dt - dvs / response
    vx += dvx
    vs += dvs
    const beforeX = player.x,
      beforeS = player.s
    const aboard = player.aboard
    const riding = onBelt(player)
    world.move(player, dx, ds + riding * BELT_SPEED * dt, train.states)
    const movingLift = lifts(dt, player, notice)
    if (!aboard && player.aboard) notice('Train waiting · Step out to depart')
    if (aboard && !player.aboard) notice('Platform ' + aboard + ' · Clear of train')
    const moved = Math.hypot(beforeX - player.x, beforeS - player.s)
    if (!riding || a || b) step += moved * 7
    amplitude += (Math.min(1.42, moved / (0.001 + dt * 1.4)) - amplitude) * blend
    const bob = reduceMotion ? 0 : Math.sin(step) * 0.014 * amplitude
    camera.position.set(player.x, floorFor(player) + EYE + bob, -player.s)
    player.yaw = yaw
    player.pitch = camera.rotation.x
    return !!(movingLift || moved > 0.00001 || amplitude > 0.005)
  }
  setCamera(SPAWN)
  showQuality()
  return {
    tick,
    setCamera,
    home,
    toggleTour,
    tourFrame,
    ready(waiting) {
      hint(waiting)
      if (!waiting) reveal(5200)
    },
    get guiding() {
      return guiding
    },
    get startedAt() {
      return startedAt
    },
    get touring() {
      return elapsed !== null
    },
    get pose() {
      return player
    },
  }
}
