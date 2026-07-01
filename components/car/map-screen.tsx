"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  Clock,
  Coffee,
  Fuel,
  LocateFixed,
  ParkingSquare,
  Search,
  UtensilsCrossed,
  X,
  Zap,
} from "lucide-react"

type LatLng = { lat: number; lng: number }

type Category = {
  id: string
  label: string
  query: string
  icon: typeof Fuel
}

const CATEGORIES: Category[] = [
  { id: "gas", label: "Gas", query: "gas station", icon: Fuel },
  { id: "coffee", label: "Coffee", query: "coffee", icon: Coffee },
  { id: "food", label: "Food", query: "restaurants", icon: UtensilsCrossed },
  { id: "parking", label: "Parking", query: "parking", icon: ParkingSquare },
  { id: "ev", label: "EV charging", query: "ev charging station", icon: Zap },
]

const DEFAULT_CENTER: LatLng = { lat: 37.7749, lng: -122.4194 } // San Francisco fallback
const RECENT_KEY = "vw-maps-recent"
const MAX_RECENT = 6

export function MapScreen({ mapsApiKey }: { mapsApiKey: string }) {
  const [center, setCenter] = useState<LatLng>(DEFAULT_CENTER)
  const [locating, setLocating] = useState(true)
  const [usingFallback, setUsingFallback] = useState(false)

  const [query, setQuery] = useState("")
  // The active view: either a nearby "search", a "directions" trip, or plain "view".
  const [active, setActive] = useState<
    | { kind: "view" }
    | { kind: "search"; query: string }
    | { kind: "directions"; destination: string }
  >({ kind: "view" })
  const [recent, setRecent] = useState<string[]>([])

  // Load recent searches from localStorage on mount.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_KEY)
      if (stored) setRecent(JSON.parse(stored))
    } catch {
      // ignore malformed storage
    }
  }, [])

  const persistRecent = useCallback((next: string[]) => {
    setRecent(next)
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    } catch {
      // ignore quota / unavailable storage
    }
  }, [])

  const addRecent = useCallback(
    (term: string) => {
      const trimmed = term.trim()
      if (!trimmed) return
      setRecent((prev) => {
        const next = [trimmed, ...prev.filter((r) => r.toLowerCase() !== trimmed.toLowerCase())].slice(
          0,
          MAX_RECENT,
        )
        try {
          localStorage.setItem(RECENT_KEY, JSON.stringify(next))
        } catch {
          // ignore
        }
        return next
      })
    },
    [],
  )

  // Immediately pinpoint the user's current location on mount.
  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setUsingFallback(true)
      setLocating(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setUsingFallback(false)
        setLocating(false)
      },
      () => {
        setUsingFallback(true)
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    )
  }, [])

  const submitDestination = useCallback(
    (term: string) => {
      const trimmed = term.trim()
      if (!trimmed) return
      setQuery(trimmed)
      setActive({ kind: "directions", destination: trimmed })
      addRecent(trimmed)
    },
    [addRecent],
  )

  const runCategory = useCallback((cat: Category) => {
    setActive({ kind: "search", query: cat.query })
  }, [])

  const resetToLocation = useCallback(() => {
    setQuery("")
    setActive({ kind: "view" })
  }, [])

  const clearRecent = useCallback(() => {
    persistRecent([])
  }, [persistRecent])

  // Build the Google Maps Embed API URL for the current state.
  const embedSrc = useMemo(() => {
    const centerParam = `${center.lat},${center.lng}`
    if (active.kind === "directions") {
      const params = new URLSearchParams({
        key: mapsApiKey,
        origin: centerParam,
        destination: active.destination,
        mode: "driving",
      })
      return `https://www.google.com/maps/embed/v1/directions?${params.toString()}`
    }
    if (active.kind === "search") {
      const params = new URLSearchParams({
        key: mapsApiKey,
        q: `${active.query} near ${centerParam}`,
        center: centerParam,
        zoom: "13",
      })
      return `https://www.google.com/maps/embed/v1/search?${params.toString()}`
    }
    // Default view centered on the user's location.
    const params = new URLSearchParams({
      key: mapsApiKey,
      center: centerParam,
      zoom: "15",
    })
    return `https://www.google.com/maps/embed/v1/view?${params.toString()}`
  }, [active, center, mapsApiKey])

  const activeCategoryId =
    active.kind === "search" ? CATEGORIES.find((c) => c.query === active.query)?.id : undefined

  return (
    <div className="flex h-full flex-col bg-black">
      {/* Control bar */}
      <div className="flex shrink-0 flex-col gap-3 border-b border-white/10 bg-black px-4 py-3">
        <div className="flex items-center gap-2">
          <SearchBar
            query={query}
            onQueryChange={setQuery}
            onSubmit={() => submitDestination(query)}
            onClear={resetToLocation}
            showClear={active.kind !== "view" || query.length > 0}
          />
          <button
            type="button"
            onClick={resetToLocation}
            aria-label="Center on my location"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-sky-400 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
          >
            <LocateFixed className="size-5" aria-hidden="true" />
          </button>
        </div>

        {/* Category suggestions */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon
            const isActive = cat.id === activeCategoryId
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => runCategory(cat)}
                aria-pressed={isActive}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${
                  isActive ? "bg-sky-500 text-white" : "bg-white/10 text-white/80 hover:bg-white/15"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {cat.label}
              </button>
            )
          })}
        </div>

        {/* Recent searches */}
        {recent.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-medium text-white/50">
              <Clock className="size-3.5" aria-hidden="true" />
              Recent
            </span>
            {recent.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => submitDestination(item)}
                className="max-w-[180px] truncate rounded-full border border-white/15 px-3 py-1 text-xs text-white/75 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
              >
                {item}
              </button>
            ))}
            <button
              type="button"
              onClick={clearRecent}
              aria-label="Clear recent searches"
              className="flex items-center gap-1 rounded-full px-2 py-1 text-xs text-white/40 transition-colors hover:text-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
            >
              <X className="size-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Map */}
      <div className="relative flex-1">
        {mapsApiKey ? (
          <iframe
            key={embedSrc}
            title="Google Map"
            src={embedSrc}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allow="geolocation"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-white/60">
            Google Maps API key is not configured.
          </div>
        )}

        {/* Status pill */}
        {(locating || usingFallback) && (
          <div className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-black/80 px-4 py-1.5 text-xs text-white/80 backdrop-blur">
            {locating ? "Locating you…" : "Showing a default area — location unavailable"}
          </div>
        )}
      </div>
    </div>
  )
}

function SearchBar({
  query,
  onQueryChange,
  onSubmit,
  onClear,
  showClear,
}: {
  query: string
  onQueryChange: (v: string) => void
  onSubmit: () => void
  onClear: () => void
  showClear: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
        inputRef.current?.blur()
      }}
      className="flex h-11 flex-1 items-center gap-2 rounded-full bg-white/10 px-4 focus-within:ring-2 focus-within:ring-sky-400/60"
    >
      <Search className="size-5 shrink-0 text-white/50" aria-hidden="true" />
      <input
        ref={inputRef}
        type="text"
        inputMode="search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Search for a destination"
        aria-label="Search for a destination"
        className="h-full flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
      />
      {showClear && (
        <button
          type="button"
          onClick={() => {
            onQueryChange("")
            onClear()
            inputRef.current?.focus()
          }}
          aria-label="Clear search"
          className="flex size-6 shrink-0 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </form>
  )
}
