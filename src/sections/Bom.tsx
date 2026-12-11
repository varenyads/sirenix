import { Corners, Reveal, SectionHeading, TechCard } from '../components/Primitives'

type BomRow = {
  part: string
  role: string
  cost: string
  min: number
  max: number
  optional?: boolean
}

const bom: BomRow[] = [
  { part: 'ESP32-S3 development board', role: 'Main compute, Wi-Fi/BLE, UI logic', cost: '₹500–800', min: 500, max: 800 },
  { part: 'OV2640 camera module', role: 'Paired-frame optical capture (NoIR option)', cost: '₹300–500', min: 300, max: 500 },
  { part: 'IR / white LED ring', role: 'Retro-reflection illumination', cost: '₹100–200', min: 100, max: 200 },
  { part: 'MOSFET + resistors', role: 'LED switching and gate drive', cost: '₹50', min: 50, max: 50 },
  { part: 'SSD1306 OLED, 0.91″', role: 'Risk readout and channel status', cost: '₹150–250', min: 150, max: 250 },
  { part: 'Buzzer + vibration motor', role: 'Proximity feedback, muted by default', cost: '₹50–100', min: 50, max: 100 },
  { part: '18650 + TP4056 + boost + switch', role: 'Protected power path and rails', cost: '₹300–450', min: 300, max: 450 },
  { part: 'Enclosure / perfboard / hardware', role: 'Mounting, cutouts and serviceability', cost: '₹100–300', min: 100, max: 300 },
  {
    part: 'AD8317 RF module + 2.4 GHz antenna',
    role: 'Optional broadband RF detection channel',
    cost: '₹1,500–2,500',
    min: 1500,
    max: 2500,
    optional: true,
  },
]

const chartRows = bom.map((row) => ({ ...row, midpoint: (row.min + row.max) / 2 }))
const maxMidpoint = Math.max(...chartRows.map((row) => row.midpoint))

export function Bom() {
  return (
    <section id="bom" className="section-pad relative border-b border-white/[0.08]" aria-labelledby="bom-heading">
      <div className="shell">
        <SectionHeading
          index="06"
          label="Bill of Materials"
          lines={['A parts list,', 'not a promise.']}
          intro={
            <p id="bom-heading">
              The core build is deliberately ordinary. Every part is available from common electronics
              suppliers; the optional RF detector is the single significant cost jump.
            </p>
          }
        />

        <div className="mt-12 grid gap-px overflow-hidden border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3 lg:mt-16">
          {[
            ['CORE BUILD', '₹1,500–2,500', 'Optical + Wi-Fi', '08 line items'],
            ['OPTIONAL RF', '+₹1,500–2,500', 'AD8317 + antenna', '01 module'],
            ['ALL-IN PROTOTYPE', '~₹4,000', 'Including RF path', 'Approximate'],
          ].map(([label, value, detail, meta], index) => (
            <div key={label} className={`bg-[#0f0f11] p-5 ${index === 2 ? 'bg-[#141416]' : ''}`}>
              <span className="micro-sm text-faint">{label}</span>
              <p className={`mono mt-3 tracking-tight text-ink ${index === 2 ? 'text-3xl' : 'text-2xl'}`}>{value}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[11px] text-faint">{detail}</span>
                <span className="micro-sm text-faint">{meta}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-4 xl:grid-cols-12">
          <Reveal className="xl:col-span-8">
            <TechCard className="h-full">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
                <span className="micro text-faint">TABLE 01 / BILL OF MATERIALS</span>
                <span className="chip">Qty 1 each</span>
              </div>
              <div className="scroll-x">
                <table className="table-technical min-w-[650px]">
                  <caption className="sr-only">Sirenix bill of materials and approximate costs.</caption>
                  <thead>
                    <tr>
                      <th scope="col">Component</th>
                      <th scope="col">Role</th>
                      <th scope="col">Approx. cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bom.map((row, index) => (
                      <tr key={row.part} className={row.optional ? 'bg-white/[0.025]' : ''}>
                        <td>
                          <div className="flex items-start gap-3">
                            <span className="micro-sm mt-1 w-4 shrink-0 text-faint">{String(index + 1).padStart(2, '0')}</span>
                            <div>
                              <span className="text-[13px] text-ink">{row.part}</span>
                              {row.optional && (
                                <span className="micro-sm ml-2 border border-white/20 px-1 py-0.5 text-muted">OPTIONAL</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="text-xs leading-relaxed">{row.role}</td>
                        <td className="whitespace-nowrap">
                          <span className="micro-sm text-faint">APPROX.</span>
                          <p className="mono mt-1 text-xs text-ink">{row.cost}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-white/[0.16]">
                      <td colSpan={2}>
                        <span className="micro text-faint">CORE SUBTOTAL / EXCLUDING RF</span>
                      </td>
                      <td>
                        <span className="mono text-sm text-ink">₹1,500–2,500</span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="border-t border-white/[0.08] px-5 py-4">
                <p className="micro-sm leading-relaxed text-faint">
                  Prices approximate; verify on current listings. Ranges reflect part choice and supplier variation, not a quote.
                </p>
              </div>
            </TechCard>
          </Reveal>

          <Reveal delay={0.06} className="xl:col-span-4">
            <TechCard className="h-full p-5">
              <Corners />
              <div className="flex items-center justify-between">
                <span className="micro text-faint">COST BREAKDOWN</span>
                <span className="micro-sm text-faint">MIDPOINT / ₹</span>
              </div>
              <div className="mt-5 space-y-3.5">
                {chartRows.map((row) => (
                  <div key={row.part}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="max-w-[22ch] text-[10px] leading-tight text-muted">{row.part}</span>
                      <span className="mono shrink-0 text-[9px] text-faint">
                        {row.min === row.max ? `₹${row.min}` : `₹${row.min}–${row.max}`}
                      </span>
                    </div>
                    <div className="mt-1.5 h-[3px] w-full bg-white/[0.06]">
                      <div
                        className={`h-full ${row.optional ? 'bg-[#55555B]' : 'bg-[#C8C8CC]'}`}
                        style={{ width: `${Math.max(4, (row.midpoint / maxMidpoint) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex justify-between border-t border-white/[0.08] pt-4">
                <div>
                  <span className="micro-sm text-faint">CHART NOTE</span>
                  <p className="mt-2 max-w-[26ch] text-[10px] leading-relaxed text-faint">
                    Bars use range midpoints only for visual comparison.
                  </p>
                </div>
                <div className="text-right">
                  <span className="micro-sm text-faint">RF SHARE</span>
                  <p className="mono mt-2 text-[11px] text-ink">≈ 49%</p>
                </div>
              </div>
            </TechCard>
          </Reveal>
        </div>

        <div className="mt-8 flex flex-wrap items-start justify-between gap-4 border-t border-white/[0.08] pt-5">
          <p className="max-w-[64ch] text-xs leading-relaxed text-faint">
            The RF module roughly doubles the prototype cost while adding a channel that cannot identify
            the source. It is an upgrade, not a prerequisite. The core optical and network paths remain
            the primary evidence.
          </p>
          <span className="micro-sm text-faint">BOM REV. 01 / SUBJECT TO TESTING</span>
        </div>
      </div>
    </section>
  )
}
