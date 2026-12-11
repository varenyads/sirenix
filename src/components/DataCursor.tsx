import { useEffect, useRef } from 'react'

export function DataCursor() {
  const cursorRef = useRef<HTMLDivElement>(null)
  const readoutRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const cursor = cursorRef.current
    const readout = readoutRef.current
    if (!cursor || !readout || !finePointer.matches || reduced.matches) return

    let frame = 0
    let x = 0
    let y = 0
    let visible = false

    const paint = () => {
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`
      frame = 0
    }

    const onMove = (event: PointerEvent) => {
      const target = event.target as Element | null
      const zone = target?.closest('[data-cursor-zone]') as HTMLElement | null
      if (!zone) {
        if (visible) {
          cursor.classList.remove('is-visible')
          visible = false
        }
        return
      }

      x = event.clientX
      y = event.clientY
      const rect = zone.getBoundingClientRect()
      const localX = Math.max(0, Math.round(event.clientX - rect.left))
      const localY = Math.max(0, Math.round(event.clientY - rect.top))
      readout.textContent = `X ${String(localX).padStart(4, '0')}  Y ${String(localY).padStart(4, '0')}`
      cursor.classList.toggle('has-target', Boolean(target?.closest('a, button, input, [role="button"], [tabindex]')))
      if (!visible) {
        cursor.classList.add('is-visible')
        visible = true
      }
      if (!frame) frame = requestAnimationFrame(paint)
    }

    const hide = () => {
      cursor.classList.remove('is-visible')
      visible = false
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerout', (event) => {
      if (!event.relatedTarget) hide()
    })
    window.addEventListener('blur', hide)

    return () => {
      document.removeEventListener('pointermove', onMove)
      window.removeEventListener('blur', hide)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={cursorRef} className="data-cursor" aria-hidden="true">
      <span className="data-cursor-ring" />
      <span className="data-cursor-h" />
      <span className="data-cursor-v" />
      <div ref={readoutRef} className="data-cursor-readout">
        X 0000&nbsp;&nbsp;Y 0000
      </div>
    </div>
  )
}
