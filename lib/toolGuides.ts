// How each tool in the stack works, written from the official docs. The stack
// section shows it and the offline assistant answers from it.
import { projects } from "./profile"

type Guide = {
  match: RegExp // how a visitor might name the tool
  what: string
  steps: [string, string, string] // in → processing → out
  use: string
  note?: string // where Anshul used it, when no project lists it
}

export const GUIDES: Record<string, Guide> = {
  Python: {
    match: /\bpython\b/i,
    what: "A high-level, interpreted programming language that runs without a separate compile step.",
    steps: ["Write a script, or type commands into the interactive shell.", "The interpreter runs the code directly, using built-in and installed libraries.", "You get results: files processed, data analysed, an app or API running."],
    use: "Automation, data work, machine learning and backends.",
  },
  LangChain: {
    match: /\blang ?chain\b/i,
    what: "A framework for building LLM apps and agents, with one interface across model providers.",
    steps: ["Pick a model, give it tools (plain Python functions) and a system prompt.", "The agent runs the model in a loop and calls your tools when it needs them.", "It returns the conversation messages, ending with the final answer."],
    use: "Agents that look things up or take actions, and apps that may switch model providers.",
  },
  "Claude API": {
    match: /\b(claude|anthropic)\b/i,
    what: "Anthropic's API: send a conversation to a Claude model and get its next message back.",
    steps: ["Send the model name, a token limit and the messages so far.", "Claude generates a reply, and can ask your code to run a tool along the way.", "You receive content blocks, a stop reason and the token usage."],
    use: "Chat assistants, tool-using agents and turning documents into structured data.",
  },
  "Gemini API": {
    match: /\bgemini\b/i,
    what: "Google's API for its Gemini models, which read text, images, audio, video and documents.",
    steps: ["Create an API key, then send a model name and your input: text, photos, PDFs or audio.", "Gemini reads all the parts together and works through the task.", "The answer comes back whole or streamed piece by piece, and can be asked for as JSON."],
    use: "Reading site photos or PDFs next to a question, and chat assistants.",
  },
  "OpenAI API": {
    match: /\b(open ?ai|gpt)\b/i,
    what: "OpenAI's API for generating text, code or JSON from a prompt.",
    steps: ["Send a model name and an input, with optional instructions for behaviour.", "The model processes the prompt.", "The response holds the output; the SDK can join its text for you."],
    use: "Chatbots, writing tools and JSON generation with Structured Outputs.",
    note: "Used for AI apps at Linux World",
  },
  TensorFlow: {
    match: /\btensor ?flow\b/i,
    what: "An end-to-end machine learning platform built around multi-dimensional arrays called tensors.",
    steps: ["Turn your data into tensors.", "Run it through the model on CPU or GPU, using gradients to update the weights.", "Get predictions and a trained model that can be saved and served."],
    use: "Training neural networks and deploying them to servers or phones.",
    note: "Part of my machine learning toolkit",
  },
  "Scikit-learn": {
    match: /\b(sci-?kit([- ]learn)?|sklearn)\b/i,
    what: "A Python library for classical machine learning, from preprocessing to evaluation.",
    steps: ["Arrange data as rows of samples and columns of features, plus the targets.", "Call fit() so the estimator learns the patterns.", "Call predict() on new data and score() to measure how good it is."],
    use: "Classification such as spam or fraud, and price or demand prediction.",
    note: "Part of my machine learning toolkit",
  },
  AWS: {
    match: /\b(aws|ec2|amazon)\b/i,
    what: "Amazon's cloud. Its EC2 service gives you virtual servers on demand.",
    steps: ["Choose an OS image, a server size and the firewall rules.", "Launch it, and AWS sets up the virtual server.", "Reach your running app over the network and add servers as traffic grows."],
    use: "Hosting websites, APIs and containers.",
  },
  Docker: {
    match: /\bdocker\b/i,
    what: "A tool that packs an app with everything it needs, so it runs the same on any machine.",
    steps: ["Build or pull an image: code, runtime and system files in read-only layers.", "docker run starts it as a container, an isolated process sharing the host's kernel.", "The app runs the same on a laptop, a CI job or a server."],
    use: "Consistent development setups and shipping apps to servers.",
  },
  Kubernetes: {
    match: /\b(kubernetes|k8s)\b/i,
    what: "An open-source platform that runs and manages containers across many machines.",
    steps: ["Describe the state you want, for example three copies of an app.", "Controllers compare that with reality and fix any difference.", "Containers stay running: crashed ones are replaced, traffic is balanced."],
    use: "Self-healing deployments, rolling updates and scaling.",
  },
  FastAPI: {
    match: /\bfast ?api\b/i,
    what: "A Python framework for building APIs from ordinary type hints.",
    steps: ["Write a function, mark it with a route and type its inputs.", "FastAPI checks and converts each incoming request, rejecting bad input clearly.", "Your return value is sent as JSON, and interactive docs appear at /docs."],
    use: "Backends for web and mobile apps, and serving ML models.",
  },
  "Next.js": {
    match: /\bnext\.?js\b/i,
    what: "A React framework for building full-stack web apps.",
    steps: ["Write React components and routes as files in the app folder.", "Next.js builds them, rendering on the server or in the browser as needed.", "Visitors get pages, and your route handlers answer API requests."],
    use: "Websites, dashboards and full-stack products. This portfolio runs on it.",
  },
}

// projects that list the tool ("Gemini API" also matches "Gemini 2.5 Flash")
export const usedIn = (name: string) => {
  const key = name.replace(/ API$/, "")
  return projects.filter((p) => p.tech.some((t) => t === key || t.startsWith(`${key} `))).map((p) => (p.title === "Agentic AI Automation Platform" ? "Agentic AI" : p.title))
}

export const usageLine = (name: string) => {
  const used = usedIn(name)
  return used.length ? `Used in ${used.join(" · ")}` : (GUIDES[name]?.note ?? "Part of my everyday toolkit")
}

// offline assistant: answer about the tools named in the question
export function toolAnswer(question: string): string | null {
  const named = Object.keys(GUIDES).filter((name) => GUIDES[name].match.test(question))
  if (!named.length) return null
  const where = (name: string) => {
    const used = usedIn(name)
    if (used.length) return `Anshul used it in ${used.join(", ")}.`
    return GUIDES[name].note?.startsWith("Used") ? `Anshul used it for AI apps at Linux World.` : `It is part of Anshul's toolkit.`
  }
  if (named.length > 1) return named.map((name) => `**${name}**: ${GUIDES[name].what} ${where(name)}`).join("\n\n")
  const g = GUIDES[named[0]]
  return `**${named[0]}**: ${g.what}\n\nHow it works:\n${g.steps.map((s) => `- ${s}`).join("\n")}\n\nCommon uses: ${g.use}\n\n${where(named[0])}`
}
