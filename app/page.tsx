import type { CSSProperties } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowDown, ArrowRight, ArrowUpRight, FlaskConical, GitBranch, Wrench } from "lucide-react"
import { Embers } from "@/components/fx/embers"
import { Parallax } from "@/components/fx/parallax"
import { Reveal } from "@/components/fx/reveal"
import { Spotlight } from "@/components/fx/spotlight"
import { ProjectCard } from "@/components/projects/project-card"
import { getCategories, getFeaturedProjects, getProjectStats, summarize } from "@/lib/projects"
import { GITHUB_ORGS, HERO_ART } from "@/lib/site"

const KEYWORDS = [
  "YARA",
  "Sigma",
  "IOCs",
  "THOR",
  "Thunderstorm",
  "Aurora",
  "Forensic timelines",
  "Velociraptor",
  "Timesketch",
  "Rust",
  "Go",
  "Python",
  "LLM triage",
  "Incident response",
]

const PRINCIPLES = [
  {
    icon: Wrench,
    title: "Built from practice",
    text: "Most of these tools started as a fix for a problem we hit ourselves while deploying, operating or analysing our products.",
  },
  {
    icon: FlaskConical,
    title: "Published early",
    text: "Speed and practicality over polish. Some projects are rough around the edges, and that is on purpose.",
  },
  {
    icon: GitBranch,
    title: "Open by default",
    text: "Most of it is open source. Feedback, issues and pull requests make the tools better for everyone.",
  },
]

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties

export default function HomePage() {
  const featured = getFeaturedProjects().slice(0, 3).map(summarize)
  const categories = getCategories().filter((c) => c.name !== "Tools")
  const stats = getProjectStats()

  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden">
        <div className="absolute inset-0 -z-20">
          {/* Artwork sits on the right on large screens and melts into the background at its edges */}
          <div className="absolute inset-y-0 right-0 w-full overflow-hidden lg:w-[72%]">
            <Parallax strength={14} className="absolute -inset-[4%]">
              <div className="absolute inset-0 animate-kenburns">
                <Image
                  src={HERO_ART}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1024px) 80vw, 120vw"
                  className="object-cover object-[50%_30%] brightness-[0.62] contrast-[1.15] saturate-[1.4]"
                />
              </div>
            </Parallax>
            {/* Edge fades in the page colour; same result as a mask on this solid background, without an
                animated layer under a mask (which flickers in Safari) */}
            <div className="absolute inset-y-0 left-0 hidden w-[38%] bg-gradient-to-r from-[var(--color-background-deep)] to-transparent lg:block" />
            <div className="absolute inset-y-0 right-0 hidden w-[12%] bg-gradient-to-l from-[var(--color-background-deep)] to-transparent lg:block" />
            <div className="absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-[var(--color-background-deep)] to-transparent lg:h-[30%]" />
          </div>
          {/* Readability fades */}
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-background-deep)] via-[var(--color-background-deep)]/60 to-transparent lg:via-transparent lg:from-[var(--color-background-deep)]/90" />
          <div className="absolute inset-0 bg-[var(--color-background-deep)]/25 lg:hidden" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[var(--color-background-deep)] to-transparent" />
        </div>
        <Embers className="-z-10" />

        <div className="mx-auto w-full max-w-6xl px-6 pb-24 pt-36">
          <div className="max-w-2xl">
            <p className="rise inline-flex items-center gap-2.5 rounded-full border border-[var(--color-border-strong)] bg-black/50 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--color-text-secondary)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-accent)] opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-accent)]" />
              </span>
              Nextron Research Team
            </p>

            <h1
              className="rise mt-8 font-serif text-[clamp(4rem,11vw,8.5rem)] leading-[0.85] tracking-[-0.02em] text-[var(--color-text-primary)]"
              style={delay(120)}
            >
              Nextron
              <br />
              <span className="text-sheen italic">Labs</span>
            </h1>

            <p
              className="rise mt-8 max-w-lg text-lg leading-relaxed text-[var(--color-text-secondary)] sm:text-xl"
              style={delay(260)}
            >
              The workshop of the research team behind THOR, Aurora and Thunderstorm. Open-source tools, detection
              content and experiments — shared early, built for defenders.
            </p>

            <div className="rise mt-10 flex flex-wrap items-center gap-3" style={delay(400)}>
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-6 py-3.5 text-sm font-medium text-[#04110d] shadow-[0_0_50px_-8px_var(--color-accent-glow)] transition-all duration-300 hover:shadow-[0_0_60px_0_var(--color-accent-glow)]"
              >
                Explore {stats.count} projects
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href={GITHUB_ORGS[1].href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-black/45 px-6 py-3.5 text-sm text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)]/50 hover:text-[var(--color-accent)]"
              >
                GitHub
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <dl
            className="rise mt-20 grid max-w-xl grid-cols-3 gap-6 border-t border-[var(--color-border-strong)] pt-6"
            style={delay(560)}
          >
            {[
              { label: "Repositories", value: stats.count },
              { label: "GitHub stars", value: stats.stars >= 1000 ? `${(stats.stars / 1000).toFixed(1)}k` : stats.stars },
              { label: "Languages", value: stats.languages },
            ].map((item) => (
              <div key={item.label}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--color-text-muted)] sm:tracking-[0.2em]">
                  {item.label}
                </dt>
                <dd className="mt-1 font-serif text-4xl text-[var(--color-text-primary)]">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <a
          href="#about"
          aria-label="Scroll to about"
          className="rise absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-accent)] md:flex"
          style={delay(900)}
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.3em]">Scroll</span>
          <ArrowDown className="h-4 w-4 animate-bounce" />
        </a>
      </section>

      {/* ───────────── Marquee ───────────── */}
      <div className="relative overflow-hidden border-y border-[var(--color-border)] bg-[var(--color-background-light)]/60 py-5 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-mono text-sm uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
          {[...KEYWORDS, ...KEYWORDS].map((word, i) => (
            <span key={i} className="flex items-center gap-10">
              {word}
              <span className="h-1 w-1 rounded-full bg-[var(--color-accent)]/60" />
            </span>
          ))}
        </div>
      </div>

      {/* ───────────── About ───────────── */}
      <section id="about" className="relative scroll-mt-24 overflow-hidden px-6 py-32">
        <div className="bg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
        <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <Reveal>
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--color-accent)]">About</p>
              <h2 className="mt-5 font-serif text-5xl leading-[1] tracking-tight text-[var(--color-text-primary)] sm:text-6xl">
                A workshop,
                <br />
                <span className="italic text-[var(--color-text-secondary)]">not a showroom.</span>
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <div className="mt-8 max-w-xl space-y-5 text-[17px] leading-relaxed text-[var(--color-text-secondary)]">
                <p>
                  <span className="text-[var(--color-text-primary)]">Nextron Labs</span> is the workspace of the
                  Nextron Research team. It is where we share the tools, scripts, helpers, prototypes and ideas that
                  grow out of our day-to-day work with Nextron products.
                </p>
                <p>
                  You&apos;ll find things that help with deploying our tools, processing and visualising their output,
                  handling logs, or supporting forensic and incident response workflows — sometimes a standalone tool,
                  sometimes a script that solves one very specific problem.
                </p>
                <p className="text-[15px] text-[var(--color-text-muted)]">
                  These are not commercial products and they don&apos;t go through the release and QA process of our
                  main offerings.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={200} className="relative mx-auto w-full max-w-sm">
            {/* Rotating rune ring behind the guardian */}
            <div className="pointer-events-none absolute left-1/2 top-[18%] -z-10 aspect-square w-[130%] -translate-x-1/2">
              <svg viewBox="0 0 200 200" className="h-full w-full animate-spin-slow opacity-60" aria-hidden>
                <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(142,232,208,0.25)" strokeWidth="0.4" />
                <circle
                  cx="100"
                  cy="100"
                  r="84"
                  fill="none"
                  stroke="rgba(142,232,208,0.35)"
                  strokeWidth="0.6"
                  strokeDasharray="2 6"
                />
                <circle cx="100" cy="100" r="70" fill="none" stroke="rgba(142,232,208,0.15)" strokeWidth="0.4" />
              </svg>
            </div>
            <div className="pointer-events-none absolute left-1/2 top-1/3 -z-10 h-64 w-64 -translate-x-1/2 rounded-full bg-[var(--color-accent)]/20 blur-[90px]" />
            <div className="relative aspect-[1/2] max-h-[640px] overflow-hidden rounded-[2rem] border border-[var(--color-border-strong)] shadow-[0_40px_100px_-40px_rgba(142,232,208,0.35)]">
              <Image
                src="/images/guardian-robot.png"
                alt="The Nextron Labs guardian"
                fill
                sizes="(min-width: 1024px) 384px, 90vw"
                className="object-cover transition-transform duration-[2s] ease-out hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-background-deep)]/70 via-transparent to-transparent" />
              <p className="absolute bottom-5 left-5 font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--color-text-secondary)]">
                Guardian
              </p>
            </div>
          </Reveal>
        </div>

        {/* Principles */}
        <div className="mx-auto mt-28 grid max-w-6xl gap-5 md:grid-cols-3">
          {PRINCIPLES.map((item, index) => (
            <Reveal key={item.title} delay={index * 120} className="h-full">
              <Spotlight className="h-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/80 p-7 transition-colors duration-500 hover:border-[var(--color-border-strong)]">
                <div className="relative z-[3] flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs text-[var(--color-text-muted)]">0{index + 1}</span>
                </div>
                <h3 className="relative z-[3] mt-8 font-serif text-2xl text-[var(--color-text-primary)]">{item.title}</h3>
                <p className="relative z-[3] mt-3 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                  {item.text}
                </p>
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────── Focus areas ───────────── */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--color-accent)]">
                  What you&apos;ll find
                </p>
                <h2 className="mt-5 font-serif text-5xl leading-[1] tracking-tight text-[var(--color-text-primary)] sm:text-6xl">
                  Areas of work
                </h2>
              </div>
              <p className="max-w-sm text-[15px] leading-relaxed text-[var(--color-text-secondary)]">
                From detection engineering to forensics and AI — grouped by what they help you do.
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[#142120] sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => (
              <Reveal key={category.name} delay={(index % 4) * 80} className="h-full">
                <Link
                  href={`/projects?category=${encodeURIComponent(category.name)}`}
                  className="group relative flex h-full min-h-[240px] flex-col bg-[var(--color-background-deep)] p-7 transition-colors duration-500 hover:bg-[var(--color-panel)]"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-serif text-5xl text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-accent)]">
                      {String(category.count).padStart(2, "0")}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--color-text-muted)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)]" />
                  </div>
                  <h3 className="mt-6 text-lg font-medium text-[var(--color-text-primary)]">{category.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">{category.blurb}</p>
                  <p className="mt-auto pt-6 font-mono text-[11px] leading-relaxed text-[var(--color-text-muted)]/80">
                    {category.examples.slice(0, 3).join(" · ")}
                  </p>
                  <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-[var(--color-accent)] to-transparent transition-transform duration-700 group-hover:scale-x-100" />
                </Link>
              </Reveal>
            ))}
            <Reveal delay={(categories.length % 4) * 80} className="h-full">
              <Link
                href="/projects"
                className="group relative flex h-full min-h-[240px] flex-col justify-between overflow-hidden bg-[var(--color-accent-soft)] p-7 transition-colors duration-500 hover:bg-[var(--color-accent)]/15"
              >
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-[var(--color-accent)]/20 transition-transform duration-700 group-hover:scale-110" />
                <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full border border-[var(--color-accent)]/30 transition-transform duration-700 group-hover:scale-125" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-accent)]">Everything</span>
                <div>
                  <h3 className="font-serif text-3xl leading-tight text-[var(--color-text-primary)]">
                    Browse all <span className="italic">{stats.count}</span> projects
                  </h3>
                  <ArrowRight className="mt-4 h-5 w-5 text-[var(--color-accent)] transition-transform duration-300 group-hover:translate-x-1.5" />
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────────── Featured ───────────── */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--color-accent)]">Spotlight</p>
                <h2 className="mt-5 font-serif text-5xl leading-[1] tracking-tight text-[var(--color-text-primary)] sm:text-6xl">
                  Fresh from the lab
                </h2>
              </div>
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2 text-sm text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-accent)]"
              >
                Browse all {stats.count} projects
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {featured.map((project, index) => (
              <Reveal key={project.id} delay={index * 120} className="h-full">
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Closing ───────────── */}
      <section className="px-6 pb-8 pt-16">
        <Reveal className="mx-auto max-w-6xl">
          <div className="relative isolate overflow-hidden rounded-[2rem] border border-[var(--color-border-strong)] px-8 py-20 text-center sm:px-16">
            <Image
              src={HERO_ART}
              alt=""
              fill
              sizes="100vw"
              className="-z-10 object-cover object-[50%_14%] opacity-70 brightness-[0.55] contrast-[1.25] saturate-[1.5]"
            />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_20%,transparent_0%,rgba(6,10,10,0.75)_55%,var(--color-background-deep)_100%)]" />
            <h2 className="mx-auto max-w-2xl font-serif text-4xl leading-[1.05] tracking-tight text-[var(--color-text-primary)] sm:text-6xl">
              Found something useful? <span className="italic text-sheen">Make it better.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-lg text-[var(--color-text-secondary)]">
              Issues, ideas and pull requests are welcome in both of our GitHub organisations.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {GITHUB_ORGS.map((org) => (
                <a
                  key={org.name}
                  href={org.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-black/55 px-5 py-3 font-mono text-sm text-[var(--color-text-primary)] transition-all hover:border-[var(--color-accent)]/50 hover:text-[var(--color-accent)] hover:shadow-[0_0_30px_-5px_var(--color-accent-glow)]"
                >
                  github.com/{org.name}
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
