import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { Variants } from 'framer-motion'

export function Reveal({
  children,
  delay = 0,
  y = 16,
  className = '',
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  const reduced = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  )
}

export function LineReveal({
  lines,
  className = '',
  delay = 0,
  as = 'h2',
}: {
  lines: string[]
  className?: string
  delay?: number
  as?: 'h1' | 'h2' | 'h3' | 'p'
}) {
  const reduced = useReducedMotion()
  const Tag = as as 'h2'
  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduced ? 0 : 0.075, delayChildren: delay } },
  }
  const line: Variants = {
    hidden: { y: reduced ? 0 : '110%', opacity: reduced ? 1 : 0.2 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] },
    },
  }

  return (
    <motion.div variants={container} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-8% 0px' }}>
      <Tag className={className}>
        {lines.map((text) => (
          <span key={text} className="block overflow-hidden pb-[0.06em]">
            <motion.span variants={line} className="block">
              {text}
            </motion.span>
          </span>
        ))}
      </Tag>
    </motion.div>
  )
}

export function Corners() {
  return (
    <>
      <span className="reg-mark reg-tl" aria-hidden="true" />
      <span className="reg-mark reg-tr" aria-hidden="true" />
      <span className="reg-mark reg-bl" aria-hidden="true" />
      <span className="reg-mark reg-br" aria-hidden="true" />
    </>
  )
}

export function Ruler({ className = '' }: { className?: string }) {
  return <div className={`ruler ${className}`} aria-hidden="true" />
}

export function TechCard({
  children,
  className = '',
  raised = false,
  corners = true,
}: {
  children: ReactNode
  className?: string
  raised?: boolean
  corners?: boolean
}) {
  return (
    <div className={`tech-card ${raised ? 'tech-card-raised' : ''} ${className}`}>
      {corners && <Corners />}
      {children}
    </div>
  )
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`micro text-faint ${className}`}>{children}</p>
}

export function SectionHeading({
  index,
  label,
  lines,
  intro,
  className = '',
}: {
  index: string
  label: string
  lines: string[]
  intro?: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <Reveal>
        <div className="flex items-center gap-3">
          <span className="micro text-ink">{index}</span>
          <span className="micro text-faint">/</span>
          <span className="micro text-muted">{label}</span>
          <span className="hairline ml-3 flex-1" />
          <span className="micro hidden text-faint sm:inline">SIRENIX / R&amp;D</span>
        </div>
      </Reveal>
      <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <LineReveal
            lines={lines}
            className="display balance text-[clamp(2.2rem,5.2vw,4.4rem)] text-ink"
          />
        </div>
        {intro && (
          <Reveal delay={0.08} className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <div className="max-w-[38ch] text-[15px] leading-relaxed text-muted">{intro}</div>
          </Reveal>
        )}
      </div>
    </div>
  )
}

export function ArrowRight({ className = '' }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className={className}>
      <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function TargetGlyph({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="12" cy="12" r="2.1" stroke="currentColor" strokeWidth="1.1" />
      <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  )
}

export function Speckle({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 60" aria-hidden="true" className={className}>
      {[
        [8, 14],
        [20, 42],
        [34, 9],
        [52, 32],
        [64, 48],
        [78, 19],
        [92, 40],
        [108, 12],
        [113, 50],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.2 : 0.7} fill="currentColor" opacity={0.55} />
      ))}
    </svg>
  )
}
