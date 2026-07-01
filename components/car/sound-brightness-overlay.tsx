"use client"

import { useEffect, useRef, useState } from "react"
import { SlidersHorizontal, Volume2, Volume1, VolumeX, Sun, SunDim } from "lucide-react"

export function SoundBrightnessOverlay() {
  const [open, setOpen] = useState(false)
  const [volume, setVolume] = useState(60) // 0 - 100
  const [brightness, setBrightness] = useState(100) // 30 - 100 (%)
  const containerRef = useRef<HTMLDivElement>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  // Apply brightness to the whole display via a dimming overlay variable.
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--screen-dim",
      String(1 - brightness / 100),
    )
  }, [brightness])

  // Play a short tone at the chosen volume so output volume is audible/functional.
  const playFeedbackTone = (level: number) => {
    if (typeof window === "undefined") return
    try {
      if (!audioCtxRef.current) {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext
        audioCtxRef.current = new Ctx()
      }
      const ctx = audioCtxRef.current
      if (ctx.state === "suspended") void ctx.resume()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "sine"
      osc.frequency.value = 440
      gain.gain.value = (level / 100) * 0.15 // cap peak amplitude
      osc.connect(gain)
      gain.connect(ctx.destination)
      const now = ctx.currentTime
      gain.gain.setValueAtTime(gain.gain.value, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18)
      osc.start(now)
      osc.stop(now + 0.2)
    } catch {
      // Audio output not available; slider still updates state.
    }
  }

  const VolumeIcon = volume === 0 ? VolumeX : volume < 50 ? Volume1 : Volume2

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Sound and brightness"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 data-[open=true]:bg-sky-500 data-[open=true]:text-white"
        data-open={open}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Sound and brightness settings"
          className="absolute left-0 top-11 z-50 w-56 rounded-2xl border border-white/10 bg-neutral-900 p-4 text-white shadow-2xl"
        >
          {/* Volume */}
          <div className="mb-4 flex items-center gap-3">
            <VolumeIcon className="size-5 shrink-0 text-sky-400" aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              aria-label="Output volume"
              onChange={(e) => setVolume(Number(e.target.value))}
              onPointerUp={() => playFeedbackTone(volume)}
              onKeyUp={() => playFeedbackTone(volume)}
              className="car-slider"
              style={{ ["--fill" as string]: `${volume}%` }}
            />
          </div>

          {/* Brightness */}
          <div className="flex items-center gap-3">
            {brightness < 60 ? (
              <SunDim className="size-5 shrink-0 text-amber-400" aria-hidden="true" />
            ) : (
              <Sun className="size-5 shrink-0 text-amber-400" aria-hidden="true" />
            )}
            <input
              type="range"
              min={30}
              max={100}
              step={1}
              value={brightness}
              aria-label="Screen brightness"
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="car-slider"
              style={{ ["--fill" as string]: `${((brightness - 30) / 70) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
