import { Kit, PI, R, random, finish, detail, steel, paint, enamel, glow } from './kit.js'
import { print, rect, text, EN, stroke, circle } from './surface.js'
import { directionBoard, lineBand } from './wayfinding.js'
import { buildBridge } from './bridge.js'
import {
  STEPS,
  RISE,
  GOING,
  RUN,
  MID,
  OPENING,
  BRIDGE,
  LOCAL,
  ISLANDS,
  wellsAt,
  LOWER_WELLS,
} from './layout.js'
import { BELT_SPEED, rampHeight } from './walk.js'

const steelCap = steel(0xc2bfb5),
  edge = enamel(0x3a4043),
  yellow = detail(0xf8bb2b)
const lamp = glow(0xfff9e9, 4),
  pale = enamel(0xe3e4df)
const glass = finish(
  { color: 0x84c3c1, roughness: 0.17, metalness: 0.44, transparent: true, opacity: 0.36, depthWrite: false },
  { casts: false, receives: false },
)()

// Modular glazed tile, with a two-course stripe and slight variations in grout.
function tile(local) {
  return print(
    'stair tiles ' + local,
    768,
    512,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#93958e')
      const rand = random(11)
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 6; i++) {
          const color =
            j === 2
              ? local
                ? '#d5af44'
                : '#94ac9c'
              : j === 3
                ? local
                  ? '#ecdbb5'
                  : '#bfcdc3'
                : rand() > 0.8
                  ? '#d3d0c7'
                  : '#e1e0d8'
          rect(c, 128 * i + 1, 64 * j + 1, 126, 62, color, 2)
          rect(c, 128 * i + 2, 64 * j + 1, 124, 2, '#fffc')
          rect(c, 128 * i + 2, 64 * j + 60, 124, 2, '#625f5730')
        }
    },
    0.18,
  )
}

function steps(k, surface, width) {
  const stone = surface.wall(0xb6ae9e, 1.67),
    nose = paint(0x393837)
  // Treads stop a hair inside the side plinths. The vertical lip at the
  // landing is only fitted to the last riser, not to the floor below.
  for (let i = 0; i < STEPS; i++) {
    const y = -(i + 1) * RISE,
      u = (i + 0.5) * GOING,
      lip = u + GOING * 0.5
    const drop = i === STEPS - 1 ? 0.018 : 0
    k.box(stone, 0, y - 0.123 - drop, u, width, 0.246, GOING)
    if (drop) continue
    k.box(nose, 0, y + 0.002, lip - 0.028, width - 0.025, 0.009, 0.059)
    k.box(steelCap, 0, y - 0.011, lip, width - 0.03, 0.025, 0.014)
    for (const d of [0.017, 0.033])
      k.box(detail(0x9d9a8c), 0, y + 0.007, lip - d, width - 0.027, 0.003, 0.004)
    for (const d of [-1, 1])
      k.face(yellow, (width / 2 - 0.174) * d, y + 0.009, lip - 0.026, 0.196, 0.043, 'top')
    k.face(
      surface.wear.rub,
      Math.cos(i * 2.1) * width * 0.259,
      y + 0.002,
      u - 0.026,
      0.317,
      0.135,
      'top',
      0.08,
    )
  }
  k.beam(stone, [0, -0.214, 0], [0, -MID - 0.214, RUN], width, 0.264)
  k.box(stone, 0, -0.143, -0.053, width, 0.282, 0.106)
  k.box(nose, 0, 0.008, -0.034, width, 0.012, 0.062)
  k.box(steelCap, 0, -0.014, -0.001, width, 0.032, 0.015)
}

