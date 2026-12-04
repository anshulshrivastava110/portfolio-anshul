"use client"

import { useEffect, useRef } from "react"

// A soft ring that trails the normal system cursor. The system cursor stays
// visible, so pointing and text selection always work. Position is written
// straight to the DOM inside requestAnimationFrame (no React re-renders), and
// the ring is disabled on touch screens and for reduced-motion users.
export default function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const ring = ringRef.current
    if (!fine || reduced || !ring) return

    let x = -100
    let y = -100
    let rx = -100
    let ry = -100
    let scale = 1
    let targetScale = 1
    let visible = false
    let frame = 0

    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      if (!visible) {
        rx = x
        ry = y
        visible = true
        ring.style.opacity = "1"
      }
      const el = e.target as Element | null
      const interactive = el?.closest("a, button, [role='button'], summary, label")
      const typing = el?.closest("input, textarea, [contenteditable='true']")
      targetScale = typing ? 0 : interactive ? 1.8 : 1
      ring.dataset.active = interactive ? "true" : "false"
    }

    const onLeave = () => {
      visible = false
      ring.style.opacity = "0"
    }

    const tick = () => {
      rx += (x - rx) * 0.22
      ry += (y - ry) * 0.22
      scale += (targetScale - scale) * 0.2
      ring.style.transform = `translate3d(${rx - 16}px, ${ry - 16}px, 0) scale(${scale})`
      frame = requestAnimationFrame(tick)
    }

    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return (
    <div
      ref={ringRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-8 w-8 rounded-full border border-accent/70 opacity-0 transition-[opacity,background-color,border-color] duration-300 data-[active=true]:border-accent data-[active=true]:bg-accent/10 [@media(pointer:fine)]:block"
      style={{ willChange: "transform" }}
    />
  )
}
