"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useState } from "react"
import { openChat } from "@/components/site/ChatWidget"
import { Tail, btnGrad } from "./ui"

const LINKS = [
  { id: "work", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? "border-b border-white/10 bg-black/95" : ""}`}>
      <div className="mx-auto flex h-[4.75rem] max-w-[90rem] items-center justify-between px-5 lg:px-[5.625rem]">
        <a href="/#top" className="text-[2rem] font-extrabold leading-none tracking-[-0.05em]">
          anshul<span className="text-accent">.</span>
        </a>
        <nav className="hidden gap-[5.625rem] text-[1.0625rem] font-semibold md:flex">
          {LINKS.map((l) => (
            <a key={l.id} href={`/#${l.id}`} className="transition-colors hover:text-accent">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <button onClick={() => openChat()} className={`${btnGrad} !px-4 !py-2.5 !text-sm`}>
            Ask my AI <Tail />
          </button>
          <button onClick={() => setOpen((v) => !v)} aria-expanded={open} className="text-sm font-semibold md:hidden">
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden md:hidden"
          >
            <div className="flex flex-col gap-1 px-5 pb-6">
              {[...LINKS, { id: "contact", label: "Contact" }].map((l) => (
                <a key={l.id} href={`/#${l.id}`} onClick={() => setOpen(false)} className="py-2 text-3xl font-semibold tracking-tight">
                  {l.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
