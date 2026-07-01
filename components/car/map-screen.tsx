"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  APIProvider,
  Map,
  Marker,
  useApiIsLoaded,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps"
import {
  Search,
  LocateFixed,
  Navigation,
  X,
  Clock,
  Route,
  Fuel,
  Coffee,
  UtensilsCrossed,
  ParkingCircle,
  Loader2,
  MapPinned,
} from "lucide-react"

type LatLng = { lat: number; lng: number }

type PlaceSuggestion = {
  placeId: string
  primary: string
  secondary: string
}

type Category = {
  label: string
  keyword: string
  icon: typeof Fuel
}

const CATEGORIES: Category[] = [
  { label: "Gas", keyword: "gas station", icon: Fuel },
  { label: "Coffee", keyword: "coffee", icon: Coffee },
  { label: "Food", keyword: "restaurant", icon: UtensilsCrossed },
  { label: "Parking", keyword: "parking", icon: ParkingCircle },
]

// Muted dark map style to match the infotainment UI.
const DARK_MAP_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#1d2c4d" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8ec3b9" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a3646" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#4b6878" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#98a5be" }] },
  { featureType: "poi.park", elementType: "geometry.fill", stylers: [{ color: "#023e58" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#304a7d" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#98a5be" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#2c6675" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#255763" }] },
  { featureType: "transit", elementType: "geometry", stylers: [{ color: "#2f3948" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0e1626" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#4e6d70" }] },
]

const DEFAULT_CENTER: LatLng = { lat: 37.7749, lng: -122.4194 } // San Francisco fallback

function formatDuration(seconds: number): string {
  if (!seconds) return ""
  const totalMinutes = Math.round(seconds / 60)
  if (totalMinutes < 60) return `${totalMinutes} min`
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return minutes ? `${hours} hr ${minutes} min` : `${hours} hr`
}

function formatDistance(meters: number): string {
  if (!meters) return ""
  const miles = meters / 1609.34
  return miles < 10 ? `${miles.toFixed(1)} mi` : `${Math.round(miles)} mi`
}

export function MapScreen({ mapsApiKey }: { mapsApiKey: string }) {
  if (!mapsApiKey) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 bg-neutral-900 px-6 text-center">
        <MapPinned className="size-8 text-white/50" aria-hidden="true" />
        <p className="max-w-sm text-sm text-white/70">
          Google Maps API key is not configured. Add a valid key to view the map.
        </p>
      </div>
    )
  }

  return (
    <APIProvider apiKey={mapsApiKey} libraries={["places", "geometry"]}>
      <MapView />
    </APIProvider>
  )
}

