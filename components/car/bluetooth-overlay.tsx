"use client"

import { useEffect, useRef, useState } from "react"
import { Bluetooth, BluetoothOff, Bluetooth as BluetoothIcon, Check, Loader2, RefreshCw } from "lucide-react"

type BtDevice = {
  id: string
  name: string
  connected: boolean
}

export function BluetoothOverlay() {
  const [open, setOpen] = useState(false)
  const [enabled, setEnabled] = useState(true)
  const [devices, setDevices] = useState<BtDevice[]>([])
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const supported = typeof navigator !== "undefined" && "bluetooth" in navigator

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

  // Load already-permitted devices from the host when available.
  useEffect(() => {
    if (!supported) return
    const bt = (navigator as Navigator & { bluetooth?: any }).bluetooth
    if (!bt?.getDevices) return
    bt.getDevices()
      .then((found: any[]) => {
        setDevices(
          found.map((d) => ({
            id: d.id ?? d.name ?? crypto.randomUUID(),
            name: d.name ?? "Unknown device",
            connected: Boolean(d.gatt?.connected),
          })),
        )
      })
      .catch(() => {})
  }, [supported])

  const scan = async () => {
    if (!supported) {
      setError("Bluetooth is not available on this device.")
      return
    }
    setError(null)
    setScanning(true)
    try {
      const bt = (navigator as Navigator & { bluetooth: any }).bluetooth
      const device = await bt.requestDevice({ acceptAllDevices: true })
      setDevices((prev) => {
        const next: BtDevice = {
          id: device.id ?? device.name ?? crypto.randomUUID(),
          name: device.name ?? "Unknown device",
          connected: Boolean(device.gatt?.connected),
        }
        if (prev.some((d) => d.id === next.id)) return prev
        return [...prev, next]
      })
    } catch (err) {
      // User cancelled the chooser or no device selected — not a real error.
      if ((err as Error)?.name !== "NotFoundError") {
        setError("Unable to scan for devices.")
      }
    } finally {
      setScanning(false)
    }
  }

  const toggleConnect = (id: string) => {
    setDevices((prev) =>
      prev.map((d) => (d.id === id ? { ...d, connected: !d.connected } : d)),
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Bluetooth"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 data-[on=true]:bg-sky-500 data-[on=true]:text-white"
        data-on={enabled}
      >
        {enabled ? (
          <Bluetooth className="size-4" aria-hidden="true" />
        ) : (
          <BluetoothOff className="size-4" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Bluetooth settings"
          className="absolute left-0 top-11 z-50 w-72 rounded-2xl border border-white/10 bg-neutral-900 p-3 text-white shadow-2xl"
        >
          {/* Toggle row */}
          <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <BluetoothIcon className="size-4 text-sky-400" aria-hidden="true" />
              <span className="text-sm font-medium">Bluetooth</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label="Toggle Bluetooth"
              onClick={() => setEnabled((v) => !v)}
              className={`flex h-6 w-11 shrink-0 items-center rounded-full px-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                enabled ? "justify-end bg-sky-500" : "justify-start bg-white/20"
              }`}
            >
              <span className="size-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          {/* Device list */}
          <div className="mt-3">
            <div className="flex items-center justify-between px-1 pb-1.5">
              <p className="text-xs font-medium uppercase tracking-wide text-white/50">
                {enabled ? "Devices" : "Turn on Bluetooth to see devices"}
              </p>
              {enabled && supported && (
                <button
                  type="button"
                  onClick={scan}
                  disabled={scanning}
                  className="flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-sky-400 transition-colors hover:bg-white/10 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  {scanning ? (
                    <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <RefreshCw className="size-3.5" aria-hidden="true" />
                  )}
                  Scan
                </button>
              )}
            </div>

            {enabled && (
              <>
                {!supported && (
                  <p className="px-2 py-4 text-center text-xs text-white/50">
                    Bluetooth is not available on this device.
                  </p>
                )}

                {supported && error && (
                  <p className="px-2 py-3 text-center text-xs text-red-400">{error}</p>
                )}

                {supported && !error && devices.length === 0 && (
                  <p className="px-2 py-4 text-center text-xs text-white/50">
                    {scanning ? "Scanning for devices…" : "No devices yet. Tap Scan to find nearby devices."}
                  </p>
                )}

                {supported && devices.length > 0 && (
                  <ul className="flex flex-col gap-0.5">
                    {devices.map((device) => (
                      <li key={device.id}>
                        <button
                          type="button"
                          onClick={() => toggleConnect(device.id)}
                          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                        >
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10">
                            <BluetoothIcon className="size-4 text-white/80" aria-hidden="true" />
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-sm font-medium">{device.name}</span>
                            {device.connected && (
                              <span className="text-xs text-sky-400">Connected</span>
                            )}
                          </span>
                          {device.connected && (
                            <Check className="size-4 shrink-0 text-sky-400" aria-hidden="true" />
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
