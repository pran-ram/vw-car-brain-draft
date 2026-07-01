import type { LucideIcon } from "lucide-react"

export type AppItem = {
  label: string
  icon: LucideIcon
  /** Tailwind background color class for the icon disc */
  bg: string
  /** Tailwind text color class for the glyph */
  fg: string
}

export function AppIcon({ app, onClick }: { app: AppItem; onClick?: () => void }) {
  const Icon = app.icon
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full flex-col items-center gap-2 rounded-2xl px-2 py-2 outline-none transition-colors focus-visible:bg-white/5"
    >
      <span
        className={`flex size-14 items-center justify-center rounded-full ${app.bg} shadow-sm transition-transform group-active:scale-95`}
      >
        <Icon className={`size-7 ${app.fg}`} aria-hidden="true" strokeWidth={2} />
      </span>
      <span className="max-w-[6.5rem] truncate text-center text-[13px] font-normal text-white/90">
        {app.label}
      </span>
    </button>
  )
}
