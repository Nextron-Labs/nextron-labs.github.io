"use client"

import Link from "next/link"
import { ArrowUpRight, Github, Star } from "lucide-react"
import type { ProjectSummary } from "@/lib/projects"
import { formatMonth, formatStars, languageColor } from "@/lib/format"
import { Spotlight } from "@/components/fx/spotlight"
import { ProjectMedia } from "./project-media"

interface ProjectCardProps {
  project: ProjectSummary
  variant?: "default" | "hero"
  priority?: boolean
}

function Meta({ project }: { project: ProjectSummary }) {
  const updated = formatMonth(project.updatedAt)
  return (
    <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--color-text-muted)]">
      {project.language && (
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: languageColor(project.language), boxShadow: `0 0 8px ${languageColor(project.language)}` }}
          />
          {project.language}
        </span>
      )}
      {updated && <span>{updated}</span>}
    </div>
  )
}

function Badges({ project }: { project: ProjectSummary }) {
  const stars = formatStars(project.stars)
  return (
    <div className="pointer-events-none absolute inset-x-3 top-3 z-[2] flex items-start justify-between gap-2">
      <span className="rounded-full border border-white/10 bg-black/65 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--color-text-primary)]">
        {project.category}
      </span>
      {stars && project.stars! > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/65 px-2.5 py-1 font-mono text-[11px] text-[var(--color-text-primary)]">
          <Star className="h-3 w-3 fill-[var(--color-accent)] text-[var(--color-accent)]" />
          {stars}
        </span>
      )}
    </div>
  )
}

function GithubButton({ project }: { project: ProjectSummary }) {
  if (!project.github) return null
  return (
    <a
      href={project.github}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${project.name} on GitHub`}
      className="relative z-[4] flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] transition-all duration-300 hover:border-[var(--color-accent)]/50 hover:text-[var(--color-accent)]"
    >
      <Github className="h-3.5 w-3.5" />
    </a>
  )
}

export function ProjectCard({ project, variant = "default", priority = false }: ProjectCardProps) {
  if (variant === "hero") {
    return (
      <Spotlight className="group h-full min-h-[420px] overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-panel)] transition-all duration-500 hover:border-[var(--color-border-strong)] hover:shadow-[0_30px_80px_-30px_rgba(142,232,208,0.25)]">
        <Link href={`/projects/${project.id}`} className="absolute inset-0 z-[3]" aria-label={`Learn more about ${project.name}`} />
        <div className="absolute inset-0">
          <ProjectMedia project={project} sizes="(min-width: 1024px) 66vw, 100vw" priority={priority} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050909] from-20% via-[#050909]/85 via-50% to-[#050909]/10" />
        </div>
        <Badges project={project} />
        <div className="relative z-[2] flex h-full flex-col justify-end gap-4 p-6 sm:p-8">
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-accent)]">
            Featured
          </span>
          <h3 className="font-serif text-4xl leading-none tracking-tight text-[var(--color-text-primary)] sm:text-5xl">
            {project.name}
          </h3>
          <p className="max-w-xl text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{project.description}</p>
          <div className="flex items-center justify-between gap-4 pt-2">
            <Meta project={project} />
            <div className="flex items-center gap-2">
              <GithubButton project={project} />
              <span className="flex h-8 items-center gap-1.5 rounded-full bg-[var(--color-accent)] px-3.5 text-xs font-medium text-[#04110d] transition-transform duration-300 group-hover:translate-x-0.5">
                Details
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </Spotlight>
    )
  }

  return (
    <Spotlight className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)]/80 transition-all duration-500 hover:-translate-y-1 hover:border-[var(--color-border-strong)] hover:shadow-[0_24px_60px_-30px_rgba(142,232,208,0.3)]">
      <Link href={`/projects/${project.id}`} className="absolute inset-0 z-[3]" aria-label={`Learn more about ${project.name}`} />
      <div className="relative aspect-[16/10] overflow-hidden border-b border-[var(--color-border)]">
        <ProjectMedia project={project} priority={priority} />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-panel)]/70 via-transparent to-transparent" />
        <Badges project={project} />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[17px] font-medium tracking-tight text-[var(--color-text-primary)] transition-colors group-hover:text-[var(--color-accent)]">
            {project.name}
          </h3>
          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent)]" />
        </div>
        <p className="line-clamp-6 text-sm leading-relaxed text-[var(--color-text-secondary)]">
          {project.description || "Open-source project from the Nextron Research team."}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <Meta project={project} />
          <GithubButton project={project} />
        </div>
      </div>
    </Spotlight>
  )
}
