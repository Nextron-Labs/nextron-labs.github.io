import fs from "fs"
import path from "path"
import generated from "@/data/projects.json"
import curated from "@/data/projects.curated.json"

export type ProjectStatus = "active" | "maintenance" | "development" | "archived"

/** Shape of an entry in data/projects.json (written by scripts/fetch-projects.ts). */
export interface Project {
  id: string
  name: string
  description: string
  tags: string[]
  status: ProjectStatus
  github?: string
  docs?: string
  /** Text of the docs button, for links that are not documentation. Default: "Documentation". */
  docsLabel?: string
  download?: string
  screenshot?: string
  language?: string
  stars?: number
  license?: string
  org?: string
  updatedAt?: string
  about?: string
  /** Further screenshots for the project page, set in data/projects.curated.json. */
  gallery?: { src: string; caption?: string }[]
}

export interface ProjectMedia {
  src: string
  width?: number
  height?: number
  /** "cover" fills the frame; "contain" floats small logos / banners on a generated backdrop. */
  fit: "cover" | "contain"
}

export interface GalleryImage {
  src: string
  width: number
  height: number
  caption?: string
}

/** A project prepared for rendering. Serialisable, so it can be passed to client components. */
export interface ProjectView extends Project {
  category: string
  featured: boolean
  media: ProjectMedia | null
  gallery: GalleryImage[]
}

/** What cards and the explorer need: a ProjectView without the README text and the gallery. */
export type ProjectSummary = Omit<ProjectView, "about" | "gallery">

/** Strip a project down to what client components render, so pages don't ship every README excerpt. */
export function summarize({ about: _about, gallery: _gallery, ...summary }: ProjectView): ProjectSummary {
  return summary
}

interface CuratedConfig {
  featured?: string[]
  hidden?: string[]
  manual?: Partial<Project>[]
  overrides?: Record<string, Partial<Project>>
  categories?: Record<string, string[]>
}

const config = curated as CuratedConfig

export const CATEGORY_ORDER = [
  "Detection",
  "Forensics",
  "AI",
  "Integrations",
  "Simulation",
  "Guides",
  "Libraries",
  "Tools",
] as const

export const CATEGORY_BLURBS: Record<string, string> = {
  Detection: "Scanners, rule generators, IOCs and signature formats.",
  Forensics: "Timelines, lab scans, artifact collection and log helpers.",
  AI: "Benchmarks, skills and LLM-driven workflows for security work.",
  Integrations: "Connectors that bring THOR and Thunderstorm into other platforms.",
  Simulation: "Tools that emulate attacker activity and watch exposure.",
  Guides: "Field guides, walkthroughs and scripts for specific scenarios.",
  Libraries: "Small Go building blocks extracted from our products.",
  Tools: "Everything else that came out of the lab.",
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

const categoryById = new Map<string, string>()
for (const [category, ids] of Object.entries(config.categories ?? {})) {
  for (const id of ids) categoryById.set(slug(id), category)
}

function inferCategory(project: Project): string {
  const explicit = categoryById.get(project.id)
  if (explicit) return explicit

  const haystack = `${project.name} ${project.description} ${project.tags.join(" ")}`.toLowerCase()
  if (/\b(ai|llm|gpt|claude|model)\b/.test(haystack)) return "AI"
  if (/yara|sigma|ioc|detect|scanner|signature/.test(haystack)) return "Detection"
  if (/forensic|timeline|evtx|log/.test(haystack)) return "Forensics"
  if (/integration|collector|plugin|splunk|velociraptor|api/.test(haystack)) return "Integrations"
  if (/simulat|attack/.test(haystack)) return "Simulation"
  if (/guide|manual|documentation|script/.test(haystack)) return "Guides"
  if (/^go-|golang/.test(haystack)) return "Libraries"
  return "Tools"
}

/** Read width/height from PNG, JPEG, GIF or WebP headers without pulling in a dependency. */
function readImageSize(file: string): { width: number; height: number } | null {
  try {
    const fd = fs.openSync(file, "r")
    const buffer = Buffer.alloc(64 * 1024)
    const bytes = fs.readSync(fd, buffer, 0, buffer.length, 0)
    fs.closeSync(fd)
    const b = buffer.subarray(0, bytes)

    // PNG
    if (b.readUInt32BE(0) === 0x89504e47) {
      return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) }
    }
    // GIF
    if (b.toString("ascii", 0, 3) === "GIF") {
      return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) }
    }
    // WebP (VP8X / VP8 / VP8L)
    if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
      const chunk = b.toString("ascii", 12, 16)
      if (chunk === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) }
      if (chunk === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff }
      if (chunk === "VP8L") {
        const bits = b.readUInt32LE(21)
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
      }
    }
    // JPEG: walk segments until a SOF marker
    if (b[0] === 0xff && b[1] === 0xd8) {
      let offset = 2
      while (offset + 9 < b.length) {
        if (b[offset] !== 0xff) {
          offset++
          continue
        }
        const marker = b[offset + 1]
        const length = b.readUInt16BE(offset + 2)
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          return { height: b.readUInt16BE(offset + 5), width: b.readUInt16BE(offset + 7) }
        }
        offset += 2 + length
      }
    }
  } catch {
    // fall through
  }
  return null
}

