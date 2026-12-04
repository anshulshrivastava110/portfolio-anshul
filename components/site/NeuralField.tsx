"use client"

import { useEffect, useRef } from "react"

type Node = { x: number; y: number; vx: number; vy: number; r: number }
type Pulse = { a: number; b: number; t: number; speed: number }

const ACCENT = "200,245,60"
const LINK_DIST = 140
const MOUSE_DIST = 190

// Drifting network of nodes. Near the pointer, nodes and links light up and
// signals travel along the links, like activations in a neural net.
export default function NeuralField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let w = 0
    let h = 0
    let nodes: Node[] = []
    const pulses: Pulse[] = []
    const mouse = { x: -9999, y: -9999 }
    let frame = 0
    let running = true

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round(Math.min(110, Math.max(40, (w * h) / 11000)))
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.4 + 0.6,
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)

      for (const n of nodes) {
        if (!reduced) {
          n.x += n.vx
          n.y += n.vy
          if (n.x < 0 || n.x > w) n.vx *= -1
          if (n.y < 0 || n.y > h) n.vy *= -1
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const d = Math.hypot(dx, dy)
          if (d > LINK_DIST) continue
          const mx = (a.x + b.x) / 2 - mouse.x
          const my = (a.y + b.y) / 2 - mouse.y
          const md = Math.hypot(mx, my)
          const near = md < MOUSE_DIST ? 1 - md / MOUSE_DIST : 0
          const base = (1 - d / LINK_DIST) * 0.12
          ctx.strokeStyle = near > 0 ? `rgba(${ACCENT},${base + near * 0.55})` : `rgba(255,255,255,${base})`
          ctx.lineWidth = near > 0 ? 0.6 + near * 0.6 : 0.6
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()

          if (!reduced && near > 0.35 && pulses.length < 40 && Math.random() < 0.004) {
            pulses.push({ a: i, b: j, t: 0, speed: 0.015 + Math.random() * 0.02 })
          }
        }
      }

      for (let k = pulses.length - 1; k >= 0; k--) {
        const p = pulses[k]
        p.t += p.speed
        if (p.t >= 1) {
          pulses.splice(k, 1)
          continue
        }
        const a = nodes[p.a]
        const b = nodes[p.b]
        if (!a || !b) {
          pulses.splice(k, 1)
          continue
        }
        const x = a.x + (b.x - a.x) * p.t
        const y = a.y + (b.y - a.y) * p.t
        ctx.fillStyle = `rgba(${ACCENT},0.95)`
        ctx.shadowColor = `rgba(${ACCENT},0.9)`
        ctx.shadowBlur = 8
        ctx.beginPath()
        ctx.arc(x, y, 1.8, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
      }

      for (const n of nodes) {
        const md = Math.hypot(n.x - mouse.x, n.y - mouse.y)
        const near = md < MOUSE_DIST ? 1 - md / MOUSE_DIST : 0
        ctx.fillStyle = near > 0 ? `rgba(${ACCENT},${0.35 + near * 0.65})` : "rgba(255,255,255,0.35)"
        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r + near * 1.6, 0, Math.PI * 2)
        ctx.fill()
      }

      if (running && !reduced) frame = requestAnimationFrame(draw)
    }

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
      if (reduced) draw()
    }
    const onLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }

    const io = new IntersectionObserver(([entry]) => {
      const wasRunning = running
      running = entry.isIntersecting
      if (running && !wasRunning && !reduced) frame = requestAnimationFrame(draw)
    })

    resize()
    draw()
    io.observe(canvas)
    window.addEventListener("resize", resize)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)

    return () => {
      running = false
      cancelAnimationFrame(frame)
      io.disconnect()
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
}
