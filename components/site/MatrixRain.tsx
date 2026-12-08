"use client"

import { AnimatePresence, motion } from "framer-motion"
import { Download, Mail, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { profile } from "@/lib/profile"
import DecodeText from "./DecodeText"

export const MATRIX_EVENT = "matrix"
export const runMatrix = () => window.dispatchEvent(new Event(MATRIX_EVENT))

const GLYPHS = "アカサタナハマヤラワ0123456789ABCDEF<>/{}[]=+*#ｱｲｳｴｵｶｷｸｹｺ"

// Easter egg: `sudo hire anshul` in the command menu (or the Konami code)
// rains lime code, then grants "access" with contact actions.
export default function MatrixRain() {
  const [on, setOn] = useState(false)
  const [granted, setGranted] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const start = () => {
      setGranted(false)
      setOn(true)
    }
    window.addEventListener(MATRIX_EVENT, start)

    // Konami code: ↑ ↑ ↓ ↓ ← → ← → b a
    const seq = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]
    let pos = 0
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
      pos = k === seq[pos] ? pos + 1 : k === seq[0] ? 1 : 0
      if (pos === seq.length) {
        pos = 0
        start()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener(MATRIX_EVENT, start)
      window.removeEventListener("keydown", onKey)
    }
  }, [])

  useEffect(() => {
    if (!on) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOn(false)
    window.addEventListener("keydown", onKey)
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    const size = 16
    const cols = Math.ceil(canvas.width / size)
    const drops = Array.from({ length: cols }, () => Math.random() * -40)
    ctx.fillStyle = "#09090a"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    let frame = 0
    const t0 = performance.now()
    const grantTimer = setTimeout(() => setGranted(true), reduced ? 0 : 2600)

    const draw = () => {
      ctx.fillStyle = "rgba(9,9,10,0.12)"
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.font = `${size}px "JetBrains Mono", monospace`
      for (let i = 0; i < cols; i++) {
        const ch = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        const y = drops[i] * size
        ctx.fillStyle = Math.random() > 0.96 ? "#ffd9d9" : "#ff1f1f"
        ctx.globalAlpha = 0.85
        ctx.fillText(ch, i * size, y)
        if (y > canvas.height && Math.random() > 0.975) drops[i] = 0
        drops[i] += 1
      }
      ctx.globalAlpha = 1
      // dim the rain once access is granted so the panel reads clearly
      if (performance.now() - t0 > 2600) {
        ctx.fillStyle = "rgba(9,9,10,0.08)"
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }
      frame = requestAnimationFrame(draw)
    }
    if (!reduced) frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(grantTimer)
      window.removeEventListener("keydown", onKey)
    }
  }, [on])

  return (
    <AnimatePresence>
      {on && (
        <motion.div
          className="fixed inset-0 z-[110] bg-ink-950"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-label="Access granted"
        >
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
          <button
            onClick={() => setOn(false)}
            className="absolute right-5 top-5 z-10 rounded-full border border-white/15 bg-ink-950/70 p-2 text-bone/80 hover:text-bone"
            aria-label="Close"
          >
            <X size={18} />
          </button>
          <AnimatePresence>
            {granted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex items-center justify-center p-6"
              >
                <div className="w-full max-w-md rounded-2xl border border-accent/40 bg-ink-950/90 p-8 text-center shadow-[0_0_80px_-10px_rgba(255,31,31,0.45)] backdrop-blur-md">
                  <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">root@anshul.ai</p>
                  <p className="mt-4 font-mono text-3xl font-semibold text-accent">
                    <DecodeText text="ACCESS GRANTED" duration={900} />
                  </p>
                  <p className="mt-4 text-sm text-bone/75">
                    You found the hiring backdoor. Anshul is one message away.
                  </p>
                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <a href={`mailto:${profile.email}?subject=Let's%20talk`} className="btn-primary">
                      <Mail size={15} /> Email Anshul
                    </a>
                    <a href={profile.resume} download="Anshul_Shrivastava_Resume.pdf" className="btn-ghost">
                      <Download size={15} /> Résumé
                    </a>
                  </div>
                  <p className="mt-6 font-mono text-[10px] text-muted">press esc to exit</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
