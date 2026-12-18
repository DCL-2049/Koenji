import * as T from 'three/webgpu'
import { Kit, PI, R, random, finish, city, rgb, enamel, steel, detail, glow } from './kit.js'
import { canvas, texture, print, text, vertical, rect, gradient, stroke, EN } from './surface.js'

import { STREET_Y as pavement, routes, LANE_WIDTH } from './road.js'
import { PLAZA } from './layout.js'
import { districtBlocks, roadSurfaces } from './district.js'
import { shoppingStreets, shopsBySquare } from './arcades.js'
import { streetFurniture } from './plazas.js'
import { pavedPlazas } from './pavement.js'
import { stationFront } from './stationFront.js'
import { posters } from './shops.js'
const rand = random(5339)
const pick = (colors) => colors[Math.floor(rand() * colors.length)]
const greys = [0x9b9a92, 0xc0baaa, 0xbdbab4, 0x716e66, 0xb6aba1, 0x8a837c]
const tint = [0x666869, 0x354549, 0x6d7171, 0x525759, 0x485058, 0x484744, 0x777677]
const frame = city(0xb9b9b2)

function tileFinish() {
  const c = canvas(512)
  rect(c, 0, 0, 512, 512, '#ada99f')
  for (let i = 0; i < 256; i++) {
    const x = (i % 16) * 32,
      y = (i >> 4) * 32
    const v = 224 + rand() * 13
    rect(c, x, y, 31, 31, 'rgb(' + v + ',' + (v - 1) + ',' + (v - 4) + ')')
    rect(c, x, y, 31, 1, '#ffffff66')
    rect(c, x + 30, y, 1, 31, '#7b6c5e55')
  }
  for (let i = 0; i < 182; i++) {
    rect(c, rand() * 512, rand() * 512, rand() * 4, rand() * 410, '#665e5209')
  }
  for (let i = 0; i < 24580; i++) rect(c, rand() * 512, rand() * 512, 1, 1, '#6d5d492f')
  return finish({ map: texture(c, true), roughness: 0.91 }, { casts: false, receives: false })
}

function acUnit(k, x, y, s, scale = 1) {
  k.box(city(0xc5c1b8), x, y, s, 0.924 * scale, 0.604 * scale, 0.395 * scale)
  const z = s - 0.228 * scale
  k.disc(city(0x545556), x - 0.109 * scale, y, z, 0.241 * scale, 'front', 14)
  k.box(city(0x898b89), x + 0.302 * scale, y, z, 0.033, 0.58 * scale, 0.013)
  for (let i = -4; i <= 4; i++)
    k.box(frame, x - 0.105 * scale, y + i * 0.051 * scale, z - 0.024, 0.523 * scale, 0.014, 0.015)
}

