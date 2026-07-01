"use client"

import { useState } from "react"
import {
  Minus,
  Plus,
  Power,
  Snowflake,
  Sun,
  Wind,
  Fan,
  Link2,
  RotateCw,
  ChevronUp,
  ChevronDown,
  User,
  Armchair,
} from "lucide-react"

type Zone = "driver" | "passenger"

const MIN_TEMP = 16
const MAX_TEMP = 28

type AirflowMode = "face" | "feet" | "face-feet" | "defrost"

const airflowModes: { id: AirflowMode; label: string; icon: typeof Wind }[] = [
  { id: "face", label: "Face", icon: User },
  { id: "face-feet", label: "Face & feet", icon: Wind },
  { id: "feet", label: "Feet", icon: ChevronDown },
  { id: "defrost", label: "Defrost", icon: ChevronUp },
]

function TemperatureZone({
  label,
  temp,
  onChange,
  seatLevel,
  onSeatChange,
}: {
  label: string
  temp: number
  onChange: (next: number) => void
  seatLevel: number
  onSeatChange: (next: number) => void
}) {
  const clamp = (value: number) => Math.min(MAX_TEMP, Math.max(MIN_TEMP, value))
  // Map the temperature to a hue: cool blue -> warm amber.
  const ratio = (temp - MIN_TEMP) / (MAX_TEMP - MIN_TEMP)

  return (
    <div className="flex flex-1 flex-col items-center gap-4 rounded-3xl bg-white/5 p-6">
      <span className="text-sm font-medium uppercase tracking-wide text-white/60">
        {label}
      </span>

      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label={`Decrease ${label} temperature`}
          onClick={() => onChange(clamp(temp - 1))}
          className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <Minus className="size-5" aria-hidden="true" />
        </button>

        <div className="flex min-w-[6ch] flex-col items-center">
          <span
            className="text-5xl font-semibold tabular-nums"
            style={{
              color: `hsl(${205 - ratio * 175}, 85%, ${60 + ratio * 8}%)`,
            }}
          >
            {temp}
          </span>
          <span className="text-sm text-white/50">°C</span>
        </div>

        <button
          type="button"
          aria-label={`Increase ${label} temperature`}
          onClick={() => onChange(clamp(temp + 1))}
          className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <Plus className="size-5" aria-hidden="true" />
        </button>
      </div>

      {/* Heated seat */}
      <button
        type="button"
        onClick={() => onSeatChange((seatLevel + 1) % 4)}
        aria-label={`${label} heated seat, level ${seatLevel}`}
        className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
          seatLevel > 0
            ? "bg-orange-500/20 text-orange-300"
            : "bg-white/10 text-white/70 hover:bg-white/20"
        }`}
      >
        <Armchair className="size-4" aria-hidden="true" />
        <span className="flex gap-0.5" aria-hidden="true">
          {[1, 2, 3].map((level) => (
            <span
              key={level}
              className={`h-3 w-1 rounded-full ${
                seatLevel >= level ? "bg-orange-400" : "bg-white/20"
              }`}
            />
          ))}
        </span>
      </button>
    </div>
  )
}

function ToggleTile({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string
  icon: typeof Wind
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-2 rounded-2xl px-3 py-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
        active
          ? "bg-sky-500 text-white"
          : "bg-white/5 text-white/70 hover:bg-white/10"
      }`}
    >
      <Icon className="size-6" aria-hidden="true" />
      <span className="text-xs font-medium">{label}</span>
    </button>
  )
}

export function ClimateScreen() {
  const [power, setPower] = useState(true)
  const [driverTemp, setDriverTemp] = useState(21)
  const [passengerTemp, setPassengerTemp] = useState(21)
  const [driverSeat, setDriverSeat] = useState(0)
  const [passengerSeat, setPassengerSeat] = useState(0)
  const [fanSpeed, setFanSpeed] = useState(3)
  const [airflow, setAirflow] = useState<AirflowMode>("face-feet")
  const [auto, setAuto] = useState(true)
  const [ac, setAc] = useState(true)
  const [recirculate, setRecirculate] = useState(false)
  const [sync, setSync] = useState(false)
  const [defrost, setDefrost] = useState(false)

  const setDriver = (next: number) => {
    setDriverTemp(next)
    if (sync) setPassengerTemp(next)
  }
  const setPassenger = (next: number) => {
    setPassengerTemp(next)
    if (sync) setDriverTemp(next)
  }

  return (
    <div className="h-full overflow-y-auto px-6 py-6">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Climate</h1>
          <button
            type="button"
            aria-pressed={power}
            aria-label="Climate power"
            onClick={() => setPower((value) => !value)}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
              power ? "bg-sky-500 text-white" : "bg-white/10 text-white/60"
            }`}
          >
            <Power className="size-4" aria-hidden="true" />
            {power ? "On" : "Off"}
          </button>
        </div>

        <div
          className={`flex flex-col gap-6 transition-opacity ${
            power ? "opacity-100" : "pointer-events-none opacity-40"
          }`}
        >
          {/* Temperature zones */}
          <div className="flex flex-col gap-4 sm:flex-row">
            <TemperatureZone
              label="Driver"
              temp={driverTemp}
              onChange={setDriver}
              seatLevel={driverSeat}
              onSeatChange={setDriverSeat}
            />
            <TemperatureZone
              label="Passenger"
              temp={passengerTemp}
              onChange={setPassenger}
              seatLevel={passengerSeat}
              onSeatChange={setPassengerSeat}
            />
          </div>

          {/* Fan speed */}
          <div className="rounded-3xl bg-white/5 p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-medium text-white/70">
                <Fan className="size-4" aria-hidden="true" />
                Fan speed
              </span>
              <span className="text-sm tabular-nums text-white/50">
                {fanSpeed === 0 ? "Off" : `${fanSpeed} / 6`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {[0, 1, 2, 3, 4, 5, 6].map((level) => (
                <button
                  key={level}
                  type="button"
                  aria-label={`Fan speed ${level}`}
                  aria-pressed={fanSpeed === level}
                  onClick={() => setFanSpeed(level)}
                  className={`h-10 flex-1 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                    level <= fanSpeed && level > 0
                      ? "bg-sky-500"
                      : level === 0
                        ? "bg-white/10 hover:bg-white/20"
                        : "bg-white/5 hover:bg-white/10"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Airflow direction */}
          <div className="grid grid-cols-4 gap-3">
            {airflowModes.map((mode) => (
              <ToggleTile
                key={mode.id}
                label={mode.label}
                icon={mode.icon}
                active={airflow === mode.id}
                onClick={() => setAirflow(mode.id)}
              />
            ))}
          </div>

          {/* Mode toggles */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <ToggleTile label="Auto" icon={RotateCw} active={auto} onClick={() => setAuto((v) => !v)} />
            <ToggleTile label="A/C" icon={Snowflake} active={ac} onClick={() => setAc((v) => !v)} />
            <ToggleTile
              label="Recirculate"
              icon={Wind}
              active={recirculate}
              onClick={() => setRecirculate((v) => !v)}
            />
            <ToggleTile label="Sync" icon={Link2} active={sync} onClick={() => setSync((v) => !v)} />
            <ToggleTile label="Defrost" icon={Sun} active={defrost} onClick={() => setDefrost((v) => !v)} />
          </div>
        </div>
      </div>
    </div>
  )
}
