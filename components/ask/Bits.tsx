"use client"

import { openChat } from "@/components/site/ChatWidget"
import { openProject } from "@/components/duo/openProject"
import { projects } from "@/lib/profile"
import { Tail, btnGrad } from "./ui"

export function AskButton({ label = "Ask my AI", className = "" }: { label?: string; className?: string }) {
  return (
    <button onClick={() => openChat()} className={`${btnGrad} ${className}`}>
      {label} <Tail />
    </button>
  )
}

export function ProjectLinks() {
  return (
    <ul className="flex flex-wrap gap-x-7 gap-y-3">
      {projects.map((p, i) => (
        <li key={p.title}>
          <button onClick={() => openProject(i)} className="text-[0.9375rem] font-medium transition-colors hover:text-accent">
            {p.title}
          </button>
        </li>
      ))}
    </ul>
  )
}
