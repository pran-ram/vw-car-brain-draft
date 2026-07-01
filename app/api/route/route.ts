import { NextResponse } from "next/server"

type LatLng = { lat: number; lng: number }

// Computes a driving route using the Google Routes API v2 (the legacy
// Directions API is not enabled for this project's key). Returns the trip
// duration, distance, and an encoded polyline for rendering on the map.
export async function POST(request: Request) {
  const apiKey = process.env.GCP_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: "Missing API key" }, { status: 500 })
  }

  let body: { origin?: LatLng; destination?: LatLng }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const { origin, destination } = body
  if (!origin || !destination) {
    return NextResponse.json(
      { error: "origin and destination are required" },
      { status: 400 },
    )
  }

  try {
    const res = await fetch(
      "https://routes.googleapis.com/directions/v2:computeRoutes",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline",
        },
        body: JSON.stringify({
          origin: {
            location: { latLng: { latitude: origin.lat, longitude: origin.lng } },
          },
          destination: {
            location: {
              latLng: { latitude: destination.lat, longitude: destination.lng },
            },
          },
          travelMode: "DRIVE",
          routingPreference: "TRAFFIC_AWARE",
        }),
      },
    )

    const data = await res.json()

    if (!res.ok || !data.routes?.length) {
      return NextResponse.json(
        { error: data?.error?.message ?? "No route found" },
        { status: 502 },
      )
    }

    const route = data.routes[0]
    // duration comes back like "1234s"
    const durationSeconds = Number.parseInt(String(route.duration ?? "0"), 10)

    return NextResponse.json({
      durationSeconds,
      distanceMeters: route.distanceMeters ?? 0,
      encodedPolyline: route.polyline?.encodedPolyline ?? "",
    })
  } catch {
    return NextResponse.json({ error: "Routing request failed" }, { status: 502 })
  }
}
