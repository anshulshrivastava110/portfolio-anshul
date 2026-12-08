"use client"

import { useMotionValueEvent, useScroll, useSpring } from "framer-motion"
import { useCallback, useEffect, useRef, useState } from "react"
import { openChat } from "@/components/site/ChatWidget"
import Hologram from "@/components/site/Hologram"
import { skills } from "@/lib/profile"

type Kind = "room" | "docs" | "tree" | "route" | "truck" | "parcel" | "agents"

const META: Record<string, { tag: string; kind: Kind }> = {
  "Generative AI": { tag: "Build", kind: "agents" },
  "Machine Learning": { tag: "Train", kind: "tree" },
  "Data Science": { tag: "Explore", kind: "docs" },
  "Cloud & DevOps": { tag: "Ship", kind: "parcel" },
  Languages: { tag: "Write", kind: "route" },
  "Web & Data": { tag: "Deliver", kind: "room" },
}

const INTRO = 0.16 // share of the scroll in which the first card travels in
const OUTRO = 0.09 // share in which the last card travels out
const EDGE = 1.35 // distance (in cards) at which a card is inside a slit
const pad = (n: number) => String(n).padStart(2, "0")
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

// The path a card rides. u > 0: still to come (right), 0: centre, u < 0: gone by (left).
// [u, x (share of width), y (share of height), depth, turn, scale]
// Points are evenly spaced in u, so the speed stays continuous through the bends.
const STEP = EDGE / 3
const PATH = [
  [-EDGE, -0.31, -0.2, -520, 56, 0],
  [-2 * STEP, -0.41, -0.11, -290, 46, 0.58],
  [-STEP, -0.27, -0.032, -105, 27, 0.8],
  [0, 0, 0, 0, 0, 1],
  [STEP, 0.27, 0.036, -105, -27, 0.8],
  [2 * STEP, 0.41, 0.12, -290, -46, 0.58],
  [EDGE, 0.31, 0.22, -520, -56, 0],
]

// smooth (Catmull-Rom) value of the path at u
function at(u: number) {
  const c = clamp(u, -EDGE, EDGE)
  let i = 0
  while (i < PATH.length - 2 && c > PATH[i + 1][0]) i++
  const [a, b, d, e] = [PATH[Math.max(0, i - 1)], PATH[i], PATH[i + 1], PATH[Math.min(PATH.length - 1, i + 2)]]
  const t = (c - b[0]) / (d[0] - b[0])
  return [1, 2, 3, 4, 5].map((k) => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t * t * t))
}

// scroll progress -> which card is in the middle (fractional)
function place(v: number, n: number) {
  if (v < INTRO) return -EDGE * (1 - clamp((v - INTRO * 0.3) / (INTRO * 0.7), 0, 1))
  if (v > 1 - OUTRO) return n - 1 + EDGE * clamp((v - (1 - OUTRO)) / OUTRO, 0, 1)
  const p = ((v - INTRO) / (1 - INTRO - OUTRO)) * (n - 1)
  const i = Math.floor(p)
  const f = p - i
  // eases gently into the middle without stopping dead or rushing between cards
  return i + 0.45 * f + 0.55 * f * f * (3 - 2 * f)
}