function escalator(k, belt, x, up) {
  const pitch = GOING
  // A single moving comb of treads loops at the step pitch. Flat plates
  // mask the disappearing risers as the moving flight reaches each floor.
  for (let i = 0; i < STEPS; i++) {
    const y = -(i + 0.5) * RISE,
      u = (i + 0.5) * pitch
    belt.box(detail(0x575955), x, y - 0.099, u, 0.972, 0.206, pitch)
    for (let j = -13; j <= 13; j++) {
      belt.box(detail(0x858681), x + j * 0.034, y + 0.004, u, 0.017, 0.008, pitch - 0.01)
    }
    for (const d of [-1, 1]) belt.box(yellow, x + d * 0.458, y + 0.012, u, 0.034, 0.012, pitch)
    belt.box(yellow, x, y + 0.012, u + pitch / 2 - 0.016, 0.932, 0.013, 0.026)
  }
  for (const t of [-1, 1]) {
    const a = x + t * 0.577
    k.beam(edge, [a, -0.07, 0], [a, -MID - 0.07, RUN], 0.157, 0.58)
    k.beam(steelCap, [a, 0.155, 0], [a, -MID + 0.155, RUN], 0.16, 0.066)
    k.beam(glass, [a, 0.548, 0], [a, -MID + 0.548, RUN], 0.035, 0.69)
    k.beam(edge, [a, 0.908, 0], [a, -MID + 0.908, RUN], 0.095, 0.064)
    k.beam(glow(0xfff2dd, 1.75), [a - t * 0.035, 0.857, 0], [a - t * 0.035, -MID + 0.857, RUN], 0.011, 0.009)
    k.pipe(steelCap, [a, 0.248, 0], [a, -MID + 0.248, RUN], 0.019)
    for (let i = 0; i < 7; i++) {
      const u = (RUN * (i + 0.5)) / 7,
        y = (-MID * u) / RUN
      k.box(steelCap, a, y + 0.528, u, 0.041, 0.756, 0.018)
    }
    for (const bottom of [false, true]) {
      const u = bottom ? RUN : 0,
        y = bottom ? -MID : 0,
        d = bottom ? 1 : -1
      k.box(edge, a, y + 0.138, u + d * 0.168, 0.167, 0.269, 0.384, 0.036)
      k.box(pale, a, y + 0.51, u + d * 0.074, 0.079, 0.71, 0.199, 0.032)
      k.pipe(edge, [a, y + 0.908, u], [a, y + 0.908, u + d * 0.12], 0.046, 10)
      let prev = [a, y + 0.908, u + d * 0.12]
      for (let i = 1; i <= 14; i++) {
        const angle = (i * PI) / 14,
          next = [a, y + 0.57 + 0.338 * Math.cos(angle), u + d * (0.12 + 0.257 * Math.sin(angle))]
        k.pipe(edge, prev, next, 0.046, 10)
        prev = next
      }
      k.box(glow(bottom === up ? 0x77ff9b : 0xff4835, 2), a, y + 0.165, u + d * 0.365, 0.082, 0.041, 0.018)
    }
  }
  k.beam(edge, [x, -0.373, 0], [x, -MID - 0.373, RUN], 1.137, 0.23)
  for (const end of [0, 1]) {
    const y = -MID * end,
      z = RUN * end + (end ? 0.189 : -0.189)
    k.box(steelCap, x, y - 0.011, z, 1.045, 0.043, 0.66)
    for (let i = -14; i <= 14; i++) k.box(detail(0x555655), x + i * 0.032, y + 0.013, z, 0.009, 0.004, 0.508)
  }
}

function sourceNotice(local, d) {
  const title = d < 0 ? '上り' : '足元注意'
  return print(
    'stair safety ' + local + d,
    310,
    434,
    (c, w, h) => {
      rect(c, 0, 0, w, h, '#fffff4')
      rect(c, 0, 0, w, 32, local ? '#ead13c' : '#da4222')
      text(c, title, 155, 89, 49, '#262828', 760, 291)
      if (d < 0) {
        stroke(
          c,
          [
            [155, 303],
            [155, 157],
          ],
          '#305291',
          29,
        )
        stroke(
          c,
          [
            [83, 221],
            [155, 153],
            [225, 221],
          ],
          '#305291',
          30,
        )
      } else {
        stroke(
          c,
          [
            [56, 315],
            [155, 145],
            [254, 315],
          ],
          '#ce4c18',
          17,
          true,
        )
        text(c, '!', 155, 248, 101, '#262828', 860, 102, EN)
      }
      text(c, d < 0 ? 'UP' : 'Watch your step', 155, 373, 31, '#262828', 700, 287, EN)
      rect(c, 0, h - 13, w, 13, '#257344')
    },
    0.21,
  )
}

