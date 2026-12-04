// Single source of truth for the portfolio. The page renders from it and the
// AI assistant answers from it, so the two never disagree.

export const profile = {
  name: "Anshul Shrivastava",
  role: "AI/ML Engineer",
  location: "Udaipur, Rajasthan, India",
  email: "anshulshrivastava.cse@gmail.com",
  github: "https://github.com/anshulshrivastava110",
  linkedin: "https://www.linkedin.com/in/anshul-shrivastava-039030359",
  resume: "/resume.pdf",
  currently: "AI/ML Engineer Intern at Iraj Evolution",
  summary:
    "AI/ML Engineer who designs, containerizes and deploys Machine Learning and Generative AI applications. I build end-to-end AI products with Python, LangChain, AWS, Docker and Kubernetes, and use them to replace manual, spreadsheet-driven work inside real companies.",
  about: [
    "I'm a Computer Science & Engineering student at Geetanjali Institute of Technical Studies, Udaipur (CGPA 8.67), and I work as an AI/ML Engineer Intern in the PID Department at Iraj Evolution.",
    "My work sits where AI meets operations. I take processes that live in WhatsApp threads, paper registers and Excel sheets and turn them into systems people rely on, with LLMs doing the reading, extraction and analysis, and solid engineering around them: role-based access, audit trails, automated email and containerized deployments.",
  ],
}

export const stats = [
  { value: "7", label: "Products built" },
  { value: "30+", label: "Apps deployed on AWS" },
  { value: "40%", label: "Manual work cut" },
  { value: "8.67", label: "CGPA" },
]

export const experience = [
  {
    role: "AI/ML Engineer Intern",
    team: "PID Department",
    company: "Iraj Evolution",
    location: "Udaipur, Rajasthan",
    period: "Sept 2026 – Present",
    current: true,
    points: [
      "Engineered Specula, a project management platform with timesheets, an L4-level tree structure, attendance tracking and an automated email system.",
      "Designed Vestigia, an AI-powered 360° interior construction monitoring platform that scores site photos against each project's activity plan.",
      "Built DPR, an automated platform that sends top management a daily report on each site's work progress.",
      "Building a Dispatch Management System for domestic and international (container) dispatch, currently in progress.",
      "Developed Concierge, logistics management software used by managers, currently in testing.",
      "Built Parcel Desk, which replaced the paper parcel register with photo-based intake and a live dashboard.",
    ],
  },
  {
    role: "AI/ML & Cloud Computing Intern",
    team: "",
    company: "Linux World Pvt. Ltd.",
    location: "Jaipur, Rajasthan",
    period: "June 2025 – Aug 2025",
    current: false,
    points: [
      "Delivered and presented an AI Automation Platform that cut manual tasks by 40% using AI, cloud computing and DevOps automation.",
      "Deployed 30+ containerized applications on AWS EC2 using Docker and Kubernetes within a two-month delivery cycle.",
      "Created AI applications with LangChain, OpenAI API and Gemini API; worked through 200+ hands-on assignments on Linux, Jenkins and CI/CD pipelines.",
    ],
  },
]

export type Project = {
  title: string
  subtitle: string
  org: string
  year: string
  status: string
  description: string
  features: string[]
  tech: string[]
  ai?: boolean
}

