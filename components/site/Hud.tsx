"use client"

import { useEffect, useRef } from "react"

// Fixed HUD chrome: a thin scroll-progress line at the top and a live
// Udaipur clock in the bottom-left corner (desktop only).
export default function Hud() {
  const barRef = useRef<HTMLDivElement>(null)
  const clockRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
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
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    tick()
    const id = setInterval(tick, 1000)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      clearInterval(id)
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[45] h-[6px]">
        <div className="ruler-ticks absolute inset-0 hidden lg:block" />
        <div ref={barRef} className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-accent shadow-[0_0_12px_rgba(255,31,31,0.8)] lg:h-[3px]" />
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