// Starts as a headline only. As you scroll, skill cards pop out of a slit on the
// right, swing through the middle and sink into a slit on the left.
export default function SkillRing() {
  const entries = Object.entries(skills)
  const n = entries.length
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [intro, setIntro] = useState(true)
  const [size, setSize] = useState({ w: 560, ar: 0.66 })
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const slits = useRef<(HTMLSpanElement | null)[]>([])
  const stage = useRef<HTMLDivElement>(null)
  const fills = useRef<(HTMLSpanElement | null)[]>([])
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })

  // a soft spring takes the steps out of wheel and touch scrolling
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 24, mass: 0.45, restDelta: 0.0001 })

  // positions are written straight to the elements, so scrolling stays smooth
  const draw = useCallback(
    (v: number) => {
      const box = stage.current
      if (!box) return
      const pos = place(v, n)
      const W = box.clientWidth
      const H = box.clientHeight
      let right = 0
      let left = 0
      cards.current.forEach((el, i) => {
        if (!el) return
        const u = i - pos
        const away = Math.abs(u) >= EDGE - 0.001
        el.style.visibility = away ? "hidden" : "visible"
        if (away) return
        const [x, y, z, turn, k] = at(u)
        el.style.transform = `translate3d(${x * W}px, ${y * H}px, 0) perspective(1600px) translateZ(${z}px) rotateY(${turn}deg) scale(${Math.max(0, k)})`
        el.style.opacity = String(clamp((EDGE - Math.abs(u)) / 0.3, 0, 1))
        const dim = el.lastElementChild as HTMLElement | null
        if (dim) dim.style.opacity = String(Math.min(Math.abs(u), 1) * 0.4)
        el.style.zIndex = String(30 - Math.round(Math.abs(u) * 10))
        right = Math.max(right, clamp(1 - Math.abs(u - 1.2) / 0.8, 0, 1))
        left = Math.max(left, clamp(1 - Math.abs(u + 1.2) / 0.8, 0, 1))
      })
      ;[right, left].forEach((o, i) => {
        const s = slits.current[i]
        if (s) s.style.opacity = String(o)
      })
      fills.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleX(${clamp(pos - i + 1, 0, 1)})`
      })
      setIntro(v < INTRO * 0.8)
      setActive(clamp(Math.round(pos), 0, n - 1))
    },
    [n]
  )
  useMotionValueEvent(smooth, "change", draw)

  useEffect(() => {
    const fit = () => {
      const k = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1
      const w = Math.min(700 * k, window.innerWidth * (window.innerWidth < 640 ? 0.8 : 0.72))
      setSize({ w, ar: window.innerWidth < 640 ? 1.15 : 0.66 })
    }
    fit()
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [])
  useEffect(() => {
    draw(smooth.get())
  }, [size, draw, smooth])

  const goTo = (i: number) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const f = INTRO + (clamp(i, 0, n - 1) / (n - 1)) * (1 - INTRO - OUTRO)
    const y = window.scrollY + r.top + f * (r.height - window.innerHeight)
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.1 })
    else window.scrollTo({ top: y, behavior: "smooth" })
  }

  const [name, list] = entries[active]
  const h = size.w * size.ar

  return (
    <section ref={ref} id="skills" style={{ height: `${n * 75 + 120}vh` }} className="relative">
      <div className="dot-grid sticky top-0 h-[100svh] overflow-hidden [clip-path:inset(0)] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.04),transparent_65%)]">
        {/* this one screen is drawn smaller on desktop; the rest of the site is not */}
        <div className="absolute inset-0 lg:[zoom:0.675]">
        <div className="absolute inset-x-0 top-[6rem] z-20 lg:top-[8.9rem] flex items-baseline justify-between px-5 lg:px-[5.625rem]">
          <p className="flex items-center gap-2.5 text-sm font-semibold uppercase tracking-wide">
            <span className="bg-grad h-2 w-2 rounded-full" aria-hidden />
            What I bring
          </p>
          <p className={`text-sm font-semibold tabular-nums transition-opacity duration-500 ${intro ? "opacity-0" : "opacity-100"}`}>
            {pad(active + 1)} <span className="text-white/45">/ {pad(n)}</span>
          </p>
        </div>

        {/* headline behind the cards */}
        <p aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-[58%] select-none text-center text-[clamp(3.5rem,9vw,9rem)] lg:text-[clamp(3.15rem,8.1vw,8.1rem)] font-semibold leading-[0.98] tracking-[-0.055em]">
          <span className="text-white/90">Built with care.</span>
          <br />
          <span className="text-grad">Made to ship.</span>
        </p>

        <div ref={stage} className="pointer-events-none absolute inset-0 z-[15]">
          {/* the two slits: right is where cards come from, left is where they go */}
          {[
            [0.81, 0.58],
            [0.19, 0.16],
          ].map(([x, y], i) => (
            <span
              key={x}
              ref={(el) => {
                slits.current[i] = el
              }}
              aria-hidden
              className="absolute z-[5] h-[28%] w-[3px] -translate-x-1/2 rounded-full bg-[linear-gradient(180deg,transparent,#ff6a2b_30%,#ff3d81_70%,transparent)] opacity-0 shadow-[0_0_1.5rem_0.35rem_rgba(255,90,70,0.45)]"
              style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
            />
          ))}
          {entries.map(([k, v], i) => {
            const m = META[k] ?? { tag: "Use", kind: "agents" as Kind }
            return (
              <button
                key={k}
                ref={(el) => {
                  cards.current[i] = el
                }}
                onClick={() => (i === active ? openChat(`What has Anshul built with ${k}?`) : goTo(i))}
                aria-label={i === active ? `Ask my AI about ${k}` : `Show ${k}`}
                style={{ width: size.w, height: h, left: `calc(50% - ${size.w / 2}px)`, top: `calc(50% - ${h / 2}px)`, borderRadius: "1.6rem / 2.6rem", visibility: "hidden" }}
                className="pointer-events-auto absolute overflow-hidden border border-white/10 bg-card text-left shadow-[0_2.5rem_6rem_-1.25rem_rgba(0,0,0,0.9)] will-change-transform"
              >
                <span className="absolute inset-0">
                  <Hologram kind={m.kind} active={false} width={Math.round(size.w)} height={Math.round(h)} className="h-full w-full" />
                </span>
                <span className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,19,23,0.1)_30%,#141317_92%)]" />
                <span className="absolute inset-x-0 top-0 flex items-center gap-1.5 border-b border-white/10 bg-black/40 px-5 py-3">
                  <span className="h-2 w-2 rounded-full bg-white/25" />
                  <span className="h-2 w-2 rounded-full bg-white/25" />
                  <span className="h-2 w-2 rounded-full bg-white/25" />
                  <span className="ml-3 font-mono text-[0.7rem] text-white/50">{m.tag.toLowerCase()}.py</span>
                </span>
                <span className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                  <span className="block font-serif text-4xl italic leading-none text-white/30">{pad(i + 1)}</span>
                  <span className="mt-2 block text-[clamp(1.5rem,2.6vw,2.4rem)] font-semibold leading-none tracking-[-0.03em]">{k}</span>
                  <span className="mt-4 flex flex-wrap gap-1.5">
                    {v.map((s) => (
                      <span key={s} className="rounded-full border border-white/15 bg-black/30 px-2.5 py-1 text-[0.7rem] text-white/80">
                        {s}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.45),transparent_18%,transparent_82%,rgba(0,0,0,0.45))]" />
                {/* dims side cards; cheaper per frame than a filter (keep last) */}
                <span className="pointer-events-none absolute inset-0 bg-black opacity-0" />
              </button>
            )
          })}
        </div>

        {/* bottom bar */}
        <div
          className={`absolute inset-x-0 bottom-28 z-20 flex flex-col items-start gap-4 px-5 transition-opacity duration-500 lg:bottom-20 lg:px-[5.625rem] ${
            intro ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <div>
            <p className="text-[clamp(1.8rem,3vw,3rem)] font-semibold leading-none tracking-[-0.04em]">{name}</p>
            <p className="mt-2 text-[1.0625rem] text-white/55">{`${META[name]?.tag ?? "Use"} · ${list.length} tools`}</p>
          </div>
          {/* pipeline: fills as you scroll, click a stage to jump to it */}
          <nav aria-label="Skill stages" className="flex w-full gap-1.5 sm:w-auto sm:gap-2.5">
            {entries.map(([k], i) => (
              <button key={k} type="button" onClick={() => goTo(i)} aria-label={`Show ${k}`} aria-current={i === active} className="group flex-1 py-2 text-left sm:w-[5.75rem] sm:flex-none">
                <span className="block h-1 overflow-hidden rounded-full bg-white/15 transition-colors group-hover:bg-white/30">
                  <span
                    ref={(el) => {
                      fills.current[i] = el
                    }}
                    className="bg-grad block h-full w-full origin-left"
                    style={{ transform: "scaleX(0)" }}
                  />
                </span>
                <span className={`mt-3 hidden font-mono text-[0.75rem] transition-colors sm:block ${i === active ? "text-white" : "text-white/40 group-hover:text-white/75"}`}>
                  {(META[k]?.tag ?? "Use").toLowerCase()}.py
                </span>
              </button>
            ))}
          </nav>
        </div>
        </div>
      </div>
    </section>
  )
}
