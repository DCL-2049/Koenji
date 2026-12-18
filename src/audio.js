import { clamp, floorFor, islandAt, wellsAt, activeFlight, LOCAL, GATE_LINE, PLAZA, DEPTH } from './walk.js'
import { onBelt, BELT_SPEED } from './walk.js'
import { random } from './kit.js'
import { CHIME, LEAVE, OPEN, CLOSE, STOP, PERIOD } from './service.js'
import clips from './audio/clips.json'
import { routes, FLEET, busAt } from './road.js'

// One local audio sprite with silence between unrelated edits. Loop boundaries
// were crossfaded before encoding. No network requests or speech services.
let packed
export async function recordings(context) {
  packed ??= fetch(document.getElementById('recording').src)
    .then((r) => {
      if (!r.ok) throw new Error('Audio request failed ' + r.status)
      return r.arrayBuffer()
    })
    .catch((error) => {
      packed = undefined
      throw error
    })
  return context.decodeAudioData((await packed).slice(0))
}

const smooth = (x) => {
  const k = clamp(x, 0, 1)
  return k * k * (3 - 2 * k)
}
const between = (x, a, b) => smooth((x - a) / (b - a))

// Fade each take according to the natural attack and release of its contents.
// The short edits keep their transients. The surrounding room tone trails on.
const fades = {
  motor: [0.43, 1.75],
  rail: [1.39, 1.76],
  approach: [0.94, 1.61],
  brake: [1.23, 1.16],
  open: [0.165, 0.288],
  close: [0.205, 0.401],
  approach3: [0.367, 1.25],
  approach4: [0.328, 0.941],
  warning: [0.38, 0.456],
  welcome: [0.23, 0.877],
  depart3: [0.491, 0.389],
  depart4: [0.52, 0.85],
  closingPA: [0.056, 0.372],
  local: [0.334, 1.45],
  wayfinding: [0.64, 1.43],
}

// A short stereo impulse represents the canopy. It deliberately has no
// direct sound, so moving between buses doesn't phase the dry recording.
function reflections(ctx, output) {
  const length = Math.round(ctx.sampleRate * 0.94)
  const ir = ctx.createBuffer(2, length, ctx.sampleRate)
  const rand = random(347)
  for (let channel = 0; channel < 2; channel++) {
    const data = ir.getChannelData(channel)
    let energy = 0
    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate
      const v = (rand() - 0.5) * Math.exp(-7.12 * t) * between(t, 0.029, 0.073)
      data[i] = v
      energy += v * v
    }
    for (let i = 0; i < length; i++) data[i] /= Math.sqrt(energy)
    for (const [t, level] of [
      [0.031, 0.39],
      [0.063, 0.27],
      [0.087, 0.19],
      [0.136, 0.17],
    ]) {
      data[Math.floor((t + 0.004 * channel) * ctx.sampleRate)] += level
    }
  }
  const convolver = ctx.createConvolver()
  convolver.normalize = false
  convolver.buffer = ir
  const wall = ctx.createBiquadFilter(),
    bounce = ctx.createGain()
  wall.frequency.value = 2790
  wall.Q.value = -0.69
  bounce.gain.value = 0.212
  convolver.connect(wall).connect(bounce).connect(output)
  return convolver
}

