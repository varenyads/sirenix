import { useState } from 'react'
import { Reveal, SectionHeading, TechCard } from '../components/Primitives'
import { useVisibility } from '../lib/useVisibility'
import { useSimulation } from '../sim/useSimulation'
import { useRiskAudio } from '../sim/useRiskAudio'
import { ControlDeck } from '../sim/panels/ControlDeck'
import { FloorPlan } from '../sim/panels/FloorPlan'
import { GaugePanel } from '../sim/panels/GaugePanel'
import { LensPanel } from '../sim/panels/LensPanel'
import { RfPanel } from '../sim/panels/RfPanel'
import { SweepLog } from '../sim/panels/SweepLog'
import { WifiPanel } from '../sim/panels/WifiPanel'

const steps = [
  ['01', 'Sweep', 'Drag the detector through the room with a pointer, touch, WASD or the arrow keys.'],
  ['02', 'Interrogate', 'Move closer, change the camera profile, dim the room and tune channel weights.'],
  ['03', 'Commit', 'Mark the location. The true camera placement, distance error and sweep time are revealed.'],
]

export function Simulator() {
  const { ref, active } = useVisibility<HTMLDivElement>('60px')
  const [audioEnabled, setAudioEnabled] = useState(false)
  const sim = useSimulation(active)
  useRiskAudio(sim.snapshot.fused.score, audioEnabled, active)

  return (
    <section
      id="simulator"
      data-cursor-zone
      className="section-pad relative border-b border-white/[0.08]"
      aria-labelledby="simulator-heading"
    >
      <div className="shell">
        <SectionHeading
          index="04"
          label="Simulator"
          lines={['Sweep a room.', 'Read the evidence.']}
          intro={
            <p id="simulator-heading">
              A seeded camera is concealed in one of five plausible places. Move the handheld detector.
              The optical, network and RF panels respond to geometry, proximity and your fusion weights.
              The camera stays hidden until you mark a location.
            </p>
          }
        />

        <div className="mt-10 grid gap-px border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3 lg:mt-14">
          {steps.map(([index, title, copy]) => (
            <div key={index} className="bg-[#0f0f11] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="mono text-[10px] text-ink">{index}</span>
                <span className="micro-sm text-faint">{title}</span>
              </div>
              <p className="pretty mt-3 text-[11px] leading-relaxed text-faint">{copy}</p>
            </div>
          ))}
        </div>

        <div ref={ref} className="mt-4">
          <Reveal>
            <FloorPlan
              device={sim.device}
              lighting={sim.lighting}
              rfInstalled={sim.rfInstalled}
              result={sim.result}
              elapsed={sim.elapsed}
              onMove={sim.moveDevice}
              onNudge={sim.nudgeDevice}
              onMark={sim.markLocation}
              onNewSweep={sim.newSweep}
            />
          </Reveal>

          <div className="mt-4 grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <GaugePanel
                snapshot={sim.snapshot}
                audioEnabled={audioEnabled}
                active={active}
                onToggleAudio={() => setAudioEnabled((value) => !value)}
              />
            </div>
            <div className="lg:col-span-8">
              <ControlDeck
                cameraType={sim.cameraType}
                lighting={sim.lighting}
                rfInstalled={sim.rfInstalled}
                weights={sim.weights}
                channels={sim.snapshot.fused.channels}
                onCameraType={sim.setCameraType}
                onLighting={sim.setLighting}
                onToggleRf={sim.toggleRf}
                onWeightChange={sim.updateWeight}
                onResetWeights={sim.resetWeights}
              />
            </div>

            <div className="lg:col-span-5">
              <LensPanel lens={sim.snapshot.lens} lighting={sim.lighting} />
            </div>
            <div className="lg:col-span-7">
              <WifiPanel wifi={sim.snapshot.wifi} cameraType={sim.cameraType} />
            </div>

            <div className="lg:col-span-7">
              <RfPanel rf={sim.snapshot.rf} onToggleRf={sim.toggleRf} />
            </div>
            <div className="lg:col-span-5">
              <SweepLog logs={sim.logs} elapsed={sim.elapsed} />
            </div>
          </div>

          <Reveal delay={0.04}>
            <TechCard className="mt-4">
              <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-5">
                  <div className="flex items-center justify-between gap-4">
                    <span className="micro text-faint">MODEL NOTES / SCOPE</span>
                    <span className="chip">
                      <span className="h-1 w-1 rounded-full bg-white/50" />
                      Simulation
                    </span>
                  </div>
                  <h3 className="display mt-4 text-[clamp(1.6rem,3vw,2.3rem)] text-ink">
                    A legible model, not a measurement.
                  </h3>
                  <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-muted">
                    Every number on this page is generated in the browser. The simulator is built to show
                    how the methods interact, where they fail and why fusion needs a human decision.
                  </p>
                </div>
                <div className="lg:col-span-6 lg:col-start-7">
                  <dl className="grid gap-0 border-t border-white/[0.08]">
                    {[
                      [
                        'OPTICAL FALLOFF',
                        'Signal falls roughly with inverse-square distance, then loses strength toward the edge of the lens cone. Furniture can block the line of sight.',
                      ],
                      [
                        'RF / WI-FI SCALE',
                        'RSSI uses a log-distance approximation. RF power rises near the source but cannot identify a camera, and is absent for local-recording profiles.',
                      ],
                      [
                        'FUSION',
                        'Channels return 0–100. Weights normalise over installed channels. SAFE < 35, SUSPICIOUS 35–67, HIGH RISK ≥ 68.',
                      ],
                      [
                        'WHAT IT OMITS',
                        'Multipath, reflective surfaces, other 2.4 GHz interferers, precise antenna patterns and camera firmware behaviour are simplified.',
                      ],
                    ].map(([term, description]) => (
                      <div key={term} className="grid gap-1.5 border-b border-white/[0.06] py-3.5 sm:grid-cols-[142px_1fr] sm:gap-4">
                        <dt className="micro-sm text-faint">{term}</dt>
                        <dd className="text-[11px] leading-relaxed text-muted">{description}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </TechCard>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
