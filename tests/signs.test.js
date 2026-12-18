import { test } from 'node:test'
import assert from 'node:assert/strict'
import { signsFor } from '../src/signs.js'
import { ISLANDS, columnsAt, wellsAt, limits, liftAt, exitSignAt } from '../src/layout.js'

for (const offset of ISLANDS) {
  const local = !!offset,
    layout = signsFor(local)
  const line = local ? 'Local' : 'Rapid'
  test(line + ' stations and platform numbers are at least six metres apart', () => {
    const { start, end } = limits(local)
    const boards = [...layout.numbers, ...layout.names.map((n) => n.s)].sort((a, b) => a - b)
    assert.ok(boards.length >= 12)
    assert.ok(boards[0] > start + 1.7 && boards.at(-1) < end - 1.7)
    for (let i = 1; i < boards.length; i++) {
      assert.ok(
        boards[i] - boards[i - 1] >= 6 - 1e-6,
        'Crowded signs at ' + boards[i - 1] + ' and ' + boards[i],
      )
    }
    const obstacles = [...columnsAt(offset), liftAt(offset)]
    for (const s of [...boards, ...layout.departures]) {
      assert.ok(
        obstacles.every((z) => Math.abs(z - s) > 0.65),
        'Clash at ' + s,
      )
      assert.ok(
        wellsAt(offset).every((w) => Math.abs(exitSignAt(local, w) - s) > 3.65),
        'Crowded exit at ' + s,
      )
    }
  })

  test(line + ' name signs alternate across the island, staggered clear of the departure clocks', () => {
    const { names, departures } = layout
    assert.ok(names.length >= 8)
    for (const [i, name] of names.entries()) {
      assert.ok(departures.every((z) => Math.abs(z - name.s) >= 5.999))
      if (i > 0) assert.ok(name.x * names[i - 1].x < 0)
    }
  })
}
