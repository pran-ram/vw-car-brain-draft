"use client"

import { useEffect, useState } from "react"
import { Users } from "lucide-react"
import { BluetoothOverlay } from "./bluetooth-overlay"
import { WifiOverlay } from "./wifi-overlay"
import { SoundBrightnessOverlay } from "./sound-brightness-overlay"

function useLocalTime() {
  const [time, setTime] = useState<string>("")

  useEffect(() => {
    const update = () => {
      const now = new Date()
      let hours = now.getHours()
      const meridiem = hours >= 12 ? "PM" : "AM"
      const minutes = now.getMinutes().toString().padStart(2, "0")
      hours = hours % 12
      if (hours === 0) hours = 12
      setTime(`${hours}:${minutes} ${meridiem}`)
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])

  return time
}

export function StatusHeader() {
  const time = useLocalTime()

  return (
    <header className="flex h-14 shrink-0 items-center justify-between bg-black px-4">
      {/* Left: overlay buttons */}
      <div className="flex items-center gap-2">
        <BluetoothOverlay />
        <WifiOverlay />
        <SoundBrightnessOverlay />
      </div>

      {/* Center: local time with AM/PM */}
      <div className="flex items-center gap-1.5 text-white">
        <span className="text-base font-medium tabular-nums">{time || "—:— --"}</span>
      </div>

      {/* Right: profile button */}
      <button
        type="button"
        className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-3 pr-4 text-sm font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      >
        <Users className="size-4" aria-hidden="true" />
        Profiles
      </button>
    </header>
  )
}