export const projects: Project[] = [
  {
    title: "Vestigia",
    subtitle: "AI interior construction monitoring",
    org: "Iraj Evolution",
    year: "2026",
    status: "POC",
    ai: true,
    description:
      "A 360° interior construction progress platform. Site photos go to Gemini, which scores each room's completion against the project's activity plan. Results feed floor heatmaps and delay-aware executive dashboards.",
    features: [
      "Floor → Unit → Room hierarchy as the single source of truth",
      "Multimodal AI analysis of site photos against an Excel/CSV activity plan",
      "Change detection per room: progress, stalled, rework",
      "Floor heatmaps and activity-based executive dashboards with delay flags",
    ],
    tech: ["React", "Vite", "Three.js", "FastAPI", "Gemini 2.5 Flash", "SQL Server", "GCS"],
  },
  {
    title: "DPR",
    subtitle: "LLM-powered daily progress reports",
    org: "Iraj Evolution",
    year: "2026",
    status: "",
    ai: true,
    description:
      "Site teams upload daily progress reports as PDFs, photos or Excel files. An LLM turns each one into structured data, and top management gets a live site-status dashboard and a daily report on the day's work.",
    features: [
      "LLM extraction from PDF, image and Excel DPRs, Hindi/Hinglish translated to English",
      "Append-only data model with undo and same-date conflict resolution",
      "SHA-256 fingerprints skip files that were already processed",
      "Fuzzy site matching and automatic issue tracking",
    ],
    tech: ["Node.js", "Express", "Claude API", "SQLite", "Docker", "Render"],
  },
  {
    title: "Specula",
    subtitle: "Project management platform",
    org: "Iraj Evolution",
    year: "2026",
    status: "",
    description:
      "Company-wide project management with an L4-level project tree, timesheets, attendance and automated email, plus real-time messaging, meetings, budgets and approval workflows.",
    features: [
      "L4-level project and task tree",
      "Timesheets and attendance tracking",
      "Automated emails and scheduled jobs",
      "Real-time messaging with @mentions",
      "Date-change approvals, meetings, budget and travel tracking",
    ],
    tech: ["React", "Vite", "Node.js", "Express", "SQL Server", "Socket.IO", "Nodemailer", "JWT"],
  },
  {
    title: "Concierge",
    subtitle: "Movement & logistics management",
    org: "Iraj Evolution",
    year: "2026",
    status: "In testing",
    description:
      "Logistics software for managers covering guest movements, drivers, vehicles, site visits and office operations, with role-checked APIs and pluggable integrations.",
    features: [
      "Role-based screens for managers, concierge staff and drivers",
      "One backend that runs on Node + PostgreSQL and on Google Apps Script",
      "Adapters for flight data, WhatsApp, email, SMS and GPS",
      "Full audit trail and automated tests",
    ],
    tech: ["Node.js", "Express", "PostgreSQL", "Apps Script", "Docker", "Vitest"],
  },
  {
    title: "Dispatch",
    subtitle: "Domestic & international dispatch system",
    org: "Iraj Evolution",
    year: "2026",
    status: "In progress",
    description:
      "A unified dispatch dashboard that replaces WhatsApp threads and Excel sheets with stage-gated, timestamped workflows for trucks and containers. I wrote the PRD and built the prototype; the full system is in progress.",
    features: [
      "Server-generated, immutable timestamps and an audit log",
      "Stage gating, with an email at every stage",
      "72-hour notice check and 24-hour container turnaround alerts",
      "Separate domestic and international views",
    ],
    tech: ["HTML", "JavaScript", "RBAC", "Email automation"],
  },
  {
    title: "Parcel Desk",
    subtitle: "Parcel intake & tracking",
    org: "Iraj Evolution",
    year: "2026",
    status: "",
    description:
      "Replaces the paper parcel register. Logistics staff photograph and log each parcel from their phone; admins track everything on a live dashboard.",
    features: [
      "Mobile camera capture with automatic reference numbers",
      "Live admin dashboard with search and filters",
      "Evening digest email and team management",
      "Soft deletes with an audit trail, rate-limited logins",
    ],
    tech: ["Next.js 15", "TypeScript", "Prisma", "SQL Server", "Tailwind CSS", "JWT"],
  },
  {
    title: "Agentic AI Automation Platform",
    subtitle: "AI-driven workflow automation",
    org: "Linux World",
    year: "2025",
    status: "",
    ai: true,
    description:
      "Automates Linux, AWS EC2, Kubernetes, browser and messaging workflows, with context-aware AI assistants that execute tasks. Cut manual work by 40%.",
    features: [
      "Automated Linux, EC2, Kubernetes and messaging tasks",
      "Context-aware assistants built with Gemini and LangChain",
      "ML prediction modules",
      "One dashboard for all workflows",
    ],
    tech: ["Python", "Streamlit", "Gemini API", "LangChain", "AWS", "Docker", "Kubernetes"],
  },
]

