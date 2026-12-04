"use client"

import { Sparkles } from "lucide-react"
import { openChat } from "./ChatWidget"

export default function AskAIButton() {
  return (
    <button onClick={() => openChat()} className="btn-primary">
      <Sparkles size={15} /> Ask my AI
    </button>
  )
}
