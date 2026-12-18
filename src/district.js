// Adapted from Project PLATEAU, Suginami City 2023. See SOURCES.md.
// Coordinates are metres in the station frame, with horizontal axes x, s.
// The 226 closest LoD2 shells use indexed vertices in centimetres.
// Farther away we use surveyed footprints, heights and storey counts.
import * as T from 'three/webgpu'
import { Kit, PI, R, random, city, finish, glow } from './kit.js'
import { landmark, rooftopLandmark, steppedShops } from './commercial.js'
import { elevationPanels } from './elevations.js'
import { shopSpill } from './streetLight.js'
import { STREET_Y } from './road.js'
import { backgroundSkins, glazing } from './windows.js'
import district from './district.json'
import horizon from './horizon.json'
import appearances from './appearance.json'
import { roofSurfaces } from './roofscape.js'

export const grade = STREET_Y + 0.081
const neutral = [0xebe3cf, 0xc1b7a7, 0xd7d2c6, 0xb0a59c, 0xcfc9c0, 0xc6c2b7, 0xe7e8df, 0x9e8f81, 0xd2cfbd]
const sides = [-1, 1]
const indexPairs = (a) => Array.from({ length: a.length / 2 }, (_, i) => [a[2 * i], a[2 * i + 1]])
function bounds(r) {
  let a = Infinity,
    b = -Infinity,
    c = Infinity,
    d = -Infinity
  for (const [x, s] of r) {
    a = Math.min(a, x)
    b = Math.max(b, x)
    c = Math.min(c, s)
    d = Math.max(d, s)
  }
  const x = (a + b) / 2,
    s = (c + d) / 2
  return { x, s, w: b - a, d: d - c, a, b, c, e: d }
}
function footprint(row) {
  const [id, h, floors, usage, ...points] = row
  const r = indexPairs(points)
  return { id, h, floors, usage, r, ...bounds(r), model: district.models[id] }
}
const buildings = district.buildings.map(footprint)

// A triangle fan folds over itself on the dog-leg blocks around the
// arcade. Earcut in the principal plane preserves those returns and the
// interior courtyards. Use the original winding for light and culling.
export function sheet(k, style, loops, face, tc) {
  let axis = 0
  for (let j = 1; j < 3; j++) if (Math.abs(face[j]) > Math.abs(face[axis])) axis = j
  const to2d = (loop) => loop.map((v) => new T.Vector2(v[(axis + 1) % 3], v[(axis + 2) % 3]))
  const polys = loops.map(to2d)
  const triangles = T.ShapeUtils.triangulateShape(polys[0], polys.slice(1))
  if (!triangles.length) return
  const [x, s] = loops[0][0]
  const p = [],
    index = [],
    uv = [],
    v = loops.flat()
  for (let i = 0; i < v.length; i++) {
    const [u, t, y] = v[i]
    p.push(u - x, y, s - t)
    if (tc) uv.push(...tc(v[i]))
  }
  for (const [a, b, c] of triangles) index.push(a, face[axis] > 0 ? b : c, face[axis] > 0 ? c : b)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  if (tc) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  k.put(g, style, x, grade, s)
}

