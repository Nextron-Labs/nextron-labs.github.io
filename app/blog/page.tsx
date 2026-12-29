import type { CSSProperties } from "react"
import type { Metadata } from "next"
import { Rss } from "lucide-react"
import { PostList } from "@/components/blog/post-list"
import { PageBackdrop } from "@/components/page-backdrop"
import { getBlogPosts } from "@/lib/blog"

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes from the Nextron Research team: tools, detection engineering and things we learned along the way.",
  alternates: { types: { "application/rss+xml": "/blog/feed.xml" } },
}

export default function BlogPage() {
  // The list runs in the browser, so it gets the posts without their text.
  const posts = getBlogPosts().map(({ content: _content, ...summary }) => summary)

  return (
    <div className="relative isolate">
      <PageBackdrop position="50% 20%" />
      <div className="mx-auto max-w-4xl px-4 pb-12 pt-36 sm:px-6">
        <header className="mb-10">
          <p className="rise eyebrow text-brand">Blog</p>
          <h1
            className="rise mt-5 heading-1"
            style={{ "--delay": "80ms" } as CSSProperties}
          >
            Notes from <span className="text-sheen font-code">the lab</span>
          </h1>
          <div className="rise mt-6 flex flex-wrap items-end justify-between gap-6" style={{ "--delay": "160ms" } as CSSProperties}>
            <p className="max-w-xl lead text-fg-soft">
              Tools, detection engineering and things we learned along the way.
            </p>
            <a
              href="/blog/feed.xml"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-black/40 px-4 text-sm text-fg-soft transition-colors hover:border-highlight/40 hover:text-highlight"
            >
              <Rss className="h-3.5 w-3.5" />
              RSS
            </a>
          </div>
        </header>

        <PostList posts={posts} />
      </div>
    </div>
  )
}
