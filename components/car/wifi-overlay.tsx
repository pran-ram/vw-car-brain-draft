"use client"

import { useEffect, useRef, useState } from "react"
import { Wifi, WifiOff, Lock, Check, Loader2, RefreshCw } from "lucide-react"

type WifiNetwork = {
  id: string
  ssid: string
  secured: boolean
  connected: boolean
}

export function WifiOverlay() {
  const [open, setOpen] = useState(false)
  const [enabled, setEnabled] = useState(true)
  const [networks, setNetworks] = useState<WifiNetwork[]>([])
  const [scanning, setScanning] = useState(false)
  const [online, setOnline] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)

  // The browser sandbox exposes no Wi-Fi scanning API, so we only reflect
  // the host's real connectivity state rather than inventing networks.
  const canScan =
    typeof navigator !== "undefined" &&
    "wifi" in navigator // non-standard; false in all mainstream browsers

  useEffect(() => {
    if (typeof navigator !== "undefined") setOnline(navigator.onLine)
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    window.addEventListener("online", goOnline)
    window.addEventListener("offline", goOffline)
    return () => {
      window.removeEventListener("online", goOnline)
      window.removeEventListener("offline", goOffline)
    }
  }, [])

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

  const scan = async () => {
    setScanning(true)
    // No standardized web API exists to enumerate nearby Wi-Fi networks,
    // so a scan cannot return real results in the browser.
    await new Promise((r) => setTimeout(r, 800))
    setNetworks([])
    setScanning(false)
  }

  const toggleConnect = (id: string) => {
    setNetworks((prev) =>
      prev.map((n) => (n.id === id ? { ...n, connected: !n.connected } : n)),
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Wi-Fi"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 data-[on=true]:bg-sky-500 data-[on=true]:text-white"
        data-on={enabled}
      >
        {enabled ? (
          <Wifi className="size-4" aria-hidden="true" />
        ) : (
          <WifiOff className="size-4" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Wi-Fi settings"
          className="absolute left-0 top-11 z-50 w-72 rounded-2xl border border-white/10 bg-neutral-900 p-3 text-white shadow-2xl"
        >
          {/* Toggle row */}
          <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <Wifi className="size-4 text-sky-400" aria-hidden="true" />
              <span className="text-sm font-medium">Wi-Fi</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label="Toggle Wi-Fi"
              onClick={() => setEnabled((v) => !v)}
              className={`flex h-6 w-11 shrink-0 items-center rounded-full px-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                enabled ? "justify-end bg-sky-500" : "justify-start bg-white/20"
              }`}
            >
              <span className="size-5 rounded-full bg-white shadow-sm" />
            </button>
          </div>

          {/* Network list */}
          <div className="mt-3">
            <div className="flex items-center justify-between px-1 pb-1.5">
              <p className="text-xs font-medium uppercase tracking-wide text-white/50">
                {enabled ? "Networks" : "Turn on Wi-Fi to see networks"}
              </p>
              {enabled && (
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
                {networks.length === 0 && (
                  <div className="px-2 py-4 text-center text-xs text-white/50">
                    {scanning ? (
                      "Scanning for networks…"
                    ) : (
                      <>
                        <p>
                          {online
                            ? "Connected to the host network."
                            : "No network connection."}
                        </p>
                        <p className="mt-1 text-white/40">
                          Nearby Wi-Fi networks can&apos;t be listed from the browser.
                        </p>
                      </>
                    )}
                  </div>
                )}

                {networks.length > 0 && (
                  <ul className="flex flex-col gap-0.5">
                    {networks.map((network) => (
                      <li key={network.id}>
                        <button
                          type="button"
                          onClick={() => toggleConnect(network.id)}
                          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                        >
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10">
                            <Wifi className="size-4 text-white/80" aria-hidden="true" />
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-sm font-medium">{network.ssid}</span>
                            {network.connected && (
                              <span className="text-xs text-sky-400">Connected</span>
                            )}
                          </span>
                          {network.secured && (
                            <Lock className="size-3.5 shrink-0 text-white/50" aria-hidden="true" />
                          )}
                          {network.connected && (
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