function normal(points) {
  const n = [0, 0, 0]
  let a = points.at(-1)
  for (const b of points) {
    for (let j = 0; j < 3; j++) n[j] += (a[(j + 1) % 3] - b[(j + 1) % 3]) * (a[(j + 2) % 3] + b[(j + 2) % 3])
    a = b
  }
  return n
}
function surfaces(o, wall, roof) {
  const model = o.model
  if (model) {
    const [flat, polys] = model
    const points = Array.from({ length: flat.length / 3 }, (_, j) => [
      flat[3 * j] / 100,
      flat[3 * j + 1] / 100,
      flat[3 * j + 2] / 100,
    ])
    for (const [top, ...rings] of polys) {
      const loops = rings.map((r) => r.map((i) => points[i]))
      const face = normal(loops[0])
      if (top || Math.abs(face[2]) > 0.18 * Math.hypot(face[0], face[1])) {
        roof(loops, face)
        continue
      }
      wall(loops, face)
    }
  } else {
    const ring = o.r.map(([x, s]) => [x, s, o.h])
    if (normal(ring)[2] < 0) ring.reverse()
    roof([ring], [0, 0, 1])
    let a = ring.at(-1)
    for (const b of ring) {
      const lower = [[a[0], a[1], 0], [b[0], b[1], 0], b, a]
      wall([lower], normal(lower))
      a = b
    }
  }
}
function projection(outer, [nx, ns]) {
  const length = Math.hypot(nx, ns)
  if (length < 0.001) return
  const dx = -ns / length,
    ds = nx / length
  const along = (p) => p[0] * dx + p[1] * ds
  const v = outer.map(along),
    heights = outer.map((p) => p[2])
  const l = Math.min(...v),
    r = Math.max(...v),
    a = Math.min(...heights),
    b = Math.max(...heights)
  const w = r - l,
    d = b - a
  const middle = (l + r) * 0.5 - v[0],
    x = outer[0][0] + dx * middle,
    s = outer[0][1] + ds * middle
  // The wall may step down or slope. Fit the fenestration below its
  // lower eave, and omit short upstands between neighbouring roof faces.
  const edge = heights.filter((y) => y > a + 0.9)
  const h = (edge.length ? Math.min(...edge) : b) - a
  return { x, s, w, d, a, h, along, l, yaw: Math.atan2(ds, dx), xn: ds, sn: -dx }
}

function inside(r, x, s) {
  let t = false,
    prev = r.at(-1)
  for (const p of r) {
    if (prev[1] > s !== p[1] > s && x < ((prev[0] - p[0]) * (s - p[1])) / (prev[1] - p[1]) + p[0]) t = !t
    prev = p
  }
  return t
}

function roomFor(o, wall, at = 0) {
  const x = wall.x + wall.xn * 0.797,
    s = wall.s + wall.sn * 0.797
  if (x < 8.312 && x > -24.01) return false
  for (const b of buildings) {
    if (b === o || b.h < at + 0.324 || b.a > x || b.b < x || b.c > s || b.e < s) continue
    if (inside(b.r, x, s)) return false
  }
  return true
}

function wallDistance(w) {
  // Both platforms and the views through the two public openings.
  const dx = w.x > 0 ? w.x - 4 : -19.52 - w.x,
    dz = Math.max(0, Math.abs(w.s - 48) - 119)
  const range = Math.hypot(Math.max(0, dx), dz)
  const front = -Math.sign(w.x) * w.xn
  const plaza = Math.max(0, Math.hypot(w.s - 3, w.x - (w.x > 0 ? 23 : -31)) - 14)
  return {
    range,
    detail:
      ((range < 35 && front > -0.485) ||
        plaza < 47 ||
        (w.x < 90 && w.x > 65 && w.s > 37 && w.s < 65) ||
        (w.x < -60 && w.x > -79 && w.s > 35 && w.s < 85) ||
        (w.x <= -79 && w.x >= -132.32 && w.s > 43 && w.s < 68 && w.xn > -0.34)) &&
      w.h > 2.4 &&
      w.w > 1.47,
  }
}

export function roadSurfaces(k) {
  const asphalt = finish({ roughness: 0.897 }, { casts: false, receives: true })
  asphalt().mat.userData.busBay = true
  for (const r of district.roads) {
    const ring = indexPairs(r).map(([x, s]) => [x, s, -0.129])
    sheet(k, asphalt(0x393939), [ring], [0, 0, 1])
  }
}
const white = city(0xe7e3d9),
  chrome = city(0xa4a39d),
  lead = city(0x4e5050),
  belt = city(0x77716b)
