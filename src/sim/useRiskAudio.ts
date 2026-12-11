import { useEffect, useRef } from 'react'
import { clamp } from './geometry'

/**
 * Muted-by-default proximity beeper. The rate follows fused risk, the pitch
 * rises slightly with risk, and the loop stops when disabled or off-screen.
 */
export function useRiskAudio(score: number, enabled: boolean, active: boolean) {
  const scoreRef = useRef(score)
  const contextRef = useRef<AudioContext | null>(null)
  scoreRef.current = score

  useEffect(() => {
    if (!enabled || !active) return

    const AudioContextClass =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return

    const context = contextRef.current ?? new AudioContextClass()
    contextRef.current = context
    if (context.state === 'suspended') void context.resume()

    let cancelled = false
    let timer = 0

    const beep = () => {
      if (cancelled || context.state === 'closed') return
      const risk = clamp(scoreRef.current, 0, 100)
      const now = context.currentTime
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(660 + risk * 2.8, now)
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.026, now + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(now)
      oscillator.stop(now + 0.06)
      oscillator.onended = () => {
        oscillator.disconnect()
        gain.disconnect()
      }
      const interval = Math.max(170, 1420 - risk * 11)
      timer = window.setTimeout(beep, interval)
    }

    beep()
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [enabled, active])

  useEffect(
    () => () => {
      if (contextRef.current && contextRef.current.state !== 'closed') {
        void contextRef.current.close()
      }
    },
    [],
  )
}
