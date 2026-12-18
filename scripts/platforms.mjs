// The optional rail film cuts from the Tokyo side to the sunset side.
// Each key is [seconds, cross-platform, along-platform, yaw, pitch].
import { ARRIVAL } from '../src/layout.js'
const shots = [
  [
    [0, -2.1, -8.8, 2.71, -0.031],
    [2.73, -2.1, -8.8, 2.69, -0.031],
    [6.27, -2.08, -8.8, 0.71, -0.049],
    [8.91, -2.02, -8.74, 0.64, -0.038],
  ],
  [
    [9, -1.57, 6.75, 0.468, -0.029],
    [17.4, -1.68, 9.32, 0.71, -0.043],
    [25.8, -1.85, 10.12, 1.13, -0.078],
    [31.5, -1.85, 10.12, 1.13, -0.078],
    [35.6, -1.8, 10.27, 0.77, -0.048],
  ],
  [
    [35.6, 2.43, 14.38, -0.228, 0.004],
    [37.5, 2.43, 14.38, -0.26, 0.003],
    [41.9, 2.29, 14.17, -0.768, -0.047],
    [48.1, 1.84, 12.79, -0.966, -0.08],
    [56.7, 2.07, 12.38, -0.803, -0.059],
    [63, 2.07, 12.38, -0.803, -0.059],
    [74.98, 2.38, 14.02, -0.36, -0.008],
  ],
]

export function railCamera(time) {
  const shot = shots.findLast((shot) => shot[0][0] <= time) || shots[0]
  const a = shot.findLastIndex((frame) => frame[0] <= time)
  const b = Math.min(a + 1, shot.length - 1)
  const from = shot[a],
    to = shot[b]
  const u = a === b ? 0 : (time - from[0]) / (to[0] - from[0])
  const t = u * u * (3 - 2 * u)
  const value = (i) => from[i] + (to[i] - from[i]) * t
  return { x: value(1), s: value(2) + ARRIVAL, yaw: value(3), pitch: value(4) }
}
