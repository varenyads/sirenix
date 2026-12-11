import { Corners, Reveal, SectionHeading } from '../components/Primitives'

type Row = {
  index: string
  name: string
  method: string
  cost: string
  reliability: { label: string; value: number; note: string }
  accessibility: { label: string; value: number; note: string }
  featured?: boolean
}

const rows: Row[] = [
  {
    index: '01',
    name: 'Phone apps',
    method: 'Magnetometer checks, flashlight tricks and app-store “camera finders”.',
    cost: '₹0–₹300',
    reliability: {
      label: 'Low',
      value: 1,
      note: 'False positives from magnets, wiring and metal. Misses local-recording and non-magnetic cameras.',
    },
    accessibility: {
      label: 'High',
      value: 5,
      note: 'Install and go. No extra hardware.',
    },
  },
  {
    index: '02',
    name: 'Professional RF + lens detectors',
    method: 'Dedicated spectrum sweepers, directional antennas and optical finders.',
    cost: '₹15,000–₹1,00,000+',
    reliability: {
      label: 'High',
      value: 4,
      note: 'Accurate in trained hands, especially with a full-band sweep and optical confirmation.',
    },
    accessibility: {
      label: 'Low',
      value: 1,
      note: 'High purchase cost and a real learning curve. Not a casual check.',
    },
  },
  {
    index: '03',
    name: 'Sirenix',
    method: 'Lens-glint frame differencing + 2.4 GHz Wi-Fi traffic analysis + optional broadband RF.',
    cost: '₹1,500–₹2,500 core · ~₹4,000 with RF',
    reliability: {
      label: 'Moderate',
      value: 3,
      note: 'Cross-checks independent evidence. Honest limits: 2.4 GHz only, local cameras optical-only.',
    },
    accessibility: {
      label: 'High',
      value: 5,
      note: 'Handheld, guided sweep, one fused risk score and a timed log.',
    },
    featured: true,
  },
]

function Rating({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="flex items-center gap-2.5">
        <span className="flex gap-[3px]" aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => (
            <span
              key={index}
              className={`h-[3px] w-4 ${index < value ? 'bg-ink' : 'bg-white/[0.12]'}`}
            />
          ))}
        </span>
        <span className="micro text-ink">{label}</span>
      </div>
    </div>
  )
}

export function Comparison() {
  return (
    <section className="section-pad relative border-b border-white/[0.08]" aria-label="Why existing solutions fail">
      <div className="shell">
        <SectionHeading
          index="02"
          label="Why Existing Solutions Fail"
          lines={['Every cheap trick', 'has a blind spot.']}
          intro={
            <p>
              Existing tools are not useless. They are partial: consumer apps are easy but noisy,
              professional instruments are accurate but expensive. Sirenix combines cheap signals and
              reports its uncertainty.
            </p>
          }
        />

        <Reveal delay={0.08} className="mt-12 lg:mt-16">
          <div className="tech-card">
            <Corners />
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
              <span className="micro text-faint">COMPARISON / METHOD, COST, RELIABILITY, ACCESS</span>
              <span className="chip">
                <span className="h-1 w-1 rounded-full bg-white/50" />
                Indicative ranges
              </span>
            </div>
            <div className="scroll-x">
              <table className="table-technical min-w-[900px]">
                <caption className="sr-only">
                  Comparison of phone apps, professional detectors and the Sirenix prototype.
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="w-[30%]">Method</th>
                    <th scope="col" className="w-[20%]">Approx. cost</th>
                    <th scope="col" className="w-[25%]">Reliability</th>
                    <th scope="col" className="w-[25%]">Accessibility</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr
                      key={row.name}
                      className={row.featured ? 'bg-white/[0.035]' : 'transition-colors hover:bg-white/[0.015]'}
                    >
                      <td>
                        <div className="flex items-start gap-3">
                          <span className={`mt-0.5 h-10 w-px ${row.featured ? 'bg-ink' : 'bg-white/[0.12]'}`} />
                          <div>
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <span className="micro-sm text-faint">{row.index} /</span>
                              <span className="text-[15px] font-medium text-ink">{row.name}</span>
                              {row.featured && <span className="micro-sm border border-white/20 px-1.5 py-0.5 text-ink">THIS PROJECT</span>}
                            </div>
                            <p className="max-w-[40ch] text-xs leading-relaxed text-faint">{row.method}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="micro-sm text-faint">APPROX.</span>
                        <p className="mono mt-2 text-xs leading-relaxed text-ink">{row.cost}</p>
                      </td>
                      <td>
                        <Rating value={row.reliability.value} label={row.reliability.label} />
                        <p className="mt-3 max-w-[34ch] text-xs leading-relaxed text-faint">{row.reliability.note}</p>
                      </td>
                      <td>
                        <Rating value={row.accessibility.value} label={row.accessibility.label} />
                        <p className="mt-3 max-w-[34ch] text-xs leading-relaxed text-faint">{row.accessibility.note}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap justify-between gap-3 border-t border-white/[0.08] px-5 py-4">
              <p className="micro-sm text-faint">COSTS ARE APPROXIMATE · INDIA RETAIL INDICATIONS · VERIFY CURRENT LISTINGS</p>
              <p className="micro-sm text-faint">RELIABILITY IS A QUALITATIVE ASSESSMENT, NOT A GUARANTEE</p>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            ['A phone is not a detector.', 'Magnetometer readings respond to speakers, magnets and wiring. They cannot see a lens.'],
            ['Accuracy has a price.', 'Professional RF instruments work, but require both budget and operator knowledge.'],
            ['One signal is not a verdict.', 'Sirenix keeps three channels visible, weights them, and shows when one cannot contribute.'],
          ].map(([title, copy], index) => (
            <Reveal key={title} delay={0.05 + index * 0.04}>
              <div className="flex gap-4 border-t border-white/[0.08] pt-4">
                <span className="micro-sm mt-1 text-faint">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <p className="text-sm text-ink">{title}</p>
                  <p className="mt-2 text-xs leading-relaxed text-faint">{copy}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