// Driven by simulation time, including when jumping to the next service.
// The same mixer also runs in an OfflineAudioContext for the video export.
export function makeMix(ctx, buffer) {
  const master = ctx.createGain()
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -14
  limiter.knee.value = 12
  limiter.ratio.value = 3
  limiter.attack.value = 0.009
  limiter.release.value = 0.269
  limiter.connect(master).connect(ctx.destination)
  master.gain.value = 0.86
  const air = ctx.createBiquadFilter(),
    exterior = ctx.createGain()
  air.type = 'lowpass'
  air.Q.value = -0.86
  air.frequency.value = 16200
  air.connect(exterior).connect(limiter)
  const canopy = reflections(ctx, air)
  const pa = ctx.createBiquadFilter(),
    edge = ctx.createBiquadFilter()
  pa.type = 'highpass'
  pa.frequency.value = 215
  pa.Q.value = -0.89
  edge.type = 'peaking'
  edge.frequency.value = 2850
  edge.gain.value = -1.82
  edge.Q.value = 0.8
  pa.connect(edge).connect(air)
  edge.connect(canopy)
  const doors = ctx.createGain(),
    soft = ctx.createBiquadFilter()
  soft.frequency.value = 6600
  soft.Q.value = -0.75
  doors.connect(soft).connect(air)
  soft.connect(canopy)
  const inside = ctx.createBiquadFilter()
  inside.frequency.value = 4520
  inside.Q.value = -0.57
  inside.connect(limiter)
  const foot = ctx.createGain()
  foot.connect(limiter)
  foot.connect(canopy)
  // Low motor frequencies carry through the glazed sides of the exits.
  const road = ctx.createBiquadFilter()
  road.type = 'lowpass'
  road.frequency.value = 484
  road.Q.value = -0.77
  road.connect(limiter)
  const outputs = { inside, pa, step: foot, door: doors, rail: air, outside: limiter, road }

  // Room tone from the pause between the Platform 3 tune and its spoken
  // announcement. Overlap the ends of that pause, then let this bed extend
  // a little beyond the edit so the background does not vanish on the last word.
  const rate = buffer.sampleRate
  const n = Math.ceil(rate * 0.854),
    fade = Math.ceil(rate * 0.191)
  const begin = Math.round(rate * (clips.depart3[0] + 5.12))
  const tail = ctx.createBuffer(buffer.numberOfChannels, n, rate)
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const src = buffer.getChannelData(c),
      dst = tail.getChannelData(c)
    for (let j = 0; j < n; j++) {
      const f = clamp(j / fade, 0, 1) * Math.PI * 0.5
      dst[j] = Math.sin(f) * src[begin + j] + Math.cos(f) * src[begin + n + j]
    }
  }

  const voices = new Map()
  let frame = 0,
    lastTime,
    lastAudio,
    x0,
    s0,
    stride = 0.22,
    step = 0
  let now, pose, yawCos, yawSin, shelter, currentIsland
  function voice(key, name, age, gain, pan = 0, loop = false, bus = 'rail', pitch = 1) {
    const room = name === 'room'
    const [offset, length] = room ? [0, tail.duration] : clips[name]
    if (age < 0 || (!loop && age >= length)) return
    let unit = voices.get(key)
    if (!unit && gain < 0.0001) return
    if (!unit) {
      // A seek into the middle of a spoken sentence or the last knock of
      // a closing door should wait for the next cue.
      if (!loop && (bus === 'pa' || bus === 'door') && age > 0.56) return
      const src = ctx.createBufferSource()
      src.buffer = room ? tail : buffer
      const level = ctx.createGain(),
        stereo = ctx.createStereoPanner()
      level.gain.value = 0
      stereo.pan.value = pan
      level.connect(stereo).connect(outputs[bus])
      if (loop) {
        src.connect(level)
        src.loop = true
        src.playbackRate.value = pitch
        src.loopStart = offset
        src.loopEnd = offset + length
        src.start(now, offset + (age % length))
      } else {
        // Audio-clock envelopes still reach zero if a long frame spans
        // the end of a take. A short fade on resuming avoids clicks.
        const envelope = ctx.createGain()
        src.connect(envelope).connect(level)
        const [attack, release] = fades[name] || [0.008, 0.067]
        const end = now + length - age
        const a = Math.min(length * 0.37, age > 0.27 ? 0.803 : attack, (end - now) * 0.43)
        const b = Math.min(release, (end - now) * 0.54)
        const param = envelope.gain
        param.setValueAtTime(0, now)
        param.linearRampToValueAtTime(0.68, now + 0.61 * a)
        param.linearRampToValueAtTime(1, now + a)
        param.setValueAtTime(1, end - b)
        param.linearRampToValueAtTime(0.3, end - 0.392 * b)
        param.linearRampToValueAtTime(0, end)
        src.start(now, offset + age, length - age)
      }
      unit = { level, stereo, src, keep: loop && !/^\d/.test(key), end: loop ? Infinity : now + length - age }
      voices.set(key, unit)
    }
    unit.frame = frame
    if (loop && Math.abs((unit.pitch ?? 1) - pitch) > 0.001) {
      unit.src.playbackRate.setTargetAtTime(pitch, now, 0.144)
      unit.pitch = pitch
    }
    if (Math.abs((unit.gain ?? -1) - gain) > 0.00065) {
      const tau = loop
        ? 0.231
        : bus === 'step'
          ? 0.006
          : bus === 'pa'
            ? 0.056
            : bus === 'door'
              ? 0.059
              : 0.123
      unit.level.gain.setTargetAtTime(gain, now, tau)
      unit.gain = gain
    }
    if (Math.abs((unit.pan ?? -2) - pan) > 0.003) {
      unit.stereo.pan.setTargetAtTime(pan, now, 0.082)
      unit.pan = pan
    }
  }
  function finish(key, unit) {
    if (now < unit.end) {
      unit.level.gain.setTargetAtTime(0, now, 0.245)
      // Never let an explicit stop extend playback into the next take.
      unit.src.stop(Math.min(unit.end, now + 1.65))
    }
    voices.delete(key)
  }
  function direction(dx, ds, width = 1) {
    return (dx * yawCos + ds * yawSin) / Math.hypot(dx, ds, width)
  }
  function mixTrain({ line, run, t, centre, speed, visible }) {
    if (!visible) return
    const id = line.platform
    const local = id <= 2
    const island = local ? LOCAL : 0
    const dx = line.x - pose.x
    const ds = centre - pose.s
    const closest = ds - clamp(ds, -line.half, line.half)
    const railPan = direction(dx, closest, 2.5) * 0.817
    const range = Math.hypot(dx, closest)
    const same = pose.aboard === id
    const cover = 1 - shelter * (same ? 0.11 : 0.673)
    const nearIsland = 1 - between(Math.abs(island - pose.x), 6.7, 11.35)
    const power = (cover * (0.33 + 0.67 * nearIsland)) / Math.hypot(1, range / 8.43)
    const speaker = island - line.face * 2.28
    const paPan = direction(speaker - pose.x, 0, 4) * 0.55
    const paLevel = (0.138 + nearIsland * 0.695) * (1 - shelter * 0.435)
    const announce = (name, start, volume) =>
      voice(id + name, name, t - start, paLevel * volume, paPan, false, 'pa')
    const rail = (name, start, volume, loop = false) =>
      voice(id + name, name, t - start, power * volume, railPan, loop)
    const side = line.face === 1 ? '3' : '4'

    if (run.express) {
      announce('approach' + side, 0.14, 0.791)
      announce('warning', 4.27, 0.756)
      rail('rail', 2.1, 0.969)
      return
    }
    // Both approach recordings contain only the bell. Platform-specific
    // speech stays with its corresponding rapid train.
    announce('approach' + side, 0.14, local ? 0.614 : 0.762)
    if (id === 3) announce('warning', 4.73, 0.691)
    rail('approach', 0.46, 0.619)
    rail('brake', STOP - 7.86, 0.427)
    rail('idle', STOP - 6.8, (0.158 + shelter * 0.053) * between(speed, 7.5, 0.59), true)
    rail('motor', LEAVE - 0.231, 0.596)
    rail('rail', LEAVE + 3.814, 0.712)
    const doorway = ds + 2.5 - clamp(Math.round((ds + 2.5) / 5), -11, 12) * 5
    const pan = direction(dx, doorway, 2) * 0.675
    voice(id + 'open', 'open', t - OPEN + 0.15, 0.439 * power, pan, false, 'door')
    voice(id + 'close', 'close', t - CLOSE + 0.34, 0.473 * power, pan, false, 'door')
    if (id === 3) {
      announce('depart3', CHIME, 0.864)
      const end = CHIME + clips.depart3[1]
      const crossfade = between(t, end - 1.2, end + 0.12) * between(t, end + 2.17, end + 0.018)
      if (t >= end - 1.2 && t < end + 2.55) {
        voice('3room', 'room', t, 0.69 * paLevel * crossfade, paPan, true, 'pa')
      }
    }
    if (id === 4) {
      announce('depart4', CHIME, 0.846)
      announce('closingPA', CHIME + 6.28, 0.758)
    }
    if (local) announce('local', CHIME, 0.782)
  }
  // The lift has a quieter acoustic and a local two-note arrival signal.
  // Schedule the tails on the audio clock even at low frame rates.
  let movingFrom
  function liftSound(floor, ride, elapsed) {
    if (!ride) {
      movingFrom = undefined
      return
    }
    const lower = floor < -DEPTH / 2
    movingFrom ??= lower
    const phase = clamp(-floor / DEPTH, 0, 1)
    const travel = Math.sin(phase * Math.PI)
    voice('lift-drive', 'idle', elapsed, 0.019 + 0.083 * travel, 0, true, 'inside', 0.625 + 0.201 * travel)
    if (movingFrom === lower || Math.abs(floor + (lower ? DEPTH : 0)) > 0.118) return
    movingFrom = lower
    const notes = lower ? [783.99, 659.255] : [659.255, 783.99]
    for (const [i, hz] of notes.entries()) {
      const t = now + i * 0.279
      for (const partial of [1, 2.004, 3.011]) {
        const osc = ctx.createOscillator(),
          vol = ctx.createGain()
        osc.frequency.value = hz * partial
        const gain = 0.034 / partial ** 2.7
        vol.gain.setValueAtTime(0.00001, t)
        vol.gain.exponentialRampToValueAtTime(gain, t + 0.023)
        vol.gain.exponentialRampToValueAtTime(0.00001, t + 1.37)
        osc.connect(vol).connect(inside)
        osc.start(t)
        osc.stop(t + 1.411)
      }
    }
  }
  // Reuse the stationary motor recording under the street ambience.
  // This clock stays continuous through timetable skips and held trains.
  function street(seconds, amount) {
    if (amount < 0.001) return
    const line = routes[pose.x > LOCAL / 2 ? 0 : 1]
    for (const through of [false, true])
      for (let i = 0; i < FLEET; i++) {
        const { x, s, velocity } = busAt(line, through, i, seconds)
        const dx = x - pose.x,
          ds = s - pose.s,
          d = Math.hypot(dx, ds)
        if (d > 43) continue
        const near = (1 - between(d, 18, 43)) / (1 + (d / 15) ** 2)
        const rolling = Math.abs(velocity) / 7.48
        const gain = amount * near * (0.074 + rolling * 0.195)
        const rate = 0.727 + 0.375 * rolling - ((0.034 * ds) / d) * Math.sign(velocity)
        const id = i + (through ? FLEET : 0)
        voice(
          'road' + line.side + '/' + id,
          'idle',
          seconds + id * 1.49,
          gain,
          direction(dx, ds, 5) * 0.846,
          true,
          'road',
          rate,
        )
      }
  }
  function update(seconds, states, camera, at = ctx.currentTime, elapsed = seconds) {
    now = at
    pose = camera
    frame++
    yawCos = Math.cos(pose.yaw)
    yawSin = Math.sin(pose.yaw)
    const dt = seconds - lastTime
    const jumped = lastTime === undefined || dt < 0 || Math.abs(dt - (now - lastAudio)) > 0.19
    if (jumped) {
      // The room remains the same when T advances the timetable. Let the
      // previous train decay into the next one without resetting the bed.
      voices.forEach((unit, key) => {
        if (!unit.keep) finish(key, unit)
      })
      stride = 0.22
    }
    lastTime = seconds
    lastAudio = now
    currentIsland = islandAt(pose.x)
    const dx = pose.x - currentIsland
    const floor = floorFor(pose)
    const below = pose.aboard ? 0 : between(-floor, 0.08, DEPTH * 0.61)
    const curb = between(Math.abs(pose.x - LOCAL * 0.5), 12.88, 18.79) * below
    const ride = pose.liftY == null ? 0 : 1
    liftSound(floor, ride, elapsed)
    shelter = pose.aboard ? between(Math.abs(dx), 4.04, 5.93) : 0
    const [{ s: a }, { s: b }] = wellsAt(currentIsland)
    const well = Math.abs(pose.s - a) < Math.abs(pose.s - b) ? a : b
    const gap = well - pose.s
    const nearStairs = 1 / (1 + (Math.hypot(dx, gap) * 0.225) ** 2)
    const gate = Math.hypot(pose.x - LOCAL / 2, pose.s - GATE_LINE)
    const atrium = below * (1 - curb * 0.85) * (1 - 0.67 * ride)
    const indoors = Math.max(shelter * 0.627, below, ride)
    air.frequency.setTargetAtTime(16200 * Math.pow(0.089, indoors), now, 0.188)
    exterior.gain.setTargetAtTime((1 - below * 0.857 - shelter * 0.146) * (1 - 0.644 * ride), now, 0.226)
    street(
      elapsed,
      below *
        between(Math.abs(pose.x - LOCAL / 2), 8.9, 13.3) *
        (1 - between(Math.abs(pose.s - PLAZA), 3, 7.5)),
    )
    const streetPan = below ? -0.28 * Math.sign(LOCAL / 2 - pose.x) * yawCos : 0.21 * yawCos
    voice('platform', 'platform', seconds, 0.282 - 0.087 * shelter, 0, true)
    voice(
      'city',
      'outside',
      seconds,
      0.162 + curb * 0.219 - atrium * 0.062 - 0.065 * shelter,
      streetPan,
      true,
      'outside',
    )
    voice(
      'stairs',
      'concourse',
      seconds,
      0.034 * nearStairs + atrium * (0.063 + 0.197 / (1 + (gate * 0.166) ** 2)),
      direction(LOCAL / 2 - pose.x, GATE_LINE - pose.s, 5) * 0.44,
      true,
      'inside',
    )
    voice('hall', 'platform', seconds + 7.43, 0.312 * atrium, -0.11 * yawCos, true, 'inside')
    voice(
      'birds',
      'wayfinding',
      (seconds % 35.7) - 10.3,
      0.194 * nearStairs * (1 - shelter),
      direction(-dx, gap, 2) * 0.541,
    )
    voice(
      'thanks',
      'welcome',
      (seconds % PERIOD) - 67.4,
      0.413 * (1 - 0.37 * shelter),
      -0.21 * yawCos,
      false,
      'pa',
    )
    for (const state of states) mixTrain(state)
    // Track the visitor's motion relative to the escalator treads.
    const delta = onBelt(pose) * dt * BELT_SPEED
    const moved = Math.hypot(x0 - pose.x, pose.s - s0 - delta)
    if (!jumped && dt > 0 && moved < 1.1 && !ride) {
      stride += moved
      const onSteps = !pose.aboard && activeFlight(pose.x, pose.s, !!pose.lower, !!pose.mezz)
      if (stride > (onSteps ? 0.427 : 0.673 + 0.076 * Math.min(2, moved / dt))) {
        stride = 0
        step = (step + 1) % 4
        const name = 'step' + (1 + step)
        voice(
          name,
          name,
          0,
          Math.min(0.136, 0.041 + (0.033 * moved) / dt),
          step % 2 ? 0.121 : -0.121,
          false,
          'step',
        )
        const unit = voices.get(name)
        if (unit) unit.until = now + clips[name][1]
      }
    }
    x0 = pose.x
    s0 = pose.s
    for (const [key, unit] of voices) {
      if (unit.frame !== frame && !(unit.until > now)) finish(key, unit)
    }
  }
  return {
    update,
    master,
    get voices() {
      return [...voices.keys()]
    },
  }
}

