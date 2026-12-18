import assert from 'node:assert/strict'
import { routes, lanePose, STREET_Y } from '../src/road.js'

// Intersect the moving body and mirror rectangles against actual street
// triangles. The 8 m grid excludes most of the district from each query.
export async function sweptBuses(p) {
  const passes = []
  for (const { side } of routes)
    for (const through of [false, true]) {
      const path = []
      // Include the two bends beyond the shopfronts and all four limits
      // that can pass within 165 m of a player on the station grounds.
      const [start, end] = side > 0 ? [-250, 250] : [-166, 212]
      for (let u = start; u < end; u += 0.318) {
        const { x, s, yaw } = lanePose(side, through, u)
        path.push([x, s, Math.cos(yaw), Math.sin(yaw), u])
      }
      passes.push({ side, through, path })
    }
  const out = await p.evaluate(
    ({ passes, y }) => {
      const names = ['Pavements and street furniture', 'Measured street fronts', 'Suginami roofscape']

      const items = []
      for (const name of names)
        station.scene.getObjectByName(name).traverse((obj) => {
          // The sun pass repeats the same positions without vertex colours.
          if (!obj.geometry || obj.material.transparent || obj.name === 'Sun silhouette') return
          const attr = obj.geometry.attributes.position,
            I = obj.geometry.index.array
          const r = obj.material.userData.tree
            ? 'tree'
            : obj.material.userData.windowLight != null
              ? 'window'
              : obj.material.map
                ? 'textured'
                : 'solid'
          const col = obj.geometry.attributes.color
          for (let i = 0; i < I.length; i += 3) {
            const a = I[i],
              b = I[i + 1],
              c = I[i + 2]
            const ya = attr.getY(a) - y,
              yb = attr.getY(b) - y,
              yc = attr.getY(c) - y
            const bot = Math.min(ya, yb, yc),
              top = Math.max(ya, yb, yc)
            if (bot > 3.25 || top < 0.157) continue
            const x = attr.getX(a),
              s = -attr.getZ(a),
              dx = attr.getX(b),
              ds = -attr.getZ(b),
              ex = attr.getX(c),
              es = -attr.getZ(c)
            const xmin = Math.min(x, dx, ex),
              xmax = Math.max(x, dx, ex),
              smin = Math.min(s, ds, es),
              smax = Math.max(s, ds, es)
            const label =
              name.split(' ')[0] +
              ' ' +
              r +
              ' #' +
              [col.getX(a), col.getY(a), col.getZ(a)]
                .map((v) =>
                  Math.round(v ** (1 / 2.2) * 255)
                    .toString(16)
                    .padStart(2, '0'),
                )
                .join('')
            items.push({ xmin, xmax, smin, smax, bot, top, x, s, dx, ds, ex, es, label })
          }
        })
      const grid = new Map(),
        key = (x, s) => x * 10000 + s
      for (const item of items) {
        for (let i = Math.floor(item.xmin / 8); i <= Math.floor(item.xmax / 8); i++)
          for (let j = Math.floor(item.smin / 8); j <= Math.floor(item.smax / 8); j++) {
            const k = key(i, j)
            if (!grid.has(k)) grid.set(k, [])
            grid.get(k).push(item)
          }
      }
      const findings = []
      for (const { side, through, path } of passes) {
        const grouped = new Map()
        for (const [px, ps, c, d, u] of path) {
          const halfW = Math.abs(5.52 * c) + Math.abs(1.564 * d)
          const halfD = Math.abs(5.52 * d) + Math.abs(1.564 * c)
          for (let i = Math.floor((px - halfW) / 8); i <= Math.floor((px + halfW) / 8); i++)
            for (let j = Math.floor((ps - halfD) / 8); j <= Math.floor((ps + halfD) / 8); j++) {
              for (const t of grid.get(key(i, j)) || []) {
                if (t.xmax < px - halfW || t.xmin > px + halfW || t.smax < ps - halfD || t.smin > ps + halfD)
                  continue
                const xr = (a) => (t[a + 'x'] - px) * c + (t[a + 's'] - ps) * d
                const sr = (a) => -(t[a + 'x'] - px) * d + (t[a + 's'] - ps) * c
                const x1 = xr(''),
                  x2 = xr('d'),
                  x3 = xr('e'),
                  s1 = sr(''),
                  s2 = sr('d'),
                  s3 = sr('e')
                function check(l, r, w) {
                  if (
                    Math.max(x1, x2, x3) < l ||
                    Math.min(x1, x2, x3) > r ||
                    Math.max(s1, s2, s3) < -w ||
                    Math.min(s1, s2, s3) > w
                  )
                    return false
                  const reject = (i, j) => {
                    const a = x1 * i + s1 * j,
                      b = x2 * i + s2 * j,
                      c = x3 * i + s3 * j
                    return (
                      Math.min(a, b, c) > Math.max(l * i, r * i) + Math.abs(j * w) ||
                      Math.max(a, b, c) < Math.min(l * i, r * i) - Math.abs(j * w)
                    )
                  }
                  return !reject(s2 - s1, x1 - x2) && !reject(s3 - s2, x2 - x3) && !reject(s1 - s3, x3 - x1)
                }
                const hit =
                  check(-5.125, 5.125, 1.244) || (t.bot < 2.74 && t.top > 1.67 && check(-5.539, -4.502, 1.54))
                if (hit) {
                  const h = grouped.get(t.label) || [u, u, t.x, t.s, t.bot, t.top]
                  h[1] = u
                  grouped.set(t.label, h)
                }
              }
            }
        }
        findings.push([
          side,
          through,
          [...grouped].map(([name, a]) => name + ' ' + a.map((v) => v.toFixed(2)).join(' ')),
        ])
      }
      return { count: items.length, findings }
    },
    { passes, y: STREET_Y },
  )

  const conflicts = out.findings.flatMap(([side, through, hits]) =>
    hits.map(
      (hit) => (side > 0 ? 'North' : 'South') + (through ? ' passing' : ' stopping') + ' bus hits ' + hit,
    ),
  )
  assert.deepEqual(conflicts, [])
  assert.ok(out.count > 50000)
  console.log(
    'Bus body and mirror clearance verified through the district against ' + out.count + ' triangles',
  )
}
