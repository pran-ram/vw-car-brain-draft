"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, Fan, Minus, Plus, Power, Snowflake } from "lucide-react"
import { useAutoHideScrollbar } from "@/hooks/use-auto-hide-scrollbar"

type AirflowMode = "face" | "face-feet" | "feet" | "defrost"

const MIN_TEMP = 16
const MAX_TEMP = 28

export function ClimateScreen() {
  const [power, setPower] = useState(true)
  const [driverTemp, setDriverTemp] = useState(21)
  const [passengerTemp, setPassengerTemp] = useState(22)
  const [fanSpeed, setFanSpeed] = useState(3)
  const [airflow, setAirflow] = useState<AirflowMode>("face-feet")

  const leftPanelRef = useAutoHideScrollbar<HTMLElement>()

  const [frontDefrost, setFrontDefrost] = useState(false)
  const [rearDefrost, setRearDefrost] = useState(false)
  const [seatDriver, setSeatDriver] = useState(false)
  const [seatPassenger, setSeatPassenger] = useState(false)
  const [steeringHeat, setSteeringHeat] = useState(false)
  const [ac, setAc] = useState(true)
  const [auto, setAuto] = useState(true)

  const clampTemp = (t: number) => Math.min(MAX_TEMP, Math.max(MIN_TEMP, t))

  // Whether each stream in the visualizer should animate.
  const faceActive = power && (airflow === "face" || airflow === "face-feet")
  const feetActive = power && (airflow === "feet" || airflow === "face-feet")
  const defrostActive = power && (airflow === "defrost" || frontDefrost)

  return (
    <div
      className="flex h-full gap-4 p-4 font-[family-name:var(--font-roboto)] text-white"
      style={{ opacity: power ? 1 : 0.55 }}
    >
      {/* LEFT PANEL ~35% */}
      <section
        ref={leftPanelRef}
        className="auto-hide-scrollbar flex w-[35%] min-w-[280px] flex-col gap-4 overflow-y-auto"
      >
        {/* Dual-zone temperature */}
        <div className="rounded-3xl bg-neutral-900 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-white/70">Temperature</h2>
            <button
              type="button"
              onClick={() => setPower((p) => !p)}
              aria-pressed={power}
              aria-label="Climate power"
              className={`flex size-9 items-center justify-center rounded-full transition-colors ${
                power ? "bg-sky-500 text-white" : "bg-white/10 text-white/60"
              }`}
            >
              <Power className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <TempZone
              label="Driver"
              value={driverTemp}
              onUp={() => setDriverTemp((t) => clampTemp(t + 1))}
              onDown={() => setDriverTemp((t) => clampTemp(t - 1))}
              disabled={!power}
            />
            <TempZone
              label="Passenger"
              value={passengerTemp}
              onUp={() => setPassengerTemp((t) => clampTemp(t + 1))}
              onDown={() => setPassengerTemp((t) => clampTemp(t - 1))}
              disabled={!power}
            />
          </div>
        </div>

        {/* Fan speed */}
        <div className="rounded-3xl bg-neutral-900 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-white/70">
            <Fan className={`size-5 ${power ? "text-sky-400" : "text-white/40"}`} aria-hidden="true" />
            Fan speed
          </div>
          <div className="flex items-center gap-3">
            <StepButton
              label="Decrease fan speed"
              onClick={() => setFanSpeed((s) => Math.max(0, s - 1))}
              disabled={!power}
            >
              <Minus className="size-5" aria-hidden="true" />
            </StepButton>
            <div className="flex flex-1 items-end justify-between gap-1.5" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <span
                  key={i}
                  className={`flex-1 rounded-full transition-colors ${
                    power && i < fanSpeed ? "bg-sky-500" : "bg-white/12"
                  }`}
                  style={{ height: `${12 + i * 6}px` }}
                />
              ))}
            </div>
            <StepButton
              label="Increase fan speed"
              onClick={() => setFanSpeed((s) => Math.min(5, s + 1))}
              disabled={!power}
            >
              <Plus className="size-5" aria-hidden="true" />
            </StepButton>
          </div>
          <p className="mt-2 text-center text-xs text-white/50">
            {fanSpeed === 0 ? "Off" : `Level ${fanSpeed}`}
          </p>
        </div>

        {/* Feature toggles */}
        <div className="rounded-3xl bg-neutral-900 p-4">
          <h2 className="mb-3 text-sm font-medium text-white/70">Controls</h2>
          <div className="grid grid-cols-4 gap-y-4">
            <FeatureToggle
              label="Front"
              active={frontDefrost}
              onClick={() => setFrontDefrost((v) => !v)}
              icon={<FrontDefrostIcon className="size-6" />}
            />
            <FeatureToggle
              label="Rear"
              active={rearDefrost}
              onClick={() => setRearDefrost((v) => !v)}
              icon={<RearDefrostIcon className="size-6" />}
            />
            <FeatureToggle
              label="Seat L"
              active={seatDriver}
              onClick={() => setSeatDriver((v) => !v)}
              icon={<SeatHeatIcon className="size-6" />}
            />
            <FeatureToggle
              label="Seat R"
              active={seatPassenger}
              onClick={() => setSeatPassenger((v) => !v)}
              icon={<SeatHeatIcon className="size-6" />}
            />
            <FeatureToggle
              label="Steering"
              active={steeringHeat}
              onClick={() => setSteeringHeat((v) => !v)}
              icon={<SteeringHeatIcon className="size-6" />}
            />
            <FeatureToggle
              label="A/C"
              active={ac}
              onClick={() => setAc((v) => !v)}
              icon={<Snowflake className="size-6" aria-hidden="true" />}
            />
            <FeatureToggle
              label="Auto"
              active={auto}
              accent="teal"
              onClick={() => setAuto((v) => !v)}
              icon={<span className="text-[13px] font-bold tracking-tight">AUTO</span>}
            />
          </div>
        </div>
      </section>

      {/* RIGHT PANEL ~65% */}
      <section className="flex flex-1 flex-col rounded-3xl bg-neutral-900 p-5">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-base font-medium text-white/80">Airflow</h2>
          <span className="text-xs text-white/50">
            {power ? airflowLabel(airflow) : "System off"}
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <CabinVisualizer
            faceActive={faceActive}
            feetActive={feetActive}
            defrostActive={defrostActive}
          />
        </div>

        {/* Airflow direction selector */}
        <div className="grid grid-cols-4 gap-3">
          {(["face", "face-feet", "feet", "defrost"] as AirflowMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              disabled={!power}
              onClick={() => setAirflow(mode)}
              aria-pressed={airflow === mode}
              className={`flex flex-col items-center gap-2 rounded-2xl py-3 transition-colors disabled:opacity-40 ${
                airflow === mode
                  ? "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/50"
                  : "bg-white/5 text-white/70 hover:bg-white/10"
              }`}
            >
              <AirflowModeIcon mode={mode} className="size-7" />
              <span className="text-xs">{airflowLabel(mode)}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

function airflowLabel(mode: AirflowMode) {
  switch (mode) {
    case "face":
      return "Face"
    case "face-feet":
      return "Face & feet"
    case "feet":
      return "Feet"
    case "defrost":
      return "Windshield"
  }
}

/* ---------- Sub-components ---------- */

function TempZone({
  label,
  value,
  onUp,
  onDown,
  disabled,
}: {
  label: string
  value: number
  onUp: () => void
  onDown: () => void
  disabled?: boolean
}) {
  // Tint the readout warm/cool relative to a neutral midpoint.
  const tint = value >= 23 ? "text-orange-300" : value <= 20 ? "text-sky-300" : "text-white"
  return (
    <div className="flex flex-col items-center rounded-2xl bg-white/5 py-3">
      <span className="text-xs font-medium uppercase tracking-wide text-white/50">{label}</span>
      <button
        type="button"
        aria-label={`Increase ${label} temperature`}
        onClick={onUp}
        disabled={disabled}
        className="flex size-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
      >
        <ChevronUp className="size-5" aria-hidden="true" />
      </button>
      <div className={`my-0.5 text-4xl font-medium tabular-nums ${disabled ? "text-white" : tint}`}>
        {value}
        <span className="align-top text-lg text-white/50">°C</span>
      </div>
      <button
        type="button"
        aria-label={`Decrease ${label} temperature`}
        onClick={onDown}
        disabled={disabled}
        className="flex size-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-40"
      >
        <ChevronDown className="size-5" aria-hidden="true" />
      </button>
    </div>
  )
}

function StepButton({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/8 text-white transition-colors hover:bg-white/15 disabled:opacity-40"
    >
      {children}
    </button>
  )
}

function FeatureToggle({
  label,
  icon,
  active,
  accent = "sky",
  onClick,
}: {
  label: string
  icon: React.ReactNode
  active: boolean
  accent?: "sky" | "teal"
  onClick: () => void
}) {
  const activeBg = accent === "teal" ? "bg-teal-500 text-white" : "bg-sky-500 text-white"
  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        aria-label={label}
        className={`flex size-12 items-center justify-center rounded-full transition-colors ${
          active ? activeBg : "bg-white/8 text-white/70 hover:bg-white/15"
        }`}
      >
        {icon}
      </button>
      <span className="text-[11px] text-white/55">{label}</span>
    </div>
  )
}

/* ---------- Airflow cabin visualizer ---------- */

function CabinVisualizer({
  faceActive,
  feetActive,
  defrostActive,
}: {
  faceActive: boolean
  feetActive: boolean
  defrostActive: boolean
}) {
  const streamBase = "fill-none [stroke-width:3px] [stroke-linecap:round]"
  return (
    <svg
      viewBox="0 0 400 280"
      className="h-full max-h-[300px] w-full"
      role="img"
      aria-label="Cabin airflow direction"
    >
      {/* Floor */}
      <line x1="40" y1="238" x2="360" y2="238" stroke="rgba(255,255,255,0.18)" strokeWidth="2" />

      {/* Cabin outline: roof, windshield, rear */}
      <path
        d="M96 150 L150 66 L300 66 Q332 66 336 108 L344 190"
        fill="none"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Dashboard */}
      <path
        d="M96 150 Q120 150 132 176 L150 200"
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Occupant silhouette (facing windshield / left) */}
      <g fill="rgba(255,255,255,0.14)">
        <circle cx="232" cy="120" r="20" />
        <path d="M212 150 Q232 138 256 150 L262 210 L206 210 Z" />
      </g>
      {/* Seat */}
      <path
        d="M258 138 Q276 140 276 168 L276 214 L200 214 L200 206 Q246 206 250 176 Z"
        fill="rgba(255,255,255,0.08)"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Vent hub on dashboard */}
      <circle cx="128" cy="164" r="5" fill="rgba(255,255,255,0.5)" />

      {/* Defrost stream: up along windshield */}
      <path
        d="M126 150 Q120 116 150 78"
        className={`airflow-stream airflow-stream--slow ${streamBase} ${
          defrostActive ? "stroke-sky-400" : "stroke-white/10"
        }`}
        strokeDasharray="4 9"
        style={{ opacity: defrostActive ? 1 : 0.35 }}
      />
      <path
        d="M140 150 Q140 120 170 84"
        className={`airflow-stream ${streamBase} ${
          defrostActive ? "stroke-sky-400" : "stroke-white/10"
        }`}
        strokeDasharray="4 9"
        style={{ opacity: defrostActive ? 0.8 : 0.3 }}
      />

      {/* Face stream: horizontal toward occupant torso */}
      <path
        d="M134 160 L206 152"
        className={`airflow-stream ${streamBase} ${
          faceActive ? "stroke-sky-400" : "stroke-white/10"
        }`}
        strokeDasharray="4 9"
        style={{ opacity: faceActive ? 1 : 0.35 }}
      />
      <path
        d="M134 172 L200 168"
        className={`airflow-stream airflow-stream--slow ${streamBase} ${
          faceActive ? "stroke-sky-400" : "stroke-white/10"
        }`}
        strokeDasharray="4 9"
        style={{ opacity: faceActive ? 0.8 : 0.3 }}
      />

      {/* Feet stream: down toward floor */}
      <path
        d="M132 182 Q150 212 188 230"
        className={`airflow-stream ${streamBase} ${
          feetActive ? "stroke-sky-400" : "stroke-white/10"
        }`}
        strokeDasharray="4 9"
        style={{ opacity: feetActive ? 1 : 0.35 }}
      />
      <path
        d="M146 188 Q166 214 202 228"
        className={`airflow-stream airflow-stream--slow ${streamBase} ${
          feetActive ? "stroke-sky-400" : "stroke-white/10"
        }`}
        strokeDasharray="4 9"
        style={{ opacity: feetActive ? 0.8 : 0.3 }}
      />
    </svg>
  )
}