export function stationAudio() {
  let ctx,
    mixer,
    decoding,
    unlocked = false,
    muted = false,
    volume = 0.86
  try {
    const stored = localStorage.getItem('koenji.volume')
    if (stored && Number.isFinite(+stored)) volume = clamp(+stored, 0.01, 1)
  } catch {
    /* private browsing */
  }
  try {
    muted = localStorage.getItem('koenji.muted') === 'yes'
  } catch {
    /* private browsing */
  }
  const button = document.getElementById('sound')
  function tune() {
    if (mixer) mixer.master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.055)
  }
  function status() {
    const on = unlocked && !muted
    button.classList.toggle('audible', on)
    button.setAttribute('aria-pressed', String(on))
    button.title = on ? 'Mute station sounds (M)' : 'Enable station sounds (M)'
    button.setAttribute('aria-label', button.title)
  }
  function unlock() {
    if (muted || document.hidden) return
    try {
      ctx ??= new AudioContext({ latencyHint: 'interactive' })
      if (ctx.state !== 'running') ctx.resume().catch(failed)
      unlocked = true
      status()
      decoding ??= recordings(ctx)
        .then((buffer) => {
          mixer = makeMix(ctx, buffer)
          mixer.master.gain.value = 0
          tune()
        })
        .catch(failed)
      tune()
    } catch (error) {
      failed(error)
    }
  }
  function failed(error) {
    console.warn('Station audio unavailable', error)
    decoding = undefined
    unlocked = false
    status()
    document.getElementById('notice').textContent = 'Audio unavailable · tap the speaker to retry'
  }
  function toggle() {
    muted = unlocked && !muted
    try {
      localStorage.setItem('koenji.muted', muted ? 'yes' : 'no')
    } catch {
      /* private browsing */
    }
    if (!muted) unlock()
    else tune()
    status()
    return !muted && unlocked
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) ctx.suspend().catch(() => {})
    else if (unlocked && !muted) ctx.resume().catch(() => {})
  })
  status()
  return {
    toggle,
    unlock,
    get volume() {
      return volume
    },
    setVolume(value) {
      volume = clamp(value, 0.01, 1)
      if (!unlocked || muted) {
        muted = false
        unlock()
      }
      tune()
      try {
        localStorage.setItem('koenji.volume', volume)
        localStorage.setItem('koenji.muted', 'no')
      } catch {
        /* private browsing */
      }
    },
    update(train, pose, elapsed) {
      if (mixer && ctx.state === 'running')
        mixer.update(train.time, train.states, pose, ctx.currentTime, elapsed)
    },
    get state() {
      return { enabled: unlocked && !muted, ready: !!mixer, context: ctx?.state, voices: mixer?.voices }
    },
  }
}
