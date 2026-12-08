"use client"

import { AnimatePresence, motion } from "framer-motion"
import { Plus, Sparkles } from "lucide-react"
import { useEffect, useState, type MouseEvent } from "react"
import { projects } from "@/lib/profile"
import { openChat } from "./ChatWidget"
import DecodeText from "./DecodeText"
import Hologram, { HOLOGRAM_FOR } from "./Hologram"

export default function Projects() {
  const [open, setOpen] = useState<number | null>(0)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const onOpen = (e: Event) => {
      const i = (e as CustomEvent<number>).detail
      setOpen(i)
      setTimeout(() => document.getElementById(`project-${i}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80)
    }
    window.addEventListener("open-project", onOpen)
    return () => window.removeEventListener("open-project", onOpen)
  }, [])

  const spotlight = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`)
  }

  return (
    <ul className="border-t border-white/[0.08]">
      {projects.map((p, i) => {
        const isOpen = open === i
        return (
          <li
            key={p.title}
            id={`project-${i}`}
            onMouseMove={spotlight}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover((h) => (h === i ? null : h))}
            className="group relative border-b border-white/[0.08]"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(520px circle at var(--mx, 50%) var(--my, 50%), rgba(255,31,31,0.06), transparent 45%)",
              }}
            />
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="relative grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-4 py-7 text-left sm:grid-cols-[4rem_1fr_auto_auto] sm:gap-6"
            >
              <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
              <span
                aria-hidden
                className={`pointer-events-none absolute right-[11.5rem] top-1/2 hidden -translate-y-1/2 transition-opacity duration-500 lg:block ${
                  hover === i || isOpen ? "opacity-100" : "opacity-0"
                }`}
              >
                <Hologram kind={HOLOGRAM_FOR[p.title]} active={hover === i || isOpen} />
              </span>
              <span>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-serif text-3xl leading-none transition-colors group-hover:text-accent sm:text-[2.6rem]">
                    <DecodeText text={p.title} replayOnHover duration={550} />
                  </span>
                  {p.ai && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                      <Sparkles size={10} /> AI
                    </span>
                  )}
                  {p.status && <span className="chip !py-0.5 !text-[10px] uppercase tracking-wider">{p.status}</span>}
                </span>
                <span className="mt-2 block text-sm text-muted">{p.subtitle}</span>
              </span>
              <span className="hidden text-right font-mono text-xs text-muted sm:block">
                {p.org}
                <br />
                {p.year}
              </span>
              <span
                className={`grid h-10 w-10 place-items-center rounded-full border border-white/15 transition-all duration-300 ${
                  isOpen ? "rotate-45 border-accent bg-accent text-ink-950" : "group-hover:border-white/40"
                }`}
              >
                <Plus size={16} />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="relative grid gap-8 pb-10 sm:grid-cols-[4rem_1fr_1fr] sm:gap-6">
                    <span className="hidden sm:block" />
                    <div className="space-y-5">
                      <p className="text-[15px] leading-relaxed text-bone/80">{p.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {p.tech.map((t) => (
                          <span key={t} className="chip">
                            {t}
                          </span>
                        ))}
                      </div>
                      <button
                        onClick={() => openChat(`Tell me more about ${p.title}`)}
                        className="inline-flex items-center gap-2 font-mono text-xs text-accent hover:underline"
                      >
                        <Sparkles size={12} /> Ask the AI about {p.title}
                      </button>
                    </div>
                    <div>
                      <p className="label mb-3">Highlights</p>
                      <ul className="space-y-2.5">
                        {p.features.map((f) => (
                          <li key={f} className="flex gap-3 text-sm text-bone/75">
                            <span className="mt-2 h-px w-3 shrink-0 bg-accent" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        )
      })}
    </ul>
  )
}
