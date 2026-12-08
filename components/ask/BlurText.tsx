"use client"

import { motion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion"
import { useRef } from "react"

const SPREAD = 4 // how many words are coming into focus at once; more is softer

function Word({ w, i, n, p, accent }: { w: string; i: number; n: number; p: MotionValue<number>; accent: boolean }) {
  // the windows overlap, and the last word's window ends exactly at 1
  const start = i / (n + SPREAD - 1)
  const end = (i + SPREAD) / (n + SPREAD - 1)
  const blur = useTransform(p, [start, end], [8, 0])
  const filter = useTransform(blur, (b) => `blur(${b}px)`)
  const opacity = useTransform(p, [start, end], [0.15, 1])
  return (
    <motion.span style={{ filter, opacity }} className={accent ? "font-serif italic text-grad pr-[0.08em]" : ""}>
      {w}{" "}
    </motion.span>
  )
}

// A paragraph that comes into focus word by word as it scrolls up.
// Wrap a word in *asterisks* to set it in the italic gradient.
export default function BlurText({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "end 0.6"] })
  // the spring evens out the steps of wheel scrolling
  const progress = useSpring(scrollYProgress, { stiffness: 60, damping: 22, mass: 0.5, restDelta: 0.0005 })
  const words = text.split(" ")
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} w={w.replace(/\*/g, "")} i={i} n={words.length} p={progress} accent={w.includes("*")} />
      ))}
    </p>
  )
}
