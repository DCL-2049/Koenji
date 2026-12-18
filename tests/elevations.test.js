import { test } from 'node:test'
import assert from 'node:assert/strict'
import { elevationPanels } from '../src/elevations.js'

test('a stepped facade keeps the roof recess and the two towers separate', () => {
  const panel = [
    [0, 0],
    [20, 0],
    [20, 15],
    [15, 15],
    [15, 4],
    [6, 4],
    [6, 12],
    [0, 12],
  ]
  const parts = elevationPanels([panel], 4)
  assert.deepEqual(parts, [
    { left: 0, right: 6, y: 4, top: 12 },
    { left: 15, right: 20, y: 4, top: 15 },
  ])
  assert.deepEqual(elevationPanels([panel.reverse()], 4), parts)
})

test('a sloped wall with a courtyard only places details on solid sections', () => {
  const wall = [
    [0, 0],
    [17, 0],
    [14, 12],
    [0, 12],
  ]
  const courtyard = [
    [2, 2],
    [9, 2],
    [9, 8],
    [2, 8],
  ]
  const panels = elevationPanels([wall, courtyard], 2)
  assert.deepEqual(panels, [
    { left: 0, right: 2, y: 2, top: 8 },
    { left: 9, right: 15, y: 2, top: 8 },
    { left: 0, right: 14, y: 8, top: 12 },
  ])
})
