import {
  LOCAL,
  GATE,
  BRIDGE,
  RETAIL_END,
  NORTH_END,
  SOUTH_END,
  HALL_AXIS,
  MID,
  DEPTH,
  STEPS,
  GOING,
  RUN,
  RISE,
  wellsAt,
  LOWER_WELLS,
  limits,
  liftAt,
  lines,
  greenCar,
  carAt,
  ARRIVAL,
  STAIR,
  LOCAL_WELLS,
} from './layout.js'
export * from './layout.js'
export const RADIUS = 0.235,
  EYE = 1.58
export const SPAWN = { x: 2.42, s: ARRIVAL, yaw: 0.044, pitch: -0.034 }
export const islandAt = (x) => (x < LOCAL / 2 ? LOCAL : 0)
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x))

export function rampHeight(u, moving = false) {
  return moving ? -MID * clamp(u / RUN, 0, 1) : -RISE * clamp(0.5 + u / GOING, 0, STEPS)
}

export function activeFlight(x, s, lower = false, mezz = false) {
  const base = islandAt(x)
  for (const bottom of [false, true]) {
    if (!mezz && lower !== bottom) continue
    for (const well of bottom ? LOWER_WELLS : wellsAt(base)) {
      const u = (s - well.s) * well.dir
      const dx = x - (well.x ?? base)
      if (Math.abs(dx) > well.half || u < -GOING / 2 || u > RUN + GOING / 2) continue
      const descending = bottom ? lower : mezz
      if (descending ? u < RUN * 0.5 - 0.35 : u > RUN * 0.5 + 0.35) continue
      return { well, u, dx, bottom }
    }
  }
}
export const BELT_SPEED = 0.48
// Positive velocity means westbound. The two combs at each escalator
// bank run in opposite directions at the same speed as the visitor.
export function onBelt(p) {
  if (p.liftY != null || p.aboard) return 0
  const a = activeFlight(p.x, p.s, !!p.lower, !!p.mezz)
  return a?.well.escalator && a.u > 0 && a.u < RUN && Math.abs(a.dx) > 0.28 ? (a.dx < 0 ? 1 : -1) : 0
}

export function floorAt(x, s, lower = false, mezz = false) {
  const flight = activeFlight(x, s, lower, mezz)
  if (flight) return (flight.bottom ? -MID : 0) + rampHeight(flight.u, flight.well.escalator)
  return lower ? -DEPTH : mezz ? -MID : 0
}

// Green Cars have a pair of opposite stairs at each end. Choosing a flight
// keeps the same deck all the way through the centre aisle.
export function compartment(p) {
  const line = lines[p.aboard - 1]
  if (!line) return
  const n = Math.floor((p.s - line.centre + line.half) / 20) + 1
  if (!greenCar(line, n)) return
  const end = Math.abs(p.s - carAt(line, n))
  return { line, n, end, climb: clamp((6.44 - end) / 1.68, 0, 1) }
}
export function floorFor(p) {
  if (p.liftY != null) return p.liftY
  if (p.aboard) {
    const car = compartment(p)
    const split = car ? car.climb * (p.deck === 'lower' ? -0.927 : 1.035) : 0
    return 0.082 * clamp((Math.abs(p.x - islandAt(p.x)) - 4.16) / 0.52, 0, 1) + split
  }
  return floorAt(p.x, p.s, !!p.lower, !!p.mezz)
}

// Resolve a circular footprint against the nearest point of each solid.
// Use the nearest escape direction when starting inside a box after a reset.
function resolve(p, b) {
  if (p.s < b.near - RADIUS || p.s > b.far + RADIUS || p.x < b.left - RADIUS || p.x > b.right + RADIUS)
    return false
  const u = p.x - clamp(p.x, b.left, b.right),
    v = p.s - clamp(p.s, b.near, b.far)
  const dist = Math.hypot(u, v)
  if (dist >= RADIUS - 1e-8) return false
  if (dist > 1e-7) {
    p.x += u * (RADIUS / dist - 1)
    p.s += v * (RADIUS / dist - 1)
  } else {
    const min = Math.min(p.x - b.left, b.right - p.x, p.s - b.near, b.far - p.s)
    if (min === p.x - b.left) p.x = b.left - RADIUS
    else if (min === b.right - p.x) p.x = b.right + RADIUS
    else if (min === p.s - b.near) p.s = b.near - RADIUS
    else p.s = b.far + RADIUS
  }
  return true
}

