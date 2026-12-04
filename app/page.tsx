import { ArrowRight, ArrowUpRight, Download, Github, Linkedin, Mail } from "lucide-react"
import type { ReactNode } from "react"
import AskAIButton from "@/components/site/AskAIButton"
import ContactTerminal from "@/components/site/ContactTerminal"
import DecodeText from "@/components/site/DecodeText"
import HeroPrompt from "@/components/site/HeroPrompt"
import HeroVisual from "@/components/site/HeroVisual"
import Magnetic from "@/components/site/Magnetic"
import NeuralField from "@/components/site/NeuralField"
import Projects from "@/components/site/Projects"
import RecruiterButton from "@/components/site/RecruiterButton"
import Reveal from "@/components/site/Reveal"
import { certifications, education, experience, profile, publication, skills, stats } from "@/lib/profile"

function SectionHead({ index, label, title }: { index: string; label: string; title: ReactNode }) {
  return (
    <Reveal className="mb-14 grid gap-6 md:grid-cols-[12rem_1fr]">
      <p className="label pt-3">
        <span className="text-accent">{index}</span> / <DecodeText text={label.toUpperCase()} />
      </p>
      <h2 className="max-w-3xl text-4xl font-medium leading-[1.05] tracking-tight sm:text-5xl">{title}</h2>
    </Reveal>
  )
}

