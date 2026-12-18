import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sunAt, START_TIME, defaultRate } from '../src/sky.js'
import { transferPose, TRANSFER_DURATION, TRANSFER_START, floorFor } from '../src/walk.js'
import { stationShot, STATION_DURATION } from '../scripts/sequence.mjs'
import { serviceAt, services } from '../src/service.js'

test('the opening light and a full day use a continuous unit direction', () => {
  const initial = sunAt(START_TIME)
  assert.equal(START_TIME, 17 * 60 + 27)
  assert.equal(24 / defaultRate, 8)
  assert.ok(initial.x > 0.5 && initial.y > 0.24 && initial.y < 0.29 && initial.z < -0.75)
  assert.ok(sunAt(0).day === 0 && sunAt(0).light === 0 && sunAt(720).blue === 1)
  let last = sunAt(0)
  for (let t = 1; t <= 1440; t++) {
    const a = sunAt(t)
    assert.ok(Math.abs(1 - Math.hypot(a.x, a.y, a.z)) < 1e-7)
    assert.ok(Math.hypot(a.x - last.x, a.y - last.y, a.z - last.z) < 0.012, 'Direction jump at ' + t)
    for (const key of ['blue', 'sunset', 'light', 'day']) {
      assert.ok(a[key] >= 0 && a[key] <= 1)
      assert.ok(Math.abs(a[key] - last[key]) < 0.05, key + ' jump at ' + t)
    }
    last = a
  }
  assert.deepEqual(sunAt(0), last)
})

test('the guided transfer remains smooth on foot and boards the stopped local', () => {
  let a = transferPose(0)
  for (let j = 1; j <= Math.ceil(TRANSFER_DURATION * 60); j++) {
    const b = transferPose(j / 60)
    assert.ok(Math.hypot(b.x - a.x, b.s - a.s, floorFor(b) - floorFor(a)) < 0.05, 'Position jump at ' + j)
    assert.ok(Math.abs(b.yaw - a.yaw) < 0.04)
    if (b.aboard) {
      const service = serviceAt(
        services.find((l) => l.platform === b.aboard),
        TRANSFER_START + j / 60,
      )
      assert.equal(service.speed, 0)
      assert.equal(service.gates, 1)
      assert.equal(service.doors, 1)
    }
    a = b
  }
  assert.equal(a.aboard, 2)
})

test('station film visits both kinds of carriage with the doors open', () => {
  const vehicles = new Set()
  for (let i = 0; i < STATION_DURATION * 60; i++) {
    const shot = stationShot(i / 60)
    assert.ok(Number.isFinite(floorFor(shot)) && shot.minute >= 0 && shot.minute < 1440)
    if (!shot.aboard) continue
    const state = serviceAt(
      services.find((line) => line.platform === shot.aboard),
      shot.clock,
    )
    vehicles.add(shot.aboard)
    assert.ok(state.doors === 1 && state.gates === 1 && state.speed === 0)
  }
  assert.deepEqual([...vehicles], [3, 2])
})
