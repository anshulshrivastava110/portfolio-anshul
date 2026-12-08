import Anthropic from "@anthropic-ai/sdk"
import { profileAsText } from "@/lib/profile"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const SYSTEM_PROMPT = `You are the AI assistant on Anshul Shrivastava's portfolio website. Visitors are mostly recruiters, hiring managers and engineers who want to learn about Anshul quickly.

Answer questions about Anshul's experience, projects, skills, education and how to contact him, using only the profile below. Speak about Anshul in the third person.

How to answer:
- Keep answers short: two to five sentences, or a short bullet list when listing things. No headings.
- Use **bold** sparingly for project names or key numbers.
- If the visitor writes in Hindi or Hinglish, reply in the same style.
- If something isn't in the profile (salary, availability dates, personal life, opinions), say you don't have that detail and suggest emailing Anshul at the address below.
- Never invent projects, employers, numbers or links.
- If asked about something unrelated to Anshul, give a one-line friendly reply and steer back to what you can help with.
- When it fits, point recruiters to the résumé download or the email address.

PROFILE
${profileAsText()}`

// Simple per-IP limit so a public endpoint can't be used to run up the bill.
const WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS = 20
const hits = new Map<string, number[]>()

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > MAX_REQUESTS
}

function parseMessages(body: unknown): Anthropic.Beta.BetaMessageParam[] | null {
  if (!body || typeof body !== "object" || !Array.isArray((body as { messages?: unknown }).messages)) return null
  const raw = (body as { messages: unknown[] }).messages.slice(-12)
  const out: Anthropic.Beta.BetaMessageParam[] = []
  for (const m of raw) {
    if (!m || typeof m !== "object") return null
    const { role, content } = m as { role?: unknown; content?: unknown }
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null
    const text = content.trim().slice(0, 1500)
    if (text) out.push({ role, content: text })
  }
  while (out.length && out[0].role !== "user") out.shift()
  if (!out.length || out[out.length - 1].role !== "user") return null
  return out
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
  if (rateLimited(ip)) {
    return new Response("Too many messages. Please try again in a few minutes.", { status: 429 })
  }

  let messages: Anthropic.Beta.BetaMessageParam[] | null = null
  try {
    messages = parseMessages(await req.json())
  } catch {
    messages = null
  }
  if (!messages) return new Response("Invalid request", { status: 400 })

  // No credentials configured: the browser falls back to its offline answers.
  // (The SDK only reports missing credentials when a request is sent.)
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    return new Response("AI not configured", { status: 503 })
  }
  const client = new Anthropic()

  const stream = client.beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 2048,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low" },
    system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
    messages,
  })
  // Errors are handled below; keep them from surfacing as unhandled rejections.
  stream.done().catch(() => {})

  const encoder = new TextEncoder()
  let sentAnything = false

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            sentAnything = true
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
        const final = await stream.finalMessage()
        if (final.stop_reason === "refusal" && !sentAnything) {
          controller.enqueue(
            encoder.encode("I can't help with that one, but I'm happy to tell you about Anshul's work and skills."),
          )
        }
        controller.close()
      } catch (err) {
        if (err instanceof Anthropic.AuthenticationError) {
          console.error("Chat: Anthropic credentials missing or invalid")
        } else if (err instanceof Anthropic.RateLimitError) {
          console.error("Chat: Anthropic rate limit hit")
        } else if (err instanceof Anthropic.APIError) {
          console.error(`Chat: Anthropic API error ${err.status}:`, err.message)
        } else {
          console.error("Chat: stream failed", err)
        }
        controller.error(err)
      }
    },
    cancel() {
      stream.abort()
    },
  })

  // Wait for the first event so a missing key or API error becomes a clean
  // HTTP error the browser can fall back from, instead of a broken stream.
  try {
    await new Promise<void>((resolve, reject) => {
      stream.on("connect", () => resolve())
      stream.on("error", (e) => reject(e))
    })
  } catch {
    return new Response("AI unavailable", { status: 503 })
  }

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