// Blue up and rose down arrows are fixed to the inner faces by the
// handrails. Use actual discs for the round floor markings and the decals.
function wallArrow(side) {
  return print(
    'stone flight arrow ' + side,
    256,
    256,
    (c, w, h) => {
      const accent = side < 0 ? '#2ba6b0' : '#da6685'
      circle(c, 128, 128, 128, accent)
      circle(c, 128, 128, 119, '#f1eddf')
      circle(c, 128, 128, 113, accent)
      rect(c, 61, 117, 128, 23, '#faf6e8')
      stroke(
        c,
        [
          [130, 61],
          [196, 128],
          [130, 195],
        ],
        '#faf6e8',
        24,
      )
    },
    0.068,
  )
}

// The unpowered local flight has solid, stone-clad returns. The coping
// wraps over the opening and meets the pair of round canopy posts.
function stoneReturn(k, surface, x, side) {
  const d = OPENING
  const shell = surface.wall(0xdfc9b8, 0.98),
    joint = detail(0x8a7b70)
  k.box(shell, x, 0.517, 0.5 * d, 0.183, 1.035, d)
  k.box(edge, x, 0.048, 0.5 * d, 0.199, 0.09, d + 0.008)
  for (const a of rails) {
    k.box(joint, x + a * 0.09, 0.539, 0.5 * d, 0.008, 0.008, d - 0.025)
    for (let i = 1; i < 10; i++) k.box(joint, x + a * 0.09, 0.51, (d * i) / 10, 0.009, 0.997, 0.007)
    k.face(surface.wear.rim, x + a * 0.094, 0.215, d * 0.5, d * 0.955, 0.262, a > 0 ? 'right' : 'left')
  }
  k.disc(
    wallArrow(side),
    x - side * 0.102,
    0.708,
    2.068,
    0.227,
    [0, side > 0 ? -R : R, PI + side * 0.534],
    32,
  )
  k.box(steelCap, x, 1.045, 0.5 * d, 0.217, 0.039, d + 0.015, 0.008)
  k.box(steelCap, x, 0.521, 0.01, 0.238, 1.041, 0.117, 0.011)
  k.box(pale, x, 0.983, -0.041, 0.197, 0.067, 0.036, 0.004)
  k.box(edge, x, 0.281, -0.073, 0.181, 0.553, 0.064, 0.006)
  k.box(0xf4bd31, x, 0.122, -0.109, 0.16, 0.088, 0.012)
  surface.contact(k, x, 0.12, 0.276, 0.42, 0.0025)
}
function guard(k, surface, x, side, masonry) {
  if (masonry) return stoneReturn(k, surface, x, side)
  const z = OPENING / 2,
    white = surface.shell(0xe5e2d6)
  k.box(white, x, 0.416, z, 0.186, 0.824, OPENING, 0.008)
  k.box(edge, x, 0.061, z, 0.212, 0.217, OPENING + 0.036)
  k.box(steelCap, x, 0.837, z, 0.213, 0.046, OPENING, 0.009)
  k.box(white, x, 1.095, z, 0.119, 0.085, OPENING + 0.08, 0.014)
  k.box(white, x, 1.005, z, 0.055, 0.043, OPENING)
  k.box(enamel(0x97775c), x, 1.147, z, 0.099, 0.023, OPENING, 0.009)
  for (let j = 0; j <= 6; j++) {
    const s = 0.05 + (j * (OPENING - 0.1)) / 6
    k.box(white, x, 0.903, s, 0.145, 0.357, 0.077, 0.008)
    k.box(steelCap, x, 0.438, s, 0.201, 0.853, 0.025, 0.005)
    k.box(detail(0x65615b), x + side * 0.103, 0.499, s, 0.013, 0.587, 0.016)
  }
  k.box(white, x, 0.547, 0, 0.246, 1.099, 0.167, 0.007)
  k.box(edge, x, 0.979, -0.026, 0.249, 0.143, 0.151)
  k.box(steelCap, x, 0.348, -0.099, 0.202, 0.683, 0.049, 0.007)
  k.box(0xd2b828, x, 0.184, -0.129, 0.191, 0.143, 0.015)
  surface.contact(k, x, 0.12, 0.243, 0.472, 0.003)
}

