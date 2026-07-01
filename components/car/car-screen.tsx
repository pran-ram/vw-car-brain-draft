"use client"

import { useState } from "react"
import { StatusHeader } from "./status-header"
import { NavFooter, type CarScreenId } from "./nav-footer"
import { AppsScreen } from "./apps-screen"
import { MapScreen } from "./map-screen"
import { ClimateScreen } from "./climate-screen"

export function CarScreen({ mapsApiKey }: { mapsApiKey: string }) {
  const [screen, setScreen] = useState<CarScreenId>("apps")

  return (
    <div className="flex h-full flex-col bg-black text-white">
      <StatusHeader />

      <main className="relative flex-1 overflow-hidden">
        {screen === "maps" ? (
          <MapScreen mapsApiKey={mapsApiKey} />
        ) : screen === "climate" ? (
          <ClimateScreen />
        ) : (
          <AppsScreen onOpenMaps={() => setScreen("maps")} />
        )}
      </main>

      <NavFooter active={screen} onNavigate={setScreen} />
    </div>
  )
}
