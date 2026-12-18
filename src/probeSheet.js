export function sheetLayout() {
  const pieces = []
  let y = 0
  function add(w, h, faces = 1) {
    pieces.push(Array.from({ length: faces }, (_, i) => ({ x: i * w, y, w, h })))
    y += h
  }
  for (let i = 0; i < 3; i++) add(256, 256, 6)
  for (const h of [256, 256, 448, 448, 256, 256]) add(2048, h)
  add(256, 256, 6) // travelling lift cab
  for (let i = 0; i < 2; i++) add(2048, 320)
  return { width: 2048, height: y, pieces }
}
