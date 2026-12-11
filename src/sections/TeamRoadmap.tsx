import { Reveal, SectionHeading, TechCard } from '../components/Primitives'

const teams = [
  {
    code: 'CSE',
    title: 'Computer science',
    subtitle: 'Firmware & signal processing',
    body: 'Turns raw frames and packets into evidence: capture timing, frame differencing, per-MAC traffic analysis, risk scoring and the dashboard.',
    items: ['Firmware', 'Frame-differencing', 'Packet analysis', 'Risk scoring', 'Dashboard'],
  },
  {
    code: 'ECE',
    title: 'Electronics',
    subtitle: 'Hardware & RF',
    body: 'Builds the physical instrument: LED drive, power management, RF detector front end, antenna, board work and an enclosure that can be handled.',
    items: ['LED driver', 'Power management', 'RF module', 'Antenna', 'PCB / perfboard', 'Enclosure'],
  },
]

const phases = [
  {
    id: '01',
    title: 'Idea finalization',
    detail: 'Define the threat model, choose low-cost sensing methods and set a BOM target.',
  },
  {
    id: '02',
    title: 'Proof of concept (Wi-Fi sniffer)',
    detail: 'Promiscuous capture, per-MAC packet rates and RSSI proximity behaviour.',
  },
  {
    id: '03',
    title: 'Optical module',
    detail: 'LED ring timing, paired frames, frame subtraction and glint thresholding.',
  },
  {
    id: '04',
    title: 'Fusion',
    detail: 'Channel confidence, adjustable weights, risk states and a human-readable sweep log.',
  },
  {
    id: '05',
    title: 'Enclosure + testing',
    detail: 'Power path, ergonomics, room trials and tuning against real device behaviour.',
  },
  {
    id: '06',
    title: 'Demo',
    detail: 'Reproducible seeded simulation, honest limitations and final presentation.',
  },
]

export function TeamRoadmap() {
  return (
    <section className="section-pad relative border-b border-white/[0.08]" aria-labelledby="team-heading">
      <div className="shell">
        <SectionHeading
          index="08"
          label="Team + Roadmap"
          lines={['Two disciplines,', 'one working instrument.']}
          intro={
            <p id="team-heading">
              The project is split by responsibility, not by hierarchy. Computer science owns the signal
              logic; electronics owns the physical path from power to antenna.
            </p>
          }
        />

        <div className="mt-12 grid gap-4 lg:mt-16 lg:grid-cols-2">
          {teams.map((team, index) => (
            <Reveal key={team.code} delay={index * 0.06}>
              <TechCard className="h-full p-5 sm:p-7">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <span className="micro-sm text-faint">{team.subtitle}</span>
                    <div className="mt-5 flex items-baseline gap-4">
                      <span className="mono text-[clamp(2.4rem,6vw,4rem)] leading-none tracking-[-0.07em] text-ink">{team.code}</span>
                      <span className="text-sm text-muted">{team.title}</span>
                    </div>
                  </div>
                  <span className="micro-sm border border-white/[0.12] px-2 py-1 text-faint">
                    ROLE {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <p className="mt-6 max-w-[52ch] text-sm leading-relaxed text-muted">{team.body}</p>
                <div className="mt-6 flex flex-wrap gap-2 border-t border-white/[0.08] pt-5">
                  {team.items.map((item) => (
                    <span key={item} className="chip">
                      {item}
                    </span>
                  ))}
                </div>
              </TechCard>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.06} className="mt-4">
          <TechCard>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
              <span className="micro text-faint">PROJECT SEQUENCE / 06 PHASES</span>
              <div className="flex items-center gap-4">
                <span className="micro-sm text-faint">IDEA → DEMO</span>
                <span className="micro-sm text-faint md:hidden">SCROLL horizontally</span>
              </div>
            </div>
            <div className="scroll-x">
              <div className="relative min-w-[960px] px-5 pb-7 pt-6 sm:px-8">
                <div className="absolute left-8 right-8 top-[60px] h-px bg-white/[0.12]" />
                <div className="absolute left-8 top-[57px] h-[7px] w-[7px] rounded-full border border-white/50 bg-[#0a0a0b]" />
                <div className="absolute right-8 top-[57px] h-[7px] w-[7px] rounded-full bg-[#E8E8EA]" />
                <div className="grid grid-cols-6 gap-4">
                  {phases.map((phase, index) => (
                    <div key={phase.id} className="group relative">
                      <div className="flex items-center justify-between">
                        <span className="micro-sm text-faint">PHASE {phase.id}</span>
                        <span className="mono text-[9px] text-faint">{String(index + 1).padStart(2, '0')} / 06</span>
                      </div>
                      <div className="relative mt-5 h-[48px]">
                        <span className="absolute left-0 top-[9px] h-2.5 w-2.5 rounded-full border border-white/30 bg-[#0a0a0b] transition-colors duration-200 group-hover:border-white group-hover:bg-white" />
                        <span className="absolute left-0 top-[22px] h-6 w-px bg-white/[0.12]" />
                      </div>
                      <h3 className="mt-1 min-h-[42px] max-w-[14ch] text-[13px] leading-snug tracking-tight text-ink">
                        {phase.title}
                      </h3>
                      <p className="mt-2 max-w-[20ch] text-[10px] leading-relaxed text-faint">{phase.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] px-5 py-4">
              <p className="max-w-[60ch] text-[11px] leading-relaxed text-faint">
                Phase order is indicative. Fusion and optical testing can loop back into hardware revisions.
              </p>
              <span className="micro-sm text-faint">NO DATES ASSERTED / SCOPE ONLY</span>
            </div>
          </TechCard>
        </Reveal>
      </div>
    </section>
  )
}
