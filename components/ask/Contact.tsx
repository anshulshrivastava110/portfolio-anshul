"use client"

import { useState } from "react"
import { openChat } from "@/components/site/ChatWidget"
import { profile } from "@/lib/profile"
import { Tail, btnGrad, btnWhite } from "./ui"

const QUESTIONS = [
  "What is Anshul building right now?",
  "Which projects use LLMs?",
  "How does he deploy models?",
  "What did he do at Iraj Evolution?",
]

const field =
  "mt-2 w-full lg:mt-1.5 lg:py-2 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-3 text-[0.9375rem] text-white outline-none transition-colors placeholder:text-white/30 focus:border-accent/60"

// Left: ask the AI. Right: a form that opens a pre-filled email; nothing is stored.
export default function Contact() {
  const [f, setF] = useState({ name: "", email: "", company: "", message: "" })
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })

  const send = (e: React.FormEvent) => {
    e.preventDefault()
    const subject = `Hello from ${f.name || "your portfolio"}${f.company ? ` (${f.company})` : ""}`
    const body = `${f.message}\n\n${f.name}${f.email ? `\n${f.email}` : ""}`
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col rounded-[1.5rem] border border-white/10 bg-card p-6 sm:p-8 lg:p-6">
        <div className="flex items-baseline justify-between">
          <p className="text-[1.0625rem] font-semibold">Ask my AI · instant</p>
          <p className="text-sm text-white/50">Trained on my work</p>
        </div>
        <ul className="mt-8 space-y-3 lg:mt-4 lg:space-y-2.5">
          {QUESTIONS.map((q) => (
            <li key={q}>
              <button
                onClick={() => openChat(q)}
                className="flex w-full items-center justify-between rounded-xl border border-white/10 px-4 py-3.5 lg:py-2.5 text-left text-[0.9375rem] transition-colors hover:border-transparent hover:bg-grad"
              >
                {q}
                <span aria-hidden>→</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 lg:pt-4">
          <p className="max-w-[26ch] text-sm text-white/50">Or ask anything else about my projects and experience.</p>
          <button onClick={() => openChat()} className={`${btnWhite} !py-2.5 !text-sm`}>
            Open chat <Tail />
          </button>
        </div>
      </div>

      <form onSubmit={send} className="rounded-[1.5rem] border border-white/10 bg-card p-6 sm:p-8 lg:p-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:gap-3">
          <label className="text-sm text-white/80">
            Name
            <input required value={f.name} onChange={set("name")} className={field} autoComplete="name" />
          </label>
          <label className="text-sm text-white/80">
            Email
            <input type="email" value={f.email} onChange={set("email")} className={field} autoComplete="email" />
          </label>
          <label className="text-sm text-white/80 sm:col-span-2">
            Company
            <input value={f.company} onChange={set("company")} className={field} autoComplete="organization" />
          </label>
          <label className="text-sm text-white/80 sm:col-span-2">
            Message
            <textarea
              required
              value={f.message}
              onChange={set("message")}
              rows={5}
              placeholder="Tell me about the role or the project…"
              className={`${field} resize-none lg:h-[6rem]`}
            />
          </label>
        </div>
        <div className="mt-6 lg:mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="max-w-[32ch] text-xs leading-relaxed text-white/45">This opens your email app with the message ready. Nothing is stored here.</p>
          <button type="submit" className={`${btnGrad} !py-2.5 !text-sm`}>
            Send <Tail />
          </button>
        </div>
      </form>
    </div>
  )
}