/* ---------- Custom glyph icons ---------- */

function FrontDefrostIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M4 15 Q4 9 12 9 Q20 9 20 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      {[7, 12, 17].map((x) => (
        <path
          key={x}
          d={`M${x} 20 q1.2 -1.4 0 -2.8 q-1.2 -1.4 0 -2.8`}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}

function RearDefrostIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="4" y="6" width="16" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      {[8, 12, 16].map((x) => (
        <path
          key={x}
          d={`M${x} 16.5 q1 -1.1 0 -2.2 q-1 -1.1 0 -2.2 q1 -1.1 0 -2.2`}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}

function SeatHeatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M8 4 Q6 4 6 7 L6 13 L15 13 Q17 13 17 16 L17 19"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[9.5, 13].map((x) => (
        <path
          key={x}
          d={`M${x} 9 q1 -1.1 0 -2.2 q-1 -1.1 0 -2.2`}
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}

function SteeringHeatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="13" r="7.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="13" r="2.2" fill="currentColor" />
      <path
        d="M12 10.8 V6.5 M9.9 14.4 L6.2 16.4 M14.1 14.4 L17.8 16.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

function AirflowModeIcon({ mode, className }: { mode: AirflowMode; className?: string }) {
  // Simple person + arrow glyphs indicating airflow target.
  const person = (
    <>
      <circle cx="8" cy="6" r="2.6" fill="currentColor" />
      <path d="M5 20 Q5 11 8 11 Q11 11 11 16 L11 20" fill="currentColor" opacity="0.85" />
    </>
  )
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      {person}
      {(mode === "face" || mode === "face-feet") && (
        <path d="M20 6 H14 M16 4 L14 6 L16 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {(mode === "feet" || mode === "face-feet") && (
        <path d="M20 18 H14 M16 16 L14 18 L16 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {mode === "defrost" && (
        <path
          d="M18 11 V5 M16 7 L18 5 L20 7 M15 14 q1.2 -1.3 0 -2.6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}
