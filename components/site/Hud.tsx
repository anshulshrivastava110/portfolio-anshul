"use client"

import { useEffect, useRef } from "react"

// Fixed HUD chrome: a thin scroll-progress line at the top and a live
// Udaipur clock in the bottom-left corner (desktop only).
export default function Hud() {
  const barRef = useRef<HTMLDivElement>(null)
  const clockRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? window.scrollY / max : 0
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
    }
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
    const tick = () => {
      if (clockRef.current) clockRef.current.textContent = fmt.format(new Date())
    }
    onScroll()
    tick()
    const id = setInterval(tick, 1000)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      clearInterval(id)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-px">
        <div ref={barRef} className="h-full origin-left scale-x-0 bg-accent shadow-[0_0_12px_rgba(200,245,60,0.8)]" />
      </div>
      <div className="pointer-events-none fixed bottom-8 left-8 z-30 hidden font-mono text-[10px] uppercase tracking-[0.18em] text-muted lg:block">
        <p className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Udaipur, IN
        </p>
        <p className="mt-1 text-bone/70">
          <span ref={clockRef}>--:--:--</span> IST
        </p>
      </div>
    </>
  )
}
