"use client"

import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import DecodeText from "./DecodeText"
import type { ShapeName } from "./ParticleCore"

const ParticleCore = dynamic(() => import("./ParticleCore"), { ssr: false })

function Bracket({ className }: { className: string }) {
  return <span className={`absolute h-5 w-5 border-accent/70 ${className}`} />
}

export default function HeroVisual() {
  const [shape, setShape] = useState<ShapeName>("DATA HELIX")
  const [ready, setReady] = useState(false)
  const coordRef = useRef<HTMLSpanElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = document.documentElement
    if (root.classList.contains("booted") || root.dataset.bootDone) {
      setReady(true)
      return
    }
    const go = () => setReady(true)
    window.addEventListener("boot-done", go, { once: true })
    return () => window.removeEventListener("boot-done", go)
  }, [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const box = boxRef.current
      const out = coordRef.current
      if (!box || !out) return
      const r = box.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * 2 - 1
      const y = -(((e.clientY - r.top) / r.height) * 2 - 1)
      out.textContent = `X ${x >= 0 ? "+" : ""}${x.toFixed(2)}  Y ${y >= 0 ? "+" : ""}${y.toFixed(2)}`
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [])

  return (
    <div ref={boxRef} className="relative aspect-square w-full">
      {/* glow */}
      <div className="absolute inset-[18%] rounded-full bg-accent/10 blur-[80px]" />
      {ready && <ParticleCore start="DATA HELIX" onShape={setShape} />}

      {/* HUD frame */}
      <div className="pointer-events-none absolute inset-0 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
        <Bracket className="left-0 top-0 border-l border-t" />
        <Bracket className="right-0 top-0 border-r border-t" />
        <Bracket className="bottom-0 left-0 border-b border-l" />
        <Bracket className="bottom-0 right-0 border-b border-r" />

        <div className="absolute left-7 top-3">
          anshul.ai <span className="text-bone/40">/ core v2026</span>
        </div>
        <div className="absolute right-7 top-3 flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
          <span className="text-accent">online</span>
        </div>
        <div className="absolute bottom-3 left-7">
          <span className="text-bone/40">model · </span>
          <DecodeText key={shape} text={shape} duration={700} className="text-bone/90" />
        </div>
        <div className="absolute bottom-3 right-7 hidden sm:block">
          <span ref={coordRef}>X +0.00  Y +0.00</span>
        </div>

        {/* crosshair ticks */}
        <span className="absolute left-1/2 top-0 h-3 w-px bg-white/20" />
        <span className="absolute bottom-0 left-1/2 h-3 w-px bg-white/20" />
        <span className="absolute left-0 top-1/2 h-px w-3 bg-white/20" />
        <span className="absolute right-0 top-1/2 h-px w-3 bg-white/20" />
      </div>
    </div>
  )
}