function shopSigns() {
  const red = '#b20e28',
    blue = '#244176',
    white = '#eaeae8'
  return {
    dental: print(
      'clinic',
      768,
      258,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#e9eef2')
        rect(c, 26, 92, 116, 36, blue)
        rect(c, 66, 53, 36, 116, blue)
        text(c, '高円寺歯科', 454, 98, 96, blue, 700, 562)
        text(c, '一般歯科 ・ 小児歯科 ・ 矯正歯科', 452, 201, 25, blue, 600, 513)
      },
      0.32,
    ),
    dentalSide: print(
      'clinic side',
      160,
      870,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#e9eef2')
        rect(c, 0, 0, w, 112, blue)
        text(c, '歯', w / 2, 46, 78, white)
        vertical(c, '高円寺歯科', w / 2, 137, 113, blue, 141, 630)
      },
      0.34,
    ),
    karaoke: print(
      'karaoke',
      786,
      264,
      (c, w, h) => {
        rect(c, 0, 0, w, h, red)
        text(c, 'カラオケ', 304, 94, 132, white, 850, 541)
        text(c, '夜の音楽室', 302, 211, 43, '#ffe195', 740)
        rect(c, 592, 33, 161, 180, '#f9eee4', 12)
        text(c, '♪', 668, 113, 157, red, 850)
        rect(c, 0, 241, w, 23, '#86162b')
      },
      0.22,
    ),
    karaokeSide: print(
      'karaoke side',
      162,
      866,
      (c, w, h) => {
        rect(c, 0, 0, w, h, red)
        rect(c, 0, 0, w, 123, white)
        text(c, '24H', 81, 68, 62, red, 800, 0, EN)
        vertical(c, 'カラオケ', 82, 135, 127, white, 173, 830)
      },
      0.23,
    ),
    cross: print(
      'pharmacy',
      320,
      380,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#e8e9dc')
        rect(c, 39, 101, 242, 84, '#167e61')
        rect(c, 118, 22, 84, 242, '#167e61')
        text(c, '薬　局', 160, 314, 68, '#144534', 750)
      },
      0.31,
    ),
    medicine: print(
      'drugstore',
      270,
      498,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#f9f9eb')
        rect(c, 0, 0, w, 137, '#b12129')
        text(c, 'くすり', 135, 56, 68, '#fff', 740, 241)
        rect(c, 53, 219, 164, 59, '#1b8064')
        rect(c, 105, 164, 59, 169, '#1b8064')
        text(c, '高円寺', 135, 384, 49, '#23534a', 710)
        text(c, '薬局', 135, 444, 49, '#23534a', 720)
      },
      0.262,
    ),
    clinic: print(
      'medical',
      760,
      166,
      (c, w, h) => {
        rect(c, 0, 0, w, h, '#efeeeb')
        rect(c, 25, 61, 97, 37, '#9a1c26')
        rect(c, 55, 30, 37, 97, '#9a1c26')
        text(c, '高円寺クリニック', 443, 72, 63, '#243256', 710, 588)
      },
      0.284,
    ),
  }
}

function wallSign(k, art, x, y, z, w, h) {
  k.box(city(0x4f4e4b), x, y, z, w + 0.086, h + 0.095, 0.163)
  k.face(art, x, y, z - 0.108, w, h)
  for (const dx of [-0.34, 0, 0.34]) {
    k.box(city(0x474444), x + dx * w, y + h / 2 + 0.063, z - 0.184, 0.039, 0.047, 0.333)
    k.box(city(0x333332), x + dx * w, y + h / 2 + 0.063, z - 0.331, 0.164, 0.095, 0.134, 0, [-0.49, 0, 0])
  }
}

function blade(k, art, x, y, s, w, h) {
  k.box(city(0x77716c), x, y, s, 0.211, h + 0.12, w + 0.064)
  k.box(city(0x4c4543), x, y + h / 2, s, 0.242, 0.063, w + 0.122)
  for (const side of [-1, 1]) {
    k.face(art, x + 0.133 * side, y, s, w, h - 0.053, side > 0 ? 'right' : 'left')
    k.box(city(0x4a4846), x, y + side * 0.417 * h, (s + w / 2) / 2, 0.134, 0.099, Math.abs(s + w / 2))
  }
}

