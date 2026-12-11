import { useEffect, useRef, useState } from 'react'

/**
 * Tracks whether an element is on screen and whether the document is visible.
 * Used to park every requestAnimationFrame loop when it cannot be seen.
 */
export function useVisibility<T extends HTMLElement>(rootMargin = '120px') {
  const ref = useRef<T>(null)
  const [onScreen, setOnScreen] = useState(true)
  const [documentVisible, setDocumentVisible] = useState(true)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(
      ([entry]) => setOnScreen(entry?.isIntersecting ?? true),
      { rootMargin, threshold: 0.01 },
    )
    observer.observe(node)

    const onVisibility = () => setDocumentVisible(document.visibilityState === 'visible')
    onVisibility()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [rootMargin])

  return { ref, active: onScreen && documentVisible }
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? false : window.matchMedia(query).matches,
  )

  useEffect(() => {
    const media = window.matchMedia(query)
    const update = () => setMatches(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [query])

  return matches
}
