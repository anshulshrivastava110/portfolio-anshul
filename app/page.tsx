import { Download } from "lucide-react"
import BlurText from "@/components/ask/BlurText"
import { AskButton, ProjectLinks } from "@/components/ask/Bits"
import Contact from "@/components/ask/Contact"
import Intro from "@/components/ask/Intro"
import ProjectSteps from "@/components/ask/ProjectSteps"
import SkillRing from "@/components/ask/SkillRing"
import StackPit from "@/components/ask/StackPit"
import { Serif, Tail, btnWhite } from "@/components/ask/ui"
import HeroVisual from "@/components/site/HeroVisual"
import { certifications, education, experience, profile, publication, stats } from "@/lib/profile"

const WRAP = "mx-auto w-full max-w-[90rem] px-5 lg:px-[5.625rem]"

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section id="top" className="relative min-h-[100svh] overflow-hidden">
        <div aria-hidden className="dot-field absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_45%,#000_10%,transparent_70%)]" />
        <div aria-hidden className="absolute right-[-20%] top-[5.625rem] h-[55%] w-[80%] opacity-80 md:bottom-[18%] md:right-[6.85%] md:top-[20%] md:h-auto md:w-[32.3%]">
          <HeroVisual />
        </div>
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,#0b0a0d_25%,transparent_70%)] md:bg-[linear-gradient(90deg,#0b0a0d_30%,transparent_60%)]" />

        <div className={`${WRAP} relative flex min-h-[100svh] flex-col justify-center pb-24 pt-32`}>
          <p className="text-[0.9375rem] text-accent">AI/ML engineer · Udaipur, India</p>
          <h1 className="mt-4 text-[clamp(3.2rem,6.6vw,6.2rem)] font-medium leading-[1.02] tracking-[-0.035em]">
            Built by hand.
            <br />
            Shipped to prod.
            <br />
            <Serif className="text-[1.08em] leading-[0.9]">Sharpened by AI.</Serif>
          </h1>
          <p className="mt-8 max-w-[34rem] text-[1.0625rem] leading-relaxed text-white/60">
            I design, containerize and deploy machine learning and generative AI apps that replace spreadsheet work in real companies.
            The thinking stays human, and every output gets checked.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <AskButton />
            <a href="/#work" className={btnWhite}>
              See the work <Tail />
            </a>
          </div>
          <a
            href={profile.resume}
            download="Anshul_Shrivastava_Resume.pdf"
            className="absolute bottom-10 left-5 flex items-center gap-3 text-sm underline underline-offset-4 lg:left-[5.625rem]"
          >
            Download my résumé
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-black">
              <Download size={14} />
            </span>
          </a>
        </div>
      </section>

      {/* SKILLS: 3D ring */}
      <SkillRing />

      {/* TOOLS: physics pit */}
      <section className={`${WRAP} pt-16 lg:pt-0`}>
        <StackPit />
      </section>

      {/* STATEMENT */}
      <section className={`${WRAP} py-[22vh]`}>
        <div className="lg:mx-auto lg:w-[70%]">
          <BlurText
            className="max-w-[71.875rem] text-[clamp(2rem,4.4vw,4.1rem)] font-medium lg:max-w-[50.3rem] lg:text-[clamp(1.4rem,3.08vw,2.87rem)] leading-[1.12] tracking-[-0.03em]"
            text="I don't stop at a notebook, I bring your *ideas* into the tools people use every day. One engineer for your data, your model, your backend and your deployment."
          />
          <dl className="mt-32 grid grid-cols-2 gap-8 md:grid-cols-4 lg:mt-[5.6rem] lg:gap-6">
            {stats.map((s) => (
              <div key={s.label} className="border-t border-white/10 pt-5 lg:pt-3.5">
                <dd className="text-[clamp(2.6rem,4.5vw,4rem)] lg:text-[clamp(1.82rem,3.15vw,2.8rem)] font-medium leading-none tracking-[-0.04em]">{s.value}</dd>
                <dt className="mt-2 text-sm text-white/55 lg:mt-1.5 lg:text-[0.75rem]">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* WORK: pinned steps */}
      <ProjectSteps />

      {/* EXPERIENCE: two screens on desktop, roles first and then studies */}
      <section id="experience" className="relative overflow-hidden py-24 lg:py-0">
        <div className="lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pt-16">
          <div className="relative">
            <p aria-hidden className="pointer-events-none absolute inset-x-0 top-0 select-none whitespace-nowrap text-center font-serif text-[11vw] italic leading-none text-white/[0.1]">
              Experience
            </p>
            <div className={`${WRAP} relative grid gap-16 md:grid-cols-2`}>
              {experience.map((e, i) => (
                <div key={e.company} className={i % 2 ? "md:mt-28 md:text-right" : "md:mt-28"}>
                  <p className="font-serif text-[clamp(2.7rem,4.3vw,4.1rem)] italic leading-none">{e.company}</p>
                  <p className="mt-3 text-[1.1875rem] font-semibold">
                    {e.role} &amp; <Serif className="text-[1.4rem]">{e.period}</Serif>
                  </p>
                  <p className="mt-1 text-base text-white/45">{e.location}</p>
                  <ul className={`mt-5 max-w-[34rem] space-y-2.5 text-[1.0625rem] leading-normal text-white/60 ${i % 2 ? "md:ml-auto" : ""}`}>
                    {e.points.slice(0, 4).map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div id="education" className="mt-20 lg:mt-0 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pb-20 lg:pt-16">
          <div className="relative">
            <p aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden select-none whitespace-nowrap text-center font-serif text-[11vw] italic leading-none text-white/[0.16] lg:block">
              Qualifications
            </p>
            {/* cards drawn a little smaller on desktop */}
            <div className="lg:mx-auto lg:w-[88%] lg:[zoom:0.88]">
              <div className={`${WRAP} relative grid gap-5 md:grid-cols-3 lg:pt-[12.8rem]`}>
                <div className="rounded-[1.5rem] border border-white/10 bg-card p-7 lg:min-h-[26rem] lg:p-9">
                  <p className="text-[0.8125rem] font-medium text-accent lg:text-base">Education</p>
                  <ul className="mt-5 space-y-4 lg:mt-8 lg:space-y-6">
                    {education.map((ed) => (
                      <li key={ed.title}>
                        <p className="text-[1.0625rem] font-semibold leading-snug lg:text-[1.3125rem]">{ed.title}</p>
                        <p className="mt-0.5 text-sm text-white/50 lg:mt-1.5 lg:text-[0.9375rem]">
                          {ed.place} · {ed.period}
                          {ed.detail && ` · ${ed.detail}`}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-[1.5rem] border border-white/10 bg-card p-7 lg:min-h-[26rem] lg:p-9">
                  <p className="text-[0.8125rem] font-medium text-violet-400 lg:text-base">Research</p>
                  <p className="mt-5 text-[1.0625rem] font-semibold leading-snug lg:mt-8 lg:text-[1.5rem]">{publication.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/50 lg:mt-4 lg:text-[1.0625rem]">{publication.detail}</p>
                </div>
                <div className="rounded-[1.5rem] border border-white/10 bg-card p-7 lg:min-h-[26rem] lg:p-9">
                  <p className="text-[0.8125rem] font-medium text-pink lg:text-base">Certifications</p>
                  <ul className="mt-5 space-y-3 lg:mt-8 lg:space-y-6">
                    {certifications.map((c) => (
                      <li key={c} className="text-[1.0625rem] font-semibold leading-snug lg:border-t lg:border-white/10 lg:pt-6 lg:text-[1.3125rem] lg:first:border-0 lg:first:pt-0">
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className={`${WRAP} scroll-mt-24 pb-32 lg:flex lg:min-h-[100svh] lg:scroll-mt-0 lg:flex-col lg:justify-start lg:pb-16 lg:pt-[5.1rem]`}>
        <h2 className="mb-12 text-[clamp(3rem,5.6vw,5.2rem)] lg:mb-6 lg:text-[clamp(2rem,3.4vw,3.2rem)] font-medium leading-[0.98] tracking-[-0.035em]">
          Let&apos;s talk.
          <br />
          <Serif className="text-[1.1em]">Your way.</Serif>
        </h2>
        <Contact />
      </section>

      {/* FOOTER */}
      <footer className="relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_120%,rgba(255,106,43,0.18),transparent_60%)]">
        <div className={`${WRAP} border-t border-white/10 pt-24 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pt-16`}>
          <div className="grid gap-14 lg:grid-cols-[2.6fr_1fr_1fr] lg:gap-10">
            <div>
              <h2 className="text-[clamp(2.8rem,5vw,4.6rem)] lg:text-[clamp(2.2rem,3.7vw,3.5rem)] font-medium leading-[1] tracking-[-0.035em]">
                Have a manual process?
                <br />
                <Serif className="text-[1.1em]">I&apos;ll automate it.</Serif>
              </h2>
              <p className="mt-6 lg:mt-5 max-w-[30rem] text-[1.0625rem] leading-relaxed text-white/60">
                AI/ML engineer based in {profile.location}. LLM agents, RAG and ML systems, deployed on AWS.
              </p>
              <div className="mt-8 lg:mt-6">
                <AskButton />
              </div>
            </div>
            <div>
              <p className="text-sm text-white/45 lg:pt-3">Site</p>
              <ul className="mt-4 space-y-2.5 text-[1.0625rem] font-semibold">
                {[
                  ["work", "Work"],
                  ["skills", "Skills"],
                  ["experience", "Experience"],
                  ["contact", "Contact"],
                ].map(([id, l]) => (
                  <li key={id}>
                    <a href={`/#${id}`} className="hover:text-accent">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm text-white/45 lg:pt-3">Elsewhere</p>
              <ul className="mt-4 space-y-2.5 text-[1.0625rem] font-semibold">
                <li>
                  <a href={`mailto:${profile.email}`} className="hover:text-accent">
                    Email
                  </a>
                </li>
                <li>
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href={profile.github} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                    GitHub
                  </a>
                </li>
                <li>
                  <a href={profile.resume} download="Anshul_Shrivastava_Resume.pdf" className="hover:text-accent">
                    Résumé
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-20 grid gap-4 border-t border-white/10 pt-8 md:grid-cols-[12rem_1fr] md:items-baseline lg:mt-14 lg:pt-7">
            <p className="text-sm text-white/45">Projects</p>
            <ProjectLinks />
          </div>

        </div>

        {/* about spread with the name over the portrait */}
        <div className="mt-20 lg:mt-0">
          <Intro />
        </div>

        <div className={WRAP}>
          <div className="flex flex-wrap items-center justify-between gap-4 py-6 text-sm text-white/45 sm:pr-48">
            <p>
              © {new Date().getFullYear()} {profile.name}
            </p>
            <a href="/#top" className="hover:text-white">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}