function foliage(seed, willow = false) {
  const c = canvas(512),
    rng = random(seed)
  // Paint small overlapping sprays, darker on their lower and inner edges.
  // The cutouts are distributed through a branched three-dimensional crown.
  for (let i = 0; i < (willow ? 97 : 113); i++) {
    const angle = rng() * 2 * PI,
      length = Math.sqrt(rng()) * (172 + 30 * Math.cos(5 * angle + seed) + 15 * Math.sin(3 * angle))
    const x = 256 + Math.cos(angle) * length,
      y = 256 + Math.sin(angle) * length
    const value = 0.512 + rng() * 0.403 + 0.33 * Math.cos(angle + 1.42) - 0.08 * (y / 512)
    stroke(
      c,
      [
        [256, 347],
        [x * 0.55 + 111, y * 0.7 + 83],
        [x, y],
      ],
      '#36331e',
      2,
    )
    for (let j = 0; j < 57; j++) {
      const a = rng() * PI * 2,
        r = 52 * Math.sqrt(rng())
      const u = x + Math.cos(a) * r * (willow ? 0.347 : 1),
        v = y + Math.sin(a) * r * (willow ? 1.292 : 0.74)
      const l = value * (0.38 + rng() * 0.6 + (0.23 * (y - v)) / 44) + rng() * 0.17
      c.fillStyle =
        'rgb(' +
        ((willow ? 117 : 79) * l + 13) +
        ',' +
        ((willow ? 139 : 102) * l + 15) +
        ',' +
        (44 * l + 7) +
        ')'
      c.beginPath()
      c.ellipse(
        u,
        v,
        (willow ? 1.5 : 2) + rng() * 4,
        2 + rng() * (willow ? 12 : 3.3),
        willow ? rng() * 0.58 - 0.29 : rng() * PI,
        0,
        PI * 2,
      )
      c.fill()
    }
  }
  const map = texture(c)
  map.anisotropy = 2
  const leaf = finish({ map, side: T.DoubleSide, alphaTest: 0.398 }, { unlit: true })
  leaf().mat.userData.tree = true
  return leaf
}