function MapView() {
  const map = useMap()
  const apiIsLoaded = useApiIsLoaded()
  const placesLib = useMapsLibrary("places")
  const geometryLib = useMapsLibrary("geometry")

  const [userLocation, setUserLocation] = useState<LatLng | null>(null)
  const [locating, setLocating] = useState(true)
  const [locationError, setLocationError] = useState<string | null>(null)

  const [query, setQuery] = useState("")
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [searching, setSearching] = useState(false)

  const [destination, setDestination] = useState<{ label: string; location: LatLng } | null>(null)
  const [tripInfo, setTripInfo] = useState<{
    duration: string
    distance: string
    estimated: boolean
  } | null>(null)
  const [routing, setRouting] = useState(false)

  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null)
  const placesService = useRef<google.maps.places.PlacesService | null>(null)
  const routePolyline = useRef<google.maps.Polyline | null>(null)

  // Initialize Places services once the library and map are ready.
  useEffect(() => {
    if (!placesLib) return
    autocompleteService.current = new placesLib.AutocompleteService()
    if (map) placesService.current = new placesLib.PlacesService(map)
  }, [placesLib, map])

  // Clean up any drawn route when unmounting.
  useEffect(() => {
    return () => {
      routePolyline.current?.setMap(null)
      routePolyline.current = null
    }
  }, [])

  // Immediately pinpoint the user's current location on mount.
  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setLocating(false)
      setLocationError("Geolocation is not supported on this device.")
      setUserLocation(DEFAULT_CENTER)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
      },
      () => {
        setLocationError("Couldn't access your location. Showing a default area.")
        setUserLocation(DEFAULT_CENTER)
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }, [])

  // Center the map on the user once we have a location.
  useEffect(() => {
    if (map && userLocation) {
      map.setCenter(userLocation)
      map.setZoom(14)
    }
  }, [map, userLocation])

  const recenter = useCallback(() => {
    if (map && userLocation) {
      map.panTo(userLocation)
      map.setZoom(15)
    }
  }, [map, userLocation])

  // Debounced autocomplete suggestions while typing a destination.
  useEffect(() => {
    if (!query.trim() || !autocompleteService.current) {
      setSuggestions([])
      return
    }
    const handle = setTimeout(() => {
      setSearching(true)
      const request: google.maps.places.AutocompletionRequest = { input: query }
      if (userLocation) {
        request.locationBias = { center: userLocation, radius: 30000 }
      }
      autocompleteService.current!.getPlacePredictions(request, (predictions) => {
        setSearching(false)
        setSuggestions(
          (predictions ?? []).slice(0, 5).map((p) => ({
            placeId: p.place_id,
            primary: p.structured_formatting.main_text,
            secondary: p.structured_formatting.secondary_text ?? "",
          })),
        )
      })
    }, 250)
    return () => clearTimeout(handle)
  }, [query, userLocation])

  // Straight-line fallback used when the Routes API is unavailable. Draws a
  // direct path and estimates drive time from the geodesic distance.
  const drawEstimatedRoute = useCallback(
    (dest: { label: string; location: LatLng }) => {
      if (!map || !userLocation) return
      const path = [userLocation, dest.location]
      routePolyline.current = new google.maps.Polyline({
        path,
        map,
        strokeColor: "#38bdf8",
        strokeWeight: 5,
        strokeOpacity: 0,
        icons: [
          {
            icon: { path: "M 0,-1 0,1", strokeOpacity: 0.9, scale: 3 },
            offset: "0",
            repeat: "14px",
          },
        ],
      })

      const bounds = new google.maps.LatLngBounds()
      bounds.extend(userLocation)
      bounds.extend(dest.location)
      map.fitBounds(bounds, 80)

      let meters = 0
      if (geometryLib) {
        meters = geometryLib.spherical.computeDistanceBetween(userLocation, dest.location)
      }
      // Rough city-driving estimate: distance padded 30% for roads at ~30 km/h.
      const drivingMeters = meters * 1.3
      const estSeconds = drivingMeters / (30_000 / 3600)
      setTripInfo({
        duration: meters ? `~${formatDuration(estSeconds)}` : "",
        distance: meters ? `~${formatDistance(drivingMeters)}` : "",
        estimated: true,
      })
    },
    [map, userLocation, geometryLib],
  )

  const buildRoute = useCallback(
    async (dest: { label: string; location: LatLng }) => {
      if (!map || !userLocation) return
      setRouting(true)
      setTripInfo(null)
      routePolyline.current?.setMap(null)
      routePolyline.current = null

      try {
        const res = await fetch("/api/route", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ origin: userLocation, destination: dest.location }),
        })
        const data = await res.json()

        if (!res.ok || !data.encodedPolyline) {
          // Routes API unavailable (e.g. not enabled) — show an estimate.
          drawEstimatedRoute(dest)
          return
        }

        // Decode the encoded polyline and draw it on the map.
        const path =
          geometryLib?.encoding.decodePath(data.encodedPolyline) ?? []
        routePolyline.current = new google.maps.Polyline({
          path,
          map,
          strokeColor: "#38bdf8",
          strokeWeight: 6,
          strokeOpacity: 0.9,
        })

        // Fit the map to show the whole route.
        const bounds = new google.maps.LatLngBounds()
        path.forEach((point) => bounds.extend(point))
        bounds.extend(userLocation)
        bounds.extend(dest.location)
        map.fitBounds(bounds, 64)

        setTripInfo({
          duration: formatDuration(data.durationSeconds),
          distance: formatDistance(data.distanceMeters),
          estimated: false,
        })
      } catch {
        drawEstimatedRoute(dest)
      } finally {
        setRouting(false)
      }
    },
    [map, userLocation, geometryLib, drawEstimatedRoute],
  )

  const selectPlaceById = useCallback(
    (placeId: string, label: string) => {
      if (!placesService.current) return
      setShowSuggestions(false)
      setSuggestions([])
      setQuery(label)
      placesService.current.getDetails(
        { placeId, fields: ["geometry", "name", "formatted_address"] },
        (place, status) => {
          if (
            status === google.maps.places.PlacesServiceStatus.OK &&
            place?.geometry?.location
          ) {
            const location = {
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
            }
            const dest = { label: place.name ?? label, location }
            setDestination(dest)
            buildRoute(dest)
          }
        },
      )
    },
    [buildRoute],
  )

  // Nearby suggestions for a quick category (gas, coffee, etc.).
  const searchCategory = useCallback(
    (category: Category) => {
      if (!placesService.current || !userLocation) return
      setQuery(category.label)
      setSearching(true)
      setShowSuggestions(true)
      placesService.current.nearbySearch(
        {
          location: userLocation,
          radius: 8000,
          keyword: category.keyword,
        },
        (results, status) => {
          setSearching(false)
          if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            setSuggestions(
              results.slice(0, 6).map((r) => ({
                placeId: r.place_id ?? "",
                primary: r.name ?? "Place",
                secondary: r.vicinity ?? "",
              })),
            )
          } else {
            setSuggestions([])
          }
        },
      )
    },
    [userLocation],
  )

  const clearRoute = useCallback(() => {
    routePolyline.current?.setMap(null)
    routePolyline.current = null
    setTripInfo(null)
    setDestination(null)
    setQuery("")
    recenter()
  }, [recenter])

  const mapCenter = useMemo(() => userLocation ?? DEFAULT_CENTER, [userLocation])

  return (
    <div className="relative h-full w-full bg-neutral-900">
      <Map
        defaultCenter={mapCenter}
        defaultZoom={14}
        gestureHandling="greedy"
        disableDefaultUI
        styles={DARK_MAP_STYLE}
        className="h-full w-full"
      >
        {apiIsLoaded && userLocation && (
          <Marker
            position={userLocation}
            title="Your location"
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: "#38bdf8",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 3,
            }}
          />
        )}
        {apiIsLoaded && destination && (
          <Marker position={destination.location} title={destination.label} />
        )}
      </Map>

      {/* Search + suggestions panel */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 p-3 sm:p-4">
        <div className="pointer-events-auto mx-auto max-w-xl">
          <div className="flex items-center gap-2 rounded-2xl bg-neutral-950/85 px-3 py-2 shadow-lg ring-1 ring-white/10 backdrop-blur">
            <Search className="size-5 shrink-0 text-white/50" aria-hidden="true" />
            <label htmlFor="destination-search" className="sr-only">
              Search for a destination
            </label>
            <input
              id="destination-search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setShowSuggestions(true)
              }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="Search destination"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
              autoComplete="off"
            />
            {searching && <Loader2 className="size-4 shrink-0 animate-spin text-white/40" aria-hidden="true" />}
            {query && (
              <button
                type="button"
                onClick={clearRoute}
                aria-label="Clear search"
                className="flex size-6 shrink-0 items-center justify-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Quick category suggestions */}
          <div className="mt-2 flex flex-wrap gap-2">
            {CATEGORIES.map((c) => {
              const Icon = c.icon
              return (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => searchCategory(c)}
                  className="flex items-center gap-1.5 rounded-full bg-neutral-950/85 px-3 py-1.5 text-xs font-medium text-white/85 shadow ring-1 ring-white/10 backdrop-blur transition-colors hover:bg-neutral-800"
                >
                  <Icon className="size-3.5 text-sky-400" aria-hidden="true" />
                  {c.label}
                </button>
              )
            })}
          </div>

          {/* Suggestion list */}
          {showSuggestions && suggestions.length > 0 && (
            <ul className="mt-2 overflow-hidden rounded-2xl bg-neutral-950/95 shadow-lg ring-1 ring-white/10 backdrop-blur">
              {suggestions.map((s) => (
                <li key={s.placeId}>
                  <button
                    type="button"
                    onClick={() => selectPlaceById(s.placeId, s.primary)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-white/5"
                  >
                    <MapPinned className="size-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm text-white">{s.primary}</span>
                      {s.secondary && (
                        <span className="block truncate text-xs text-white/50">{s.secondary}</span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recenter button */}
      <button
        type="button"
        onClick={recenter}
        aria-label="Recenter on my location"
        className="absolute bottom-4 right-4 z-10 flex size-11 items-center justify-center rounded-full bg-neutral-950/85 text-white shadow-lg ring-1 ring-white/10 backdrop-blur transition-colors hover:bg-neutral-800"
      >
        <LocateFixed className="size-5" aria-hidden="true" />
      </button>

      {/* Locating status */}
      {locating && (
        <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full bg-neutral-950/85 px-4 py-2 text-xs text-white/80 shadow-lg ring-1 ring-white/10 backdrop-blur">
          <Loader2 className="size-4 animate-spin text-sky-400" aria-hidden="true" />
          Pinpointing your location…
        </div>
      )}
      {!locating && locationError && !destination && (
        <div className="absolute bottom-4 left-1/2 z-10 max-w-[80%] -translate-x-1/2 rounded-full bg-neutral-950/85 px-4 py-2 text-center text-xs text-amber-300/90 shadow-lg ring-1 ring-white/10 backdrop-blur">
          {locationError}
        </div>
      )}

      {/* Trip / drive-time navigation panel */}
      {destination && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-0 z-10 p-3 sm:p-4">
          <div className="mx-auto flex max-w-xl items-center gap-3 rounded-2xl bg-neutral-950/90 px-4 py-3 shadow-xl ring-1 ring-white/10 backdrop-blur">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-sky-400">
              <Navigation className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{destination.label}</p>
              {routing ? (
                <p className="flex items-center gap-1.5 text-xs text-white/60">
                  <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                  Calculating route…
                </p>
              ) : tripInfo ? (
                <span className="flex items-center gap-3 text-xs text-white/70">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3.5 text-emerald-400" aria-hidden="true" />
                    {tripInfo.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Route className="size-3.5 text-white/50" aria-hidden="true" />
                    {tripInfo.distance}
                  </span>
                  {tripInfo.estimated && (
                    <span className="text-[11px] text-amber-300/80">est.</span>
                  )}
                </span>
              ) : (
                <p className="text-xs text-amber-300/80">Route unavailable</p>
              )}
            </div>
            <button
              type="button"
              onClick={clearRoute}
              className="shrink-0 rounded-full bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20"
            >
              End
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
