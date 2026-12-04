import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter_Tight, Instrument_Serif, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import Nav from "@/components/site/Nav"
import Cursor from "@/components/site/Cursor"
import ChatWidget from "@/components/site/ChatWidget"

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
    <html lang="en" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body className="grain overflow-x-hidden">
        <Cursor />
        <Nav />
        <main>{children}</main>
        <ChatWidget />
      </body>
    </html>
  )
}
