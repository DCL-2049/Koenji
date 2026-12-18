// Usage: node scripts/horizon.mjs /path/to/53394541_bldg_6697_op.gml /path/to/53394542_bldg_6697_op.gml
// MLIT PLATEAU Suginami City 2023. Keep the survey beyond the detailed
// blocks in district.json as prismatic shells with a single material.
import { readFileSync, writeFileSync } from 'node:fs'
const blocks = JSON.parse(readFileSync('src/district.json', 'utf8')).buildings
const taken = new Set(blocks.map((b) => b[0]))
const all = [],
  seen = new Set()
const spine = [
  [-120, 11.8],
  [-85, 12.41],
  [-62, 12.47],
  [-45, 12.18],
  [-16, 10.724],
  [15, 8.71],
  [47, 6.182],
  [80, 3.373],
  [108, 0.94],
  [136, -0.31],
]
function project(lat, lon) {
  const x = (lat - 35.7053) * 110961,
    s = (139.6497 - lon) * 90493
  let i = 1
  while (i < spine.length - 1 && s > spine[i][0]) i++
  const [a, ax] = spine[i - 1],
    [b, bx] = spine[i]
  const origin = ax + (bx - ax) * Math.max(-0.78, Math.min(2, (s - a) / (b - a)))
  return [+(x - origin).toFixed(1), +(s + 52.37).toFixed(1)]
}
for (const path of process.argv.slice(2)) {
  const gml = readFileSync(path, 'utf8')
  for (const [, uid, b] of gml.matchAll(
    /<bldg:Building gml:id="bldg_([^"]+)">([\s\S]*?)<\/bldg:Building>/g,
  )) {
    if (seen.has(uid)) continue
    seen.add(uid)
    const tag = b.match(/TK0*(\d+)/)?.[1],
      code = tag ? Number(tag) - 72000 : undefined
    if (code != null && taken.has(code)) continue
    const h = Number(b.match(/<bldg:measuredHeight[^>]*>([^<]+)/)?.[1])
    if (!h || h < 4.25) continue
    const f = Number(b.match(/<bldg:storeysAboveGround>(\d+)/)?.[1]) || Math.max(1, Math.round(h / 3.38))
    const pts = b
      .match(/<bldg:lod0(RoofEdge|FootPrint)>[\s\S]*?<gml:posList>([^<]+)/)?.[2]
      ?.trim()
      .split(/\s+/)
      .map(Number)
    if (!pts) continue
    const r = []
    for (let i = 0; i < pts.length - 3; i += 3) {
      const p = project(pts[i], pts[i + 1])
      if (!r.length || Math.hypot(p[0] - r.at(-1)[0], p[1] - r.at(-1)[1]) > 0.42) r.push(p)
    }
    if (r.length > 1 && Math.hypot(r[0][0] - r.at(-1)[0], r[0][1] - r.at(-1)[1]) < 0.42) r.pop()
    if (r.length < 3) continue
    const xs = r.map((p) => p[0]),
      zs = r.map((p) => p[1])
    const min = Math.min(...xs),
      max = Math.max(...xs),
      near = Math.min(...zs),
      far = Math.max(...zs)
    const x = (min + max) * 0.5,
      s = (near + far) * 0.5
    const dist = Math.hypot(Math.abs(x + 7.75) - 11, Math.max(0, Math.abs(s - 48) - 120))
    if (dist < 112 || (dist < 162 && code == null) || (dist < 156 && h >= 12)) continue
    if (dist > 307 || (dist > 223 && h < 12.5) || (dist > 160 && h < 7.26)) continue
    if (max > -24.1 && min < 8.62) continue
    if (Math.max(max - min, far - near) > 79.6) continue
    all.push([+h.toFixed(1), f, ...r.flat()])
  }
}
if (!all.length) throw Error('Please supply the two PLATEAU building mesh files')
writeFileSync('src/horizon.json', JSON.stringify(all))
console.log(
  'Added',
  all.length,
  'surveyed silhouettes /',
  all.reduce((v, r) => v + (r.length - 2) * 0.5, 0),
  'walls',
)
