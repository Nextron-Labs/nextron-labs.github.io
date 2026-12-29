"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Reveal } from "@/components/fx/reveal"
import type { BlogPostSummary } from "@/lib/blog"
import { BLOG_TOPICS, topicsOf } from "@/lib/blog-topics"
import { formatDay } from "@/lib/format"

/** The posts of the blog page: the newest one large, the others as a list, with a filter by topic. */
export function PostList({ posts }: { posts: BlogPostSummary[] }) {
  const [topic, setTopic] = useState<string | null>(null)

  // Topic links in a post lead here as /blog/?topic=thor. The page is static, so the browser reads the address.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("topic")
    if (posts.some((post) => topicsOf(post.tags).some(({ slug }) => slug === wanted))) setTopic(wanted)
  }, [posts])

  const choose = (next: string | null) => {
    setTopic(next)
    window.history.replaceState(null, "", next ? `?topic=${next}` : window.location.pathname)
  }

  if (posts.length === 0) return <p className="py-12 text-fg-muted">No posts yet.</p>

  const postsAbout = (slug: string) => posts.filter((post) => topicsOf(post.tags).some((other) => other.slug === slug))
  const topics = BLOG_TOPICS.map(({ slug, name }) => ({ slug, name, count: postsAbout(slug).length })).filter(
    ({ count }) => count > 0,
  )
  const shown = topic ? postsAbout(topic) : posts

  return (
    <>
      {topics.length > 0 && (
        <div role="group" aria-label="Filter by topic" className="mb-8 flex flex-wrap gap-1">
          <TopicButton label="All" count={posts.length} active={topic === null} onClick={() => choose(null)} />
          {topics.map(({ slug, name, count }) => (
            <TopicButton
              key={slug}
              label={name}
              count={count}
              active={topic === slug}
              onClick={() => choose(topic === slug ? null : slug)}
            />
          ))}
        </div>
      )}

      <div className="space-y-5">
        {shown.map((post, index) => (
          <Reveal key={post.slug} as="article">
            <PostCard post={post} featured={topic === null && index === 0} />
          </Reveal>
        ))}
      </div>
    </>
  )
}

function PostCard({ post, featured }: { post: BlogPostSummary; featured: boolean }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-line bg-panel/80 transition-colors duration-500 hover:border-line-strong ${
        featured ? "" : "sm:flex-row"
      }`}
    >
      {post.titleImage && (
        <div
          className={`relative aspect-video shrink-0 overflow-hidden ${featured ? "sm:aspect-[21/9]" : "sm:aspect-auto sm:w-64"}`}
        >
          <Image
            src={post.titleImage}
            alt=""
            fill
            priority={featured}
            sizes={featured ? "(min-width: 900px) 850px, 100vw" : "(min-width: 640px) 256px, 100vw"}
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
      )}
      <div className={`min-w-0 flex-1 p-6 ${featured ? "sm:p-9" : "sm:p-7"}`}>
        <p className="meta text-fg-muted">
          {featured && <span className="text-brand">Latest · </span>}
          <time dateTime={post.date}>{formatDay(post.date)}</time> · {post.readingMinutes} min read
          {post.draft && <span className="text-brand"> · Draft</span>}
        </p>
        <h2 className={`mt-3 transition-colors group-hover:text-highlight ${featured ? "heading-3" : "title sm:text-2xl"}`}>
          {post.title}
        </h2>
        {post.summary && (
          <p className={`mt-3 text-fg-soft ${featured ? "lead max-w-2xl" : "text-base leading-relaxed"}`}>{post.summary}</p>
        )}
        {post.tags.length > 0 && (
          <p className="mt-4 meta text-fg-muted">{post.tags.map((tag) => `#${tag}`).join("  ")}</p>
        )}
      </div>
    </Link>
  )
}

interface TopicButtonProps {
  label: string
  count: number
  active: boolean
  onClick: () => void
}

function TopicButton({ label, count, active, onClick }: TopicButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm transition-all duration-300 ${
        active ? "selected" : "text-fg-soft hover:bg-white/[0.04] hover:text-fg"
      }`}
    >
      {label}
      <span className={`font-mono text-micro ${active ? "text-highlight" : "text-fg-muted"}`}>{count}</span>
    </button>
  )
}