function balustrade(k, x, y, w, h, style, color) {
  const d = 0.818
  k.box(lead, x, y - 0.092, -0.433, w, 0.147, d + 0.075)
  k.box(color, x, y, -0.449, w, 0.106, d + 0.123)
  k.box(chrome, x, y + 1.09, -0.835, w, 0.052, 0.074)
  if (style === 1) {
    k.box(city(0x636c6d), x, y + 0.528, -0.861, w - 0.112, 0.892, 0.063)
    for (const s of sides) k.box(color, x + s * (w * 0.5 - 0.052), y + 0.566, -0.478, 0.092, 1.126, 0.928)
    k.box(lead, x, y + 0.217, -0.881, w, 0.053, 0.034)
  } else if (style === 2) {
    k.box(color, x, y + 0.486, -0.856, w, 0.897, 0.179)
    k.box(white, x, y + 0.925, -0.86, w, 0.047, 0.211)
    for (const t of sides) k.box(lead, x + t * (w * 0.48), y + 0.964, -0.828, 0.039, 0.234, 0.053)
  } else {
    const c = Math.floor(w / 0.176)
    for (let j = 0; j <= c; j++)
      k.box(belt, x + (j / c - 0.5) * (w - 0.06), y + 0.579, -0.83, 0.034, 1.021, 0.054)
    k.box(chrome, x, y + 0.153, -0.835, w, 0.047, 0.058)
  }
  for (const t of sides) {
    k.box(chrome, x + w * 0.476 * t, y + 1.089, -0.433, 0.053, 0.055, 0.851)
    k.box(lead, x + t * w * 0.364, y - 0.263, -0.267, 0.093, 0.302, 0.53)
  }
}

