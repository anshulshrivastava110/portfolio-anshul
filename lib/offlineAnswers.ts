import { certifications, education, experience, profile, projects, publication, skills } from "./profile"
import { toolAnswer } from "./toolGuides"

// Used when the live AI endpoint is unavailable (no API key, rate limit,
// static hosting). Matches keywords and answers from the same profile data.
export function offlineAnswer(question: string): string {
  const q = question.toLowerCase()
  const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  // Words must start at a word boundary, so "ai" doesn't match "detail".
  const has = (...words: string[]) => words.some((w) => new RegExp(`\\b${esc(w)}`).test(q))
  const word = (...words: string[]) => words.some((w) => new RegExp(`\\b${esc(w)}\\b`).test(q))

  const project = projects.find((p) => q.includes(p.title.toLowerCase().split(" ")[0]))
  if (project) {
    return `**${project.title}** (${project.subtitle}, ${project.org}, ${project.year}). ${project.description}\n\nBuilt with ${project.tech.join(", ")}.`
  }

  const tool = toolAnswer(question)
  if (tool) return tool

  if (has("contact", "email", "mail", "reach", "hire", "linkedin", "github", "phone", "number")) {
    return `You can email Anshul at **${profile.email}**, or find him on [LinkedIn](${profile.linkedin}) and [GitHub](${profile.github}). His résumé is available to download on this page.`
  }
  if (has("resume", "résumé", "cv")) {
    return `Use the **Résumé** button at the top of the page to download Anshul's latest résumé (PDF).`
  }
  if (has("project", "built", "build", "work on", "portfolio", "kaam", "banaya")) {
    return `Anshul has built ${projects.length} products:\n${projects.map((p) => `- **${p.title}**: ${p.subtitle}`).join("\n")}\n\nAsk about any of them for details.`
  }
  if (has("experience", "intern", "job", "company", "work", "iraj", "linux world")) {
    return experience
      .map((e) => `**${e.role}**, ${e.company} (${e.period}): ${e.points[0]}`)
      .join("\n\n")
  }
  if (has("skill", "stack", "tech", "language", "tools", "know")) {
    return Object.entries(skills)
      .map(([k, v]) => `- **${k}**: ${v.join(", ")}`)
      .join("\n")
  }
  if (has("ai", "ml", "machine learning", "llm", "genai", "gemini", "langchain", "claude")) {
    const ai = projects.filter((p) => p.ai)
    return `Anshul's AI work includes:\n${ai.map((p) => `- **${p.title}**: ${p.subtitle}`).join("\n")}\n\nHe works with ${skills["Generative AI"].join(", ")}.`
  }
  if (has("education", "college", "degree", "cgpa", "study", "university", "btech", "b.tech")) {
    const e = education[0]
    return `Anshul is pursuing a **${e.title}** at ${e.place} (${e.period}), with a **${e.detail}**.`
  }
  if (has("paper", "publication", "research", "publish")) {
    return `Anshul published a paper on **${publication.title.toLowerCase()}**. ${publication.detail}`
  }
  if (has("certif", "workshop")) {
    return certifications.map((c) => `- ${c}`).join("\n")
  }
  if (word("hi", "hello", "hey", "namaste", "hii")) {
    return `Hi! I can tell you about Anshul's projects, experience, skills or how to contact him. What would you like to know?`
  }
  if (has("who", "about", "introduce", "kaun")) {
    return profile.summary
  }
  return `I don't have a detailed answer for that right now. You can ask about Anshul's projects, experience, skills or education, or email him at **${profile.email}**.`
}
