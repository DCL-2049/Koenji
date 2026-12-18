// Camera tracks in the same coordinates, metres and seconds as the game.
// The two uninterrupted journeys share the interactive lift and G walk.
import {
  ARRIVAL,
  LIFT,
  fareLanes,
  lines,
  carAt,
  cameraPath,
  tourPose,
  transferPose,
  TRANSFER_START,
  TRANSFER_DURATION,
} from '../src/walk.js'

const liftStart = 26
const startTransfer = 70
const local = startTransfer + TRANSFER_DURATION
const endTransfer = 120
export const STATION_DURATION = 132
const rapid = lines[2].x
const upper = carAt(lines[2], 4)
const lane = fareLanes[3].x

// A short wait on the yellow line, then through car 6's east door.
const boarding = [
  [6.5, -2.169, 23.778, 1.113, -0.024],
  [8.457, -2.49, 24.719, 1.459, -0.029],
  [9.72, -2.671, 24.958, 1.55, -0.109],
  [10.763, -3.612, 25, 1.564, -0.127],
  [11.96, -5.249, 25, 1.365, -0.096],
  [12.53, -5.905, 25, 0.935, -0.077],
  [13.934, -6.047, 25.238, 0.075, -0.065],
  [16.603, -6.035, 27.378, -0.035, -0.107],
  [18.475, -6.019, 28.545, -0.827, -0.234],
  [20, -6.004, 29.467, -0.231, -0.163],
]
const green = [
  [20, rapid, upper + 3.9, 3.53, -0.208],
  [21.581, rapid, upper + 2.694, 3.146, -0.156],
  [23.68, rapid, upper + 0.013, 2.762, -0.172],
  [26, rapid, upper - 2.065, 3.078, -0.204],
]
// Enter on the east side of the platform, leave at the other side on 1F.
// Door state and height come from the live car, including the audio mix.
const ride = [
  [0, 0.043, LIFT - 3.341, -0.034, -0.07],
  [1.627, 0.024, LIFT - 1.59, 0.011, -0.139],
  [3.097, 0, LIFT - 0.024, -0.081, -0.083],
  [4.61, -0.022, LIFT, -0.834, -0.259],
  [6.788, -0.023, LIFT, -1.534, -0.389],
  [8.618, -0.011, LIFT, -1.173, 0.057],
  [10.921, 0, LIFT, 0.013, 0.145],
  [12.658, 0, LIFT, 0.038, -0.073],
  [13.562, 0.006, LIFT + 0.298, 0.029, -0.114],
  [15.1, 0.009, LIFT + 2.059, 0.352, -0.081],
  [17, -0.157, LIFT + 3.502, 1.291, -0.024],
]
const concourse = [
  [
    [43, -7.569, 17.948, 0.158, 0.077],
    [45.07, -7.753, 19.868, 0.016, 0.042],
    [47.3, -7.712, 22.656, 0.221, 0.06],
    [49.2, -7.828, 24.534, 0.417, 0.117],
  ],
  [
    [49.2, lane, 18.861, 3.244, 0.009],
    [50.9, lane, 17.614, 3.139, -0.142],
    [52.948, lane, 15.045, 3.063, -0.29],
    [54.39, lane, 13.379, 3.16, -0.085],
    [56, lane, 12.1, 3.451, -0.043],
  ],
  [
    [56, -11.529, 7.624, -0.613, -0.023],
    [57.457, -12.186, 7.869, -0.355, 0.011],
    [59.41, -12.447, 8.206, 0.226, 0.034],
    [61.757, -12.218, 8.308, 1.181, 0.018],
    [63, -12.248, 8.431, 1.397, -0.046],
  ],
  [
    [63, 6.618, 1.891, -1.461, -0.027],
    [65.487, 9.387, 1.892, -1.209, -0.083],
    [67.11, 11.412, 1.688, -0.787, -0.125],
    [68.817, 13.634, 1.732, -0.955, -0.08],
    [70, 14.512, 1.79, -1.574, -0.051],
  ],
]
const afterTransfer = [
  [local, -9.48, 62.236, -3.127, -0.124],
  [local + 0.994, -9.485, 61.095, -3.117, -0.112],
  [local + 2.6, -9.46, 58.99, -3.206, -0.085],
  [endTransfer, -9.46, 58.011, -3.078, -0.116],
]
const nightfall = [
  [endTransfer, 2.781, ARRIVAL - 1.72, -0.934, 0.172],
  [123.126, 2.719, ARRIVAL - 1.358, -0.726, 0.19],
  [126.182, 2.593, ARRIVAL - 0.731, -0.533, 0.196],
  [129.67, 2.439, ARRIVAL + 0.102, -0.114, 0.061],
  [STATION_DURATION, 2.422, ARRIVAL + 0.357, 0.039, -0.026],
]
export function stationShot(t) {
  let p,
    clock = t + 9.6,
    minute = 13 * 60 + t
  if (t < 6.5) p = tourPose(t)
  else if (t < 20) {
    p = cameraPath(boarding, t)
    if (p.x < -3.565) p.aboard = 3
    minute = 16.42 * 60 + t * 0.6
  } else if (t < liftStart) {
    p = { ...cameraPath(green, t), aboard: 3, deck: 'upper' }
    clock = t + 1.4
    minute = 16.67 * 60 + t * 0.32
  } else if (t < 43) {
    p = { ...cameraPath(ride, t - liftStart), elevator: true }
    minute = 1015
  } else if (t < startTransfer) {
    p = {
      ...cameraPath(
        concourse.findLast((shot) => shot[0][0] <= t),
        t,
      ),
      lower: true,
    }
    minute = 987 + t * 0.67
  } else {
    clock = TRANSFER_START + t - startTransfer
    minute = 1047 + (t - startTransfer) * 0.24
    if (t < local) p = transferPose(t - startTransfer)
    else if (t < endTransfer) p = { ...cameraPath(afterTransfer, t), aboard: 2 }
    else {
      p = cameraPath(nightfall, t)
      const x = (t - endTransfer) / (STATION_DURATION - endTransfer)
      minute = 1059 + x * (153 + 20 * x)
    }
  }
  return { ...p, clock, minute }
}