const edge = GATE - 0.18 - RADIUS
export function doorway(state, s) {
  let best = Infinity
  for (const door of state.line.doors) if (Math.abs(s - door.s) < Math.abs(s - best)) best = door.s
  return best
}

// There is never a free-standing walk surface over a rail. A stopped car
// temporarily extends the platform only through its fully open doorways.
function boundary(p, island, states, beforeX) {
  const side = Math.sign(p.x - island)
  const x = Math.abs(p.x - island)
  if (x <= edge) {
    delete p.aboard
    delete p.deck
    return
  }
  const n = (island ? 1 : 3) + (side > 0 ? 1 : 0)
  const state = states?.find((a) => a.line.platform === n)
  if (!state || state.speed || state.gates < 0.99 || state.doors < 0.99 || (!state.canBoard && !p.aboard)) {
    p.x = island + side * edge
    delete p.aboard
    delete p.deck
    return
  }
  const { line } = state
  const gap = doorway(state, p.s)
  const inDoor = Math.abs(p.s - gap) <= 0.415
  if (!p.aboard && !inDoor) {
    p.x = island + side * edge
    return
  }
  p.aboard = n
  const center = Math.abs(line.x - island)
  const offset = x - center
  const end = Math.abs(p.s - line.centre)
  const joint = Math.abs(end - 20 * Math.round(end / 20))
  const car = compartment(p)
  const width = joint < 0.78 && end < line.half - 1 ? 0.267 : car?.end < 9.13 ? 1.007 : 0.48
  if (!car || car.end > 7.04) delete p.deck
  if (car && car.end <= 7.04) {
    // Both stairs start on the open vestibule. Guide the shoulder around
    // the shared central partition, blending back into a narrow aisle at
    // the top or bottom. Preserve the choice when walking backwards.
    if (!p.deck) p.deck = p.x < line.x - 0.035 ? 'lower' : 'upper'
    const sign = p.deck === 'lower' ? -1 : 1
    const lateral = clamp((car.end - 4.038) / 0.651, 0, 1)
    const entering = clamp((7.04 - car.end) / 0.389, 0, 1)
    const shift = sign * lateral * 0.606
    const span = 0.113 + 0.137 * lateral + 0.352 * (1 - entering)
    p.x = line.x + clamp(p.x - line.x, shift - span, shift + span)
    return
  }
  // A shoulder already through the jamb slides against it. A shoulder still
  // in the aisle meets the partition. Neither case should snap across a seat.
  const prior = Math.abs(beforeX - island) - center
  if (!inDoor && Math.abs(offset) > width && Math.abs(prior) > width + 0.001 && Math.abs(p.s - gap) < 0.54) {
    p.s = clamp(p.s, gap - 0.415, gap + 0.415)
    p.x = island + side * Math.min(x, center + 1.008)
  } else if (inDoor) {
    p.x = island + side * Math.min(x, center + 1.008)
  } else {
    p.x = island + side * (center + clamp(offset, -width, width))
  }
  p.s = clamp(p.s, line.centre - line.half + 0.59, line.centre + line.half - 0.59)
}