export const skills: Record<string, string[]> = {
  "Generative AI": ["LangChain", "Gemini API", "OpenAI API", "Claude API", "Prompt Engineering", "NLP"],
  "Machine Learning": ["Scikit-learn", "TensorFlow", "Data Preprocessing", "Feature Engineering", "Model Evaluation"],
  "Data Science": ["Pandas", "NumPy", "Matplotlib", "Streamlit", "Data Analysis"],
  "Cloud & DevOps": ["AWS EC2", "Docker", "Kubernetes", "Jenkins", "Linux", "CI/CD", "MLOps"],
  Languages: ["Python", "C++", "Java", "SQL", "TypeScript"],
  "Web & Data": ["React", "Next.js", "Node.js", "FastAPI", "SQL Server", "PostgreSQL"],
}

export const education = [
  {
    title: "B.Tech, Computer Science & Engineering",
    place: "Geetanjali Institute of Technical Studies, Udaipur",
    period: "2023 – 2027 (expected)",
    detail: "CGPA 8.67 / 10",
  },
  {
    title: "Higher Secondary (12th)",
    place: "Alok Senior Secondary School, Udaipur",
    period: "2023",
    detail: "",
  },
  {
    title: "Secondary (10th)",
    place: "Alok Senior Secondary School, Udaipur",
    period: "2021",
    detail: "",
  },
]

export const publication = {
  title: "Smart commerce platform architectures using LangChain-based agent workflows",
  detail: "Showed a 25% improvement in operational efficiency.",
}

export const certifications = [
  "Research-Based Summer Industrial Internship",
  "AWS Cloud with Artificial Intelligence (AI) Workshop",
]

// Plain-text version of everything above, for the AI assistant's system prompt.
export function profileAsText(): string {
  const lines: string[] = []
  lines.push(`Name: ${profile.name}`)
  lines.push(`Role: ${profile.role}. Currently: ${profile.currently}.`)
  lines.push(`Location: ${profile.location}`)
  lines.push(`Email: ${profile.email}`)
  lines.push(`GitHub: ${profile.github}`)
  lines.push(`LinkedIn: ${profile.linkedin}`)
  lines.push(`Resume: downloadable on this site at ${profile.resume}`)
  lines.push("", `Summary: ${profile.summary}`, "", ...profile.about)
  lines.push("", "EXPERIENCE")
  for (const e of experience) {
    lines.push(`- ${e.role}${e.team ? `, ${e.team}` : ""} at ${e.company}, ${e.location} (${e.period})`)
    for (const p of e.points) lines.push(`  * ${p}`)
  }
  lines.push("", "PROJECTS")
  for (const p of projects) {
    lines.push(`- ${p.title}: ${p.subtitle} (${p.org}, ${p.year}${p.status ? `, ${p.status}` : ""})`)
    lines.push(`  ${p.description}`)
    for (const f of p.features) lines.push(`  * ${f}`)
    lines.push(`  Tech: ${p.tech.join(", ")}`)
  }
  lines.push("", "SKILLS")
  for (const [k, v] of Object.entries(skills)) lines.push(`- ${k}: ${v.join(", ")}`)
  lines.push("", "EDUCATION")
  for (const e of education) lines.push(`- ${e.title}, ${e.place}, ${e.period}${e.detail ? `, ${e.detail}` : ""}`)
  lines.push("", `PUBLICATION: ${publication.title}. ${publication.detail}`)
  lines.push("", `CERTIFICATIONS: ${certifications.join("; ")}`)
  return lines.join("\n")
}
