"use client"

import { useEffect, useState } from "react"
import { education, experience, stats } from "@/lib/profile"

// Drop a cut-out portrait (transparent PNG) at public/me.png and it appears here.
const PHOTO = "/me.png"

const ORANGE = "#f05a2a"
const TORN =
  "polygon(0% 2%,6% 0%,14% 1.5%,22% 0%,31% 1%,40% 0%,52% 1.5%,63% 0%,74% 1%,85% 0%,94% 1.5%,100% 0%,99% 12%,100% 24%,98.5% 37%,100% 50%,99% 63%,100% 76%,98.5% 88%,100% 100%,0% 100%,1.5% 86%,0% 72%,1% 58%,0% 44%,1.5% 30%,0% 16%)"

function Side({ items, align }: { items: [string, string][]; align: "left" | "right" }) {
  return (
    <ul className={`space-y-7 ${align === "right" ? "text-right" : ""}`}>
      {items.map(([k, v]) => (
        <li key={k}>
          <p className="text-[0.875rem] uppercase tracking-[0.06em]" style={{ color: ORANGE }}>
            {k}
          </p>
          <p className="mt-2 whitespace-pre-line text-[0.9375rem] uppercase leading-snug tracking-[0.06em] text-[#111]">{v}</p>
        </li>
      ))}
    </ul>
  )
}

// A short paper-white "about me" band: the name over a portrait on torn orange
// paper, with roles on one side and study and output on the other.
export default function Intro() {
  const [photo, setPhoto] = useState(false)
  useEffect(() => {
    const img = new Image()
    img.onload = () => setPhoto(true)
    img.src = PHOTO
  }, [])

  const deployed = stats.find((s) => s.label.includes("AWS"))?.value ?? "30+"
  const products = stats.find((s) => s.label.includes("Products"))?.value ?? "7"
  const btech = education[0]

  const left: [string, string][] = experience.slice(0, 2).map((e) => [e.company, e.role.replace(" & ", " &\n")])
  const right: [string, string][] = [
    ["B.Tech CSE", `CGPA 8.67\n${btech?.period.replace(" (expected)", "") ?? ""}`],
    ["Shipped", `${products} products\n${deployed} apps on AWS`],
  ]

  return (
    <section id="about" className="relative overflow-hidden bg-[#efede8] px-5 pt-8 font-mono text-[#111] lg:h-[min(36rem,calc(100svh-9rem))] lg:min-h-[26rem] lg:px-[5.625rem] lg:pt-0">
      <h2 aria-label="Anshul" className="pointer-events-none relative z-10 select-none whitespace-nowrap text-center font-sans text-[26vw] font-extrabold leading-[0.9] tracking-[-0.06em] lg:absolute lg:inset-x-0 lg:top-6 lg:text-[min(21vw,19rem)]">
        <span className="bg-[linear-gradient(180deg,rgba(17,17,17,0.5),rgba(17,17,17,0.1))] bg-clip-text pr-[0.06em] text-transparent">anshul.</span>
      </h2>

      <div className="relative mx-auto grid max-w-[78rem] grid-cols-2 items-end gap-x-5 lg:h-full lg:grid-cols-[1fr_auto_1fr]">
        <div className="order-2 py-10 lg:order-1">
          <Side items={left} align="left" />
        </div>

        {/* portrait on torn paper */}
        <div className="relative order-1 col-span-2 mx-auto -mt-[12vw] aspect-[4/5] w-[min(70vw,22rem)] lg:order-2 lg:col-span-1 lg:mt-0 lg:w-[min(23vw,21rem)]">
          <div className="absolute inset-x-[2%] bottom-0 top-[22%] [filter:url(#paper)]" style={{ background: ORANGE, clipPath: TORN }}>
            <div className="absolute inset-0 opacity-30 mix-blend-multiply [background:radial-gradient(rgba(0,0,0,0.5)_1px,transparent_1.5px)_0_0/0.375rem_6px]" />
          </div>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={PHOTO}
              alt="Anshul Shrivastava"
              className="relative z-20 h-full w-full object-contain object-bottom [filter:grayscale(1)_contrast(1.15)_drop-shadow(0.1875rem_0_0_#fff)_drop-shadow(-0.1875rem_0_0_#fff)_drop-shadow(0_-0.1875rem_0_#fff)]"
            />
          ) : (
            <span
              aria-hidden
              className="absolute inset-x-0 bottom-[7%] z-20 select-none text-center font-display text-[clamp(8rem,13vw,12rem)] leading-[0.8] text-[#111] [mask-image:radial-gradient(circle,#000_1.6px,transparent_2.1px)] [mask-size:0.375rem_6px]"
            >
              AS
            </span>
          )}
        </div>

        <div className="order-3 py-10">
          <Side items={right} align="right" />
        </div>
      </div>

      <svg className="absolute h-0 w-0" aria-hidden>
        <filter id="paper">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="10" />
        </filter>
      </svg>
    </section>
  )
}
