"use client"

import { AnimatePresence, motion } from "framer-motion"
import { Menu, X } from "lucide-react"
import { useEffect, useState } from "react"
import { profile } from "@/lib/profile"
import { openPalette } from "./CommandPalette"

const links = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState("")
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id === "top" ? "" : e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    )
    ;["top", ...links.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => {
      window.removeEventListener("scroll", onScroll)
      io.disconnect()
    }
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? "border-b border-white/[0.06] bg-ink-950/75 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav className="container-x flex h-16 items-center justify-between">
        <a href="#top" className="group flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-md border border-white/15 font-mono text-xs transition-colors group-hover:border-accent group-hover:text-accent">
            AS
          </span>
          <span className="hidden text-sm font-medium sm:block">{profile.name}</span>
        </a>

        <ul className="hidden items-center gap-0.5 lg:flex">
          {links.map((l, i) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                  active === l.id ? "text-bone" : "text-muted hover:text-bone"
                }`}
              >
                <span className={`mr-1 font-mono text-[10px] ${active === l.id ? "text-accent" : "text-muted/60"}`}>
                  0{i + 1}
                </span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            onClick={openPalette}
            className="hidden items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-white/30 hover:text-bone xl:inline-flex"
            aria-label="Open command menu"
          >
            <span className="rounded border border-white/15 px-1 text-[10px]">Ctrl K</span> Search
          </button>
          <a href={profile.resume} download="Anshul_Shrivastava_Resume.pdf" className="btn-ghost hidden !py-1.5 sm:inline-flex">
            Résumé
          </a>
          <a href="#contact" className="btn-primary hidden !py-1.5 sm:inline-flex">
            Let&apos;s talk
          </a>
          <button className="rounded-full p-2 lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="container-x overflow-hidden border-t border-white/[0.06] bg-ink-950/95 lg:hidden"
          >
            {links.map((l, i) => (
              <li key={l.id}>
                <a href={`#${l.id}`} onClick={() => setOpen(false)} className="flex items-baseline gap-3 py-3 text-lg">
                  <span className="font-mono text-xs text-accent">0{i + 1}</span>
                  {l.label}
                </a>
              </li>
            ))}
            <li className="py-3">
              <a href={profile.resume} download="Anshul_Shrivastava_Resume.pdf" className="btn-primary">
                Download résumé
              </a>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  )
}
