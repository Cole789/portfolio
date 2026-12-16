import type { PointerEvent } from 'react'

export function useGlassTilt() {
  function tilt(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'touch') return
    const panel = event.currentTarget
    const bounds = panel.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - .5
    const y = (event.clientY - bounds.top) / bounds.height - .5
    panel.style.setProperty('--tilt-x', `${-y * 6}deg`)
    panel.style.setProperty('--tilt-y', `${x * 6}deg`)
    panel.dispatchEvent(new Event('glass-tilt'))
  }
  function reset(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty('--tilt-x', '0deg')
    event.currentTarget.style.setProperty('--tilt-y', '0deg')
    event.currentTarget.dispatchEvent(new Event('glass-tilt'))
  }
  return { onPointerMove: tilt, onPointerLeave: reset }
}
