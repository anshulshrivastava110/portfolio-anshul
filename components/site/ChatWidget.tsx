"use client"

import { AnimatePresence, motion } from "framer-motion"
import { ArrowUp, Mic, Volume2, VolumeX, X } from "lucide-react"
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { offlineAnswer } from "@/lib/offlineAnswers"
import AiOrb, { type OrbState } from "./AiOrb"

// Minimal typing for the browser speech-recognition API (Chrome/Edge/Safari).
type Recognition = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start: () => void
  stop: () => void
}
const getRecognition = (): (new () => Recognition) | null => {
  if (typeof window === "undefined") return null
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

// Turn the assistant's markdown into plain sentences for text-to-speech.
const forSpeech = (md: string) =>
  md
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/\n+/g, ". ")

type Msg = { role: "user" | "assistant"; content: string }

const SUGGESTIONS = [
  "What has Anshul built with AI?",
  "Tell me about Vestigia",
  "What's his tech stack?",
  "How can I contact him?",
]

export const OPEN_CHAT_EVENT = "open-chat"

export function openChat(question?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: question }))
}

// Minimal, safe markdown: **bold**, [links](https://…) and "- " bullets.
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+|mailto:[^)\s]+|\/[^)\s]*)\)/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1]) out.push(<strong key={i++} className="font-semibold text-bone">{m[1]}</strong>)
    else
      out.push(
        <a key={i++} href={m[3]} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2">
          {m[2]}
        </a>,
      )
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  let list: string[] = []
  const flush = (key: number) => {
    if (!list.length) return
    blocks.push(
      <ul key={`l${key}`} className="my-1 space-y-1">
        {list.map((li, j) => (
          <li key={j} className="flex gap-2">
            <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-accent" />
            <span>{inline(li)}</span>
          </li>
        ))}
      </ul>,
    )
    list = []
  }
  text.split("\n").forEach((line, idx) => {
    const bullet = line.match(/^\s*[-*•]\s+(.*)/)
    if (bullet) {
      list.push(bullet[1])
      return
    }
    flush(idx)
    if (line.trim()) blocks.push(<p key={idx}>{inline(line)}</p>)
  })
  flush(-1)
  return <div className="space-y-2">{blocks}</div>
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [offline, setOffline] = useState(false)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [voiceOut, setVoiceOut] = useState(false)
  const [canListen, setCanListen] = useState(false)
  const [canSpeak, setCanSpeak] = useState(false)
  const recRef = useRef<Recognition | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    setCanListen(!!getRecognition())
    setCanSpeak(typeof window !== "undefined" && "speechSynthesis" in window)
  }, [])

  const stopVoice = () => {
    recRef.current?.stop()
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel()
    setSpeaking(false)
  }

  useEffect(() => {
    if (!open) stopVoice()
  }, [open])

  const speak = (text: string) => {
    if (!("speechSynthesis" in window) || !text.trim()) return
    const synth = window.speechSynthesis
    synth.cancel()
    const u = new SpeechSynthesisUtterance(forSpeech(text))
    const voices = synth.getVoices()
    u.voice =
      voices.find((v) => v.lang === "en-IN") ?? voices.find((v) => v.lang.startsWith("en-GB")) ?? voices.find((v) => v.lang.startsWith("en")) ?? null
    u.rate = 1.03
    u.onstart = () => setSpeaking(true)
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    synth.speak(u)
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [messages])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 250)
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  const replyRef = useRef("")
  const append = (text: string) => {
    replyRef.current += text
    setMessages((prev) => {
      const next = [...prev]
      const last = next[next.length - 1]
      next[next.length - 1] = { ...last, content: last.content + text }
      return next
    })
  }

  const typeOut = async (text: string) => {
    const parts = text.match(/\S+\s*/g) ?? [text]
    for (const p of parts) {
      append(p)
      await new Promise((r) => setTimeout(r, 18))
    }
  }

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim()
      if (!text || busy) return
      const history: Msg[] = [...messages, { role: "user", content: text }]
      setMessages([...history, { role: "assistant", content: "" }])
      setInput("")
      setBusy(true)
      replyRef.current = ""
      if ("speechSynthesis" in window) window.speechSynthesis.cancel()

      try {
        if (offline) throw new Error("offline")
        abortRef.current = new AbortController()
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
          signal: abortRef.current.signal,
        })
        if (res.status === 429) {
          await typeOut(await res.text())
          return
        }
        if (!res.ok || !res.body) throw new Error(`status ${res.status}`)
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let got = false
        for (;;) {
          const { value, done } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          if (chunk) {
            got = true
            append(chunk)
          }
        }
        if (!got) throw new Error("empty")
      } catch (err) {
        if ((err as Error).name === "AbortError") return
        setOffline(true)
        replyRef.current = ""
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = { role: "assistant", content: "" }
          return next
        })
        await typeOut(offlineAnswer(text))
      } finally {
        setBusy(false)
        abortRef.current = null
        if (voiceOut) speak(replyRef.current)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [busy, messages, offline, voiceOut],
  )

  const toggleListen = () => {
    const SR = getRecognition()
    if (!SR) return
    if (listening) {
      recRef.current?.stop()
      return
    }
    window.speechSynthesis?.cancel()
    const rec = new SR()
    rec.lang = "en-IN"
    rec.interimResults = true
    rec.continuous = false
    let finalText = ""
    rec.onresult = (e) => {
      let interim = ""
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) finalText += r[0].transcript
        else interim += r[0].transcript
      }
      setInput((finalText + interim).trim())
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => {
      setListening(false)
      recRef.current = null
      if (finalText.trim()) {
        setVoiceOut(true)
        sendRef.current(finalText)
      }
    }
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  const sendRef = useRef(send)
  sendRef.current = send

  const orbState: OrbState = listening ? "listening" : busy ? "thinking" : speaking ? "speaking" : "idle"

  useEffect(() => {
    const handler = (e: Event) => {
      setOpen(true)
      const q = (e as CustomEvent<string | undefined>).detail
      if (q) setTimeout(() => send(q), 300)
    }
    window.addEventListener(OPEN_CHAT_EVENT, handler)
    return () => window.removeEventListener(OPEN_CHAT_EVENT, handler)
  }, [send])

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ delay: 0.2 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full border border-white/10 bg-ink-850/90 p-2 sm:pr-5 text-sm text-bone shadow-2xl shadow-black/50 transition-colors hover:border-accent/60 sm:bottom-8 sm:right-8"
            aria-label="Open AI assistant"
          >
            <AiOrb size={38} />
            <span className="hidden font-medium sm:inline">Ask my AI</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            role="dialog"
            aria-label="AI assistant"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            data-lenis-prevent
            className="fixed inset-x-3 bottom-3 z-50 flex h-[min(620px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink-900/95 shadow-2xl shadow-black/60 text-bone backdrop-blur-xl sm:inset-x-auto sm:bottom-8 sm:right-8 sm:w-[400px]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <div className="flex items-center gap-3">
                <AiOrb size={40} state={orbState} />
                <div>
                  <p className="text-sm font-semibold">Anshul&apos;s AI assistant</p>
                  <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
                    <span className={`h-1.5 w-1.5 rounded-full ${offline ? "bg-amber-400" : "bg-accent"}`} />
                    {listening
                      ? "listening…"
                      : speaking
                        ? "speaking…"
                        : busy
                          ? "thinking…"
                          : offline
                            ? "offline mode"
                            : "online · answers from his profile"}
                  </p>
                </div>
              </div>
              <div className="flex items-center">
              {canSpeak && (
                <button
                  onClick={() => {
                    if (voiceOut) window.speechSynthesis.cancel()
                    setVoiceOut((v) => !v)
                  }}
                  className={`rounded-full p-2 transition-colors hover:bg-white/5 ${voiceOut ? "text-accent" : "text-muted hover:text-bone"}`}
                  aria-label={voiceOut ? "Turn voice replies off" : "Turn voice replies on"}
                  title={voiceOut ? "Voice replies on" : "Voice replies off"}
                >
                  {voiceOut ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-muted transition-colors hover:bg-white/5 hover:text-bone"
                aria-label="Close assistant"
              >
                <X size={18} />
              </button>
              </div>
            </div>

            <div ref={scrollRef} className="chat-scroll flex-1 space-y-4 overflow-y-auto px-5 py-5 text-[14px] leading-relaxed">
              {messages.length === 0 && (
                <div className="space-y-5">
                  <div className="text-bone/85">
                    <p>
                      Hi! I&apos;m an AI trained on Anshul&apos;s work. Ask me about his projects, experience or skills.
                    </p>
                  </div>
                  <div className="flex flex-col items-start gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className="rounded-full border border-white/10 px-3.5 py-1.5 text-left text-[13px] text-bone/80 transition-colors hover:border-accent/60 hover:text-bone"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="flex justify-end">
                    <p className="max-w-[85%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-ink-950">{m.content}</p>
                  </div>
                ) : (
                  <div key={i} className="max-w-[92%] text-bone/85">
                    {m.content ? (
                      <Fragment>
                        <Markdown text={m.content} />
                        {busy && i === messages.length - 1 && (
                          <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-blink bg-accent" />
                        )}
                      </Fragment>
                    ) : (
                      <span className="flex gap-1 py-2" aria-label="Thinking">
                        {[0, 1, 2].map((d) => (
                          <motion.span
                            key={d}
                            className="h-1.5 w-1.5 rounded-full bg-accent"
                            animate={{ opacity: [0.2, 1, 0.2] }}
                            transition={{ duration: 1, repeat: Infinity, delay: d * 0.15 }}
                          />
                        ))}
                      </span>
                    )}
                  </div>
                ),
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                send(input)
              }}
              className="border-t border-white/[0.08] p-3"
            >
              <div className="flex items-end gap-2 rounded-xl border border-white/10 bg-ink-950/60 p-1.5 pl-3.5 focus-within:border-accent/50">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  maxLength={1000}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault()
                      send(input)
                    }
                  }}
                  placeholder={listening ? "Listening… speak now" : "Ask anything about Anshul…"}
                  className="max-h-28 flex-1 resize-none bg-transparent py-2 text-sm text-bone placeholder:text-muted focus:outline-none"
                />
                {canListen && (
                  <button
                    type="button"
                    onClick={toggleListen}
                    disabled={busy}
                    className={`grid h-9 w-9 place-items-center rounded-lg transition-colors disabled:opacity-30 ${
                      listening ? "bg-accent/20 text-accent" : "text-muted hover:bg-white/5 hover:text-bone"
                    }`}
                    aria-label={listening ? "Stop listening" : "Ask by voice"}
                    title="Ask by voice"
                  >
                    <Mic size={16} className={listening ? "animate-pulse" : ""} />
                  </button>
                )}
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  className="grid h-9 w-9 place-items-center rounded-lg bg-accent text-ink-950 transition-opacity disabled:opacity-30"
                  aria-label="Send"
                >
                  <ArrowUp size={16} />
                </button>
              </div>
              <p className="mt-2 text-center font-mono text-[10px] text-muted">AI can make mistakes. Check the résumé for details.</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
