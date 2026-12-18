import { lines } from './layout.js'
// A compressed weekday timetable, in seconds. Each consist is reused only
// beyond the visible approaches. Local trains call at the other island.
export const PERIOD = 280
// At either end of the longer island a 240 m train extends to within
// 253.5 m of its moving centre. Allow the full 236 m camera range, plus
// clearance, before reusing a consist on the opposite approach.
const SIGHT_LIMIT = 498
const APPROACH = 22
export const STOP = 16.95,
  OPEN = 17.58,
  CHIME = 20.5,
  CLOSE = 30.9,
  LEAVE = 34.6
const tokyo = ['東京', 'TOKYO'],
  takao = ['高尾', 'TAKAO'],
  chiba = ['千葉', 'CHIBA']
const run = (start, destination, express = false) => ({ start, destination, express })
export const services = [
  { ...lines[2], runs: [run(0, takao), run(93, takao, true), run(182, ['青梅', 'ŌME'])] },
  { ...lines[3], runs: [run(31, tokyo), run(128, tokyo), run(228, tokyo, true)] },
  { ...lines[1], runs: [run(56, chiba), run(149, ['津田沼', 'TSUDANUMA']), run(242, chiba)] },
  { ...lines[0], runs: [6, 102, 195].map((t) => run(t, ['三鷹', 'MITAKA'])) },
]
const ramp = (t, duration) => {
  const a = Math.max(0, Math.min(1, t / duration))
  return a * a * (3 - 2 * a)
}

// A stop is approached under braking, then left under power. Clamp the
// acceleration curves at line speed to keep the distant approaches linear.
function travel(t, acceleration, limit) {
  const ramp = Math.min(t, limit / acceleration)
  const speed = ramp * acceleration
  return { distance: speed * (t - ramp * 0.5), speed }
}

export function serviceAt(line, seconds) {
  const cycle = Math.max(0, Math.floor((seconds + APPROACH - line.runs[0].start) / PERIOD))
  const local = seconds - cycle * PERIOD
  const run = line.runs.findLast((r) => r.start <= local + APPROACH) || line.runs[0]
  const start = cycle * PERIOD + run.start
  const t = seconds - start
  const { express } = run
  const arriving = t < STOP
  let distance = 0,
    speed = 0
  if (express) {
    speed = 21.4
    distance = (t - 9) * speed
  } else if (arriving) {
    const approach = travel(STOP - t, 280 / STOP ** 2, (140 * 2) / STOP)
    distance = -approach.distance
    speed = approach.speed
  } else if (t > LEAVE) {
    const leaving = travel(t - LEAVE, 1, 21.4)
    distance = leaving.distance
    speed = leaving.speed
  }
  // Screen doors lag the train slightly on opening and close first.
  const doors = express ? 0 : ramp(t - OPEN, 1.59) - ramp(t - CLOSE, 1.91)
  const gates = express ? 0 : ramp(t - OPEN - 0.11, 1.69) - ramp(t - CLOSE + 0.09, 1.85)
  return {
    line,
    run,
    start,
    t,
    distance,
    speed,
    doors,
    gates,
    canBoard: !express && t < CLOSE - 0.63,
    centre: line.centre + line.direction * distance,
    visible: Math.abs(distance) < SIGHT_LIMIT,
    phase: express
      ? 'passing'
      : arriving
        ? 'arriving'
        : t < CHIME
          ? 'boarding'
          : t < CLOSE
            ? 'chime'
            : t < LEAVE
              ? 'closing'
              : 'leaving',
  }
}

export function nextCue(seconds, local = false, delays = {}) {
  // Step between the two nearby services. Give the listener a moment
  // before the PA starts, including when stepping to a departure.

  let best
  for (const line of services) {
    if (line.platform < 3 !== local) continue
    const delay = delays[line.platform] || 0
    const cycle = Math.floor((seconds - delay) / PERIOD) * PERIOD + delay
    for (const run of line.runs) {
      for (const offset of run.express ? [0] : [0, CHIME - 0.85]) {
        let time = cycle + run.start + offset
        if (time <= seconds + 0.6) time += PERIOD
        if (!best || time < best.time) best = { time, line, run, departing: offset > 0 }
      }
    }
  }
  return best
}
