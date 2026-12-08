"use client"

export type OrbState = "idle" | "thinking" | "listening" | "speaking"

// A living orb for the AI assistant: a slowly morphing lime blob that spins
// faster while thinking, pulses while speaking, and glows while listening.
export default function AiOrb({ size = 36, state = "idle" }: { size?: number; state?: OrbState }) {
  const speed = state === "thinking" ? "1.2s" : state === "idle" ? "6s" : "2.4s"
  return (
    <span
      aria-hidden
      className="relative inline-grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <span
        className={`absolute inset-0 rounded-full bg-accent/40 blur-md transition-opacity duration-500 ${
          state === "idle" ? "opacity-40" : "opacity-100"
        } ${state === "listening" ? "animate-ping" : ""}`}
      />
      <span
        className="absolute inset-[6%] animate-orb-morph"
        style={{
          background: "conic-gradient(from 0deg, #ff1f1f, #eaffb8, #7fa81f, #ff1f1f)",
          animationDuration: `${state === "thinking" ? 2 : 7}s`,
        }}
      >
        <span className="absolute inset-0 animate-spin rounded-[inherit]" style={{ animationDuration: speed }} />
      </span>
      <span
        className={`absolute inset-[22%] rounded-full bg-ink-950/85 ${state === "speaking" ? "animate-orb-pulse" : ""}`}
      />
      <span className={`absolute inset-[40%] rounded-full bg-accent ${state === "speaking" || state === "thinking" ? "animate-orb-pulse" : ""}`} />
    </span>
  )
}
