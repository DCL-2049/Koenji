import { START_TIME, defaultRate } from './sky.js'

function stamp(minute) {
  return [Math.floor(minute / 60), minute % 60].map((n) => String(n).padStart(2, '0')).join(':')
}

export function settings(sky, sound, prepare, reveal) {
  const id = (name) => document.getElementById(name)
  const panel = id('settings'),
    button = id('time')
  const minute = id('minute'),
    pause = id('pause'),
    speed = id('speed'),
    volume = id('volume')
  const label = button.querySelector('span')
  let last, previous, resume

  function refresh() {
    const m = Math.floor(sky.minute)
    if (m !== last) {
      const value = stamp(m)
      label.textContent = value
      id('clock').value = value
      minute.value = String(m)
      minute.setAttribute('aria-valuetext', value)
      last = m
    }
    if (previous !== sky.paused) {
      pause.setAttribute('aria-pressed', String(sky.paused))
      pause.title = sky.paused ? 'Resume time' : 'Pause time'
      pause.setAttribute('aria-label', pause.title)
      previous = sky.paused
    }
  }
  function toggle(open = panel.hidden) {
    if (open) {
      prepare()
      refresh()
    }
    panel.hidden = !open
    button.setAttribute('aria-expanded', String(open))
    document.body.classList.toggle('adjusting', open)
    if (open) minute.focus({ preventScroll: true })
    else {
      panel.querySelector(':focus')?.blur()
      release()
      reveal()
    }
  }
  function release() {
    if (resume == null) return
    sky.pause(!resume)
    resume = null
    refresh()
  }
  for (const preset of panel.querySelectorAll('[data-minute]')) {
    preset.onclick = () => {
      sky.set(Number(preset.dataset.minute))
      refresh()
    }
  }
  minute.addEventListener('pointerdown', () => {
    resume = !sky.paused
    sky.pause(true)
  })
  for (const type of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(type, release)
  minute.oninput = () => {
    sky.set(Number(minute.value))
    refresh()
  }
  speed.onchange = () => {
    sky.rateTo(Number(speed.value))
    sky.pause(false)
    refresh()
  }
  pause.onclick = () => {
    sky.pause()
    refresh()
  }
  id('openingLight').onclick = () => {
    sky.rateTo(defaultRate)
    sky.set(START_TIME)
    sky.pause(false)
    speed.value = String(sky.rate)
    refresh()
  }
  speed.value = String(sky.rate)
  const mix = () => {
    const amount = Math.round(sound.volume * 100)
    volume.value = String(amount)
    volume.style.setProperty('--p', amount + '%')
    volume.setAttribute('aria-valuetext', amount + ' percent')
  }
  mix()
  volume.oninput = () => {
    sound.setVolume(Number(volume.value) / 100)
    mix()
  }
  button.onclick = () => toggle()
  id('closeSettings').onclick = () => toggle(false)
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!panel.hidden && !e.target.closest('#settings,#time')) toggle(false)
    },
    true,
  )
  function key(event) {
    if (event.code === 'KeyL') {
      if (!event.repeat) toggle()
      return true
    }
    if (panel.hidden) return false
    if (event.code === 'Escape') {
      event.preventDefault()
      toggle(false)
      button.focus({ preventScroll: true })
    } else if (event.code === 'Tab') {
      const items = panel.querySelectorAll('button,input,select,a[href]')
      if (event.shiftKey && document.activeElement === items[0]) {
        items[items.length - 1].focus()
        event.preventDefault()
      } else if (!event.shiftKey && document.activeElement === items[items.length - 1]) {
        items[0].focus()
        event.preventDefault()
      }
    }
    return event.code !== 'KeyM'
  }
  refresh()
  return { refresh, key }
}