// The street-level shopfront can be much longer than the upper block.
// Slide into each contiguous strip of its actual surveyed wall, keeping
// vents and windows off exposed roofs and the spaces between towers.
function upperRooms(k, o, loops, wall, height, pane, props) {
  if ((o.id === 395 || o.id === 396) && wall.sn < -0.81 && wall.a < 0.98 && wall.w > 6) return
  const { x, s, w, yaw, xn, sn, along, l } = wall
  if (w < 1.46 || height > wall.a + wall.d - 1.295) return
  const local = loops.map((r) => r.map((v) => [along(v) - l - w * 0.5, v[2]]))
  const inset = Math.max(...loops[0].map((p) => Math.abs((p[0] - x) * xn + (p[1] - s) * sn)))
  if (inset > 0.081) return
  const rng = random(o.id * 3327 + Math.round(x * 43 - s * 62))
  const terracotta = o.id === 719
  const stair = o.id === 383
  const render = city(terracotta ? 0xae725c : stair ? 0xdbdada : 0xbdbab5)
  const shadow = city(0x423d3b)
  const rail = city(terracotta ? 0xc09378 : 0x908c84)
  for (const part of elevationPanels(local, height)) {
    const { left, right, y, top } = part
    const h = top - y,
      span = right - left,
      offset = (left + right) * 0.5
    if (span < 1.346 || h < 1.282) continue
    const u = x - sn * offset,
      v = s + xn * offset
    if (!roomFor(o, { x: u, s: v, xn, sn }, y)) continue
    const core = h < 3.07 || stair || (o.id !== 719 && h < 4.036 && span < 5.42)
    const apartment =
      (terracotta && xn > 0.43) || (!core && o.usage === 402 && span >= 5.1 && Math.abs(xn) > 0.604)
    const bays = Math.max(1, Math.floor(span / (apartment ? 2.802 : 2.188)))
    const dx = (span - 0.35) / bays
    const rows = Math.max(1, Math.round(h / (terracotta ? 3.216 : 3.358)))
    const rise = h / rows
    k.at(u, grade + y, v, yaw, () => {
      if (inset > 0.023) k.frame.multiply(new T.Matrix4().makeTranslation(0, 0, inset))
      if (core) {
        // The rooftop stair and lift towers have mostly solid walls with
        // small vents and, occasionally, a frosted pane on the landing.
        const width = Math.min(span * 0.46, 1.52)
        for (let j = 0; j < rows; j++) {
          const b = (j + 0.576) * rise
          if (j === rows - 1) {
            const dy = Math.min(rise * 0.366, 0.859)
            k.box(lead, 0, b, -0.054, width + 0.162, dy + 0.104, 0.113)
            k.box(shadow, 0, b, -0.132, width, dy, 0.067)
            for (let m = 0; m < 6; m++) {
              k.box(rail, 0, b + ((m - 2.5) * dy) / 6, -0.176, width - 0.042, 0.046, 0.101, 0, [-0.338, 0, 0])
            }
          } else if (!stair || sn > 0.36) {
            k.box(shadow, 0, b, -0.026, width * 0.72, 0.826, 0.065)
            k.face(pane(Math.floor(rng() * 15), false), 0, b, -0.076, width * 0.677, 0.762)
            k.box(rail, 0, b - 0.441, -0.102, width * 0.764, 0.085, 0.208)
          }
        }
      } else {
        if (steppedShops(k, o, wall, span, rise, rows, pane)) return
        for (let j = 0; j < rows; j++) {
          const sill = j * rise
          for (let i = 0; i < bays; i++) {
            const z = dx * (i - (bays - 1) * 0.5),
              w = dx * (apartment ? 0.822 : terracotta ? 0.831 : 0.633)
            const dy = rise * (apartment ? 0.68 : terracotta ? 0.521 : 0.449)
            const b = sill + rise * (apartment ? 0.439 : 0.531)
            k.box(shadow, z, b, -0.062, w + 0.126, dy + 0.156, 0.137)
            k.face(pane(Math.floor(rng() * 15), !apartment, 0xdedfde), z, b, -0.161, w, dy)
            k.box(rail, z, b, -0.183, 0.049, dy, 0.059)
            for (const t of sides) {
              k.box(chrome, z + t * (w / 2 + 0.032), b, -0.184, 0.061, dy + 0.087, 0.105)
              k.box(t === 1 ? belt : render, z, b + t * (dy * 0.5 + 0.048), -0.198, w + 0.153, 0.09, 0.225)
            }
            if (apartment) balustrade(k, z, sill + 0.192, dx - 0.027, dy, terracotta ? 2 : o.id % 3, render)
            else if (!terracotta && w > 1.614 && rng() < 0.314)
              props.ac(k, z - w * 0.212, sill + 0.399, -0.274, 0.731)
          }
          k.box(render, 0, sill + 0.067, -0.106, span - 0.048, 0.128, 0.23)
          k.box(rail, 0, sill + 0.173, -0.113, span - 0.053, 0.056, 0.246)
        }
      }
      for (const t of sides) {
        if (apartment) k.box(render, t * (span * 0.5 - 0.081), h * 0.5, -0.49, 0.158, h - 0.036, 1.01)
        else if (t === 1 || (stair && span > 3.1)) {
          const edge = t * (span * 0.5 - 0.103)
          k.pipe(belt, [edge, 0.048, -0.144], [edge, h - 0.095, -0.144], 0.051, 7)
          for (let j = 0.291; j < h - 0.17; j += 2.473) k.box(chrome, edge, j, -0.135, 0.128, 0.069, 0.173)
        }
      }
    })
  }
}
function streetWall(k, o, wall, skin, pane, prng, props) {
  const { x, s, w, a, h, yaw, xn } = wall
  // Thin, flush shop windows along the restricted-width section.
  // A full balcony or awning would overhang the single bus lane.
  const narrow =
    x < -105 || o.id === 447 || (o.id === 786 && wall.sn < -0.3) || ([804, 802, 801].includes(o.id) && s > -6)
  const dark = city(0x424448),
    rim = city(o.id % 3 ? 0xb6b9b4 : 0x675d55)
  const isNorth = x > 0
  const plaza = isNorth ? s > -38 && s < 97 : s > -22 && s < 86
  if (plaza && w > 2.27) shopSpill(wall)
  const commercial = plaza || o.usage === 401 || o.usage === 402 || o.id % 4 === 3
  const apartment = !commercial && o.id % 5 !== 4
  const facadeIndex = o.id % 8
  const deep = apartment && Math.abs(xn) > 0.426 && w > 2.93 && (x > 10.06 || x < -25.759)
  const measured = (o.floors * h) / o.h
  const storeys = Math.max(1, Math.round(h / Math.max(1, measured) > 4.29 ? h / 3.423 : measured))
  const floor = h / storeys
  const bays = Math.max(1, Math.floor(w / (apartment ? 2.608 : 2.137)))
  const jump = (w - 0.27) / bays
  if (jump < 0.7) return
  const glassBand = commercial && (facadeIndex < 3 || [390, 396, 786].includes(o.id))
  const block = city([0xb0aaa3, 0xbfb8a9, 0xded8d1, 0xdcdad3][o.id % 4])
  const depthBias = deep ? 0.21 : 0.149
  const balcony = facadeIndex % 3
  // All additions are referenced to the real outward plane. Recessed
  // glazing, reveals and the slab edge occupy different depth intervals.
  k.at(x, grade + a, s, yaw, () => {
    if (landmark(k, o, wall, pane, props)) return
    if (narrow) k.frame.scale(new T.Vector3(1, 1, 0.179))
    for (let j = 0; j < storeys; j++) {
      const y = j * floor
      const H = floor * (glassBand ? 0.578 : deep ? 0.637 : commercial ? 0.487 : 0.438)
      const isShop = plaza && j === 0 && w > 2.27 && floor > 2.13
      for (let i = 0; i < bays; i++) {
        const offset = (i - bays / 2 + 0.5) * jump
        if (!isShop && !glassBand && !deep && prng() < 0.136) {
          if (j && jump > 1.607) props.ac(k, offset, y + floor * 0.437, -0.22, 0.77)
          continue
        }
        const h = isShop ? floor * 0.558 : H
        const z = offset
        const v = y + (isShop ? floor * 0.351 : deep ? floor * 0.419 : floor * 0.514)
        const width =
          jump * (isShop ? 0.968 : glassBand ? 0.954 : deep ? 0.722 : facadeIndex === 4 ? 0.421 : 0.698)
        k.box(dark, z, v, -0.018, width + 0.069, h + 0.079, 0.041)
        const glazing = pane(Math.floor(prng() * 15), commercial, glassBand ? 0xd7e0eb : 0xf1ece2)
        k.face(glazing, z, v, -0.112, width, h)
        for (const j of sides) {
          k.box(rim, z + j * (width / 2 + 0.012), v, -depthBias, 0.052, h + 0.081, 0.137)
          k.box(j === 1 ? belt : rim, z, v + j * (h * 0.5 + 0.027), -depthBias, width + 0.112, 0.062, 0.193)
        }
        if (isShop || width > 1.12) k.box(lead, z, v, -0.151, 0.033, h, 0.084)
        if (isShop) {
          k.box(chrome, z, v + 0.072, -0.212, 0.042, 0.396, 0.065)
          if (prng() < 0.5)
            k.face(
              props.poster((i + o.id) % 6),
              z - width * 0.21,
              v + 0.017,
              -0.143,
              Math.min(width * 0.285, 0.66),
              Math.min(h * 0.77, 0.974),
            )
        } else if (deep) {
          balustrade(k, z, y + 0.061, jump - 0.023, h, balcony, block)
        } else if (!commercial && prng() < 0.368 && width > 1.54)
          props.ac(k, z + width * 0.147, y + 0.449, -0.322, 0.779)
      }
      if (glassBand || j === 0 || (commercial && prng() < 0.288)) {
        k.box(j === 0 ? dark : rim, 0, y + floor - 0.084, -0.098, w - 0.033, 0.121, 0.204)
        k.box(block, 0, y + floor - 0.015, -0.119, w - 0.012, 0.078, 0.258)
      }
      if (isShop) {
        const h = Math.min(0.786, floor * 0.231)
        const y = floor * 0.806
        const awning = facadeIndex % 2 ? city(0x416256) : city(0x782d2e)
        if (!narrow && o.id % 3 === 0 && o.id !== 716 && o.id !== 719 && w > 3.16) {
          k.box(awning, 0, y - 0.109, -0.534, w - 0.086, 0.069, 0.959, 0, [-0.17, 0, 0])
          k.box(awning, 0, y - 0.291, -1.009, w - 0.087, 0.214, 0.074)
        }
        k.box(lead, 0, y, -0.162, w - 0.16, h, 0.31)
        if (![471, 253, 467, 786, 785, 721, 421, 252, 716, 719].includes(o.id))
          k.face(props.shop(o.id), 0, y, -0.337, Math.min(w - 0.31, 6.3), h * 0.899)
      }
    }
    const gutter = city(0x64615c)
    if (w > 4.26) {
      const a = w / 2 - 0.102
      k.pipe(gutter, [a, 0, -0.126], [a, h, -0.126], 0.052, 7)
      for (let y = 0.671; y < h; y += 2.537) k.box(chrome, a, y, -0.12, 0.132, 0.055, 0.157)
      if (o.id % 3 === 2 && !deep) k.pipe(chrome, [a - 0.158, 0, -0.118], [a - 0.158, h, -0.118], 0.031, 7)
    }
    k.box(lead, 0, h - 0.118, -0.086, w, 0.179, 0.195)
    k.box(block, 0, h - 0.032, -0.148, w + 0.051, 0.125, 0.292)
    if (plaza && !narrow) props.bill(k, o, wall, floor, storeys)
  })
}

