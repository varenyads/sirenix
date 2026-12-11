import { motion, useReducedMotion } from 'framer-motion'
import { DeviceRender } from './DeviceRender'
import { ArrowRight, LineReveal, Reveal } from './Primitives'

const channels = [
  { label: 'LENS GLINT', readout: '850 NM' },
  { label: 'WI-FI SNIFF', readout: '2.4 GHZ' },
  { label: 'RF POWER', readout: 'BROADBAND' },
  { label: 'FUSED SCORE', readout: '0—100' },
]

export function Hero() {
  const reduced = useReducedMotion()

  return (
    <section
      id="top"
      data-cursor-zone
      className="relative overflow-hidden border-b border-white/[0.08]"
      aria-labelledby="hero-title"
    >
      <div className="pointer-events-none absolute right-[-12%] top-[6%] h-[720px] w-[720px] rounded-full border border-white/[0.035]" aria-hidden="true" />
      <div className="pointer-events-none absolute right-[-6%] top-[12%] h-[560px] w-[560px] rounded-full border border-white/[0.045]" aria-hidden="true" />
      <div className="shell relative flex min-h-[calc(100svh-64px)] flex-col justify-between pb-8 pt-10 sm:pt-14 lg:pt-16">
        <div className="grid flex-1 items-center gap-10 pb-14 lg:grid-cols-12 lg:gap-4 lg:pb-10">
          <div className="lg:col-span-7 lg:pr-10">
            <Reveal>
              <div className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 sm:mb-10">
                <span className="chip">
                  <span className="chip-dot" />
                  Research prototype
                </span>
                <span className="micro text-faint">CSE + ECE / HARDWARE SECURITY</span>
              </div>
            </Reveal>

            <LineReveal
              as="h1"
              lines={["See what's", 'watching you.']}
              className="display max-w-[10ch] text-[clamp(2.9rem,9.5vw,7.8rem)] text-ink"
              delay={0.08}
            />
            <span id="hero-title" className="sr-only">
              See what&apos;s watching you.
            </span>

            <Reveal delay={0.22}>
              <p className="pretty mt-8 max-w-[55ch] text-[15px] leading-[1.75] text-muted sm:text-base">
                A pocket-sized, low-cost hidden camera detector that fuses lens-glint detection, Wi-Fi
                traffic analysis, and RF sensing into one risk score.
              </p>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-9 flex flex-wrap items-center gap-3 sm:mt-11">
                <a href="#simulator" className="btn btn-primary">
                  Run simulation
                  <ArrowRight />
                </a>
                <a href="#hardware" className="btn btn-ghost">
                  View hardware
                  <ArrowRight />
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.38}>
              <div className="mt-12 hidden items-center gap-4 text-faint sm:flex">
                <span className="micro-sm">SCROLL TO INSPECT</span>
                <span className="h-px w-16 bg-white/10" />
                <span className="micro-sm">OPTICAL / NETWORK / RF</span>
              </div>
            </Reveal>
          </div>

          <motion.div
            className="relative lg:col-span-5"
            initial={reduced ? false : { opacity: 0, scale: 0.97, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.16 }}
          >
            <div className="absolute right-0 top-0 hidden items-center gap-2 xl:flex">
              <span className="status-dot" />
              <span className="micro-sm text-faint">OBJECT / LIVE</span>
            </div>
            <DeviceRender />
          </motion.div>
        </div>

        <Reveal delay={0.45}>
          <div className="border-y border-white/[0.08]">
            <div className="grid grid-cols-2 lg:grid-cols-4">
              {channels.map((channel, index) => (
                <div
                  key={channel.label}
                  className={`flex min-h-[64px] items-center justify-between gap-3 px-4 py-3 sm:px-5 ${
                    index > 0 ? 'border-l border-white/[0.08]' : ''
                  } ${index > 1 ? 'border-t border-white/[0.08] lg:border-t-0' : ''}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="micro-sm text-faint">{String(index + 1).padStart(2, '0')}</span>
                    <span className="micro text-ink">{channel.label}</span>
                  </div>
                  <span className="micro-sm text-faint">{channel.readout}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
