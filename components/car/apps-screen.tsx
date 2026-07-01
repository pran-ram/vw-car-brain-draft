"use client"

import {
  CalendarDays,
  Contact,
  Mic,
  Disc3,
  MapPin,
  Newspaper,
  Phone,
  Play,
  Radio,
  Settings,
  MessageSquareText,
  Bluetooth,
} from "lucide-react"
import { AppIcon, type AppItem } from "./app-icon"
import { useAutoHideScrollbar } from "@/hooks/use-auto-hide-scrollbar"

const apps: AppItem[] = [
  { label: "Calendar", icon: CalendarDays, bg: "bg-white", fg: "text-sky-600" },
  { label: "Contacts", icon: Contact, bg: "bg-sky-500", fg: "text-white" },
  { label: "Google Assistant", icon: Mic, bg: "bg-white", fg: "text-blue-600" },
  { label: "Local Media Player", icon: Disc3, bg: "bg-teal-500", fg: "text-white" },
  { label: "Maps", icon: MapPin, bg: "bg-white", fg: "text-emerald-600" },
  { label: "News", icon: Newspaper, bg: "bg-white", fg: "text-blue-600" },
  { label: "Phone", icon: Phone, bg: "bg-sky-500", fg: "text-white" },
  { label: "Play Store", icon: Play, bg: "bg-white", fg: "text-emerald-600" },
  { label: "Radio", icon: Radio, bg: "bg-white", fg: "text-rose-500" },
  { label: "Settings", icon: Settings, bg: "bg-sky-500", fg: "text-white" },
  { label: "SMS", icon: MessageSquareText, bg: "bg-sky-500", fg: "text-white" },
  { label: "Bluetooth Audio", icon: Bluetooth, bg: "bg-sky-500", fg: "text-white" },
]

export function AppsScreen({ onOpenMaps }: { onOpenMaps?: () => void }) {
  const scrollRef = useAutoHideScrollbar<HTMLDivElement>()
  return (
    <div ref={scrollRef} className="auto-hide-scrollbar h-full overflow-y-auto px-6 py-6">
      <h1 className="sr-only">Apps</h1>
      <div className="mx-auto grid max-w-3xl grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-5">
        {apps.map((app) => (
          <AppIcon
            key={app.label}
            app={app}
            onClick={app.label === "Maps" ? onOpenMaps : undefined}
          />
        ))}
      </div>
    </div>
  )
}
