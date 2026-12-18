// Coordinates in metres. +x faces the north plaza, +s runs west towards
// Asagaya. Track 1 is southmost. Coordinate s is always -world.z.
export const LOCAL = -15.51,
  ISLANDS = [0, LOCAL],
  GATE = 3.98
export const START = -80,
  END = 176
export const limits = (local) => (local ? { start: -57.5, end: 148.9 } : { start: START, end: END })

// The car/door counts and stagger between the two stopping positions are
// taken from the boarding diagrams. The origin and clearances are inferred.
export const lines = [
  { platform: 1, x: LOCAL - 6.03, centre: 45.85, direction: 1, face: 1, cars: 10 },
  { platform: 2, x: LOCAL + 6.03, centre: 45.85, direction: -1, face: -1, cars: 10 },
  { platform: 3, x: -6.03, centre: 42.5, direction: 1, face: 1, cars: 12 },
  { platform: 4, x: 6.03, centre: 52.5, direction: -1, face: -1, cars: 12 },
]
export const greenCar = (line, number) => line.platform >= 3 && (number === 4 || number === 5)
export const carAt = (line, number) => line.centre + (number - (line.cars + 1) / 2) * 20
export const ordinaryDoors = [-7.5, -2.5, 2.5, 7.5],
  greenDoors = [-7.5, 7.5]
export const doorOffsets = (line, n) => (greenCar(line, n) ? greenDoors : ordinaryDoors)
for (const line of lines) {
  line.half = line.cars * 10
  line.doors = Array.from({ length: line.cars }, (_, i) =>
    doorOffsets(line, i + 1).map((d, j) => ({
      s: carAt(line, i + 1) + d,
      car: i + 1,
      door: j + 1,
    })),
  ).flat()
}
export function gateBays(side, local = false) {
  const line = lines[(local ? 0 : 2) + (side > 0 ? 1 : 0)]
  const count = line.cars * 4
  return Array.from({ length: count + 1 }, (_, index) => {
    const s = line.centre + side * (index * 5 - line.half)
    const boarding = s - 2.5 * side
    const pos = line.doors.find((a) => Math.abs(a.s - boarding) < 0.01)
    const car =
      pos?.car ?? Math.min(line.cars, Math.max(1, 1 + Math.floor((boarding - line.centre + line.half) / 20)))
    return {
      index,
      s,
      pitch: 5,
      boarding,
      car,
      door: pos?.door ?? 0,
      openable: !!pos,
      green: greenCar(line, car),
    }
  })
}

// The public passage runs north/south east of the gates. Its geometry is
// laid out from the perspective of someone entering the station.
export const HALL_AXIS = 65.6,
  GATES = 50.6,
  STREET = 63.5,
  ARCADE = 66.691
export const EXIT_PLANE = 7.78,
  RETAIL_END = ARCADE + 8.37
// EXIT_PLANE is the inner row of portals used for visibility tests. Each
// folding screen is at the covered outer edge, short of the open sidewalk.
export const NORTH_END = 19.985,
  SOUTH_END = 12.146
// Numbered from the staffed counter towards the rapid-line lift.
// The same axes drive the floor plan, turnstiles, flaps and walk tests.
export const farePitch = 1.1035
export const fareReaders = Array.from({ length: 9 }, (_, i) => LOCAL / 2 + (i - 2.5) * farePitch)
export const fareLanes = fareReaders.slice(1).map((x, i) => ({ number: i + 1, x: (x + fareReaders[i]) / 2 }))
export const PLAZA = HALL_AXIS - STREET,
  GATE_LINE = HALL_AXIS - GATES
export function fromHall(x, s, yaw = 0, pitch = 0) {
  return { x: LOCAL - x, s: HALL_AXIS - s, yaw: yaw + Math.PI, pitch, lower: true }
}
export const STAIR = 20.75,
  RETURN = 65.75
export const STEPS = 25,
  GOING = 6.6 / STEPS,
  RISE = 0.177,
  RUN = STEPS * GOING,
  MID = STEPS * RISE,
  DEPTH = 2 * MID
export const OPENING = RUN + 0.18,
  STAIR_END = STAIR + OPENING
export const LIFT = GATE_LINE,
  LOCAL_LIFT = 28.35
export const liftAt = (x) => (x ? LOCAL_LIFT : LIFT)
export const WELLS = [
  { s: STAIR, dir: 1, half: 1.365, escalator: false },
  { s: RETURN, dir: -1, half: 1.666, escalator: true },
]
export const LOCAL_WELLS = [
  { s: 13.35, dir: 1, half: 1.666, escalator: true },
  { s: 58.35, dir: -1, half: 1.365, escalator: false },
]
// On the west local staircase the wide white exit sign sits partway
// over the stair void, well behind the pair of departure boards.
export const exitSignAt = (local, w) => w.s + w.dir * (local && !w.escalator ? 2.708 : 0.32)
export const wellsAt = (x) => (x ? LOCAL_WELLS : WELLS)
export const LOWER_WELLS = [
  { x: -6.13, s: 34.71, dir: -1, half: 2.03, escalator: false, lower: true },
  { x: -10.19, s: 34.71, dir: -1, half: 1.593, escalator: true, lower: true },
]
export function platformCuts(x) {
  const holes = wellsAt(x).map((w) => [
    w.s + Math.min(0, w.dir * OPENING),
    w.s + Math.max(0, w.dir * OPENING),
    w.half,
  ])
  const lift = liftAt(x)
  return [...holes, [lift - 1.136, lift + 1.136, 1.145]].sort((a, b) => a[0] - b[0])
}
export const BRIDGE = { left: LOCAL - 3.05, right: 3.05, near: 16.25, far: 62.88 }
// The gate hall steps up beneath the transfer slab. Bounds below use
// the public passage frame, facing the shops from the reader bank.
export const GATE_HALL = { left: -17.37, right: -1.756, rear: 43.012, front: 59.82, top: 3.967 }
export const COLUMN_WIDTH = 0.54
const spans = (start, count) => Array.from({ length: count }, (_, i) => start + i * 6)
export const COLUMNS = [
  ...spans(-75.7, 13),
  2.11,
  10.04,
  18.04,
  25.32,
  32.3,
  38.3,
  44.3,
  50.3,
  56.3,
  62.3,
  68.3,
  74.3,
  ...spans(80.3, 16),
]
export function columnsAt(x) {
  const { start, end } = limits(x)
  const custom = x ? [10.04, 16.64, 23.64, 32.32, 38.3, 44.3, 51.804, 58.083, 66.32, 73.5] : []
  return (x ? [...COLUMNS.filter((s) => s < 8 || s > 78), ...custom] : COLUMNS)
    .filter((s) => s > start + 0.7 && s < end - 0.6)
    .sort((a, b) => a - b)
}
export const BENCHES = [
  -66.5, -48.55, -36.8, -18.38, -6.55, 35.25, 53.19, 71.18, 89.43, 102.07, 128.08, 149.31, 167.18,
]
// A clear westward view past the north hotel, by the centre of the train.
export const ARRIVAL = 42.19
export const DISPENSERS = [ARRIVAL + 6.468, 6.579]