export class WalkSpace {
  constructor() {
    this.solids = []
    this.hall = []
    this.bridge = []
  }
  block(name, x, s, width, depth, lower = false) {
    const boxes = lower === 'mezz' ? this.bridge : lower ? this.hall : this.solids
    boxes.push({ name, left: x - width / 2, right: x + width / 2, near: s - depth / 2, far: s + depth / 2 })
  }
  zone(x0, lower = false) {
    return { block: (name, x, s, w, d) => this.block(name, x0 + x, s, w, d, lower) }
  }
  move(p, dx, ds, states) {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, ds) / 0.08))
    for (let i = 0; i < steps; i++) {
      const beforeX = p.x,
        beforeS = p.s,
        origin = islandAt(beforeX)
      p.x += dx / steps
      p.s += ds / steps
      if (p.liftY != null) {
        p.x = clamp(p.x, origin - 0.587, origin + 0.587)
        p.s = clamp(p.s, liftAt(origin) - 0.492, liftAt(origin) + 0.492)
        continue
      }
      if (p.lower) {
        p.x = clamp(p.x, LOCAL - SOUTH_END, NORTH_END)
        p.s = clamp(p.s, HALL_AXIS - RETAIL_END + RADIUS, HALL_AXIS - 29.79 - RADIUS)
      } else if (p.mezz) {
        p.x = clamp(p.x, BRIDGE.left + RADIUS, BRIDGE.right - RADIUS)
        p.s = clamp(p.s, BRIDGE.near + RADIUS, BRIDGE.far - RADIUS)
      } else {
        const { start, end } = limits(origin)
        p.s = clamp(p.s, start + RADIUS + 0.13, end - RADIUS - 0.13)
        boundary(p, origin, states, beforeX)
      }
      const solids = p.lower ? this.hall : p.mezz ? this.bridge : this.solids
      for (let pass = 0; pass < 3; pass++) {
        let hit = false
        for (const b of solids) if (!b.disabled && resolve(p, b)) hit = true
        if (!hit) break
      }
      for (const bottom of [false, true]) {
        if (bottom ? !p.mezz && !p.lower : p.lower) continue
        for (const well of bottom ? LOWER_WELLS : wellsAt(origin)) {
          const offset = well.x ?? origin
          if (Math.max(Math.abs(beforeX - offset), Math.abs(p.x - offset)) >= well.half) continue
          const u = (p.s - well.s) * well.dir,
            prev = (beforeS - well.s) * well.dir
          if (prev < RUN / 2 && u >= RUN / 2) {
            if (bottom && p.mezz) {
              delete p.mezz
              p.lower = true
            }
            if (!bottom && !p.mezz) p.mezz = true
          } else if (prev >= RUN / 2 && u < RUN / 2) {
            if (bottom && p.lower) {
              delete p.lower
              p.mezz = true
            }
            if (!bottom && p.mezz) delete p.mezz
          }
        }
      }
    }
  }
}

// Time, x, station distance, heading and pitch. Separate tangents for position
// and orientation keep the lateral drift independent of the camera pan.
export const route = [
  [0, 2.42, 0, 0.044, -0.034],
  [1.042, 2.525, 0.208, -0.222, 0.048],
  [1.85, 2.577, 0.395, -0.073, 0.075],
  [3.166, 2.59, 0.771, 1.577, -0.088],
  [4.095, 2.564, 0.854, 1.577, -0.096],
  [4.926, 2.511, 0.987, 1.568, -0.093],
  [6.123, 2.428, 1.392, 0.039, 0.069],
  [7.067, 2.224, 3.119, 0.046, -0.059],
  [8.112, 2.054, 4.371, 0.214, -0.108],
  [9.136, 1.817, 4.708, 0.861, -0.183],
  [10.046, 1.442, 4.829, 1.079, -0.214],
  [11.025, 1.622, 4.872, 0.493, -0.178],
  [11.58, 1.955, 4.978, 0.299, -0.141],
  [12.443, 2.216, 6.914, 0.013, -0.065],
  [13.383, 2.509, 9.291, 0.031, -0.058],
  [14.89, 2.345, 11.028, 0.135, -0.069],
  [16.052, 2.421, 12.343, 0.183, -0.056],
  [17.106, 2.503, 13.878, -0.065, 0.011],
  [18.056, 2.51, 14.15, -0.46, 0.016],
  [18.92, 2.48, 14.275, -0.537, 0.012],
  [20, 2.43, 14.38, -0.228, 0.004],
].map(([t, x, s, yaw, pitch]) => [t, x, ARRIVAL + s, yaw, pitch])
export const DURATION = route.at(-1)[0]

