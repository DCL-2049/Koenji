import test from 'node:test'
import assert from 'node:assert/strict'
import { routes, FLEET, LANE_WIDTH, DWELL, busAt, pathPoint, stripPoint, lanePose } from '../src/road.js'

test('each exit gets stopping and passing buses with no on-road resets', () => {
  for (const line of routes) {
    for (let i = 0; i < FLEET; i++) {
      const arrival = line.first + i * line.headway
      const at = (t) => busAt(line, false, i, arrival + t)
      assert.ok(Math.abs(at(0).distance) < 1e-10)
      assert.equal(at(DWELL).doors, 0)
      assert.equal(at(2).doors, 1)
      assert.ok(at(-0.2).distance < 0 && at(DWELL + 0.2).distance > 0)
      assert.ok(Math.abs(at(-0.1).distance) < 0.001 && at(DWELL + 0.1).distance < 0.001)
      const pass = line.pass + i * line.interval
      assert.ok(Math.abs(busAt(line, true, i, pass).u - line.stop) < 1e-10)
      for (const through of [false, true]) {
        const direction = line.side * (through ? -1 : 1)
        let previous = busAt(line, through, i, 0)
        for (let frame = 1; frame < 120 * 30; frame++) {
          const next = busAt(line, through, i, frame / 30)
          const delta = direction * (next.u - previous.u)
          if (next.doors > 0) {
            assert.ok(next.braking && !through)
            assert.ok(Math.abs(next.u - line.stop) < 1e-9)
          }
          if (delta >= 0) {
            const move = Math.hypot(next.s - previous.s, next.x - previous.x)
            const turn = next.yaw - previous.yaw
            assert.ok(move < 0.281)
            assert.ok(Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) < 0.033)
          } else {
            for (const bus of [previous, next]) {
              const dx = Math.max(-23.29 - bus.x, 0, bus.x - 7.78)
              const ds = Math.max(-80 - bus.s, 0, bus.s - 176)
              assert.ok(Math.hypot(dx, ds) > 165)
            }
          }
          previous = next
        }
      }
    }
  }
})

function lateral(side, u, x, s) {
  // Orthogonally project onto the curbside track. Positive distance points
  // across the centre line, including where each road curves back on itself.
  for (let j = 0; j < 13; j++) {
    const p = pathPoint(side, u)
    u += (x - p.x) * p.dx + (s - p.s) * p.ds
  }
  const p = pathPoint(side, u)
  const d = side * ((x - p.x) * p.ds - (s - p.s) * p.dx)
  const edge = stripPoint(side, u, LANE_WIDTH)
  const width = Math.hypot(p.x - edge.x, p.s - edge.s)
  return { d, width, u }
}

test('mirrors clear the curbs and the entire swept envelope of the opposing lane', () => {
  for (const { side } of routes) {
    const road = new Map()
    for (const through of [false, true])
      for (let i = -3550; i <= 4260; i++) {
        const { x, s, yaw } = lanePose(side, through, i * 0.05)
        const cos = Math.cos(yaw),
          sin = Math.sin(yaw)
        // 5.31 m overhang at the mirror mount, 1.479 m at its outside edge.
        for (const [a, w] of [
          [-5.32, 1.49],
          [-5.14, 1.49],
          [-4.81, 1.26],
          [-2.72, 1.22],
          [0, 1.22],
          [3.1, 1.22],
          [5.13, 1.22],
        ]) {
          for (const b of [-w, w]) {
            const { d, width, u } = lateral(side, i * 0.05, x + a * cos - b * sin, s + a * sin + b * cos)
            const key = Math.round(u * 4)
            const bin = road.get(key) || { left: -Infinity, right: Infinity }
            if (through) {
              bin.right = Math.min(bin.right, d)
              assert.ok(
                width * (1 + 2.38 / LANE_WIDTH) - d > 0.08,
                'Outside curb on side ' + side + ' at ' + u,
              )
            } else {
              bin.left = Math.max(bin.left, d)
              assert.ok(d + 2.38 > 0.08, 'Inner curb on side ' + side + ' at ' + u)
            }
            road.set(key, bin)
          }
        }
      }
    for (const [key, { left, right }] of road) {
      assert.ok(
        right - left > 0.08,
        'Mirror clearance ' + (right - left) + ' at ' + key / 4 + ' on side ' + side,
      )
    }
  }
})
