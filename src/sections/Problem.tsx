import { Corners, Reveal, Ruler, SectionHeading } from '../components/Primitives'

type HidingPlace = {
  id: string
  title: string
  detail: string
  icon: 'smoke' | 'charger' | 'clock' | 'socket'
}

const hidingPlaces: HidingPlace[] = [
  { id: '01', title: 'Smoke detector', detail: 'Ceiling mount', icon: 'smoke' },
  { id: '02', title: 'USB charger', detail: 'Outlet-adjacent', icon: 'charger' },
  { id: '03', title: 'Clock', detail: 'Desk or wall', icon: 'clock' },
  { id: '04', title: 'Wall socket', detail: 'Live wall plate', icon: 'socket' },
]

function PlaceIcon({ type }: { type: HidingPlace['icon'] }) {
  if (type === 'smoke') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="h-16 w-16" aria-hidden="true">
        <circle cx="32" cy="33" r="18" stroke="currentColor" strokeWidth="1" />
        <circle cx="32" cy="33" r="11" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 3" />
        <circle cx="32" cy="33" r="2.2" fill="currentColor" />
        <path d="M32 11v5M32 50v5M10 33h5M49 33h5M17 18l3.5 3.5M43.5 44.5 47 48M47 18l-3.5 3.5M20.5 44.5 17 48" stroke="currentColor" strokeWidth="0.8" />
        <path d="M27 58h10" stroke="currentColor" strokeWidth="0.7" opacity="0.5" />
      </svg>
    )
  }
  if (type === 'charger') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="h-16 w-16" aria-hidden="true">
        <rect x="21" y="16" width="22" height="32" rx="4" stroke="currentColor" strokeWidth="1" />
        <path d="M27 10v6M37 10v6" stroke="currentColor" strokeWidth="1.3" />
        <rect x="26" y="22" width="12" height="11" rx="1" stroke="currentColor" strokeWidth="0.8" />
        <circle cx="32" cy="28.5" r="2.8" stroke="currentColor" strokeWidth="0.8" />
        <circle cx="32" cy="28.5" r="0.8" fill="currentColor" />
        <path d="M27 39h10M29 43h6" stroke="currentColor" strokeWidth="0.8" />
        <path d="M15 32h6M43 32h6" stroke="currentColor" strokeWidth="0.6" strokeDasharray="1 3" />
      </svg>
    )
  }
  if (type === 'clock') {
    return (
      <svg viewBox="0 0 64 64" fill="none" className="h-16 w-16" aria-hidden="true">
        <rect x="13" y="15" width="38" height="34" rx="3" stroke="currentColor" strokeWidth="1" />
        <circle cx="32" cy="32" r="11" stroke="currentColor" strokeWidth="0.9" />
        <path d="M32 25v7l5 3" stroke="currentColor" strokeWidth="1" />
        <path d="M17 21h4M17 26h4M17 31h4M43 21h4M43 26h4" stroke="currentColor" strokeWidth="0.7" opacity="0.6" />
        <circle cx="44" cy="40" r="1.5" stroke="currentColor" strokeWidth="0.8" />
        <path d="M32 49v5M24 54h16" stroke="currentColor" strokeWidth="0.7" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-16 w-16" aria-hidden="true">
      <rect x="18" y="12" width="28" height="40" rx="4" stroke="currentColor" strokeWidth="1" />
      <circle cx="32" cy="25" r="3.2" stroke="currentColor" strokeWidth="1" />
      <circle cx="32" cy="25" r="0.8" fill="currentColor" />
      <circle cx="32" cy="39" r="3.2" stroke="currentColor" strokeWidth="1" />
      <path d="M27 25h-3M40 25h3M27 39h-3M40 39h3" stroke="currentColor" strokeWidth="0.7" opacity="0.6" />
      <path d="M26 18h12M26 47h12" stroke="currentColor" strokeWidth="0.7" opacity="0.4" />
      <path d="M10 32h4M50 32h4" stroke="currentColor" strokeWidth="0.6" strokeDasharray="1 3" />
    </svg>
  )
}

