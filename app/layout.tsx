import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter_Tight, Instrument_Serif, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import Nav from "@/components/site/Nav"
import Cursor from "@/components/site/Cursor"
import ChatWidget from "@/components/site/ChatWidget"
import BootIntro from "@/components/site/BootIntro"
import CommandPalette from "@/components/site/CommandPalette"
import Hud from "@/components/site/Hud"

// Runs before first paint: skip the boot intro on repeat visits in a session
// and for reduced-motion users.
const bootScript = `try{if(sessionStorage.getItem("booted")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("booted")}catch(e){}`

const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-sans", display: "swap" })
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" })

export const metadata: Metadata = {
  title: "Anshul Shrivastava · AI/ML Engineer",
  description:
    "AI/ML Engineer building LLM-powered products and deploying them on AWS, Docker and Kubernetes. Projects, experience and an AI assistant you can ask about my work.",
  keywords: [
    "Anshul Shrivastava",
    "AI/ML Engineer",
    "Machine Learning",
    "Generative AI",
    "LangChain",
    "Gemini API",
    "Claude API",
    "Python",
    "AWS",
    "Docker",
    "Kubernetes",
    "MLOps",
  ],
  authors: [{ name: "Anshul Shrivastava" }],
  openGraph: {
    title: "Anshul Shrivastava · AI/ML Engineer",
    description: "LLM-powered products, shipped to the cloud.",
    type: "website",
  },
}

export const viewport: Viewport = {
  themeColor: "#09090a",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{`.boot-intro{display:none!important}`}</style>
        </noscript>
      </head>
      <body className="grain overflow-x-hidden">
        <BootIntro />
        <Hud />
        <Cursor />
        <Nav />
        <main>{children}</main>
        <ChatWidget />
        <CommandPalette />
      </body>
    </html>
  )
}
