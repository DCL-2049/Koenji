import { DEPTH, PLAZA } from './layout.js'
// Station coordinates use s = -z along the tracks. Both frontages have
// left-hand traffic, so curbside buses run in opposite directions.
export const STREET_Y = -DEPTH - 0.14
export const LANE_WIDTH = 4.28
export const WHEEL_RADIUS = 0.445
export const FLEET = 3

// From the tracks the full-length concrete parapet hides parts of both
// roads. Bound the whole coach including the wing mirrors and roof vents.
// The farthest high corner gives the highest possible line over the wall.
export function behindParapet(eye, side, x, yaw) {
  if (eye.y < 0) return false
  const wall = side > 0 ? 8.02 : -23.54
  const toWall = side * (wall - eye.x)
  if (toWall <= 0) return false
  const far = side * (x - eye.x) + 5.65 * Math.abs(Math.cos(yaw)) + 1.8 * Math.abs(Math.sin(yaw))
  return (eye.y + 0.43) * far < (eye.y - STREET_Y - 3.3) * toWall
}

export const routes = [
  {
    side: 1,
    stop: PLAZA + 0.05,
    route: '高60',
    bay: 2,
    to: '練馬駅',
    en: 'Nerima Station',
    first: 3.12,
    headway: 30.7,
    pass: 19.4,
    interval: 24.6,
  },
  {
    side: -1,
    stop: 14.96,
    route: '高45',
    bay: 6,
    to: '永福町',
    en: 'Eifukucho',
    first: -7.1,
    headway: 31,
    pass: 7.2,
    interval: 26.7,
  },
]

// The north road bends out into the bus bays and then rejoins the street.
// These same curves place the curbs, paint, trees and building setbacks.
const PI = Math.PI
function bend(s) {
  const t = Math.max(0, Math.min(1, s))
  return t * t * (3 - 2 * t)
}
// Distances in the plaza are measured along the stopping lane, with
// zero at the stand. Positive distance follows the platform's +s axis.
// Both roads emerge on the long avenue beyond the shopping parades.
export function curbLane(side, s) {
  if (side < 0) return -37.4
  return 15.713 + 11.537 * bend((s + 38) / 31.4)
}
export function pathPoint(side, u) {
  const north = side > 0
  const radius = north ? 20 : 18,
    turn = north ? 35.65 : 39.7
  const right = north ? 27.25 : 37.4
  if (north && u > turn) {
    // Complete the turn in front of the shops. The street at the other
    // side of the gateway is the pedestrian Junjo arcade.
    const run = u - turn
    if (run <= PI * radius) {
      const t = run / radius
      return {
        x: right + radius * (1 - Math.cos(t)),
        s: turn + radius * Math.sin(t),
        dx: Math.sin(t),
        ds: Math.cos(t),
      }
    }
    const after = run - PI * radius
    const x0 = right + radius * 2
    const s0 = -1.787
    const start = after - (turn - s0)
    if (start <= 0) return { x: x0, s: turn - after, dx: 0, ds: -1 }
    const phi = 0.221,
      r = 15.26
    if (start < r * (PI / 2 - phi)) {
      const t = start / r
      return { x: x0 + r * (1 - Math.cos(t)), s: s0 - r * Math.sin(t), dx: Math.sin(t), ds: -Math.cos(t) }
    }
    const step = start - r * (PI / 2 - phi)
    // After the curve to the east of the plaza, ease into the nearly
    // straight avenue between the two kerbs in the transport survey.
    const x = x0 + r * (1 - Math.sin(phi)) + step * Math.cos(phi)
    const v = Math.max(0, x - 113.764)
    const diff = Math.tan(phi) - 0.041
    const lift = v > 19 ? v - 9.5 : (v * v) / 38
    const grade = -Math.tan(phi) + diff * Math.min(1, v / 19)
    const norm = Math.hypot(1, grade)
    return {
      x,
      s: s0 - r * Math.cos(phi) - step * Math.sin(phi) + lift * diff,
      dx: 1 / norm,
      ds: grade / norm,
    }
  }
  if (u > turn) {
    const t = Math.min(PI / 2, (u - turn) / radius)
    const over = Math.max(0, u - turn - (radius * PI) / 2)
    return {
      x: side * (right + radius * (1 - Math.cos(t)) + over),
      s: turn + radius * Math.sin(t),
      dx: side * Math.sin(t),
      ds: Math.cos(t),
    }
  }
  if (!north && u < 10.54) {
    const r = 13.56
    const t = Math.min(Math.PI / 2, (10.54 - u) / r)
    const over = Math.max(0, 10.54 - u - (r * Math.PI) / 2)
    // South-east approach. The survey passes (−179.2,4.8) before the
    // cross street, then continues on the steeper bearing to (−225.1,16.6).
    const shift = (z) => {
      const initial = 0.083 * (z < 5 ? 0 : z < 21 ? (z - 5) ** 2 / 32 : z - 13)
      const turn = z - 124
      const angle = turn < 0 ? 0 : turn < 17 ? (turn * turn) / 34 : turn - 8.5
      return (
        initial -
        0.137 * bend((z - 24) / 8) +
        0.137 * bend((z - 61) / 11) -
        0.296 * bend((z - 75) / 29) -
        1.128 * bend((z - 100) / 34) +
        0.628 * bend((z - 144) / 17) +
        0.183 * angle
      )
    }
    const g = (shift(over + 0.01) - shift(over - 0.01)) / 0.02
    const norm = Math.hypot(1, g)
    return {
      x: -right - r * (1 - Math.cos(t)) - over,
      s: 10.54 - r * Math.sin(t) + shift(over),
      dx: Math.sin(t) / norm,
      ds: (Math.cos(t) - g) / norm,
    }
  }
  const a = curbLane(side, u + 0.005) - curbLane(side, u - 0.005)
  const norm = Math.hypot(a, 0.01)
  return { x: curbLane(side, u), s: u, dx: a / norm, ds: 0.01 / norm }
}
export function stripPoint(side, u, offset = 0) {
  const p = pathPoint(side, u)
  // Keep the full turning radius until both axles and the projecting
  // mirrors are clear of the curve north of the arcade.
  if (offset > 0) {
    const narrow = side > 0 ? bend((u - 155) / 20) : bend((-u - 26) / 11)
    offset *= 1 - narrow * 0.263
  }
  return { x: p.x + side * p.ds * offset, s: p.s - side * p.dx * offset }
}

