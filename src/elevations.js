// Rows of windows must stop at a true party wall, terrace or courtyard.
// Intersect each wall with horizontal strips at its changes in elevation.
// End points sweep linearly between successive vertices, so the two
// end samples give a rectangle entirely inside even a sloped gable.
export function elevationPanels(rings, floor) {
  const edges = [],
    cuts = new Set([floor])
  for (const ring of rings) {
    let a = ring.at(-1)
    for (const b of ring) {
      const top = Math.max(a[1], b[1]),
        bottom = Math.min(a[1], b[1])
      if (top > floor && top > bottom) {
        const p = a[1] < b[1] ? a : b
        const slope = (a[0] - b[0]) / (a[1] - b[1])
        edges.push({ top, bottom, u: (y) => p[0] + slope * (y - bottom) })
        if (bottom > floor) cuts.add(bottom)
        cuts.add(top)
      }
      a = b
    }
  }
  const levels = Array.from(cuts).sort((a, b) => a - b)
  const panels = []
  for (let j = 1; j < levels.length; j++) {
    const y = levels[j - 1],
      hi = levels[j],
      mid = (y + hi) * 0.5
    const spans = edges.filter((e) => e.bottom < mid && e.top > mid).sort((a, b) => a.u(mid) - b.u(mid))
    for (let i = 1; i < spans.length; i += 2) {
      const a = spans[i - 1],
        b = spans[i]
      const left = Math.max(a.u(y), a.u(hi)),
        right = Math.min(b.u(y), b.u(hi))
      if (right - left < 0.81) continue
      const below = panels.find(
        (p) => p.top === y && Math.abs(p.left - left) < 0.089 && Math.abs(p.right - right) < 0.089,
      )
      if (below) {
        below.top = hi
        below.left = Math.max(below.left, left)
        below.right = Math.min(below.right, right)
      } else panels.push({ left, right, y, top: hi })
    }
  }
  return panels
}