export function cameraPath(route, time) {
  const t = clamp(time, 0, route.at(-1)[0])
  let i = 0
  while (t > route[i + 1][0]) i++
  const a = route[Math.max(0, i - 1)],
    b = route[i],
    c = route[i + 1],
    d = route[Math.min(route.length - 1, i + 2)]
  const span = c[0] - b[0],
    u = (t - b[0]) / span,
    v = 1 - u
  function slope(start, mid, end, j) {
    if (start === mid || mid === end) return 0
    if (j > 2) return (end[j] - start[j]) / (end[0] - start[0])
    // A monotone Hermite tangent avoids a backwards step when the camera
    // goes from nearly stationary to walking past the drink display.
    const l = (mid[j] - start[j]) / (mid[0] - start[0])
    const r = (end[j] - mid[j]) / (end[0] - mid[0])
    return l * r > 0 ? (2 * l * r) / (l + r) : 0
  }
  function sample(j) {
    const from = slope(a, b, c, j) * span
    const to = slope(b, c, d, j) * span
    return (1 + 2 * u) * v * v * b[j] + (1 + 2 * v) * u * u * c[j] + u * v * (v * from - u * to)
  }
  return { x: sample(1), s: sample(2), yaw: sample(3), pitch: sample(4) }
}

export const tourPose = (time) => cameraPath(route, time)

// A continuous second walk. Arrive at the local train after the gates open.
// Use floorFor throughout so stopping the guide anywhere hands the visitor
// back to exactly the same walkable surface and running services.
export const TRANSFER_START = 34.05
const transfer = [
  [0, 0.204, 18.878, 0.116, -0.215],
  [1.523, 0.076, 20.39, 0.039, -0.491],
  [4.82, 0.018, 25.139, 0.011, -0.455],
  [6.542, 0.045, 27.631, -0.032, -0.231],
  [8.242, 0.038, 30.196, 0.011, -0.031],
  [10.58, -0.046, 33.639, 0.008, 0.022],
  [12.417, -0.096, 36.439, 0.403, -0.081],
  [13.52, -0.692, 38.051, 1.109, -0.029],
  [14.621, -1.888, 39.163, 1.514, 0.019],
  [16.34, -4.249, 39.382, 1.698, -0.021],
  [17.35, -5.753, 39.405, 2.388, -0.075],
  [18.975, -7.574, 39.386, 3.063, -0.17],
  [20.138, -8.736, 39.391, 2.545, -0.091],
  [21.672, -10.817, 39.397, 1.63, 0.026],
  [23.187, -13.124, 39.539, 1.168, 0.041],
  [24.65, -14.933, 40.492, 0.34, -0.035],
  [26.11, -15.45, 42.523, 0.091, 0.004],
  [27.968, -15.51, 45.247, -0.015, 0.063],
  [30.57, -15.552, 49.123, 0.001, 0.137],
  [32.508, -15.464, 51.78, -0.064, 0.312],
  [35.776, -15.42, 56.158, 0.014, 0.212],
  [37.52, -15.279, 58.404, -0.254, 0.06],
  [38.83, -14.559, 60.249, -0.519, -0.048],
  [40.166, -13.841, 62.187, -0.989, -0.038],
  [41.229, -12.964, 63.302, -1.458, -0.102],
  [42.193, -11.644, 63.351, -1.531, -0.094],
  [43.598, -9.818, 63.35, -2.214, -0.086],
  [44.835, -9.504, 63.19, -3.158, -0.101],
  [46.18, -9.48, 62.236, -3.127, -0.124],
]
export const TRANSFER_DURATION = transfer.at(-1)[0]
export function transferPose(time) {
  const p = cameraPath(transfer, time)
  if (p.s >= STAIR + RUN / 2 && p.s <= LOCAL_WELLS[1].s - RUN / 2) p.mezz = true
  if (p.s > LOCAL_WELLS[1].s && p.x > LOCAL + edge) p.aboard = 2
  return p
}
