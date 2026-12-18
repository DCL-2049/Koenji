import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  DURATION,
  route,
  SPAWN,
  WalkSpace,
  RADIUS,
  GATE,
  NORTH_END,
  SOUTH_END,
  PLAZA,
  tourPose,
  onBelt,
  carAt,
  limits,
  floorAt,
  floorFor,
  gateBays,
  RISE,
  GOING,
  STEPS,
  LOCAL,
  DEPTH,
  MID,
  RUN,
  ISLANDS,
  wellsAt,
  LOWER_WELLS,
} from '../src/walk.js'

import { services, serviceAt, CLOSE } from '../src/service.js'

test('Exit limits remain under the canopy even without the folding screens', () => {
  const w = new WalkSpace()
  const p = { x: LOCAL / 2, s: PLAZA, lower: true }
  for (const [distance, limit] of [
    [400, NORTH_END],
    [-400, LOCAL - SOUTH_END],
  ]) {
    w.move(p, distance, 0)
    assert.equal(p.x, limit)
    assert.equal(p.s, PLAZA)
    assert.equal(floorFor(p), -DEPTH)
  }
})

const close = (x, target, tolerance = 1e-7) =>
  assert.ok(Math.abs(x - target) < tolerance, x + ' vs ' + target)

test('stair heights match the midpoints of all 150 moving and fixed treads in both directions', () => {
  const flights = [...ISLANDS.flatMap((x) => wellsAt(x).map((w) => ({ ...w, x }))), ...LOWER_WELLS]
  assert.equal(flights.length, 6)
  for (const { x, s, dir, lower, half, escalator } of flights) {
    const level = lower ? -MID : 0
    for (let i = 0; i < STEPS; i++) {
      const u = (i + 0.5) * GOING,
        after = u >= RUN / 2
      const p = { x: x + 0.735, s: s + dir * u, lower: !!lower && after, mezz: lower ? !after : after }
      close(floorFor(p), level - (escalator ? i + 0.5 : i + 1) * RISE)
      if (i === 12) close(floorAt(p.x, p.s, false, !!lower), floorAt(p.x, p.s, !!lower, !lower))
      for (const t of [-1, 1]) close(floorAt(x + (half + 0.3) * t, p.s, false, !!lower), level)
    }
    const world = new WalkSpace()
    for (const t of [-1, 1]) {
      const p = { x: x + 0.786 * t, s: s - dir * 0.28, mezz: !!lower }
      let y = level
      for (const sign of [1, -1]) {
        for (let i = 0; i < 716; i++) {
          world.move(p, 0, dir * 0.01 * sign)
          const next = floorFor(p)
          assert.ok(Math.abs(y - next) < 0.0068)
          if (escalator && i === 321) assert.equal(onBelt(p), -t)
          y = next
        }
        close(y, sign > 0 ? level - MID : level)
        assert.equal(!!p.lower, !!lower && sign > 0)
        assert.equal(!!p.mezz, lower ? sign < 0 : sign > 0)
      }
    }
  }
  close(DEPTH, 2 * MID)
})

test('the 168 boarding positions admit passengers only while both train and gate are open', () => {
  const world = new WalkSpace()
  for (const line of services) {
    const platform = line.platform <= 2 ? LOCAL : 0
    const reach = (state) => [serviceAt(line, line.runs[0].start + state)]
    for (const { s } of line.doors) {
      for (const t of [3, 17.5, 18.1, CLOSE - 0.2, 41]) {
        const p = { x: platform - line.face * 3, s }
        world.move(p, -line.face * 10, 0, reach(t))
        assert.ok(!p.aboard)
        close(Math.abs(p.x - platform), GATE - 0.18 - RADIUS)
      }
      const p = { x: platform - line.face * 3, s }
      world.move(p, -line.face * 3.03, 0, reach(23))
      close(p.x, line.x)
      assert.equal(p.aboard, line.platform)
      close(floorFor(p), 0.082)
      world.move(p, line.face * 3.03, 0, reach(23))
      assert.ok(!p.aboard)
      close(floorFor(p), 0)
      const blocked = { x: platform - line.face * 3, s: s + 0.694 }
      world.move(blocked, -line.face * 8, 0, reach(23))
      assert.ok(!blocked.aboard)
    }
  }
})

test('passengers can traverse the gangways but cannot walk through a seat or cab', () => {
  const world = new WalkSpace()
  for (const line of services) {
    const state = serviceAt(line, line.runs[0].start + 21)
    const p = { x: line.x, s: line.centre - line.half + 5, aboard: line.platform }
    world.move(p, 5, 0, [state])
    close(p.x, line.x + 0.48)
    world.move(p, 0, 2 * line.half + 11, [state])
    assert.equal(p.aboard, line.platform)
    assert.ok(Math.abs(p.x - line.x) < 0.268)
    close(p.s, line.centre + line.half - 0.59)
    world.move(p, 0, -2 * line.half - 11, [state])
    close(p.s, line.centre - line.half + 0.59)
  }
})