const rails = [-1, 1]
function stairRail(k, surface, x, attach, top, base, well) {
  const { s, dir } = well
  const rail = steel(0xb6afa2)
  const mounts = [
    [-0.232, 0.824],
    [-0.024, 0.824],
    [0.153, 0.744],
    [RUN - 0.154, -MID + 0.943],
    [RUN + 0.014, -MID + 0.857],
    [RUN + 0.246, -MID + 0.857],
  ]
  for (let i = 0; i < mounts.length; i++) {
    const [u, h] = mounts[i]
    if (i) k.pipe(rail, [x, h, u], [x, mounts[i - 1][1], mounts[i - 1][0]], 0.03, 14)
    k.sphere(rail, x, h, u, 0.03)
  }
  if (attach)
    for (let j = 0; j < 7; j++) {
      const u = 0.369 + (j * (RUN - 0.738)) / 6,
        y = 0.84 - (MID * u) / RUN
      k.pipe(rail, [x, y - 0.01, u], [x, y - 0.084, u], 0.015)
      k.pipe(steelCap, [x, y - 0.084, u], [x + 0.139 * attach, y - 0.084, u], 0.016)
    }
  else {
    for (let j = 1; j <= 6; j++) {
      const step = Math.round((j * STEPS) / 7 - 0.5),
        u = (step + 0.5) * GOING,
        y = -(step + 1) * RISE
      surface.pointContact(k, x, y + 0.003, u, 0.091)
      k.pipe(edge, [x, y - 0.007, u], [x, y + 0.012, u], 0.062, 17)
      k.pipe(steelCap, [x, y + 0.012, u], [x, y + 0.029, u], 0.055, 16, 0.042)
      k.pipe(rail, [x, y + 0.022, u], [x, 0.844 - (MID * u) / RUN, u], 0.029, 12)
    }
    for (const zone of [top, base]) zone.block('handrail', x * dir, s + (dir * RUN) / 2, 0.074, RUN + 0.54)
  }
  for (const [u, y] of [mounts[0], mounts.at(-1)]) {
    const height = u > 0 ? -MID : 0,
      zone = u > 0 ? base : top
    zone.block('handrail post', x * dir, s + dir * u, 0.09, 0.093)
    surface.pointContact(k, x, height + 0.002, u, 0.104)
    k.pipe(edge, [x, height, u], [x, height + 0.014, u], 0.062, 20)
    k.pipe(steelCap, [x, height + 0.012, u], [x, height + 0.028, u], 0.061, 16, 0.039)
    k.pipe(rail, [x, height + 0.026, u], [x, y, u], 0.031, 12)
  }
}

