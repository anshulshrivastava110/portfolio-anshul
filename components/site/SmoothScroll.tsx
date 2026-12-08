"use client"

import Lenis from "lenis"
import { useEffect } from "react"

declare global {
  interface Window {
    __lenis?: Lenis
  }
}

// Inertia scrolling for mouse wheels (touch keeps native scrolling).
// Home-page anchor links ("/#work") glide instead of jumping.
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, autoRaf: true })
    window.__lenis = lenis

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = (e.target as HTMLElement).closest?.("a")
      const href = a?.getAttribute("href")
      if (!href || location.pathname !== "/") return
      const m = href.match(/^\/?#([\w-]+)$/)
      if (!m) return
      const el = document.getElementById(m[1])
      if (!el) return
      e.preventDefault()
      lenis.scrollTo(m[1] === "top" ? 0 : el, { duration: 1.2 })
      history.replaceState(null, "", `#${m[1]}`)
    }
    document.addEventListener("click", onClick)
    return () => {
      document.removeEventListener("click", onClick)
      lenis.destroy()
      delete window.__lenis
    }
  }, [])
  return null
}
