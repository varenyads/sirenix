import { ArrowRight, TargetGlyph } from '../components/Primitives'

const links = [
  { href: '#problem', label: 'Problem' },
  { href: '#detection', label: 'Detection' },
  { href: '#simulator', label: 'Simulator' },
  { href: '#hardware', label: 'Hardware' },
  { href: '#bom', label: 'BOM' },
]

export function Footer() {
  return (
    <footer className="relative overflow-hidden pt-16 sm:pt-20">
      <div className="shell">
        <div className="grid gap-10 border-b border-white/[0.08] pb-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-4">
              <span className="text-ink">
                <TargetGlyph size={28} />
              </span>
              <span className="text-[clamp(2rem,5vw,3.4rem)] font-medium leading-none tracking-[0.16em] text-ink">
                SIRENIX
              </span>
            </div>
            <p className="mt-5 text-sm text-muted">See what&apos;s watching you.</p>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
              {links.map((link) => (
                <a key={link.href} href={link.href} className="micro text-faint transition-colors hover:text-ink">
                  {link.label}
                </a>
              ))}
              <a href="#top" className="link-arrow text-faint">
                Back to top
                <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M7 11.5v-9M3.5 6 7 2.5 10.5 6" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <div className="border border-white/[0.1] bg-[#111113] p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="micro text-faint">RESPONSIBLE USE</span>
                <span className="h-1.5 w-1.5 rounded-full border border-white/40" />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink">
                Use only on your own devices and networks, or networks you are legitimately connected to.
                Scanning others&apos; systems is illegal.
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4">
                <span className="micro-sm text-faint">CONSENT FIRST</span>
                <a href="#simulator" className="link-arrow">
                  Open simulator
                  <ArrowRight />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 py-6 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="micro-sm text-faint">CSE + ECE / HARDWARE SECURITY PROJECT</span>
            <span className="micro-sm text-faint">DEMO MODE / NO HARDWARE ATTACHED</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="micro-sm text-faint">© 2026 SIRENIX</span>
            <span className="status-dot" />
          </div>
        </div>

        <div className="relative -mb-3 select-none overflow-hidden" aria-hidden="true">
          <div className="min-w-[720px] translate-y-[18%] text-center font-medium leading-none tracking-[0.02em] text-white/[0.045]" style={{ fontSize: 'clamp(5rem, 17vw, 15rem)' }}>
            SIRENIX
          </div>
        </div>
      </div>
    </footer>
  )
}
