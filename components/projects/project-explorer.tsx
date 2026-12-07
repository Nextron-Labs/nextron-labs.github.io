"use client"

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import { Search, X } from "lucide-react"
import type { ProjectSummary } from "@/lib/projects"
import { ProjectCard } from "./project-card"

type SortKey = "featured" | "stars" | "recent" | "name"

const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Curated" },
  { key: "stars", label: "Stars" },
  { key: "recent", label: "Recent" },
  { key: "name", label: "A–Z" },
]

interface ProjectExplorerProps {
  projects: ProjectSummary[]
  categories: { name: string; count: number }[]
}

export function ProjectExplorer({ projects, categories }: ProjectExplorerProps) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<string | null>(null)
  const [sort, setSort] = useState<SortKey>("featured")
  const inputRef = useRef<HTMLInputElement>(null)

  // Restore state from the URL (?category=…&q=…)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const initialCategory = params.get("category")
    if (initialCategory && categories.some((c) => c.name === initialCategory)) setCategory(initialCategory)
    const q = params.get("q")
    if (q) setQuery(q)
  }, [categories])

  // Keep the URL shareable
  useEffect(() => {
    const params = new URLSearchParams()
    if (category) params.set("category", category)
    if (query) params.set("q", query)
    const search = params.toString()
    window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname)
  }, [category, query])

  // "/" focuses search
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(target.tagName)) {
        event.preventDefault()
        inputRef.current?.focus()
      }
      if (event.key === "Escape" && document.activeElement === inputRef.current) {
        setQuery("")
        inputRef.current?.blur()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = projects.filter((p) => {
      if (category && p.category !== category) return false
      if (!q) return true
      return [p.name, p.description, p.language ?? "", p.category, ...p.tags].some((v) => v.toLowerCase().includes(q))
    })
    const sorted = [...list]
    if (sort === "stars") sorted.sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))
    if (sort === "recent") sorted.sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }))
    return sorted
  }, [projects, category, query, sort])

  const showcase = !query && !category && sort === "featured"
  const featured = showcase ? filtered.filter((p) => p.featured) : []
  const rest = showcase ? filtered.filter((p) => !p.featured) : filtered
  const gridKey = `${category ?? "all"}|${query}|${sort}`

  return (
    <div>
      {/* Toolbar */}
      <div className="sticky top-24 z-30 -mx-2 mb-12 rounded-2xl border border-[var(--color-border)] bg-[#081010]/75 p-2 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <label className="relative lg:w-60 lg:flex-none">
            <span className="sr-only">Search projects</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects…"
              className="h-10 w-full rounded-xl border border-transparent bg-white/[0.03] pl-10 pr-10 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors focus:border-[var(--color-accent)]/40 focus:bg-white/[0.05] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[var(--color-border-strong)] px-1.5 font-mono text-[10px] text-[var(--color-text-muted)] sm:block">
                /
              </kbd>
            )}
          </label>

          <div className="-mx-1 flex min-w-0 gap-0.5 overflow-x-auto px-1 [mask-image:linear-gradient(to_right,black_92%,transparent)] [scrollbar-width:none] lg:flex-1 [&::-webkit-scrollbar]:hidden">
            <Chip active={category === null} onClick={() => setCategory(null)} label="All" count={projects.length} />
            {categories.map((c) => (
              <Chip
                key={c.name}
                active={category === c.name}
                onClick={() => setCategory(category === c.name ? null : c.name)}
                label={c.name}
                count={c.count}
              />
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-xl bg-white/[0.03] p-1">
            {SORTS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setSort(s.key)}
                className={`rounded-lg px-2 py-1.5 text-xs transition-colors ${
                  sort === s.key
                    ? "bg-[var(--color-accent)]/15 text-[var(--color-accent)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Featured bento */}
      {featured.length > 0 && (
        <section className="mb-20" aria-labelledby="featured-heading">
          <SectionHeading id="featured-heading" eyebrow="Spotlight" title="Featured projects" />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[auto_auto]">
            {featured.map((project, index) => (
              <div
                key={project.id}
                className={`card-enter ${index === 0 ? "md:col-span-2 lg:row-span-2" : ""}`}
                style={{ "--delay": `${index * 70}ms` } as CSSProperties}
              >
                <ProjectCard project={project} variant={index === 0 ? "hero" : "default"} priority={index < 3} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* All projects */}
      <section aria-labelledby="all-heading">
        <SectionHeading
          id="all-heading"
          eyebrow={showcase ? "Archive" : "Results"}
          title={showcase ? "Everything else from the lab" : category ?? "Search results"}
          count={rest.length}
        />
        {rest.length > 0 ? (
          <div key={gridKey} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((project, index) => (
              <div key={project.id} className="card-enter" style={{ "--delay": `${Math.min(index, 12) * 45}ms` } as CSSProperties}>
                <ProjectCard project={project} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--color-border-strong)] px-6 py-20 text-center">
            <p className="font-serif text-3xl italic text-[var(--color-text-primary)]">Nothing found.</p>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">Try a different search term or category.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setCategory(null)
              }}
              className="mt-6 rounded-full border border-[var(--color-border-strong)] px-4 py-2 text-sm text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent)]/50 hover:text-[var(--color-accent)]"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

function Chip({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm transition-all duration-300 ${
        active
          ? "bg-[var(--color-accent)] text-[#04110d] shadow-[0_0_24px_var(--color-accent-glow)]"
          : "text-[var(--color-text-secondary)] hover:bg-white/[0.04] hover:text-[var(--color-text-primary)]"
      }`}
    >
      {label}
      <span className={`font-mono text-[10px] ${active ? "text-[#04110d]/60" : "text-[var(--color-text-muted)]"}`}>{count}</span>
    </button>
  )
}

function SectionHeading({ id, eyebrow, title, count }: { id: string; eyebrow: string; title: string; count?: number }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4 border-b border-[var(--color-border)] pb-4">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent)]">{eyebrow}</p>
        <h2 id={id} className="mt-2 font-serif text-3xl tracking-tight text-[var(--color-text-primary)] sm:text-4xl">
          {title}
        </h2>
      </div>
      {count !== undefined && (
        <p className="font-mono text-xs text-[var(--color-text-muted)]">
          {count} {count === 1 ? "project" : "projects"}
        </p>
      )}
    </div>
  )
}
