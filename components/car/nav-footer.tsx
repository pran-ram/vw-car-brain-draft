"use client"

import { useState } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Home,
  Phone,
  LayoutGrid,
  Fan,
  Map,
  type LucideIcon,
} from "lucide-react"

function GeminiIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 1c0 6.075 4.925 11 11 11-6.075 0-11 4.925-11 11 0-6.075-4.925-11-11-11 6.075 0 11-4.925 11-11Z" />
    </svg>
  )
}

function ClimateControl({ label }: { label: string }) {
  const [temperature, setTemperature] = useState(20)
  const clampTemperature = (value: number) => Math.min(25, Math.max(15, value))

  return (
    <div
      className="flex items-center gap-2 text-white"
      aria-label={`${label} temperature`}
    >
      <button
        type="button"
        aria-label={`Decrease ${label} temperature`}
        onClick={() => setTemperature((value) => clampTemperature(value - 1))}
        className="flex size-7 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
      <span className="min-w-[3ch] text-center text-xl font-medium tabular-nums">
        {temperature}°C
      </span>
      <button
        type="button"
        aria-label={`Increase ${label} temperature`}
        onClick={() => setTemperature((value) => clampTemperature(value + 1))}
        className="flex size-7 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      >
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}

function NavButton({
  label,
  icon: Icon,
  active = false,
  onClick,
}: {
  label: string
  icon: LucideIcon | React.ComponentType<{ className?: string }>
  active?: boolean
  onClick?: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={`flex size-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
        active ? "bg-white/15 text-white" : "text-white/80 hover:bg-white/10"
      }`}
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  )
}

export type CarScreenId = "apps" | "maps" | "climate"

export function NavFooter({
  active,
  onNavigate,
}: {
  active: CarScreenId
  onNavigate: (screen: CarScreenId) => void
}) {
  return (
    <footer className="flex h-16 shrink-0 items-center justify-between bg-black px-4">
      {/* Passenger climate */}
      <ClimateControl label="Passenger" />

      {/* Center navigation */}
      <nav className="flex items-center gap-1 sm:gap-2" aria-label="Primary">
        <NavButton label="Home screen" icon={Home} onClick={() => onNavigate("apps")} />
        <NavButton label="Call screen" icon={Phone} />
        <NavButton
          label="Apps screen"
          icon={LayoutGrid}
          active={active === "apps"}
          onClick={() => onNavigate("apps")}
        />
        <NavButton
          label="Climate control"
          icon={Fan}
          active={active === "climate"}
          onClick={() => onNavigate("climate")}
        />
        <NavButton
          label="Maps screen"
          icon={Map}
          active={active === "maps"}
          onClick={() => onNavigate("maps")}
        />
        <NavButton label="Voice assistant" icon={GeminiIcon} />
      </nav>

      {/* Driver climate */}
      <ClimateControl label="Driver" />
    </footer>
  )
}
