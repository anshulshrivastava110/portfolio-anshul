"use client"

import { motion } from "framer-motion"
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react"
import { openChat } from "@/components/site/ChatWidget"
import { GUIDES, usageLine, usedIn } from "@/lib/toolGuides"
import { Tail, btnGhost } from "./ui"

const GROUPS = {
  lang: { label: "Language", color: "#f5b942" },
  genai: { label: "Generative AI", color: "#ff6a2b" },
  ml: { label: "Machine Learning", color: "#ff3d81" },
  cloud: { label: "Cloud & DevOps", color: "#8b7bff" },
  web: { label: "Web & API", color: "#35c9b0" },
}
type Group = keyof typeof GROUPS

// [name, group]
const TOOLS: [string, Group][] = [
  ["Python", "lang"],
  ["LangChain", "genai"],
  ["Claude API", "genai"],
  ["Gemini API", "genai"],
  ["OpenAI API", "genai"],
  ["TensorFlow", "ml"],
  ["Scikit-learn", "ml"],
  ["AWS", "cloud"],
  ["Docker", "cloud"],
  ["Kubernetes", "cloud"],
  ["FastAPI", "web"],
  ["Next.js", "web"],
]

// a ball is bigger when more projects use the tool
const SIZE = TOOLS.map(([name]) => 0.9 + 0.12 * Math.min(usedIn(name).length, 3))

type Ball = { x: number; y: number; px: number; py: number; r: number }
const DT = 1 / 240
const GRAVITY = 2200 // px per second squared
const MAX = 11 // fastest a ball may travel per step, so nothing tunnels

