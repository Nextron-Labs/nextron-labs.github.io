import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"

/** Every .md or .mdx file in here is a post; the file name becomes the address. See content/blog/README.md. */
const POSTS_DIR = path.join(process.cwd(), "content/blog")

export interface BlogPost {
  slug: string
  title: string
  /** YYYY-MM-DD */
  date: string
  author?: string
  tags: string[]
  summary: string
  content: string
  titleImage?: string
  draft: boolean
  words: number
  readingMinutes: number
}

/** What the overview page and the related posts need: everything except the text. */
export type BlogPostSummary = Omit<BlogPost, "content">

/** README.md and files starting with "_" are not posts. */
function isPostFile(name: string): boolean {
  return /\.mdx?$/.test(name) && !name.startsWith("_") && name.toLowerCase() !== "readme.md"
}

function readPost(fileName: string): BlogPost {
  const fail = (problem: string): never => {
    throw new Error(`content/blog/${fileName}: ${problem} (see content/blog/README.md)`)
  }

  const slug = fileName.replace(/\.mdx?$/, "")
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    fail("the file name becomes the address, so use only lowercase letters, digits and hyphens")
  }

  const { data, content: body } = matter(fs.readFileSync(path.join(POSTS_DIR, fileName), "utf8"))

  // The title comes from the front matter, or from a "# Heading" on the first line of the text.
  const heading = body.match(/^\s*#[ \t]+(.+?)[ \t]*#*[ \t]*(?:\r?\n|$)/)
  const title = data.title ? String(data.title) : heading?.[1]
  const content = heading && (!data.title || heading[1] === title) ? body.slice(heading[0].length) : body
  if (!title) return fail('missing title: add "title:" at the top or start the text with "# Title"')

  // YAML turns an unquoted 2026-12-15 into a Date object.
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? "").slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    fail('missing or invalid date: use "date: 2026-12-15"')
  }

  const words = content.split(/\s+/).filter(Boolean).length

  if (data.tags !== undefined && !Array.isArray(data.tags)) fail('tags must be a list: "tags: [yara, thor]"')

  return {
    slug,
    title,
    date,
    author: data.author ? String(data.author) : undefined,
    tags: (data.tags ?? []).map(String),
    summary: data.summary ? String(data.summary) : "",
    content,
    titleImage: data.titleImage || undefined,
    draft: data.draft === true,
    words,
    readingMinutes: Math.max(1, Math.round(words / 220)),
  }
}

/** All posts, newest first. Drafts only show up in `next dev`, never in the published site. */
export function getBlogPosts(): BlogPost[] {
  if (!fs.existsSync(POSTS_DIR)) return []

  const posts = fs
    .readdirSync(POSTS_DIR)
    .filter(isPostFile)
    .map(readPost)
    .filter((post) => !post.draft || process.env.NODE_ENV === "development")

  const seen = new Set<string>()
  for (const { slug } of posts) {
    if (seen.has(slug)) throw new Error(`content/blog: both ${slug}.md and ${slug}.mdx exist; keep one`)
    seen.add(slug)
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
}

export function getBlogPost(slug: string): BlogPost | undefined {
  return getBlogPosts().find((post) => post.slug === slug)
}

/** The posts that share the most tags with this one; newer posts win a tie and fill up the list. */
export function getRelatedPosts(post: BlogPost, count: number): BlogPost[] {
  const sharedTags = (other: BlogPost) => other.tags.filter((tag) => post.tags.includes(tag)).length
  return getBlogPosts()
    .filter(({ slug }) => slug !== post.slug)
    .sort((a, b) => sharedTags(b) - sharedTags(a))
    .slice(0, count)
}
