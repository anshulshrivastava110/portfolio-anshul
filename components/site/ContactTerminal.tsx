"use client"

import { useEffect, useRef, useState } from "react"
import { profile } from "@/lib/profile"

const SCRIPT: [string, string][] = [
  ["whoami", `${profile.name.toLowerCase()} · ai/ml engineer`],
  ["status", "open to opportunities"],
  ["stack --top", "python · llms · langchain · aws · docker · kubernetes"],
  ["connect --email", profile.email],
]

export default function ContactTerminal() {
  const ref = useRef<HTMLDivElement>(null)
  const [lines, setLines] = useState<{ cmd: string; out: string; done: boolean }[]>([])
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let cancelled = false
    const timers: ReturnType<typeof setTimeout>[] = []
    const wait = (ms: number) => new Promise<void>((r) => timers.push(setTimeout(r, ms)))

    const play = async () => {
      if (reduced) {
        setLines(SCRIPT.map(([cmd, out]) => ({ cmd, out, done: true })))
        setFinished(true)
        return
      }
      for (const [cmd, out] of SCRIPT) {
        setLines((l) => [...l, { cmd: "", out, done: false }])
        for (let i = 1; i <= cmd.length; i++) {
          if (cancelled) return
          setLines((l) => l.map((x, k) => (k === l.length - 1 ? { ...x, cmd: cmd.slice(0, i) } : x)))
          await wait(40)
        }
        await wait(220)
        if (cancelled) return
        setLines((l) => l.map((x, k) => (k === l.length - 1 ? { ...x, done: true } : x)))
        await wait(320)
      }
      setFinished(true)
    }

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        io.disconnect()
        play()
      }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => {
      cancelled = true
      io.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [])

  return (
    <div ref={ref} className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900/80 shadow-2xl shadow-black/40 backdrop-blur-md">
      <div className="flex items-center gap-2 border-b border-white/[0.08] px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
        <span className="ml-3 font-mono text-[11px] text-muted">anshul@udaipur: ~</span>
      </div>
      <div className="min-h-[15.5rem] space-y-3 p-5 font-mono text-[13px] leading-relaxed">
        {lines.map((l, i) => (
          <div key={i}>
            <p>
              <span className="text-accent">$</span> <span className="text-bone">{l.cmd}</span>
              {!l.done && <span className="ml-0.5 inline-block h-4 w-[7px] translate-y-[3px] animate-blink bg-accent" />}
            </p>
            {l.done && (
              <p className="text-muted">
                {i === SCRIPT.length - 1 ? (
                  <a href={`mailto:${profile.email}`} className="text-bone underline decoration-accent underline-offset-4 hover:text-accent">
                    → {l.out}
                  </a>
                ) : (
                  <>→ {l.out}</>
                )}
              </p>
            )}
          </div>
        ))}
        {finished && (
          <p>
            <span className="text-accent">$</span>{" "}
            <span className="inline-block h-4 w-[7px] translate-y-[3px] animate-blink bg-accent" />
          </p>
        )}
      </div>
    </div>
  )
}
