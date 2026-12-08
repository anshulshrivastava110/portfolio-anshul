import type React from "react"
import type { Metadata, Viewport } from "next"
import { Anton, Figtree, Instrument_Serif, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import SmoothScroll from "@/components/site/SmoothScroll"
import ChatWidget from "@/components/site/ChatWidget"
import BootIntro from "@/components/site/BootIntro"
import CommandPalette from "@/components/site/CommandPalette"
import MatrixRain from "@/components/site/MatrixRain"
import Header from "@/components/ask/Header"
import Cursor from "@/components/site/Cursor"

// Runs before first paint: skip the boot intro on repeat visits in a session
// and for reduced-motion users.
const bootScript = `try{if(sessionStorage.getItem("booted")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("booted")}catch(e){}`

const sans = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-sans", display: "swap" })
const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" })
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" })
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" })

// Absolute base URL for share images and links. Set NEXT_PUBLIC_SITE_URL if
// the site moves to a custom domain.
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "https://portfolio-anshul-mu.vercel.app"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
    description: "LLM-powered products, shipped to the cloud. Ask my AI about my work.",
    type: "website",
    url: "/",
    siteName: "Anshul Shrivastava",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anshul Shrivastava · AI/ML Engineer",
    description: "LLM-powered products, shipped to the cloud. Ask my AI about my work.",
  },
}

export const viewport: Viewport = {
  themeColor: "#0b0a0d",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{`.boot-intro{display:none!important}`}</style>
        </noscript>
      </head>
      <body className="grain overflow-x-hidden">
        <SmoothScroll />
        <BootIntro />
        <Cursor />
        <Header />
        <main className="relative z-10">{children}</main>
        <ChatWidget />
        <CommandPalette />
        <MatrixRain />
      </body>
    </html>
  )
}
