"use client"

import { ArrowRight, Sparkles } from "lucide-react"
import { useEffect, useState } from "react"
import { openChat } from "./ChatWidget"

const PROMPTS = [
  "What has Anshul built with LLMs?",
  "How does Vestigia use Gemini?",
  "Which cloud tools does he use?",
  "Is he open to opportunities?",
]

export default function HeroPrompt() {
  const [text, setText] = useState("")
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    const full = PROMPTS[idx]
    let i = 0
    let deleting = false
    let timer: ReturnType<typeof setTimeout>
    const step = () => {
      if (!deleting) {
        i++
        setText(full.slice(0, i))
        if (i === full.length) {
          deleting = true
          timer = setTimeout(step, 2200)
          return
        }
        timer = setTimeout(step, 45)
      } else {
        i--
        setText(full.slice(0, i))
        if (i === 0) {
          setIdx((n) => (n + 1) % PROMPTS.length)
          return
        }
        timer = setTimeout(step, 22)
      }
    }
    timer = setTimeout(step, 400)
    return () => clearTimeout(timer)
  }, [idx])

  return (
    <button
      onClick={() => openChat(text.length > 8 ? PROMPTS[idx] : undefined)}
      className="group flex w-full max-w-xl items-center gap-3 rounded-2xl border border-white/10 bg-ink-900/70 p-2 pl-4 text-left backdrop-blur-md transition-all duration-300 hover:border-accent/60 hover:shadow-[0_0_40px_-10px_rgba(200,245,60,0.35)]"
      aria-label="Ask my AI assistant"
    >
      <Sparkles size={16} className="shrink-0 text-accent" />
      <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-bone/80">
        {text}
        <span className="ml-0.5 inline-block h-4 w-[7px] translate-y-[3px] animate-blink bg-accent" />
      </span>
      <span className="flex shrink-0 items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-ink-950 transition-colors group-hover:bg-white">
        Ask my AI <ArrowRight size={14} />
      </span>
    </button>
  )
}