export function districtBlocks(scene, surface, props) {
  const near = new Kit('Measured street fronts', 51, -7.755)
  const far = new Kit('Suginami roofscape', 112, -7.755)
  const skins = backgroundSkins(),
    pane = glazing()
  const drawRoof = roofSurfaces(far, near, props, inside, grade, sheet)
  for (const o of buildings) {
    const rand = random(o.id * 8999 + 211)
    const style = o.id % 5
    const [wallColor, roofColor] = appearances[o.id] || []
    const planes = []
    const fallback = neutral[Math.floor(rand() * neutral.length)]
    const color = props.colors[o.id] || wallColor || fallback
    const wallStyle = props.tile(color, 3.394)
    surfaces(
      o,
      (loops, face) => {
        const info = projection(loops[0], face)
        if (!info) return
        const { x, s, w, a, h, along, l } = info
        // The tall sign tower has a solid return facing the bus stops.
        if (o.id === 396 && info.xn > 0.84 && info.sn < -0.361) {
          sheet(near, wallStyle, loops, face)
          near.at(x, grade + a, s, info.yaw, () => {
            for (let j = 0; j < Math.round(w / 0.442); j++)
              near.box(city(0xaba49f), -w / 2 + 0.184 + j * 0.442, h * 0.5, -0.034, 0.037, h - 0.058, 0.074)
          })
          return
        }
        const detail =
          wallDistance({ ...info, h: info.d }).detail || ([399, 400].includes(o.id) && info.sn < -0.87)
        const retail = detail && a < 1.077 && h > 2.351 && roomFor(o, info)
        if (retail || (detail && a >= 1.077)) {
          sheet(near, wallStyle, loops, face)
          if (retail) streetWall(near, o, info, wallStyle, pane, rand, props)
          upperRooms(near, o, loops, info, retail ? a + h : a, pane, props)
        } else if (w > 1.784 && info.d > 2.043) {
          const skin = skins[style](color)
          const u = (Math.max(1, Math.round(w / 3.267)) * 0.25) / w
          const v = (Math.max(1, Math.round((info.d * o.floors) / o.h)) * 0.25) / info.d
          const offset = 0.25 * (o.id % 4)
          sheet(far, skin, loops, face, (p) => [(along(p) - l) * u + offset, (p[2] - a) * v + offset])
        } else sheet(far, city(color), loops, face)
      },
      (loops, n) => {
        const heights = loops[0].map((p) => p[2])
        planes.push({ loops, n, low: Math.min(...heights), high: Math.max(...heights) })
      },
    )
    drawRoof(o, planes, roofColor)
    rooftopLandmark(near, o, grade)
  }
  // Beyond the individually modelled façades a whole side takes two
  // triangles. Window sizes follow the recorded floor count.
  for (const [i, [h, floors, ...ring]] of horizon.entries()) {
    const o = { r: indexPairs(ring), h }
    const skin = skins[i % skins.length](neutral[i % neutral.length])
    surfaces(
      o,
      (loops, face) => {
        const q = projection(loops[0], face)
        if (!q) return
        const u = (Math.max(1, Math.round(q.w / 3.036)) * 0.25) / q.w
        sheet(far, skin, loops, face, (p) => [(q.along(p) - q.l) * u, (p[2] * 0.25 * floors) / h])
      },
      (loops) => sheet(far, city(0x888781), loops, [0, 0, 1]),
    )
  }
  near.finish(scene)
  far.finish(scene)
  return pane
}