export const DWELL = 6.7
const brakeTime = 4.8,
  pullAway = 5.4,
  speed = 6.58
// Integral of smoothstep velocity. Position, velocity and acceleration
// all join continuously at both ends, including the stationary dwell.
function roll(t, ramp) {
  if (t >= ramp) return speed * (t - ramp / 2)
  const u = t / ramp
  return speed * ramp * u * u * u * (1 - u / 2)
}

function lanePoint(side, through, v) {
  // The narrow bend beyond the south shops needs a little more room
  // for the projecting mirrors. Split the extra clearance between lanes,
  // fading it in before the front axle reaches the change of bearing.
  const extra = side < 0 ? bend((-v - 106) / 20) * bend((v + 164) / 19) : 0
  return stripPoint(side, v, through ? LANE_WIDTH + 0.089 * extra : -0.068 * extra)
}

// Chord the route between the axles. Place the centre between the
// chord and the lane centreline so a long body can take the tight turn.
export function lanePose(side, through, u) {
  const a = lanePoint(side, through, u - 4.32),
    b = lanePoint(side, through, u + 4.32),
    c = lanePoint(side, through, u)
  const x = 0.19 * (a.x + b.x) + 0.62 * c.x
  const s = 0.19 * (a.s + b.s) + 0.62 * c.s
  const direction = through ? -side : side
  const yaw = (-direction * Math.PI) / 2 - Math.atan2(b.x - a.x, b.s - a.s)
  return { x, s, yaw }
}

// Arc-length parameterization also gives the outside lane constant speed
// through the curves and keeps wheel rotation in sync with displacement.
const measure = new Map()
function byDistance(line, through, meters) {
  const key = line.side * (through ? 2 : 1)
  let data = measure.get(key)
  if (!data) {
    data = []
    let a = null,
      d = 0
    for (let j = -1200; j <= 1200; j++) {
      const u = line.stop + j / 4,
        p = lanePoint(line.side, through, u)
      if (a) d += Math.hypot(p.x - a.x, p.s - a.s)
      data.push(d)
      a = p
    }
    measure.set(key, data)
  }
  const goal = data[1200] + meters
  let i = 0,
    j = data.length - 1
  while (j - i > 1) {
    const k = (i + j) >> 1
    if (data[k] < goal) i = k
    else j = k
  }
  return line.stop + (i - 1200 + (goal - data[i]) / (data[j] - data[i])) * 0.25
}

export function busAt(line, through, slot, seconds) {
  const { side } = line
  const interval = through ? line.interval : line.headway
  const phase = seconds - (through ? line.pass : line.first) - interval * slot
  const cycle = FLEET * interval
  // Reuse the same three vehicles per lane only beyond the ends of the road.
  const t = phase - cycle * Math.round((phase - (through ? 0 : DWELL / 2)) / cycle)
  const direction = through ? -side : side
  const distance = through
    ? 7.48 * t
    : t < 0
      ? -roll(-t, brakeTime)
      : t < DWELL
        ? 0
        : roll(t - DWELL, pullAway)
  const u = byDistance(line, through, direction * distance)
  const doors = through ? 0 : bend((Math.min(t, DWELL - t) - 0.43) / 0.94)
  const braking = !through && t >= -brakeTime && t <= DWELL
  const velocity = through ? 7.48 : speed * bend(t < 0 ? -t / brakeTime : (t - DWELL) / pullAway)
  return { ...lanePose(side, through, u), u, distance, doors, braking, velocity: direction * velocity }
}