function resolveMedia(screenshot?: string): ProjectMedia | null {
  if (!screenshot) return null

  if (/^https?:\/\//.test(screenshot)) {
    return { src: screenshot, fit: "cover" }
  }

  const file = path.join(process.cwd(), "public", screenshot)
  if (!fs.existsSync(file)) return null

  if (screenshot.endsWith(".svg")) {
    return { src: screenshot, fit: "contain" }
  }

  const size = readImageSize(file)
  if (!size) return { src: screenshot, fit: "cover" }

  const ratio = size.width / size.height
  // Tiny icons, wide banners and tall portraits look broken when cropped to a card frame.
  const fit = size.width < 480 || ratio > 2.4 || ratio < 0.6 ? "contain" : "cover"
  return { src: screenshot, width: size.width, height: size.height, fit }
}

function readSvgSize(file: string): { width: number; height: number } | null {
  try {
    const head = fs.readFileSync(file, "utf8").slice(0, 2000)
    const tag = head.match(/<svg[^>]*>/)?.[0] ?? ""
    const w = tag.match(/\swidth="([\d.]+)"/)?.[1]
    const h = tag.match(/\sheight="([\d.]+)"/)?.[1]
    if (w && h) return { width: Math.round(+w), height: Math.round(+h) }
    const box = tag.match(/viewBox="[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)"/)
    if (box) return { width: Math.round(+box[1]), height: Math.round(+box[2]) }
  } catch {
    // fall through
  }
  return null
}

function resolveGallery(items: Project["gallery"]): GalleryImage[] {
  const images: GalleryImage[] = []
  for (const item of items ?? []) {
    const file = path.join(process.cwd(), "public", item.src)
    if (!fs.existsSync(file)) continue
    const size = item.src.endsWith(".svg") ? readSvgSize(file) : readImageSize(file)
    if (!size) continue
    images.push({ src: item.src, ...size, ...(item.caption ? { caption: item.caption } : {}) })
  }
  return images
}

let cache: ProjectView[] | null = null

export function getProjects(): ProjectView[] {
  if (cache) return cache

  const hidden = new Set((config.hidden ?? []).map(slug))
  const featuredOrder = (config.featured ?? []).map(slug)
  const overrides = config.overrides ?? {}

  const byId = new Map<string, Project>()
  for (const entry of generated as Project[]) {
    byId.set(slug(entry.id), { ...entry, id: slug(entry.id) })
  }

  // Manual entries fill gaps (e.g. projects outside the fetched orgs) and enrich generated ones.
  for (const manual of config.manual ?? []) {
    if (!manual.id) continue
    const id = slug(manual.id)
    const existing = byId.get(id)
    byId.set(id, {
      tags: [],
      status: "active",
      description: "",
      name: manual.name ?? manual.id,
      ...existing,
      ...manual,
      id,
    } as Project)
  }

  const views: ProjectView[] = []
  for (const project of byId.values()) {
    if (hidden.has(project.id)) continue
    const merged: Project = { ...project, ...(overrides[project.id] ?? {}) }
    if (!merged.org && merged.github) {
      merged.org = merged.github.split("/")[3]
    }
    // Drop placeholder descriptions written by the fetcher ("foo - Python project")
    if (/ - (.+ project|Open source project)$/.test(merged.description)) {
      merged.description = merged.about?.split("\n")[0]?.replace(/[*_`#>\[\]]/g, "").slice(0, 180) || ""
    }
    merged.tags = Array.from(new Set(merged.tags.filter((t) => t !== "security" || merged.tags.length === 1)))

    views.push({
      ...merged,
      category: inferCategory(merged),
      featured: featuredOrder.includes(merged.id),
      media: resolveMedia(merged.screenshot),
      gallery: resolveGallery(merged.gallery),
    })
  }

  views.sort((a, b) => {
    const fa = featuredOrder.indexOf(a.id)
    const fb = featuredOrder.indexOf(b.id)
    if (fa !== -1 || fb !== -1) return (fa === -1 ? 99 : fa) - (fb === -1 ? 99 : fb)
    if (!!a.media !== !!b.media) return a.media ? -1 : 1
    return (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "")
  })

  cache = views
  return views
}

export function getProject(id: string): ProjectView | undefined {
  return getProjects().find((p) => p.id === slug(id))
}

export function getFeaturedProjects(): ProjectView[] {
  return getProjects().filter((p) => p.featured)
}

export function getCategories(): { name: string; count: number; blurb: string; examples: string[] }[] {
  const projects = getProjects()
  return CATEGORY_ORDER.map((name) => {
    const members = projects.filter((p) => p.category === name)
    return {
      name,
      count: members.length,
      blurb: CATEGORY_BLURBS[name] ?? "",
      examples: members.slice(0, 4).map((p) => p.name),
    }
  }).filter((c) => c.count > 0)
}

export function getRelatedProjects(project: ProjectView, limit = 3): ProjectView[] {
  const others = getProjects().filter((p) => p.id !== project.id)
  const score = (p: ProjectView) =>
    (p.category === project.category ? 3 : 0) +
    p.tags.filter((t) => project.tags.includes(t)).length +
    (p.media ? 0.5 : 0)
  return others
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map(({ p }) => p)
}

export function getProjectStats() {
  const projects = getProjects()
  const stars = projects.reduce((sum, p) => sum + (p.stars ?? 0), 0)
  const languages = new Set(projects.map((p) => p.language).filter(Boolean))
  return { count: projects.length, stars, languages: languages.size }
}
