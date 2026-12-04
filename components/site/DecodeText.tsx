"use client"

import { useEffect, useRef, useState } from "react"

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/\\[]{}#%&*+=_"

// Text that "decodes" from random glyphs into the real string, when it
// scrolls into view, when the text changes, or on hover (if replayOnHover).
// Screen readers always get the real text.
export default function DecodeText({
  text,
  className = "",
  duration = 900,
  delay = 0,
  replayOnHover = false,
  afterBoot = false,
}: {
  text: string
  className?: string
  duration?: number
  delay?: number
  replayOnHover?: boolean
  /** Wait for the boot intro to finish before decoding. */
  afterBoot?: boolean
}) {
  const [shown, setShown] = useState(text)
  const ref = useRef<HTMLSpanElement>(null)
  const frame = useRef(0)
  const started = useRef(false)

  const run = () => {
    const root = document.documentElement
    if (afterBoot && !root.classList.contains("booted") && !root.dataset.bootDone) {
      setShown(text.replace(/\S/g, "·"))
      window.addEventListener("boot-done", () => run(), { once: true })
      return
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text)
      return
    }
    cancelAnimationFrame(frame.current)
    const start = performance.now() + delay
    const tick = (now: number) => {
      const p = Math.max(0, Math.min(1, (now - start) / duration))
      const fixed = Math.floor(p * text.length)
      let s = ""
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        s += i < fixed || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
      }
      setShown(s)
      if (p < 1) frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (started.current) {
      run()
      return
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true
        run()
        io.disconnect()
      }
    })
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  return (
    <span ref={ref} className={className} onMouseEnter={replayOnHover ? run : undefined}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>{shown}</span>
    </span>
  )
}
