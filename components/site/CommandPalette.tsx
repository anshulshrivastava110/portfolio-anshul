"use client"

import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowRight,
  Briefcase,
  Copy,
  Download,
  FolderGit2,
  GraduationCap,
  Github,
  Linkedin,
  Mail,
  Search,
  Sparkles,
  Terminal,
  User,
  Wrench,
  type LucideIcon,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { profile, projects } from "@/lib/profile"
import { openChat } from "./ChatWidget"
import { runMatrix } from "./MatrixRain"

export const OPEN_PALETTE_EVENT = "open-palette"
export const openPalette = () => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))

type Item = { id: string; group: string; label: string; hint?: string; icon: LucideIcon; run: () => void }

const go = (id: string) => {
  const el = document.getElementById(id)
  if (el && window.__lenis) window.__lenis.scrollTo(id === "top" ? 0 : el, { duration: 1.2 })
  else if (el) el.scrollIntoView({ behavior: "smooth" })
  else window.location.href = `/#${id}` // not on the home page
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState("")
  const [sel, setSel] = useState(0)
  const [toast, setToast] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  const items: Item[] = useMemo(
    () => [
      { id: "ask", group: "AI", label: "Ask my AI assistant", icon: Sparkles, run: () => openChat() },
      {
        id: "summary",
        group: "AI",
        label: "Get a 30-second recruiter summary",
        icon: Sparkles,
        run: () => openChat("Give me a 30-second summary of Anshul for a recruiter."),
      },
      { id: "about", group: "Go to", label: "About", icon: User, run: () => go("about") },
      { id: "experience", group: "Go to", label: "Experience", icon: Briefcase, run: () => go("experience") },
      { id: "work", group: "Go to", label: "Selected work", icon: FolderGit2, run: () => go("work") },
      { id: "skills", group: "Go to", label: "Skills", icon: Wrench, run: () => go("skills") },
      { id: "education", group: "Go to", label: "Education & research", icon: GraduationCap, run: () => go("education") },
      { id: "contact", group: "Go to", label: "Contact", icon: Mail, run: () => go("contact") },
      {
        id: "resume",
        group: "Actions",
        label: "Download résumé",
        hint: "PDF",
        icon: Download,
        run: () => {
          const a = document.createElement("a")
          a.href = profile.resume
          a.download = "Anshul_Shrivastava_Resume.pdf"
          a.click()
        },
      },
      {
        id: "copy",
        group: "Actions",
        label: "Copy email address",
        hint: profile.email,
        icon: Copy,
        run: () => {
          navigator.clipboard?.writeText(profile.email).then(
            () => setToast("Email copied"),
            () => (window.location.href = `mailto:${profile.email}`),
          )
        },
      },
      { id: "mail", group: "Actions", label: "Send an email", icon: Mail, run: () => (window.location.href = `mailto:${profile.email}`) },
      ...projects.map((p, i) => ({
        id: `p${i}`,
        group: "Projects",
        label: p.title,
        hint: p.subtitle,
        icon: FolderGit2,
        run: () => window.dispatchEvent(new CustomEvent("open-project", { detail: i })),
      })),
      { id: "li", group: "Links", label: "Open LinkedIn", icon: Linkedin, run: () => window.open(profile.linkedin, "_blank", "noopener") },
      { id: "gh", group: "Links", label: "Open GitHub", icon: Github, run: () => window.open(profile.github, "_blank", "noopener") },
    ],
    [],
  )

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    const secret = "sudo hire anshul"
    if (s.length >= 4 && (secret.startsWith(s) || s.startsWith("sudo")))
      return [{ id: "sudo", group: "Terminal", label: secret, hint: "root access", icon: Terminal, run: runMatrix }]
    const matched = s ? items.filter((i) => `${i.group} ${i.label} ${i.hint ?? ""}`.toLowerCase().includes(s)) : items
    if (s)
      matched.push({
        id: "askq",
        group: "AI",
        label: `Ask AI: “${q.trim()}”`,
        icon: Sparkles,
        run: () => openChat(q.trim()),
      })
    return matched
  }, [q, items])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((o) => !o)
      } else if (e.key === "Escape") setOpen(false)
    }
    const onOpen = () => setOpen(true)
    window.addEventListener("keydown", onKey)
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen)
    }
  }, [])

  useEffect(() => {
    if (open) {
      setQ("")
      setSel(0)
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  useEffect(() => setSel(0), [q])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(""), 1800)
    return () => clearTimeout(t)
  }, [toast])

  const choose = (item: Item | undefined) => {
    if (!item) return
    setOpen(false)
    setTimeout(item.run, 120)
  }

  let lastGroup = ""

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            data-lenis-prevent
            className="fixed inset-0 z-[90] flex items-start justify-center bg-black/75 px-4 pt-[14vh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-label="Command menu"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-ink-900/95 shadow-2xl shadow-black/70 text-bone"
            >
              <div className="flex items-center gap-3 border-b border-white/[0.08] px-4">
                <Search size={16} className="text-muted" />
                <input
                  ref={inputRef}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault()
                      setSel((s) => Math.min(results.length - 1, s + 1))
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault()
                      setSel((s) => Math.max(0, s - 1))
                    } else if (e.key === "Enter") {
                      e.preventDefault()
                      choose(results[sel])
                    }
                  }}
                  placeholder="Type a command or ask anything…"
                  className="h-14 flex-1 bg-transparent text-[15px] text-bone placeholder:text-muted focus:outline-none"
                />
                <kbd className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-muted">ESC</kbd>
              </div>
              <ul className="chat-scroll max-h-[50vh] overflow-y-auto p-2">
                {results.map((item, i) => {
                  const header = item.group !== lastGroup ? item.group : ""
                  lastGroup = item.group
                  const Icon = item.icon
                  return (
                    <li key={item.id}>
                      {header && <p className="label px-3 pb-1.5 pt-3 !text-[10px]">{header}</p>}
                      <button
                        onMouseEnter={() => setSel(i)}
                        onClick={() => choose(item)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                          sel === i ? "bg-white/[0.06] text-bone" : "text-bone/75"
                        }`}
                      >
                        <Icon size={15} className={sel === i ? "text-accent" : "text-muted"} />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.hint && <span className="hidden truncate font-mono text-[11px] text-muted sm:block">{item.hint}</span>}
                        {sel === i && <ArrowRight size={14} className="text-accent" />}
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div className="flex items-center gap-4 border-t border-white/[0.08] px-4 py-2.5 font-mono text-[10px] text-muted">
                <span>↑↓ navigate</span>
                <span>↵ select</span>
                <span className="ml-auto">anshul.ai</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[95] flex justify-center">
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-ink-950"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