function greenery(k, surface) {
  const leaves = [foliage(916), foliage(23), foliage(333)]
  const drooping = foliage(74, true)
  const bark = city(0x4a433d)
  function spray(x, y, s, w, h, l, m = 1, willow = false, roll = 0) {
    const material = willow ? drooping : pick(leaves)
    k.face(material(new T.Color(l * m, l, l * (1.12 - m * 0.17))), x, y, s, w, h, [
      willow ? 0.119 : rand() - 0.481,
      rand() * PI,
      roll,
    ])
  }
  const branch = random(61819358)
  // The crown is made of forked branches with small crossing leaf sprays.
  // Smooth the normals around each clump, independently of the orientation
  // of the leaf cards, for soft two-sided light across the whole tree.
  const patch = new T.PlaneGeometry()
  const pin = new T.Vector3(),
    normal = new T.Vector3(),
    euler = new T.Euler()
  const crowns = (k.group.userData.crowns = [])
  function branchTips(cx, cy, cs, r, x, y, s, w, h, value, tint, willow = false) {
    const rot = branch() * PI,
      tilt = willow ? 0.077 : branch() * 1.935 - 0.822
    const roll = willow ? (branch() - 0.5) * 0.17 : branch() * 1.27 - 0.635
    euler.set(tilt, rot, roll, 'YXZ')
    const { position, uv, normal: n } = patch.attributes
    for (let i = 0; i < 4; i++) {
      pin.set((uv.getX(i) - 0.5) * w, (uv.getY(i) - 0.5) * h, 0).applyEuler(euler)
      position.setXYZ(i, pin.x, pin.y, pin.z)
      normal
        .set(x - cx + pin.x * 0.84, 0.784 * (y - cy + pin.y) + r * 0.119, cs - s + pin.z * 0.84)
        .normalize()
      n.setXYZ(i, normal.x, normal.y, normal.z)
    }
    patch.computeBoundingBox()
    const shader = willow ? drooping : leaves[Math.floor(branch() * leaves.length)]
    const color = new T.Color(value * tint, value, value * (1.161 - 0.218 * tint))
    k.put(patch, shader(color), x, y, s)
  }
  function tree(x, s, h, r, willow = false, ground = pavement) {
    const clear = pavement + 3.51
    const base = Math.max(clear + r * 0.552, pavement + h - r * 1.156)
    const value = branch() * 0.193 + 0.933,
      tint = 0.781 + branch() * 0.377
    const spreadX = 0.77 + branch() * 0.31,
      spreadS = 0.83 + branch() * 0.252
    const px = x + (branch() - 0.5) * 0.206,
      pz = s + (branch() - 0.5) * 0.195
    const fork = Math.max(clear - 0.651, base - r * 0.844)
    surface.pointContact(k, x, ground + 0.014, s, 0.689)
    k.pipe(bark, [x, pavement - 0.102, s], [px, fork, pz], r * 0.068, 9, r * 0.037)
    k.pipe(bark, [px, fork - 0.061, pz], [x, base + r * 0.324, s + 0.114], r * 0.038, 8, r * 0.014)
    const phase = branch() * PI
    const scale = (x, y, z, w, b, d) => crowns.push([x, y, z, w, b, d])
    scale(x, base + 0.201 * r, s, r * 0.601 * spreadX, r * 0.774, r * 0.609 * spreadS)
    for (let j = 0; j < 11; j++) {
      const f = j * 2.399 + phase + branch() * 0.456
      const rr = r * (0.414 + branch() * 0.497) * (j < 8 ? 1 : 0.514)
      const vx = Math.cos(f) * rr * spreadX,
        vz = Math.sin(f) * rr * spreadS
      const dy = j < 8 ? branch() * 0.735 - 0.138 : 0.611 + branch() * 0.271
      const v = base + dy * r
      const y0 = fork + (base - fork) * (0.098 + branch() * 0.58)
      const mid = [px + vx * 0.399, y0 + (v - y0) * 0.424, s + vz * 0.394]
      k.pipe(bark, [px + ((x - px) * (y0 - fork)) / (base - fork), y0, pz], mid, r * 0.024, 6, r * 0.016)
      if (j % 2 === 0) scale(x + vx * 0.961, v, s + vz * 0.923, r * 0.376, r * 0.447, r * 0.368)
      // Splitting the outer branches yields a broken outline. Each terminal
      // group has a slightly different leaf size and angle to its neighbour.
      for (let b = 0; b < 3; b++) {
        const x1 = x + vx + (branch() - 0.5) * r * 0.418
        const s1 = s + vz + (branch() - 0.5) * r * 0.454
        const y1 = Math.max(clear + 0.099, v + (branch() - 0.5) * r * 0.535)
        const end = [x1, y1, s1]
        k.pipe(bark, mid, end, r * 0.014, 5, 0.006)
        const lit = value * (0.521 + branch() * 0.396 + ((y1 - base) * 0.377) / r)
        const size = r * (0.447 + branch() * 0.499)
        for (let u = 0; u < 2; u++) {
          const w = size * (0.82 + 0.297 * branch())
          const h = w * (0.74 + 0.451 * branch())
          const py = Math.max(y1 + r * (branch() - 0.457) * 0.218, clear + 0.505 * Math.hypot(w, h))
          branchTips(
            x,
            base,
            s,
            r,
            x1 + vx * branch() * 0.097,
            py,
            s1 + vz * branch() * 0.13,
            w,
            h,
            lit,
            tint,
          )
        }
        // Occasional little shoots above and beyond the main clump.
        if (b === 1) {
          const dir = branch() * PI * 2
          const x2 = x1 + 0.31 * size * Math.cos(dir),
            s2 = s1 + 0.31 * size * Math.sin(dir)
          const y2 = Math.max(clear + size * 0.366, y1 + size * (0.304 + branch() * 0.156))
          k.pipe(bark, end, [x2, y2, s2], 0.012, 5, 0.003)
          branchTips(x, base, s, r, x2, y2, s2, size * 0.48, size * 0.426, lit * 1.234, tint)
        }
        if (willow)
          for (let u = 0; u < 3; u++) {
            const w = (0.319 + branch() * 0.27) * r
            const h = w * (2.09 + branch() * 0.964)
            branchTips(
              x,
              base,
              s,
              r,
              x1 + vx * 0.354,
              Math.max(clear + h * 0.526, y1 - h * 0.31),
              s1 + vz * 0.354,
              w,
              h,
              0.69 + branch() * 0.249,
              1.102,
              true,
            )
          }
      }
    }
  }
  function hedge(x, s, w, d, height) {
    const y = pavement + 0.15 + height
    k.box(city(0x3f4a29), x, y + 0.154, s, w - 0.079, 0.263, d - 0.094)
    const nx = Math.ceil(w / 0.661),
      nz = Math.ceil(d / 0.627)
    for (let j = 0; j < nx; j++)
      for (let i = 0; i < nz; i++) {
        const px = x + ((j + 0.5) / nx - 0.5) * w
        const z = s + ((i + 0.5) / nz - 0.5) * d
        for (let q = 0; q < 3; q++)
          spray(
            px,
            y + 0.37 + rand() * 0.09,
            z,
            1.244,
            0.745,
            rand() * 0.525 + 0.648,
            1.057,
            false,
            0.08 * rand(),
          )
        k.face(pick(leaves)(), px, y + 0.537 + rand() * 0.073, z, 1.18, 1.188, [
          -R + 0.131 * rand(),
          rand() * PI,
          0.04,
        ])
      }
  }
  // The ginkgo and zelkova are set away from the four live traffic lanes.
  for (const [x, s, h, r] of [
    [11.128, -71, 11, 2.1],
    [10.974, -56.61, 12.3, 2.403],
    [11.014, -42.3, 9.387, 2.252],
    [12.972, -29.024, 10.563, 2.366],
    [16.109, -18.138, 9.68, 2.589],
    [15.56, 49.144, 8.331, 2.667],
    [14.737, 59.338, 8.236, 2.396],
    [13.081, 68.09, 7.728, 2.381],
    [13.477, 75.872, 8.395, 2.402],
    [12.516, 80.913, 10.726, 1.968],
    [11.075, 103.327, 10.3, 1.732],
    [14.464, 122.618, 11.24, 2.2],
    [11.779, 143.7, 12.2, 2.1],
    [13.927, 172.553, 9.857, 2.316],
    [-26.881, 58.895, 7.132, 2.163],
    [-28.673, 81.971, 10.113, 2.936],
    [-26.341, 17.713, 9.51, 2.716],
    [-25.938, -59.06, 11.32, 1.913],
    [-29.135, 116.303, 12.21, 2.791],
    [-28.636, 137.829, 10.365, 2.623],
    [38.616, -10.42, 9.211, 2.886],
    [63.114, -14.319, 11.052, 3.215],
    [70.862, 38.213, 11.225, 2.467],
    [70.298, 11.214, 10.701, 2.142],
    [-69.471, 35.844, 9.105, 3.207],
    [-71.607, 17.345, 10.151, 3.212],
    [-68.235, 9.097, 11.27, 3.097],
    [-41.173, 62.151, 7.191, 2.393],
  ])
    tree(x, s, h, r)
  return { tree, hedge }
}