test('both staircases at each end of all Green Cars reach the correct deck without clipping the partition', () => {
  const world = new WalkSpace()
  for (const line of services.filter((line) => line.platform > 2)) {
    const state = [serviceAt(line, line.runs[0].start + 22)]
    for (const n of [4, 5])
      for (const end of [-1, 1])
        for (const side of [-1, 1]) {
          const mid = carAt(line, n)
          const p = { x: -line.face * 3, s: mid + 7.5 * end }
          world.move(p, line.x + side * 0.59 - p.x, 0, state)
          assert.equal(p.aboard, line.platform)
          let y = floorFor(p)
          for (let i = 1; i <= 1500; i++) {
            world.move(p, 0, -0.01 * end, state)
            const u = Math.abs(p.s - mid)
            assert.ok(Math.abs(floorFor(p) - y) < 0.0063)
            y = floorFor(p)
            if (u <= 6.55 && u >= 4.68) assert.ok((p.x - line.x) * side > 0.27)
            if (u < 4.6) {
              assert.equal(p.deck, side < 0 ? 'lower' : 'upper')
              close(y, side < 0 ? -0.845 : 1.117)
              if (u <= 4.02) assert.ok(Math.abs(p.x - line.x) < 0.116)
            }
          }
          close(p.s, mid - 7.5 * end)
          assert.ok(!p.deck)
          world.move(p, -p.x - line.face * 3, 0, state)
          assert.ok(!p.aboard)
          close(floorFor(p), 0)
          const b = { x: -line.face * 3, s: mid + end * 2.5 }
          world.move(b, -line.face * 4, 0, state)
          assert.ok(!b.aboard)
        }
  }
})

test('every screen-door bay has a neighbour and only boarding bays slide', () => {
  for (const line of services) {
    const side = -line.face
    const bays = gateBays(side, line.platform < 3)
    for (const b of bays) {
      if (b.index) close(b.s - side * b.pitch, bays[b.index - 1].s)
      assert.equal(b.openable, !!b.door)
      if (b.openable) close(b.boarding, line.doors.find((d) => d.door === b.door && d.car === b.car).s)
    }
  }
})

test('both end railings and both gate lines contain the player at any speed', () => {
  const world = new WalkSpace()
  for (const x of ISLANDS)
    for (const t of [-1, 1]) {
      const { start, end } = limits(x)
      const p = { x: x + 2.7 * t, s: 0 }
      world.move(p, t * 90, t * 410)
      close(p.x, x + t * (GATE - 0.18 - RADIUS))
      close(p.s, t > 0 ? end - 0.13 - RADIUS : start + 0.13 + RADIUS)
    }
})

test('a large frame cannot tunnel through a thin wall from any direction', () => {
  for (const sign of [-1, 1])
    for (const axis of ['x', 's']) {
      const p = { x: 0, s: 0 }
      p[axis] = sign * 3
      const world = new WalkSpace()
      world.block('wall', 0, 0, axis === 'x' ? 0.035 : 2, axis === 's' ? 0.035 : 2)
      world.move(p, -2 * p.x, -2 * p.s)
      close(p[axis], sign * (0.0175 + RADIUS))
    }
})

test('sliding along a prop retains tangential movement and clears the corner', () => {
  const p = { x: 0, s: -1.3 },
    world = new WalkSpace()
  world.block('column', 0, 0, 0.56, 0.56)
  world.move(p, 0, 1.3)
  close(p.s, -0.28 - RADIUS)
  world.move(p, 0.751, 0.375)
  assert.ok(p.x >= 0.751 && p.s > -0.28 - RADIUS)
  world.move(p, 0, 2)
  assert.ok(p.s >= 1)
})

test('tour hits each camera key, eases at the ends and stays continuous', () => {
  assert.equal(DURATION, 20)
  assert.deepEqual(tourPose(-1), SPAWN)
  assert.deepEqual(tourPose(100), tourPose(DURATION))
  for (const [t, x, s, yaw, pitch] of route) {
    const p = tourPose(t)
    close(p.x, x)
    close(p.s, s)
    close(p.yaw, yaw)
    close(p.pitch, pitch)
  }
  let last = tourPose(0)
  for (let n = 1; n <= 2400; n++) {
    const current = tourPose(n / 120)
    assert.ok(current.s >= last.s)
    assert.ok(Math.hypot(current.x - last.x, current.s - last.s) < 3 / 120)
    assert.ok(Math.abs(current.yaw - last.yaw) < 1.6 / 120)
    last = current
  }
})
