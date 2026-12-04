"use client"

import { useEffect, useState } from "react"

const LINES = [
  ["boot", "anshul.ai v2026.12"],
  ["load", "profile, experience, research"],
  ["mount", "7 products"],
  ["link", "claude api · gemini · langchain"],
  ["ready", "neural core online"],
]

// Short "system boot" intro, shown once per browser session. An inline script
// in the layout adds `booted` to <html> before first paint on repeat visits
// (and for reduced-motion users), which hides this overlay with no flash.
export default function BootIntro() {
  const [step, setStep] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (document.documentElement.classList.contains("booted")) {
      setGone(true)
      return
    }
    document.documentElement.style.overflow = "hidden"
    const finish = () => {
      setLeaving(true)
      try {
        sessionStorage.setItem("booted", "1")
      } catch {}
      document.documentElement.style.overflow = ""
      document.documentElement.dataset.bootDone = "1"
      window.dispatchEvent(new Event("boot-done"))
      setTimeout(() => setGone(true), 700)
    }
    const timers = LINES.map((_, i) => setTimeout(() => setStep(i + 1), 250 + i * 280))
    timers.push(setTimeout(finish, 250 + LINES.length * 280 + 350))
    const skip = () => {
      timers.forEach(clearTimeout)
      finish()
    }
    window.addEventListener("keydown", skip, { once: true })
    window.addEventListener("pointerdown", skip, { once: true })
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener("keydown", skip)
      window.removeEventListener("pointerdown", skip)
      document.documentElement.style.overflow = ""
    }
  }, [])

  if (gone) return null
  const pct = Math.round((step / LINES.length) * 100)

  return (
    <div
      className={`boot-intro fixed inset-0 z-[100] flex items-center justify-center bg-ink-950 transition-[clip-path] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] ${
        leaving ? "[clip-path:inset(0_0_100%_0)]" : "[clip-path:inset(0_0_0_0)]"
      }`}
    >
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_65%)]" />
      <div className="relative w-[min(30rem,88vw)] font-mono text-[12px] sm:text-[13px]">
        <div className="mb-6 flex items-center justify-between text-muted">
          <span>ANSHUL.AI</span>
          <span className="text-accent">{String(pct).padStart(3, "0")}%</span>
        </div>
        <ul className="space-y-2">
          {LINES.map(([k, v], i) => (
            <li
              key={k}
              className={`flex gap-3 transition-all duration-300 ${i < step ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}
            >
              <span className="w-12 text-accent">{k}</span>
              <span className="flex-1 text-bone/80">{v}</span>
              <span className="text-muted">{i === LINES.length - 1 ? "✦" : "ok"}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 h-px w-full bg-white/10">
          <div className="h-px bg-accent transition-[width] duration-300 ease-out" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-muted/70">click or press any key to skip</p>
      </div>
    </div>
  )
}