const ticker = Object.values(skills).flat()

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section id="top" className="relative flex min-h-[100svh] flex-col overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
        <div className="pointer-events-none absolute -right-40 top-1/4 h-[36rem] w-[36rem] rounded-full bg-accent/[0.06] blur-[140px]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950 to-transparent" />

        <div className="container-x relative grid flex-1 items-center gap-6 pb-6 pt-24 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-28">
          <div className="order-2 min-w-0 lg:order-1">
            <Reveal>
              <p className="label mb-7 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                {profile.currently}
              </p>
            </Reveal>

            <h1 className="text-[clamp(3rem,7.4vw,6.8rem)] font-medium leading-[0.9] tracking-[-0.045em]">
              <DecodeText text="Anshul" afterBoot duration={800} />
              <br />
              <span className="font-serif font-normal italic tracking-[-0.02em] text-accent">
                <DecodeText text="Shrivastava" afterBoot delay={250} duration={1100} />
              </span>
            </h1>

            <Reveal delay={0.16}>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-bone/70">
                AI/ML Engineer. I build <span className="text-bone">LLM-powered products</span> that replace manual,
                spreadsheet-driven work, and ship them on <span className="text-bone">AWS, Docker and Kubernetes</span>.
              </p>
            </Reveal>

            <Reveal delay={0.24} className="mt-9 space-y-6">
              <HeroPrompt />
              <div className="flex flex-wrap items-center gap-3">
                <Magnetic>
                  <a href="#contact" className="btn-primary !px-6 !py-3">
                    Let&apos;s work together <ArrowRight size={15} />
                  </a>
                </Magnetic>
                <Magnetic>
                  <a href={profile.resume} download="Anshul_Shrivastava_Resume.pdf" className="btn-ghost !px-6 !py-3">
                    <Download size={15} /> Résumé
                  </a>
                </Magnetic>
              </div>
              <RecruiterButton />
            </Reveal>
          </div>

          <Reveal delay={0.1} className="order-1 mx-auto w-full min-w-0 max-w-[19rem] sm:max-w-[26rem] lg:order-2 lg:max-w-[36rem]">
            <HeroVisual />
          </Reveal>
        </div>

        <div className="container-x relative pb-8">
          <dl className="grid grid-cols-2 border-t border-white/[0.08] sm:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={0.3 + i * 0.06} className="border-white/[0.08] py-5 sm:border-l sm:pl-6 sm:first:border-l-0 sm:first:pl-0">
                <dt className="label">{s.label}</dt>
                <dd className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">{s.value}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* TICKER */}
      <div className="relative overflow-hidden border-y border-white/[0.08] py-4" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-mono text-sm text-muted">
          {[...ticker, ...ticker].map((t, i) => (
            <span key={i} className="flex items-center gap-10">
              {t}
              <span className="text-accent">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ABOUT */}
      <section id="about" className="container-x scroll-mt-20 py-28 sm:py-36">
        <SectionHead
          index="01"
          label="About"
          title={
            <>
              Where <span className="font-serif italic text-accent">AI</span> meets real operations.
            </>
          }
        />
        <div className="grid gap-10 md:grid-cols-[12rem_1fr]">
          <span className="hidden md:block" />
          <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
            <Reveal className="space-y-5 text-lg leading-relaxed text-bone/75">
              {profile.about.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </Reveal>
            <Reveal delay={0.1}>
              <div className="rounded-2xl border border-white/[0.08] bg-ink-900 p-6">
                <p className="label mb-4">Quick facts</p>
                <dl className="space-y-4 text-sm">
                  {[
                    ["Based in", profile.location],
                    ["Focus", "Generative AI, ML, MLOps"],
                    ["Education", "B.Tech CSE, CGPA 8.67"],
                    ["Research", "1 published paper"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 border-b border-white/[0.06] pb-3 last:border-0 last:pb-0">
                      <dt className="text-muted">{k}</dt>
                      <dd className="text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" className="container-x scroll-mt-20 py-28 sm:py-36">
        <SectionHead
          index="02"
          label="Experience"
          title={
            <>
              Shipping AI inside <span className="font-serif italic text-accent">real companies.</span>
            </>
          }
        />
        <div className="border-t border-white/[0.08]">
          {experience.map((e) => (
            <Reveal key={e.company} className="grid gap-6 border-b border-white/[0.08] py-12 md:grid-cols-[12rem_1fr]">
              <div className="space-y-2">
                <p className="font-mono text-xs text-muted">{e.period}</p>
                {e.current && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Current
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-2xl font-medium tracking-tight sm:text-3xl">{e.role}</h3>
                <p className="mt-1 text-muted">
                  {e.company}
                  {e.team && ` · ${e.team}`} · {e.location}
                </p>
                <ul className="mt-6 grid gap-3 lg:grid-cols-2 lg:gap-x-10">
                  {e.points.map((pt) => (
                    <li key={pt} className="flex gap-3 text-[15px] leading-relaxed text-bone/75">
                      <span className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* WORK */}
      <section id="work" className="container-x scroll-mt-20 py-28 sm:py-36">
        <SectionHead
          index="03"
          label="Selected work"
          title={
            <>
              Products in use, <span className="font-serif italic text-accent">not just demos.</span>
            </>
          }
        />
        <Reveal>
          <Projects />
        </Reveal>
      </section>

      {/* SKILLS */}
      <section id="skills" className="container-x scroll-mt-20 py-28 sm:py-36">
        <SectionHead
          index="04"
          label="Skills"
          title={
            <>
              From the model <span className="font-serif italic text-accent">to the cluster.</span>
            </>
          }
        />
        <div className="grid border-l border-t border-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(skills).map(([group, items], i) => (
            <Reveal
              key={group}
              delay={i * 0.05}
              className="group border-b border-r border-white/[0.08] p-7 transition-colors duration-500 hover:bg-white/[0.02]"
            >
              <div className="mb-6 flex items-baseline justify-between">
                <h3 className="text-lg font-medium">{group}</h3>
                <span className="font-mono text-xs text-muted transition-colors group-hover:text-accent">
                  {String(items.length).padStart(2, "0")}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {items.map((s) => (
                  <span key={s} className="chip transition-colors group-hover:border-white/20">
                    {s}
                  </span>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* EDUCATION & RESEARCH */}
      <section id="education" className="container-x scroll-mt-20 py-28 sm:py-36">
        <SectionHead
          index="05"
          label="Education & research"
          title={
            <>
              Learning by <span className="font-serif italic text-accent">building and writing.</span>
            </>
          }
        />
        <div className="grid gap-10 md:grid-cols-[12rem_1fr]">
          <span className="hidden md:block" />
          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal className="rounded-2xl border border-white/[0.08] bg-ink-900 p-7">
              <p className="label mb-6">Education</p>
              <ol className="space-y-6">
                {education.map((e) => (
                  <li key={e.title} className="grid grid-cols-[1fr_auto] gap-4">
                    <div>
                      <p className="font-medium">{e.title}</p>
                      <p className="mt-1 text-sm text-muted">{e.place}</p>
                      {e.detail && <p className="mt-2 font-mono text-xs text-accent">{e.detail}</p>}
                    </div>
                    <p className="font-mono text-xs text-muted">{e.period}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
            <div className="grid gap-6">
              <Reveal delay={0.08} className="rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/[0.07] to-transparent p-7">
                <p className="label mb-4 !text-accent">Publication</p>
                <p className="font-serif text-2xl leading-snug">{publication.title}</p>
                <p className="mt-3 text-sm text-bone/70">{publication.detail}</p>
              </Reveal>
              <Reveal delay={0.14} className="rounded-2xl border border-white/[0.08] bg-ink-900 p-7">
                <p className="label mb-4">Certifications</p>
                <ul className="space-y-3">
                  {certifications.map((c) => (
                    <li key={c} className="flex gap-3 text-sm text-bone/80">
                      <span className="mt-2 h-px w-3 shrink-0 bg-accent" />
                      {c}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="relative scroll-mt-20 overflow-hidden border-t border-white/[0.08]">
        <NeuralField />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink-950 via-ink-950/60 to-ink-950" />
        <div className="container-x relative grid items-center gap-14 py-28 sm:py-36 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Reveal>
              <p className="label mb-8">
                <span className="text-accent">06</span> / <DecodeText text="CONTACT" />
              </p>
              <h2 className="text-[clamp(2.4rem,5.2vw,4.6rem)] font-medium leading-[0.95] tracking-[-0.04em]">
                Have a problem AI could solve?{" "}
                <span className="font-serif font-normal italic text-accent">Let&apos;s talk.</span>
              </h2>
              <p className="mt-6 max-w-md text-bone/65">
                Hiring for an AI/ML role, or have a workflow that should run itself? Send a message, I read every one.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-10 flex flex-wrap gap-3">
              <Magnetic>
                <a href={`mailto:${profile.email}`} className="btn-primary !px-6 !py-3">
                  <Mail size={15} /> Email me
                </a>
              </Magnetic>
              <Magnetic>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-6 !py-3">
                  <Linkedin size={15} /> LinkedIn <ArrowUpRight size={14} />
                </a>
              </Magnetic>
              <Magnetic>
                <a href={profile.github} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-6 !py-3">
                  <Github size={15} /> GitHub <ArrowUpRight size={14} />
                </a>
              </Magnetic>
              <Magnetic>
                <a href={profile.resume} download="Anshul_Shrivastava_Resume.pdf" className="btn-ghost !px-6 !py-3">
                  <Download size={15} /> Résumé
                </a>
              </Magnetic>
            </Reveal>
            <Reveal delay={0.16} className="mt-6">
              <AskAIButton />
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <ContactTerminal />
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-white/[0.08]">
        <div className="container-x flex flex-col gap-2 py-8 font-mono text-xs text-muted sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {profile.name}</p>
          <p>{profile.location}</p>
        </div>
      </footer>
    </>
  )
}
