import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, TargetGlyph } from './Primitives'

const anchors = [
  { href: '#problem', label: 'Problem' },
  { href: '#detection', label: 'Detection' },
  { href: '#simulator', label: 'Simulator' },
  { href: '#hardware', label: 'Hardware' },
  { href: '#bom', label: 'BOM' },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 14)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open
          ? 'border-white/10 bg-[#0a0a0b]/88 backdrop-blur-xl'
          : 'border-transparent bg-[#0a0a0b]/30 backdrop-blur-sm'
      }`}
    >
      <div className="shell flex h-[64px] items-center justify-between gap-6">
        <a href="#top" className="group flex shrink-0 items-center gap-3" aria-label="Sirenix home">
          <span className="text-ink transition-opacity group-hover:opacity-70">
            <TargetGlyph size={19} />
          </span>
          <span className="text-[13px] font-medium tracking-[0.28em] text-ink">SIRENIX</span>
          <span className="micro-sm hidden text-faint lg:inline">HIDDEN CAMERA DETECTOR</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {anchors.map((anchor) => (
            <a
              key={anchor.href}
              href={anchor.href}
              className="micro text-muted transition-colors hover:text-ink"
            >
              {anchor.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="micro hidden items-center gap-2 text-faint lg:flex">
            <span className="status-dot" />
            DEMO
          </div>
          <a href="#simulator" className="btn btn-primary hidden min-h-9 px-4 sm:inline-flex">
            Run simulation
            <ArrowRight />
          </a>
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center border border-white/10 text-ink transition-colors hover:bg-white/5 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen((value) => !value)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              {open ? (
                <path d="m3 3 10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.1" />
              ) : (
                <path d="M2 4.5h12M2 11.5h12" stroke="currentColor" strokeWidth="1.1" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/10 bg-[#0a0a0b]/95 md:hidden"
          >
            <nav aria-label="Mobile" className="shell grid gap-0 py-3">
              {anchors.map((anchor, index) => (
                <a
                  key={anchor.href}
                  href={anchor.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b border-white/[0.06] py-4 last:border-b-0"
                >
                  <span className="flex items-center gap-3">
                    <span className="micro-sm text-faint">{String(index + 1).padStart(2, '0')}</span>
                    <span className="text-sm text-ink">{anchor.label}</span>
                  </span>
                  <ArrowRight className="text-faint" />
                </a>
              ))}
              <a
                href="#simulator"
                onClick={() => setOpen(false)}
                className="btn btn-primary mt-3 mb-2 w-full"
              >
                Run simulation
                <ArrowRight />
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
