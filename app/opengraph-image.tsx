import { ImageResponse } from "next/og"

export const alt = "Anshul Shrivastava · AI/ML Engineer"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const runtime = "edge"

const ACCENT = "#ff1f1f"

// Google Fonts serves TTF (which the image renderer needs) to clients that
// don't advertise WOFF2 support. If the fetch fails, fall back to the default font.
async function loadFont(family: string, axes: string): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=${family}:${axes}`).then((r) => r.text())
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
    if (!url) return null
    return await fetch(url).then((r) => r.arrayBuffer())
  } catch {
    return null
  }
}

// Deterministic "particle sphere" so every build renders the same image.
function particles() {
  const dots: { x: number; y: number; r: number; o: number; lime: boolean }[] = []
  const n = 520
  const golden = Math.PI * (3 - Math.sqrt(5))
  const tilt = 0.35
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const rr = Math.sqrt(1 - y * y)
    const th = golden * i
    const x = Math.cos(th) * rr
    const z = Math.sin(th) * rr
    // tilt around the x axis
    const y2 = y * Math.cos(tilt) - z * Math.sin(tilt)
    const z2 = y * Math.sin(tilt) + z * Math.cos(tilt)
    const depth = (z2 + 1) / 2
    dots.push({
      x: 190 + x * 165,
      y: 190 + y2 * 165,
      r: 1.6 + depth * 2.4,
      o: 0.18 + depth * 0.8,
      lime: rand() > 0.62,
    })
  }
  return dots.sort((a, b) => a.o - b.o)
}

export default async function OpengraphImage() {
  const [sans, serif, mono] = await Promise.all([
    loadFont("Inter+Tight", "wght@500"),
    loadFont("Instrument+Serif", "ital@1"),
    loadFont("JetBrains+Mono", "wght@500"),
  ])
  const fonts = [
    sans && { name: "Sans", data: sans, style: "normal" as const, weight: 500 as const },
    serif && { name: "Serif", data: serif, style: "italic" as const, weight: 400 as const },
    mono && { name: "Mono", data: mono, style: "normal" as const, weight: 500 as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; style: "normal" | "italic"; weight: 400 | 500 }[]

  const dots = particles()
  const bracket = (pos: Record<string, number>, sides: Record<string, string>) => (
    <div style={{ position: "absolute", width: 22, height: 22, display: "flex", ...pos, ...sides }} />
  )
  const line = `2px solid ${ACCENT}`

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#09090a",
          color: "#ecebe6",
          fontFamily: "Sans",
          position: "relative",
        }}
      >
        {/* glow */}
        <div
          style={{
            position: "absolute",
            right: -120,
            top: 40,
            width: 700,
            height: 560,
            display: "flex",
            background: "radial-gradient(circle at center, rgba(255,31,31,0.16), rgba(9,9,10,0) 65%)",
          }}
        />

        {/* left: text */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 56px 72px", width: 700 }}>
          <div style={{ display: "flex", alignItems: "center", fontFamily: "Mono", fontSize: 18, letterSpacing: 3, color: "#8d8c86" }}>
            <div style={{ width: 10, height: 10, borderRadius: 10, background: ACCENT, marginRight: 14, display: "flex" }} />
            AI/ML ENGINEER · UDAIPUR, IN
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 112, lineHeight: 1, letterSpacing: -5 }}>Anshul</div>
            <div style={{ fontSize: 118, lineHeight: 1.05, fontFamily: "Serif", fontStyle: "italic", color: ACCENT, letterSpacing: -2 }}>
              Shrivastava
            </div>
            <div style={{ marginTop: 28, fontSize: 30, color: "#b9bab4", lineHeight: 1.35, display: "flex" }}>
              LLM-powered products, shipped to the cloud.
            </div>
          </div>

          <div style={{ display: "flex", fontFamily: "Mono", fontSize: 17, color: "#8d8c86", letterSpacing: 1 }}>
            {["LangChain", "Gemini", "Claude", "AWS", "Kubernetes"].map((t) => (
              <div
                key={t}
                style={{
                  display: "flex",
                  border: "1px solid rgba(255,255,255,0.14)",
                  borderRadius: 999,
                  padding: "8px 16px",
                  marginRight: 10,
                }}
              >
                {t}
              </div>
            ))}
          </div>
        </div>

        {/* right: particle core in a HUD frame */}
        <div style={{ position: "absolute", right: 70, top: 115, width: 400, height: 400, display: "flex" }}>
          {bracket({ left: 0, top: 0 }, { borderLeft: line, borderTop: line })}
          {bracket({ right: 0, top: 0 }, { borderRight: line, borderTop: line })}
          {bracket({ left: 0, bottom: 0 }, { borderLeft: line, borderBottom: line })}
          {bracket({ right: 0, bottom: 0 }, { borderRight: line, borderBottom: line })}
          <div style={{ position: "absolute", left: 10, top: 10, width: 380, height: 380, display: "flex" }}>
            <div
              style={{
                position: "absolute",
                left: -10,
                top: 120,
                width: 400,
                height: 140,
                borderRadius: 400,
                border: "1px solid rgba(255,31,31,0.25)",
                display: "flex",
              }}
            />
            {dots.map((d, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: d.x - d.r,
                  top: d.y - d.r,
                  width: d.r * 2,
                  height: d.r * 2,
                  borderRadius: d.r * 2,
                  background: d.lime ? ACCENT : "#d7d8d2",
                  opacity: d.o,
                  display: "flex",
                }}
              />
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              bottom: -38,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "space-between",
              fontFamily: "Mono",
              fontSize: 14,
              letterSpacing: 2,
              color: "#8d8c86",
            }}
          >
            <span>MODEL · NEURAL CORE</span>
            <span style={{ color: ACCENT }}>● ONLINE</span>
          </div>
        </div>

        {/* bottom accent line */}
        <div style={{ position: "absolute", left: 0, bottom: 0, width: 1200, height: 4, background: ACCENT, display: "flex" }} />
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  )
}
