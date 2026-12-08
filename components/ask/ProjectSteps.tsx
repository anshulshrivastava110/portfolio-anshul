"use client"

import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion"
import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import { openChat } from "@/components/site/ChatWidget"
import { projects } from "@/lib/profile"
import { Tail, btnGhost } from "./ui"

// loaded in the browser only, so the 3D library does not slow the first paint
const ProjectModels = dynamic(() => import("@/components/site/ProjectModels"), { ssr: false })

const R0 = 560 // arc radius at 16px root size
const EDGE0 = 210 // x of the arc's rightmost point
const STEP = 22 // degrees between numbers on the arc
const short = (t: string) => (t === "Agentic AI Automation Platform" ? "Agentic AI" : t)
const pad = (n: number) => String(n).padStart(2, "0")

// Projects one at a time while the section is pinned. A wheel of numbers on the
// left turns to the current project; its scene is drawn in dots on the right.
export default function ProjectSteps() {
  const n = projects.length
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [k, setK] = useState(1) // root font scale: the site renders smaller on desktop
  useEffect(() => {
    const fit = () => {
      setK(parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1)
    }
    fit()
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [])
  const R = R0 * k
  const EDGE = EDGE0 * k
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  })
  const rotate = useTransform(scrollYProgress, [0, 1], [0, -(n - 1) * STEP])
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))))
  const p = projects[active]

  return (
    <section ref={ref} id="work" data-steps={n} style={{ height: `${n * 70 + 30}vh` }} className="relative">
      <div className="dot-grid sticky top-0 h-[100svh] overflow-hidden">
        {/* this screen is drawn a little smaller on desktop */}
        <div className="absolute inset-0 lg:[zoom:0.9]">
        {/* wheel */}
        <motion.div aria-hidden style={{ left: EDGE - R, rotate }} className="absolute top-[56%] hidden h-0 w-0 will-change-transform lg:block">
          <span className="absolute rounded-full border border-white/15" style={{ left: -R, top: -R, width: 2 * R, height: 2 * R }} />
          {projects.map((x, i) => {
            const a = (i * STEP * Math.PI) / 180
            const on = i === active
            return (
              <span
                key={x.title}
                className="absolute flex items-center"
                style={{
                  left: R * Math.cos(a),
                  top: R * Math.sin(a),
                  rotate: `${i * STEP}deg`,
                }}
              >
                <span
                  className={`-ml-[0.5625rem] -mt-[0.5625rem] block h-[1.125rem] w-[1.125rem] rounded-full transition-all duration-500 ${
                    on ? "bg-grad shadow-[0_0_0_0.4375rem_rgba(255,106,43,0.18),0_0_1.5rem_rgba(255,61,129,0.7)]" : "border border-white/30 bg-night"
                  }`}
                />
                <span
                  className={`ml-5 -mt-[0.5625rem] text-[2.75rem] font-medium leading-none tracking-[-0.03em] transition-colors duration-500 ${on ? "text-white" : "text-white/30"}`}
                >
                  {pad(i + 1)}
                </span>
              </span>
            )
          })}
        </motion.div>

        {/* top row */}
        <div className="absolute inset-x-0 top-[6rem] flex items-baseline justify-between gap-6 px-5 lg:px-[5.625rem]">
          <div className="flex items-baseline gap-6">
            <p className="flex items-center gap-2.5 text-sm font-semibold uppercase tracking-wide">
              <span className="bg-grad h-2 w-2 rounded-full" aria-hidden />
              Selected work
            </p>
            <p className="hidden text-[clamp(1.2rem,1.6vw,1.6rem)] font-medium tracking-[-0.03em] text-white/60 sm:block">From first idea to production.</p>
          </div>
          <p className="text-sm font-semibold tabular-nums">
            {pad(active + 1)} <span className="text-white/45">/ {pad(n)}</span>
          </p>
        </div>

        {/* step */}
        <div className="flex h-full items-center px-5 pb-12 pt-32 md:pb-0 md:pt-24 lg:pl-[25rem] lg:pr-[5.625rem]">
          <div className="grid w-full items-center gap-3 md:grid-cols-[1fr_1.35fr] md:gap-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <p className="text-grad w-fit text-sm font-semibold uppercase tracking-wide">
                  Project {pad(active + 1)}
                  {p.status && ` · ${p.status}`}
                </p>
                <h3 className="mt-2 text-[2.5rem] md:mt-4 md:text-[clamp(3rem,6.4vw,6.8rem)] font-semibold leading-[0.95] tracking-[-0.055em]">{short(p.title)}</h3>
                <p className="mt-3 text-[clamp(1rem,1.3vw,1.25rem)] font-medium text-white/80">{p.subtitle}</p>
                <p className="mt-3 line-clamp-3 md:mt-5 md:line-clamp-4 max-w-[40rem] text-[clamp(1rem,1.25vw,1.2rem)] leading-relaxed text-white/55">{p.description}</p>
                <div className="mt-4 flex flex-wrap gap-2 md:mt-7 md:gap-2.5">
                  {[p.org, ...p.tech.slice(0, 3)].map((t) => (
                    <span key={t} className="rounded-full border border-white/20 px-3 py-1.5 text-[0.8125rem] font-medium text-white/80 md:px-4 md:py-2 md:text-sm">
                      {t}
                    </span>
                  ))}
                </div>
                <button onClick={() => openChat(`Tell me about ${p.title}: what it does and how it was built.`)} className={`${btnGhost} mt-4 !py-2.5 !text-sm md:mt-8`}>
                  Ask my AI about {short(p.title)} <Tail />
                </button>
              </motion.div>
            </AnimatePresence>

            {/* above the text on phones, beside it on wider screens */}
            <div className="relative order-first h-[30svh] w-full md:order-none md:aspect-[5/4] md:h-auto">
              <ProjectModels title={p.title} />
            </div>
          </div>
        </div>

        {/* progress dots, small screens */}
        <div className="absolute bottom-8 left-5 flex gap-1.5 lg:hidden">
          {projects.map((x, i) => (
            <span key={x.title} className={`h-1.5 rounded-full transition-all ${i === active ? "bg-grad w-6" : "w-1.5 bg-white/25"}`} />
          ))}
        </div>
        </div>
      </div>
    </section>
  )
}