export function Problem() {
  return (
    <section id="problem" className="section-pad relative border-b border-white/[0.08]" aria-labelledby="problem-heading">
      <div className="shell">
        <SectionHeading
          index="01"
          label="Problem"
          lines={['Tiny. Cheap.', 'Almost invisible.']}
          intro={
            <p id="problem-heading">
              Spy cameras are small, inexpensive and deliberately unremarkable. The danger is not a
              dramatic device; it is an ordinary object doing one extra job.
            </p>
          }
        />

        <div className="mt-14 grid gap-8 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <div className="max-w-[58ch] space-y-5 text-[15px] leading-[1.8] text-muted sm:text-base">
              <p>
                A hidden camera can sit inside a smoke detector, USB charger, clock or wall socket. It can
                watch a hotel room, a trial room, a rented flat or a hostel bed without looking out of place.
              </p>
              <p>
                The sweep is rarely performed. A guest has no tool, no training and no obvious reason to
                pull a charger from the wall. By the time something feels wrong, the recording may already
                exist.
              </p>
              <p className="border-l border-white/20 pl-5 text-ink">
                Victims rarely find out. The problem is not only surveillance — it is the absence of a
                normal, affordable way to check.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap gap-2">
              {['Hotel rooms', 'Trial rooms', 'Rentals', 'Hostels'].map((place) => (
                <span key={place} className="chip">
                  <span className="h-1 w-1 rounded-full bg-white/50" />
                  {place}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-4 lg:col-start-9">
            <div className="tech-card min-h-[320px] p-5">
              <Corners />
              <div className="flex items-center justify-between gap-4">
                <span className="micro text-muted">DATA SLOT / 001</span>
                <span className="chip">Unverified</span>
              </div>
              <div className="relative mt-5 flex min-h-[210px] flex-col justify-between border border-dashed border-white/[0.12] p-5">
                <span className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 opacity-30" aria-hidden="true">
                  <svg viewBox="0 0 32 32" fill="none">
                    <path d="M16 2v28M2 16h28" stroke="currentColor" strokeWidth="0.7" />
                    <circle cx="16" cy="16" r="7" stroke="currentColor" strokeWidth="0.7" />
                  </svg>
                </span>
                <div>
                  <span className="micro-sm text-faint">PLACEHOLDER / NOT A STATISTIC</span>
                  <p className="mono mt-3 max-w-[24ch] text-[13px] leading-relaxed text-ink">
                    [Add verified NCRB / news data]
                  </p>
                </div>
                <p className="pretty relative z-10 mt-8 text-xs leading-relaxed text-faint">
                  No incidence figure is asserted here. This slot is reserved for a verified source with
                  date, geography and sample size.
                </p>
              </div>
              <Ruler className="mt-4" />
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="mt-14 lg:mt-20">
            <div className="mb-3 flex items-center justify-between gap-4">
              <span className="micro text-faint">COMMON CONCEALMENT POINTS / NOT EXHAUSTIVE</span>
              <span className="micro-sm text-faint">04 ITEMS</span>
            </div>
            <div className="tech-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {hidingPlaces.map((place, index) => (
                <div
                  key={place.id}
                  className={`group relative flex min-h-[190px] flex-col justify-between p-5 transition-colors hover:bg-white/[0.02] ${
                    index > 0 ? 'border-t border-white/[0.08] sm:border-t-0' : ''
                  } ${index % 2 === 1 ? 'sm:border-l sm:border-white/[0.08]' : ''} ${
                    index > 1 ? 'lg:border-t-0' : ''
                  } ${index > 0 ? 'lg:border-l lg:border-white/[0.08]' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <span className="micro-sm text-faint">{place.id}</span>
                    <span className="text-faint transition-colors duration-300 group-hover:text-ink">
                      <PlaceIcon type={place.icon} />
                    </span>
                  </div>
                  <div className="mt-8">
                    <p className="text-sm text-ink">{place.title}</p>
                    <p className="micro-sm mt-2 text-faint">{place.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
