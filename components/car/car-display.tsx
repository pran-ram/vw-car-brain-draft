import { CarScreen } from "./car-screen"

export function CarDisplay({ mapsApiKey }: { mapsApiKey: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-200 p-4 sm:p-8">
      {/* Device bezel */}
      <div className="w-full max-w-5xl rounded-[2.5rem] bg-neutral-100 p-3 shadow-2xl ring-1 ring-black/10">
        {/* Screen */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.75rem] bg-black">
          {/* Camera dot */}
          <div className="pointer-events-none absolute left-1/2 top-2 z-10 size-1.5 -translate-x-1/2 rounded-full bg-white/30" />
          <CarScreen mapsApiKey={mapsApiKey} />
          {/* Brightness dimming overlay (driven by the sound & brightness slider) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 bg-black transition-opacity duration-150"
            style={{ opacity: "var(--screen-dim, 0)" }}
          />
        </div>
      </div>
    </div>
  )
}
