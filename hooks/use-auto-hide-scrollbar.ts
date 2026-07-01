"use client"

import { useEffect, useRef } from "react"

/**
 * Returns a ref to attach to a scrollable element. The element's scrollbar is
 * hidden by default and only revealed (via the `is-scrolling` class) while the
 * user is actively scrolling, then fades out after `hideDelay` ms of idle.
 *
 * The element must also carry the `auto-hide-scrollbar` class for the styling
 * to apply.
 */
export function useAutoHideScrollbar<T extends HTMLElement>(hideDelay = 900) {
  const ref = useRef<T | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let timeout: ReturnType<typeof setTimeout> | undefined

    const handleScroll = () => {
      el.classList.add("is-scrolling")
      if (timeout) clearTimeout(timeout)
      timeout = setTimeout(() => {
        el.classList.remove("is-scrolling")
      }, hideDelay)
    }

    el.addEventListener("scroll", handleScroll, { passive: true })
    return () => {
      el.removeEventListener("scroll", handleScroll)
      if (timeout) clearTimeout(timeout)
    }
  }, [hideDelay])

  return ref
}
