import { CarDisplay } from "@/components/car/car-display"

export default function Page() {
  // Google Maps JS API key is read on the server and passed to the client map.
  const mapsApiKey = process.env.GCP_API_KEY ?? ""
  return <CarDisplay mapsApiKey={mapsApiKey} />
}