const shopData = [
  ['高円寺駅前', '不動産', '#145c9d'],
  ['カメラ', 'イースト', '#bf4428'],
  ['喫茶', 'あさひ', '#7c3930'],
  ['高円寺', '書店', '#265779'],
  ['ホテル', '東京', '#255150'],
  ['音楽', 'スタジオ', '#333847'],
  ['南口', '商店街', '#8c201c'],
  ['スーパー', 'まるいち', '#8e4d24'],
]
function shop(n) {
  const [top, bottom, color] = shopData[n % shopData.length]
  return print(
    'local shop' + (n % shopData.length),
    584,
    219,
    (c, w, h) => {
      rect(c, 0, 0, w, h, color)
      rect(c, 5, 5, w - 10, 72, '#ebece5')
      text(c, top, w / 2, 34, 48, color, 800)
      text(c, bottom, w / 2, 136, 96, '#f6f2e8', 740, 518)
    },
    0.18,
  )
}

// The buildings use the municipal survey. The painted boards are
// interpretations of storefronts in the reference views.
function facadeArt(signs) {
  return (k, o, wall, floor, storeys) => {
    if (shopsBySquare(k, o, wall, floor, storeys)) return
    const { w, h, xn } = wall
    const height = Math.min(2.166, floor * 0.677)
    if (o.id === 390 && xn < -0.9 && w > 9) {
      wallSign(k, signs.karaoke, -3.05, 3 * floor + 0.237, -0.398, 5.482, 1.873)
      blade(k, signs.karaokeSide, -w * 0.429, 2.663 * floor, -1.034, 1.186, 5.64)
      wallSign(k, shop(5), 3.18, 3 * floor + 0.25, -0.424, 5.116, 1.789)
    } else if (o.id === 395 && w > 6 && xn < 0) {
      // The street end has a 3 m wide rooftop room. Its near corner
      // begins at +0.78 on this wall. Keep the whole support rack clear.
      const steel = city(0x676158),
        end = wall.sn < -0.75
      const width = end ? 4.22 : 6.553,
        xc = end ? -1.507 : 0
      const dy = width / 6.553
      for (const f of [-0.433, -0.146, 0.146, 0.433]) {
        const a = xc + width * f
        k.box(steel, a, h + 1.38 * dy, 0.315, 0.103, 2.815 * dy, 0.104)
        k.beam(steel, [a, h + 0.014, 1.29], [a, h + 2.42 * dy, 0.336], 0.077, 0.085)
      }
      for (const y of [0.473, 2.327]) k.box(steel, xc, h + y * dy, 0.174, width - 0.107, 0.071, 0.084)
      wallSign(k, signs.dental, xc, h + 1.442 * dy, 0.017, width, 2.182 * dy)
      const left = xc - width * 0.486
      k.box(steel, left, h + 0.111, -0.394, 0.135, 0.312, 0.849)
      blade(k, signs.dentalSide, left, h - 0.277, -0.991, 1.122, 5.554)
    } else if (o.id === 389 && w > 5.2) {
      wallSign(k, signs.clinic, 0, h - 1.692, -0.416, Math.min(w - 0.5, 5.942), 1.692)
      blade(k, signs.cross, -w * 0.438, h - 1.309, -1.012, 1.641, 1.673)
    } else if (w > 3.641 && storeys >= 3 && o.id % 3 !== 0) {
      const z = Math.min(4, storeys - 1) * floor
      wallSign(k, shop(o.id + 3), 0, z - 0.78, -0.47, Math.min(w * 0.897, 5.47), height)
      if (w > 5.8 && o.id % 6 === 2) blade(k, signs.medicine, w * 0.41, z - 1, -1.193, 1.514, 3.776)
    }
  }
}
export function town(scene, surface) {
  const area = new T.Group()
  area.name = 'Kōenji · Suginami'
  scene.add(area)
  const tile = tileFinish(),
    signs = shopSigns()
  const colors = {
    390: 0xc6b9a6,
    395: 0xb39f8b,
    471: 0xebeae4,
    467: 0xdccfb9,
    253: 0xe5c390,
    252: 0xbeb1a2,
    786: 0xe4e4d9,
    785: 0x766453,
    905: 0xd1d5d3,
    965: 0x493c3b,
    396: 0xafa9a0,
    960: 0x77594c,
    719: 0xa66751,
    716: 0x9e6546,
    720: 0x373337,
    721: 0x4e4143,
    722: 0x635145,
    723: 0x886960,
    709: 0x413a38,
    790: 0x888481,
    908: 0x6c7779,
    383: 0xd8dbd9,
    902: 0xb5b6b6,
    760: 0xe4dbd0,
  }
  const pane = districtBlocks(area, surface, {
    ac: acUnit,
    tile,
    shop,
    poster: posters,
    bill: facadeArt(signs),
    colors,
  })
  const k = new Kit('Pavements and street furniture', 57, -7.755)
  const ground = finish({ roughness: 0.931 }, { casts: false, receives: true })
  ground().mat.userData.busBay = true
  k.box(ground(0x4e4a46), -8, pavement - 0.176, 24, 694, 0.166, 922)
  roadSurfaces(k)
  pavedPlazas(k)
  stationFront(k, { tile, pane, ac: acUnit })
  streetFurniture(k, { surface, tile, ...greenery(k, surface) })
  shoppingStreets(k)
  k.finish(area)
  return area
}