function flight(k, surface, top, base, well, local, belts) {
  const { s, dir, half, escalator: moving, lower } = well,
    w = 2 * half
  const at = (u) => s + dir * u,
    stone = surface.wall(0xbdb9ac, 1.71)
  const masonry = local && !lower && !moving
  const ceiling = lower ? 3.405 : 2.516
  const end = RUN + 0.042
  for (const t of rails) {
    const x = t * half
    top.block('stairs and guard rails', x, at(OPENING / 2), 0.337, OPENING + 0.303)
    base.block('tiled stairwell', x, at(RUN / 2), 0.31, RUN + 0.111)
    guard(k, surface, x, t, masonry)
    k.box(stone, x, (-MID - 0.051) / 2, end / 2, 0.14, MID - 0.027, end)
    // The riser panels end just before the slab. Return each lining
    // into the landing beam, including the small space above the sign.
    const reveal = OPENING + 0.084 - end
    k.box(stone, x, -(MID + 0.034) * 0.5, end + reveal * 0.5, 0.142, MID - 0.025, reveal + 0.006)
    k.box(steelCap, x - t * 0.077, -MID * 0.5, end + 0.034, 0.021, MID - 0.021, 0.066)
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 5; i++) {
        const u = ((j + 0.5) * end) / 5,
          y = (-(i + 0.5) * MID) / 5
        if (y < rampHeight(u) - 1.175) continue
        k.face(tile(local), x - 0.074 * t, y, u, end / 5, MID / 5, t > 0 ? 'left' : 'right')
      }
    }
    for (const u of [3.57, 5.668]) {
      const y = rampHeight(u) + 1.979
      k.box(steelCap, x - t * 0.094, y, u, 0.048, 0.123, 1.178)
      k.box(lamp, x - t * 0.123, y - 0.014, u, 0.018, 0.055, 1.132)
    }
    const trimEnd = end + 0.019
    k.box(edge, x, -MID + 0.078, (trimEnd + 4) / 2, 0.184, 0.155, trimEnd - 4, 0.003)
    const u = 4.574,
      y = rampHeight(u) + 1.353
    k.box(steelCap, x - t * 0.091, y, u, 0.026, 0.744, 0.542)
    k.face(sourceNotice(local, t), x - t * 0.107, y, u, 0.493, 0.697, t > 0 ? 'left' : 'right')
  }
  // Separate the top railing collider and the solid volume below the
  // incline. There is only one walking surface at the foot of the flight.
  top.block('stairwell rear railing', 0, at(OPENING), w + 0.16, 0.136)
  base.block('enclosed stair void', 0, at(RUN * 0.211), w + 0.176, RUN * 0.418)
  k.box(stone, 0, -MID * 0.5, 0, w + 0.105, MID - 0.074, 0.122)
  if (moving) {
    for (const t of rails) {
      const lane = 0.732 * t
      escalator(k, belts[t > 0 ? 1 : 0], lane, t > 0)
      for (const zone of [top, base]) {
        zone.block('moving handrail', lane * dir + dir * t * 0.582, at(RUN * 0.5), 0.186, RUN + 0.811)
      }
      k.beam(steelCap, [1.421 * t, -0.239, 0], [1.421 * t, -MID - 0.239, RUN], 2 * (half - 1.366), 0.823)
    }
    k.beam(edge, [0, -0.164, 0], [0, -MID - 0.164, RUN], 0.263, 0.828)
    k.beam(steelCap, [0, 0.204, 0], [0, -MID + 0.204, RUN], 0.27, 0.076)
    for (const zone of [top, base]) zone.block('escalator divider', 0, at(RUN * 0.5), 0.433, RUN + 0.802)
  } else {
    steps(k, surface, w - 0.135)
    for (const t of rails) stairRail(k, surface, (half - 0.182) * t, t, top, base, well)
    if (lower) stairRail(k, surface, 0, 0, top, base, well)
  }
  if (masonry) {
    const cladding = surface.wall(0xddc9b7, 1.2),
      joint = detail(0x918377)
    k.box(cladding, 0, 0.506, OPENING, w + 0.166, 1.017, 0.157)
    k.box(steelCap, 0, 1.039, OPENING, w + 0.202, 0.052, 0.161, 0.005)
    // Span the wall seam at platform height with a continuous lining.
    k.box(cladding, 0, -0.391, OPENING - 0.0892, w - 0.147, 2.795, 0.039)
    k.box(joint, 0, 0.427, OPENING - 0.11, w - 0.149, 0.009, 0.009)
    for (const y of [-0.178, -0.775, -1.374]) k.box(joint, 0, y, OPENING - 0.11, w - 0.149, 0.009, 0.008)
    for (const a of [-1, 0, 1]) k.box(joint, a * 0.643, -0.391, OPENING - 0.11, 0.008, 2.776, 0.008)
  } else {
    k.box(pale, 0, 0.406, OPENING, w + 0.181, 0.812, 0.133)
    k.box(pale, 0, 1.093, OPENING, w + 0.185, 0.079, 0.127, 0.008)
    for (const x of [-0.731, 0, 0.731]) k.box(pale, x, 0.92, OPENING, 0.057, 0.304, 0.061)
  }
  // Weather hood over the opening and the sign on the landing.
  const drop = MID - ceiling
  k.box(stone, 0, -drop / 2 - 0.024, OPENING, w + 0.122, drop + 0.048, 0.176)
  k.box(edge, 0, -drop + 0.103, OPENING - 0.015, w + 0.156, 0.177, 0.234)
  k.box(lamp, 0, -drop + 0.326, OPENING - 0.129, w - 0.39, 0.046, 0.083)
  const h = lower ? 2.855 : ceiling - 0.226
  const sw = w - 0.108
  k.box(edge, 0, -MID + h, OPENING, sw, 0.336, 0.154, 0.014)
  for (const a of rails)
    k.box(steelCap, a * sw * 0.361, -MID + (ceiling + h) / 2, OPENING, 0.037, ceiling - h, 0.033)
  const upwards = lower
    ? directionBoard('のりば　1・2　3・4', 'All platforms', 'up', '#20262a', '#ffffff')
    : lineBand(local, dir > 0)
  k.face(upwards, 0, -MID + h, OPENING + 0.084, sw - 0.058, 0.294, 'back')
  const exit = lower
    ? directionBoard('改札口　北口・南口', 'Exit   North & South Gates', 'up')
    : directionBoard('改札口・のりかえ', 'Ticket gates  /  Transfer', 'up')
  k.face(exit, 0, -MID + h, OPENING - 0.084, sw - 0.058, 0.294)
  if (lower) {
    const cap = surface.wall(0xc2bdb2)
    k.box(cap, 0, -0.524, -0.068, w + 0.076, 0.958, 0.148)
    k.box(edge, 0, -MID + 0.063, -0.132, w + 0.092, 0.157, 0.205)
  }
}