// The stack as balls in a pit: they drop in, collide, and can be thrown around.
export default function StackPit() {
  const box = useRef<HTMLDivElement>(null)
  const els = useRef<(HTMLButtonElement | null)[]>([])
  const balls = useRef<Ball[]>([])
  const size = useRef({ w: 0, h: 0 })
  const grab = useRef<{ i: number; x: number; y: number } | null>(null)
  const [active, setActive] = useState(8)
  const [group, setGroup] = useState<Group | null>(null)
  const swing = useRef({ x: 0, dir: 0, turn: 0, turns: [] as number[] })

  const step = useCallback(() => {
    const { w, h } = size.current
    const list = balls.current
    const held = grab.current
    list.forEach((b, i) => {
      let vx = (b.x - b.px) * 0.998
      let vy = (b.y - b.py) * 0.998
      const speed = Math.hypot(vx, vy)
      if (speed > MAX) {
        vx *= MAX / speed
        vy *= MAX / speed
      }
      b.px = b.x
      b.py = b.y
      if (held?.i === i) {
        b.x += (held.x - b.x) * 0.07
        b.y += (held.y - b.y) * 0.07
      } else {
        b.x += vx
        b.y += vy + GRAVITY * DT * DT
      }
    })
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i]
        const b = list[j]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const d = Math.hypot(dx, dy) || 0.01
        const over = a.r + b.r - d
        if (over <= 0) continue
        const nx = (dx / d) * over * 0.4
        const ny = (dy / d) * over * 0.4
        a.x -= nx
        a.y -= ny
        b.x += nx
        b.y += ny
      }
    }
    for (const b of list) {
      const vx = b.x - b.px
      const vy = b.y - b.py
      if (b.x < b.r || b.x > w - b.r) {
        b.x = Math.min(w - b.r, Math.max(b.r, b.x))
        b.px = b.x + vx * 0.55
      }
      // no ceiling: balls start above the box and may be thrown out of the top
      if (b.y > h - b.r) {
        b.y = h - b.r
        b.py = b.y + (vy > 0.8 ? vy * 0.45 : 0)
        b.px = b.x - (b.x - b.px) * 0.985 // rolling friction
      }
    }
  }, [])

  const paint = useCallback(() => {
    balls.current.forEach((b, i) => {
      const el = els.current[i]
      if (!el) return
      const lean = Math.max(-14, Math.min(14, (b.x - b.px) * 5))
      el.style.visibility = "visible"
      el.style.width = el.style.height = `${b.r * 2}px`
      el.style.fontSize = `${b.r * 0.27}px`
      el.style.transform = `translate3d(${b.x - b.r}px, ${b.y - b.r}px, 0) rotate(${lean}deg)`
    })
  }, [])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const measure = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      size.current = { w, h }
      // the balls fill a bit under half of the pit
      const r = Math.min(w / 8, Math.sqrt((w * h * 0.42) / (TOOLS.length * Math.PI)))
      balls.current = TOOLS.map((_, i) => {
        const old = balls.current[i]
        const x = old ? Math.min(old.x, w - r) : r + ((i * 0.618) % 1) * (w - 2 * r)
        const y = old ? Math.min(old.y, h - r) : -r - i * r * 1.1
        return { x, y, px: x, py: y, r: r * SIZE[i] }
      })
    }
    measure()

    let raf = 0
    let last = 0
    let left = 0
    const frame = (now: number) => {
      left += Math.min(0.05, last ? (now - last) / 1000 : 0)
      last = now
      for (; left >= DT; left -= DT) step()
      paint()
      raf = requestAnimationFrame(frame)
    }
    // reduced motion: no drop-in animation, but drag and shake still answer
    let settled = false
    const settle = () => {
      for (let i = 0; i < 1500; i++) step()
      paint()
    }
    // only simulate while the pit is on screen
    const seen = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf)
        last = 0
        if (!entry.isIntersecting) return
        if (still && !settled) {
          settle()
          settled = true
        }
        raf = requestAnimationFrame(frame)
      },
      { threshold: 0.25 },
    )
    seen.observe(el)
    const resized = new ResizeObserver(() => {
      if (el.clientWidth === size.current.w && el.clientHeight === size.current.h) return
      measure()
      if (still) settle()
    })
    resized.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      seen.disconnect()
      resized.disconnect()
    }
  }, [step, paint])

  const point = (e: PointerEvent) => {
    const el = box.current!
    const r = el.getBoundingClientRect()
    const zoom = r.width / el.offsetWidth || 1 // the section is drawn smaller on desktop
    return { x: (e.clientX - r.left) / zoom, y: (e.clientY - r.top) / zoom }
  }
  const release = () => {
    grab.current = null
  }
  const shake = useCallback(() => {
    for (const b of balls.current) {
      b.px = b.x - (Math.random() - 0.5) * 9
      b.py = b.y + 4 + Math.random() * 5
    }
  }, [])

  const mouse = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || grab.current) return
    // shaking the mouse left and right a few times shakes the balls
    const s = swing.current
    const dir = Math.sign(e.clientX - s.x)
    if (!dir) return
    if (s.dir && dir !== s.dir) {
      if (Math.abs(s.x - s.turn) > 35) s.turns = [...s.turns.filter((t) => e.timeStamp - t < 700), e.timeStamp]
      s.turn = s.x
      if (s.turns.length >= 4) {
        s.turns = []
        shake()
      }
    }
    s.dir = dir
    s.x = e.clientX
  }

  const [name, g] = TOOLS[active]
  const guide = GUIDES[name]

  return (
    <div className="lg:mx-auto lg:flex lg:w-[90%] lg:[zoom:0.9] lg:h-[100svh] lg:min-h-[40rem] lg:flex-col lg:pb-5 lg:pt-[6rem]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-sm text-white/55">The stack I ship with</p>
          <h2 className="mt-2 text-[clamp(2.2rem,3.8vw,3.6rem)] font-medium leading-none tracking-[-0.035em]">
            Go on, <span className="text-grad">throw it around.</span>
          </h2>
        </div>
        <div className="flex flex-wrap gap-2" onPointerLeave={() => setGroup(null)}>
          {(Object.keys(GROUPS) as Group[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={group === key}
              onPointerEnter={() => setGroup(key)}
              onFocus={() => setGroup(key)}
              onBlur={() => setGroup(null)}
              className="flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-[0.8125rem] font-medium text-white/65 transition-colors hover:border-white/40 hover:text-white"
            >
              <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: GROUPS[key].color }} />
              {GROUPS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:mt-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[1.7fr_1fr] lg:grid-rows-[minmax(0,1fr)]">
        <div ref={box} onPointerMove={mouse} className="dot-grid relative h-[28rem] select-none overflow-hidden rounded-[1.5rem] border border-white/10 sm:h-[34rem] lg:h-full">
          <p aria-hidden className="pointer-events-none absolute inset-x-0 top-16 px-6 text-center text-[clamp(1rem,1.4vw,1.3rem)] text-white/30">
            Drag a ball and let go. Bigger means more projects use it.
          </p>
          <button
            type="button"
            onClick={shake}
            className="absolute right-4 top-4 z-20 rounded-full border border-white/20 bg-night px-4 py-2 text-[0.8125rem] font-semibold hover:border-accent hover:text-accent"
          >
            Shake ↻
          </button>
          {TOOLS.map(([tool, key], i) => (
            <button
              key={tool}
              ref={(el) => {
                els.current[i] = el
              }}
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId)
                grab.current = { i, ...point(e) }
                setActive(i)
              }}
              onPointerMove={(e) => {
                if (grab.current?.i === i) grab.current = { i, ...point(e) }
              }}
              onPointerUp={release}
              onPointerCancel={release}
              onLostPointerCapture={release}
              style={{
                visibility: "hidden",
                background: `radial-gradient(circle at 32% 26%, rgba(255,255,255,0.65), ${GROUPS[key].color} 24%, ${GROUPS[key].color} 45%, #17121a 105%)`,
                boxShadow: i === active ? `0 0 0 2px #fff, 0 0 2.5rem ${GROUPS[key].color}` : "0 0.75rem 1.5rem rgba(0,0,0,0.45)",
              }}
              className={`absolute left-0 top-0 flex cursor-grab touch-none items-center justify-center rounded-full px-1 text-center font-bold leading-tight text-white transition-[opacity,box-shadow] duration-200 [text-shadow:0_1px_6px_rgba(0,0,0,0.65)] active:cursor-grabbing ${
                group && group !== key ? "opacity-20" : ""
              }`}
            >
              {tool}
            </button>
          ))}
        </div>

        {/* how the picked tool works */}
        <div aria-live="polite" className="flex min-h-0 flex-col rounded-[1.5rem] border border-white/10 bg-card p-5">
          <motion.div key={name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <p className="flex items-center gap-3 text-[1.25rem] font-semibold">
              <span aria-hidden className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: GROUPS[g].color, boxShadow: `0 0 1rem ${GROUPS[g].color}` }} />
              <span>
                How {name} works <span className="font-normal text-white/45">· {GROUPS[g].label}</span>
              </span>
            </p>
            <p className="mt-2 text-[0.9375rem] text-white/70">{guide.what}</p>
            <ol className="mt-4 grid gap-2.5 md:grid-cols-3 lg:grid-cols-1 lg:[@media(max-height:660px)]:mt-2 lg:[@media(max-height:660px)]:gap-1.5">
              {guide.steps.map((text, i) => (
                <li
                  key={text}
                  className="rounded-[1rem] border border-white/10 border-t-2 bg-night p-4 lg:border-l-2 lg:border-t lg:px-4 lg:py-2.5 lg:[@media(max-height:660px)]:py-1.5"
                  style={{ borderTopColor: GROUPS[g].color, borderLeftColor: GROUPS[g].color }}
                >
                  <p className="text-[0.75rem] font-semibold uppercase tracking-wide" style={{ color: GROUPS[g].color }}>
                    {i + 1} · {["You give", "It does", "You get"][i]}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-white/70 lg:mt-1 lg:leading-snug">{text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-sm leading-snug text-white/55">
              <span className="font-semibold text-white/80">Common uses:</span> {guide.use}
            </p>
          </motion.div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 lg:mt-auto lg:pt-3">
            <p className="text-sm font-medium text-white/80">{usageLine(name)}</p>
            <button type="button" onClick={() => openChat(`How does ${name} work, and how has Anshul used it?`)} className={`${btnGhost} !py-2.5 !text-sm`}>
              Ask my AI about {name} <Tail />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
