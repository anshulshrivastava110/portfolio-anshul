"use client"

import { Sparkles } from "lucide-react"
import { openChat } from "./ChatWidget"
import { openPalette } from "./CommandPalette"

export default function RecruiterButton() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[12px]">
      <button
        onClick={() => openChat("Give me a 30-second summary of Anshul for a recruiter.")}
        className="group inline-flex items-center gap-2 text-bone/70 transition-colors hover:text-accent"
      >
        <Sparkles size={13} className="text-accent" />
        <span className="link-underline">Recruiter? Get a 30-sec AI summary</span>
      </button>
      <button onClick={openPalette} className="hidden items-center gap-2 text-muted transition-colors hover:text-bone sm:inline-flex">
        <kbd className="rounded border border-white/15 px-1.5 py-0.5 text-[10px]">Ctrl K</kbd>
        <span>command menu</span>
      </button>
    </div>
  )
}
