import { LOCAL, PLAZA, GATE_LINE, LIFT, ARRIVAL, carAt, lines } from './layout.js'

// Every bookmark is on the same continuous walk mesh. They are useful for
// sharing a view, checking a sight line and jumping into an accessible route.
const upper = (x, s, yaw, pitch) => ({ x, s, yaw, pitch })
const street = (...args) => ({ ...upper(...args), lower: true })
const middle = (...args) => ({ ...upper(...args), mezz: true })
const cab = (line, s, yaw, pitch) => ({ ...upper(line.x, s, yaw, pitch), aboard: line.platform })
const rapid = lines[2],
  local = lines[0]
const panorama = { ...cab(rapid, carAt(rapid, 4) + 3.54, Math.PI, -0.19), deck: 'upper' }
export const views = {
  'platform-4': upper(1.066, 38.925, -0.449, 0.428),
  platforms: upper(0.045, 124.114, Math.PI - 0.012, 0.041),
  'local-stairs': upper(LOCAL - 0.036, 65.21, Math.PI + 0.013, 0.041),
  map: upper(1.773, -0.728, Math.PI / 2, -0.093),
  local: upper(LOCAL + 2.36, 22.836, 0.016, -0.049),
  carriage: cab(rapid, carAt(rapid, 6) - 9.337, 0.003, -0.111),
  'carriage-local': cab(local, carAt(local, 10) - 8.996, -0.003, -0.091),
  'green-upper': panorama,
  'green-lower': { ...panorama, deck: 'lower' },
  'green-car': upper(-2.14, -0.978, 2.277, 0.058),
  umbrella: upper(1.067, ARRIVAL + 4.225, 2.834, -0.373),
  vending: upper(1.572, ARRIVAL + 5.133, 1.245, -0.089),
  trains: upper(-1.86, 44.619, 0.828, -0.043),
  stairs: upper(-0.143, 19.584, 0.02, -0.428),
  'platform-room': upper(2.92, 33.17, 1.013, -0.16),
  landing: middle(1.354, 31.45, 2.83, 0.179),
  transfer: middle(-7.68, 39.31, -Math.PI / 2, -0.067),
  mezzanine: middle(-7.54, 39.67, Math.PI, -0.126),
  escalators: street(-10.693, 26.33, -0.038, 0.161),
  hall: street(-7.793, 17.873, 0.013, 0.032),
  gates: street(-12.26, 7.79, -0.356, 0),
  exit: street(-6.982, GATE_LINE + 7.098, 3.009, -0.057),
  north: street(3.567, PLAZA + 0.101, -1.606, -0.097),
  south: street(-19.475, PLAZA - 0.024, 1.608, -0.046),
  buses: street(19.396, PLAZA - 1.906, -1.087, -0.064),
  'buses-south': street(-27.262, PLAZA + 0.927, 0.908, -0.062),
  flowers: street(12.468, PLAZA - 0.519, -0.656, -0.113),
  entrance: street(16.203, PLAZA - 0.1, 1.532, 0.012),
  shops: street(-6.893, 5.23, 2.988, -0.082),
  cafe: street(-20.08, 2.422, -0.033, 0.022),
  sweets: street(3.739, 2.128, -3.079, 0.017),
  bakery: street(-4.81, 0.292, Math.PI + 0.011, -0.065),
  newdays: street(-10.32, 3.127, 3.06, 0.019),
  tickets: street(-9.536, 8.47, 1.166, -0.018),
  office: street(-9.879, 19.1, 2.582, -0.073),
  street: street(2.53, PLAZA, 1.59, -0.04),
  hotel: upper(3.123, 51, -2.455, 0.318),
  plaza: upper(-18.841, 50.877, 1.562, 0.072),
  'plaza-north': upper(3.292, 67.414, -0.992, -0.02),
  elevator: street(-2.263, GATE_LINE + 5.186, -2.723, -0.072),
  lift: upper(-0.27, LIFT - 0.314, -0.268, -0.127),
  'lift-entry': upper(0.031, LIFT - 3.419, -0.015, -0.106),
}
export function timetableFor(view) {
  if (view === 'trains') return 16.35
  if (view === 'local-stairs') return 5.8
  if (view === 'plaza') return 97
  if (view === 'plaza-north') return 13
  if (view === 'carriage-local') return 27
  if (['platforms', 'hotel', 'local'].includes(view)) return 0
  return 20
}
