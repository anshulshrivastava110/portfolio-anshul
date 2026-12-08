import { ArrowUpRight } from "lucide-react"

const base =
  "inline-flex items-center gap-3 rounded-lg px-5 py-3 text-[0.9375rem] font-semibold transition-transform duration-300 hover:-translate-y-0.5"

export const btnGrad = `${base} bg-grad text-white shadow-[0_10px_34px_-0.5rem_rgba(255,90,60,0.65)]`
export const btnWhite = `${base} bg-white text-black`
export const btnGhost = `${base} border border-white/20 text-white hover:border-white/50`

// The "label | ↗" tail every button carries.
export function Tail() {
  return (
    <>
      <span className="h-4 w-px bg-current opacity-30" aria-hidden />
      <ArrowUpRight size={16} aria-hidden />
    </>
  )
}

export function Serif({ children, grad = true, className = "" }: { children: React.ReactNode; grad?: boolean; className?: string }) {
  return <em className={`font-serif font-normal italic tracking-normal ${grad ? "text-grad pr-[0.08em]" : ""} ${className}`}>{children}</em>
}
