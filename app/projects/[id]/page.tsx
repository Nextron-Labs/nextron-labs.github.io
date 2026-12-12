import type { CSSProperties } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import Markdown from "react-markdown"
import { ArrowLeft, ArrowUpRight, BookOpen, Calendar, Code2, Github, Scale, Star } from "lucide-react"
import { PageBackdrop } from "@/components/page-backdrop"
import { ProjectCard } from "@/components/projects/project-card"
import { ProjectCover } from "@/components/projects/project-cover"
import { ProjectGallery } from "@/components/projects/project-gallery"
import { Reveal } from "@/components/fx/reveal"
import { getProject, getProjects, getRelatedProjects, summarize } from "@/lib/projects"
import { formatMonth, formatStars, languageColor } from "@/lib/format"

export function generateStaticParams() {
  return getProjects().map((project) => ({ id: project.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const project = getProject(id)
  if (!project) return {}
  return {
    title: project.name,
    description: project.description,
    openGraph: project.media ? { images: [project.media.src] } : undefined,
  }
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const project = getProject(id)
  if (!project) notFound()

  const related = getRelatedProjects(project, 3).map(summarize)
  const repoPath = project.github?.replace(/^https?:\/\/github\.com\//, "")

  const facts = [
    project.language && {
      icon: Code2,
      label: "Language",
      value: (
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: languageColor(project.language) }} />
          {project.language}
        </span>
      ),
    },
    project.stars !== undefined && { icon: Star, label: "Stars", value: formatStars(project.stars) },
    project.updatedAt && { icon: Calendar, label: "Last push", value: formatMonth(project.updatedAt) },
    project.license && { icon: Scale, label: "License", value: project.license },
  ].filter(Boolean) as { icon: typeof Star; label: string; value: React.ReactNode }[]

  const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties

  return (
    <div className="relative isolate">
      <PageBackdrop position="50% 10%" />

      <div className="mx-auto max-w-6xl px-4 pb-12 pt-32 sm:px-6">
        <Link
          href="/projects"
          className="rise group inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-black/40 px-3.5 py-1.5 text-sm text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent)]/40 hover:text-[var(--color-accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          All projects
        </Link>

        {/* Header */}
        <header className="mt-10 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-end">
          <div>
            <p className="rise font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--color-accent)]" style={delay(60)}>
              {project.category}
              {project.org && <span className="text-[var(--color-text-muted)]"> · {project.org}</span>}
            </p>
            <h1
              className="rise mt-4 break-words font-serif text-5xl leading-[0.95] tracking-tight text-[var(--color-text-primary)] sm:text-7xl"
              style={delay(120)}
            >
              {project.name}
            </h1>
            <p className="rise mt-6 max-w-2xl text-lg leading-relaxed text-[var(--color-text-secondary)]" style={delay(180)}>
              {project.description}
            </p>
          </div>

          <div className="rise flex flex-wrap gap-3 lg:justify-end" style={delay(240)}>
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-medium text-[#04110d] shadow-[0_0_40px_-5px_var(--color-accent-glow)] transition-all hover:shadow-[0_0_50px_0_var(--color-accent-glow)]"
              >
                <Github className="h-4 w-4" />
                View on GitHub
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
            {project.docs && project.docs !== project.github && (
              <a
                href={project.docs}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] px-5 py-3 text-sm text-[var(--color-text-primary)] transition-colors hover:border-[var(--color-accent)]/50 hover:text-[var(--color-accent)]"
              >
                <BookOpen className="h-4 w-4" />
                {project.docsLabel ?? "Documentation"}
              </a>
            )}
          </div>
        </header>

        {/* Media in a window frame */}
        <Reveal className="mt-14">
          <div className="relative">
            <div className="absolute -inset-y-8 inset-x-0 -z-10 rounded-[3rem] sm:-inset-x-10 bg-[radial-gradient(ellipse_at_center,rgba(142,232,208,0.16),transparent_65%)] blur-2xl" />
            <div className="overflow-hidden rounded-2xl border border-[var(--color-border-strong)] bg-[#050909] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
              <div className="flex items-center gap-3 border-b border-[var(--color-border)] bg-white/[0.02] px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
                </div>
                <span className="truncate font-mono text-[11px] text-[var(--color-text-muted)]">
                  github.com/{repoPath ?? project.id}
                </span>
              </div>
              <MediaBlock project={project} />
            </div>
          </div>
        </Reveal>

        {project.gallery.length > 0 && (
          <section className="mt-16" aria-labelledby="screenshots-heading">
            <Reveal>
              <h2
                id="screenshots-heading"
                className="mb-6 font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--color-text-muted)]"
              >
                Screenshots
              </h2>
              <ProjectGallery images={project.gallery} name={project.name} />
            </Reveal>
          </section>
        )}

        {/* Body */}
        <div className="mt-20 grid gap-14 lg:grid-cols-[1fr_300px]">
          <Reveal>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--color-text-muted)]">About</h2>
            <div className="prose-lab mt-5">
              {project.about ? (
                <Markdown
                  disallowedElements={["img", "h1", "h2", "table"]}
                  unwrapDisallowed
                  components={{
                    a: ({ href, children }) => (
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        {children}
                      </a>
                    ),
                  }}
                >
                  {project.about}
                </Markdown>
              ) : (
                <p>{project.description}</p>
              )}
            </div>
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-8 inline-flex items-center gap-2 text-sm text-[var(--color-accent)]"
              >
                Read the full README on GitHub
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
          </Reveal>

          <Reveal delay={120}>
            <aside className="space-y-8 lg:sticky lg:top-28">
              {facts.length > 0 && (
                <dl className="divide-y divide-[var(--color-border)] rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/80">
                  {facts.map((fact) => (
                    <div key={fact.label} className="flex items-center justify-between gap-4 px-5 py-4">
                      <dt className="flex items-center gap-2.5 text-sm text-[var(--color-text-muted)]">
                        <fact.icon className="h-4 w-4" />
                        {fact.label}
                      </dt>
                      <dd className="font-mono text-sm text-[var(--color-text-primary)]">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {project.tags.length > 0 && (
                <div>
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.25em] text-[var(--color-text-muted)]">Topics</h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/projects?q=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-[var(--color-border)] px-3 py-1 font-mono text-xs text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent)]/40 hover:text-[var(--color-accent)]"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </Reveal>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-28">
            <Reveal>
              <div className="mb-8 flex items-end justify-between border-b border-[var(--color-border)] pb-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent)]">Keep exploring</p>
                  <h2 className="mt-2 font-serif text-3xl tracking-tight text-[var(--color-text-primary)] sm:text-4xl">
                    Related projects
                  </h2>
                </div>
                <Link href="/projects" className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-accent)]">
                  View all
                </Link>
              </div>
            </Reveal>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, index) => (
                <Reveal key={p.id} delay={index * 90} className="h-full">
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function MediaBlock({ project }: { project: NonNullable<ReturnType<typeof getProject>> }) {
  const { media } = project
  if (media && media.fit === "cover" && media.width && media.height) {
    return (
      <Image
        src={media.src}
        alt={`${project.name} screenshot`}
        width={media.width}
        height={media.height}
        sizes="(min-width: 1152px) 1100px, 100vw"
        priority
        className="h-auto max-h-[78vh] w-full object-contain"
      />
    )
  }
  return (
    <div className={`relative ${media ? "aspect-[16/8]" : "aspect-[16/7] sm:aspect-[16/5]"}`}>
      <ProjectCover id={project.id} name={project.name} showMonogram={!media} />
      {media && (
        <div className="absolute inset-[12%]">
          <Image src={media.src} alt={`${project.name} artwork`} fill sizes="80vw" className="object-contain" priority />
        </div>
      )}
    </div>
  )
}
