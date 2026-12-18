import { paintPlan, marker, planSize } from './stationMap.js'
import { LOCAL } from './layout.js'

export function mapDialog(prepare, reveal, pose) {
  const id = (name) => document.getElementById(name)
  const button = id('plan'),
    dialog = id('guide'),
    canvas = id('levelPlan')
  const paper = id('planPaper'),
    scroll = id('planScroll'),
    pin = id('where')
  const [width, height] = planSize
  let scale = 1,
    drawn = false,
    drag,
    lastX,
    lastY,
    lastYaw,
    lastLabel
  const update = () => {
    if (!dialog.open) return
    const p = pose()
    const { x, y, level, angle } = marker(p)
    if (x !== lastX || y !== lastY) {
      pin.style.left = (x / width) * 100 + '%'
      pin.style.top = (y / height) * 100 + '%'
      lastX = x
      lastY = y
    }
    if (angle !== lastYaw) {
      pin.style.transform = 'rotate(' + angle + 'rad)'
      lastYaw = angle
    }
    const location = p.aboard
      ? 'Train · Platform ' + p.aboard
      : p.liftY != null
        ? 'Elevator'
        : level === 2
          ? '1F · Concourse'
          : level === 1
            ? 'M2F · Transfer'
            : p.x < LOCAL * 0.5
              ? '2F · Platforms 1 & 2'
              : '2F · Platforms 3 & 4'
    if (location !== lastLabel) {
      id('here').textContent = location
      lastLabel = location
    }
  }
  const center = () => {
    const box = pin.getBoundingClientRect(),
      r = scroll.getBoundingClientRect()
    scroll.scrollBy(
      (box.left + box.right - r.left - r.right) / 2,
      (box.top + box.bottom - r.top - r.bottom) / 2,
    )
  }
  function zoom(next) {
    const fit = Math.min(innerWidth - 26, ((innerHeight - 95) * width) / height, 1280)
    scale = Math.max(1, Math.min(Math.max(2, Math.ceil(width / fit)), next))
    paper.style.width = Math.round(scale * fit) + 'px'
    scroll.style.width = Math.min(innerWidth - 26, Math.max(fit, Math.min(scale * fit, 1280))) + 'px'
    id('zoomIn').disabled = scale >= Math.max(2, Math.ceil(width / fit))
    id('zoomOut').disabled = scale === 1
    center()
  }
  const toggle = () => {
    if (dialog.open) {
      dialog.close()
      return
    }
    prepare()
    if (!drawn) {
      paintPlan(canvas.getContext('2d'))
      drawn = true
    }
    dialog.showModal()
    update()
    zoom(1)
  }
  dialog.onclose = () => {
    drag = null
    reveal()
  }
  button.onclick = toggle
  id('closePlan').onclick = toggle
  id('zoomIn').onclick = () => zoom(scale + 1)
  id('zoomOut').onclick = () => zoom(scale - 1)
  id('centrePlan').onclick = () => zoom(Math.max(scale, 2))
  dialog.addEventListener('pointerdown', (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close()
  })
  scroll.onpointerdown = (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return
    drag = { x: e.clientX + scroll.scrollLeft, y: e.clientY + scroll.scrollTop }
    scroll.setPointerCapture(e.pointerId)
  }
  scroll.onpointermove = (e) => {
    if (drag && scroll.hasPointerCapture(e.pointerId)) {
      scroll.scrollLeft = drag.x - e.clientX
      scroll.scrollTop = drag.y - e.clientY
    }
  }
  scroll.onlostpointercapture = () => {
    drag = null
  }
  window.addEventListener('resize', () => {
    if (dialog.open) zoom(scale)
  })
  function key(e) {
    if (e.code === 'KeyP') {
      if (!e.repeat) toggle()
      return true
    }
    if (!dialog.open) return false
    if (['Equal', 'NumpadAdd', 'Minus', 'NumpadSubtract', 'Digit0'].includes(e.code)) {
      e.preventDefault()
      zoom(e.code === 'Digit0' ? 1 : scale + (['Equal', 'NumpadAdd'].includes(e.code) ? 1 : -1))
    }
    return true
  }
  return { key, update }
}
