import { useEffect, useRef } from 'react'

/**
 * A small rAF loop that only runs while `active` is true. The callback receives
 * elapsed seconds and the delta since the previous frame.
 */
export function useRafLoop(
  callback: (elapsed: number, delta: number) => void,
  active = true,
) {
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  useEffect(() => {
    if (!active) return
    let frame = 0
    let last = performance.now()
    const start = last

    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.1)
      last = now
      callbackRef.current((now - start) / 1000, delta)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active])
}
