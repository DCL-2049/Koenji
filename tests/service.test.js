import { test } from 'node:test'
import assert from 'node:assert/strict'
import { services, serviceAt, nextCue, CHIME, CLOSE, STOP, LEAVE, OPEN, PERIOD } from '../src/service.js'
import { gateBays, END, START, limits } from '../src/layout.js'
import clips from '../src/audio/clips.json' with { type: 'json' }

test('the audio edits are separate and departure sounds fit the stops', () => {
  let previousEnd = 0
  for (const [name, [start, duration]] of Object.entries(clips)) {
    assert.ok(start - previousEnd >= 0.09 && duration > 0, name + ' overlaps an adjacent recording')
    previousEnd = start + duration
  }
  assert.ok(OPEN + clips.open[1] < CHIME)
  assert.ok(CHIME + clips.depart3[1] < CLOSE)
  assert.ok(CHIME + clips.depart4[1] + clips.closingPA[1] < CLOSE)
  assert.ok(CHIME + clips.local[1] < CLOSE)
  assert.ok(CLOSE + clips.close[1] < LEAVE)
})

test('all 168 door pairs line up with gates, including the four double-deck cars', () => {
  let doors = 0
  for (const line of services) {
    const local = line.platform < 3
    const cars = local ? 10 : 12
    const { start, end } = limits(local)
    assert.ok(line.centre - line.half > start && line.centre + line.half < end)
    assert.equal(line.cars, cars)
    const gates = gateBays(-line.face, local)
      .slice(1)
      .sort((a, b) => a.boarding - b.boarding)
    assert.equal(gates.length, cars * 4)
    let j = 0
    for (let car = 1; car <= cars; car++) {
      const centre = line.centre + (car - (cars + 1) / 2) * 20
      const green = !local && (car === 4 || car === 5)
      let number = 0
      for (const delta of [-7.5, -2.5, 2.5, 7.5]) {
        const gate = gates[j++]
        assert.equal(gate.green, green)
        assert.equal(gate.car, car)
        const open = !green || Math.abs(delta) === 7.5
        assert.equal(gate.openable, open)
        if (!open) continue
        const target = centre + delta
        assert.equal(gate.door, ++number)
        const clearance = Math.min(1.14, gate.pitch / 2 - 1.37) - Math.abs(target - gate.boarding) - 0.688
        assert.ok(clearance > 0.015, 'gate ' + j + ' on ' + line.platform + ' clearance ' + clearance)
        doors++
      }
    }
  }
  assert.equal(doors, 168)
})

test('repeated service stays continuous and only recycles trains well out of sight', () => {
  for (const line of services) {
    let before = serviceAt(line, 0)
    for (let f = 1; f <= PERIOD * 3 * 30; f++) {
      const state = serviceAt(line, f / 30)
      const movement = (state.centre - before.centre) * line.direction
      if (before.start !== state.start) {
        assert.equal(state.visible || before.visible, false)
      } else {
        assert.ok(movement >= -1e-8 && movement < 0.72)
        assert.ok(Math.abs(state.speed - before.speed) < 0.034)
        assert.ok(Math.abs(state.doors - before.doors) < 0.04)
        assert.ok(Math.abs(state.gates - before.gates) < 0.04)
      }
      if (!state.visible)
        assert.ok(state.centre + line.half < START - 236 || state.centre - line.half > END + 236)
      if (state.doors || state.gates) {
        assert.equal(state.speed, 0)
        assert.equal(state.centre, line.centre)
        assert.equal(state.run.express, false)
      }
      before = state
    }
  }
})

test('services arriving, sounding the chime and departing have the right door states', () => {
  for (const line of services) {
    for (const run of line.runs) {
      const sample = (t) => serviceAt(line, run.start + t)
      assert.ok(sample(1).speed > 0)
      if (run.express) {
        assert.equal(sample(9).centre, line.centre)
        assert.ok(sample(STOP).speed > 0)
        continue
      }
      assert.ok(sample(STOP).speed < 1e-9)
      assert.equal(sample(STOP).doors, 0)
      assert.equal(sample(CHIME).doors, 1)
      assert.equal(sample(CHIME).gates, 1)
      assert.ok(sample(CLOSE + 1).doors > 0 && sample(CLOSE + 1).doors < 1)
      assert.equal(sample(LEAVE).doors + sample(LEAVE).gates, 0)
      assert.ok(sample(LEAVE + 3).speed > 0)
    }
  }
})

test('the train shortcut crosses cycle boundaries and never skips to an empty track', () => {
  let time = 0
  for (let i = 0; i < 40; i++) {
    const cue = nextCue(time)
    const state = serviceAt(cue.line, cue.time)
    assert.ok(cue.time > time && cue.time - time <= 55)
    assert.equal(state.run, cue.run)
    assert.equal(state.visible, true)
    assert.ok(cue.line.platform > 2)
    assert.equal(state.doors, cue.departing ? 1 : 0)
    time = cue.time
  }
})