export function buildTransfers(scene, surface, world) {
  const k = new Kit('階段 · station stairs', 16)
  const belts = []
  function build(x, well) {
    const { dir, s, lower } = well,
      y = lower ? -MID : 0,
      r = dir > 0 ? 0 : PI
    const machines = well.escalator ? [new Kit('Down escalator'), new Kit('Up escalator')] : []
    const top = world.zone(x, lower ? 'mezz' : false),
      base = world.zone(x, lower ? true : 'mezz')
    const run = () => flight(k, surface, top, base, well, x === LOCAL, machines)
    k.at(x, y, s, r, () => {
      if (machines.length) machines[0].at(x, y, s, r, () => machines[1].at(x, y, s, r, run))
      else run()
    })
    machines.forEach((kit, i) => belts.push({ mesh: kit.finish(scene), dir, travel: i ? -1 : 1 }))
  }
  for (const x of ISLANDS) for (const w of wellsAt(x)) build(x, w)
  for (const well of LOWER_WELLS) build(well.x, well)
  k.finish(scene)
  const bridge = buildBridge(scene, surface, world)
  return (seconds, { y, z }) => {
    const phase = ((seconds * BELT_SPEED) % GOING) - GOING / 2
    for (const { mesh, dir, travel } of belts) {
      mesh.position.set(0, (-phase * travel * MID) / RUN, -phase * travel * dir)
    }
    // Include the full passage under the track bed, even between the
    // stairs. The extra clearance on either end covers angled sightlines
    // through stair mouths and the glazing of both lift shafts.
    const s = -z
    bridge.visible = y < 3.3 && s > BRIDGE.near - 26 && s < BRIDGE.far + 26
  }
}
