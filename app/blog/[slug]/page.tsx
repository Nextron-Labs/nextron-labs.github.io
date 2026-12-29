import type { CSSProperties } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { CopyLinkButton } from "@/components/blog/copy-link-button"
import { PostContent } from "@/components/blog/post-content"
import { PageBackdrop } from "@/components/page-backdrop"
import { getBlogPost, getBlogPosts, getRelatedPosts } from "@/lib/blog"
import { topicsOf } from "@/lib/blog-topics"
import { formatDay } from "@/lib/format"
import { SITE_URL } from "@/lib/site"

/** Posts with more words than this get a table of contents. */
const LONG_POST_WORDS = 1500

interface PostPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  const slugs = getBlogPosts().map(({ slug }) => ({ slug }))
  // A static export fails when a dynamic route has no pages, so without posts one "not found" page is built.
  return slugs.length > 0 ? slugs : [{ slug: "_" }]
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = getBlogPost((await params).slug)
  if (!post) return {}
  return {
    title: post.title,
    description: post.summary || undefined,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary || undefined,
      publishedTime: post.date,
      images: [post.titleImage ?? "/images/hero-art.jpg"],
    },
  }
}

export default async function PostPage({ params }: PostPageProps) {
  const post = getBlogPost((await params).slug)
  if (!post) notFound()

  const topics = topicsOf(post.tags)
  const related = getRelatedPosts(post, 2)
  const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties

  return (
    <article className="relative isolate">
      <PageBackdrop position="50% 10%" />
      {/* 624px of text: 60 to 75 characters per line. Images and tables may be wider, see .prose-post. */}
      <div className="mx-auto max-w-[672px] px-4 pb-12 pt-32 sm:px-6">
        <Link
          href="/blog"
          className="rise group inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-black/40 px-4 text-sm text-fg-soft transition-colors hover:border-highlight/40 hover:text-highlight"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          All posts
        </Link>

        <header className="mt-8">
          <h1 className="rise heading-post" style={delay(60)}>
            {post.title}
          </h1>
          {post.summary && (
            <p className="rise mt-6 lead text-fg-soft" style={delay(120)}>
              {post.summary}
            </p>
          )}
          <div className="rise mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4" style={delay(180)}>
            <p className="font-mono text-caption leading-relaxed text-fg-muted">
              {post.author && <span className="text-fg">{post.author} · </span>}
              <time dateTime={post.date}>{formatDay(post.date)}</time> ·{" "}
              <span className="whitespace-nowrap">{post.readingMinutes} min read</span>
              {post.draft && <span className="text-brand"> · Draft, not published</span>}
            </p>
            <CopyLinkButton url={`${SITE_URL}/blog/${post.slug}/`} />
          </div>
        </header>

        {post.titleImage && (
          <div className="relative mt-10 aspect-video overflow-hidden rounded-2xl border border-line min-[960px]:-mx-[118px]">
            <Image
              src={post.titleImage}
              alt=""
              fill
              priority
              sizes="(min-width: 960px) 860px, 100vw"
              className="object-cover"
            />
          </div>
        )}

        <div className="mt-12">
          <PostContent content={post.content} slug={post.slug} tableOfContents={post.words > LONG_POST_WORDS} />
        </div>

        <footer className="mt-16 border-t border-line pt-8">
          {topics.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="More posts by topic">
              {topics.map(({ slug, name }) => (
                <li key={slug}>
                  <Link
                    href={`/blog/?topic=${slug}`}
                    className="chip min-h-11 px-4 hover:border-highlight/40 hover:text-highlight sm:min-h-9"
                  >
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {post.tags.length > 0 && (
            <p className="mt-5 meta text-fg-muted">{post.tags.map((tag) => `#${tag}`).join("  ")}</p>
          )}

          {related.length > 0 && (
            <section className="mt-12" aria-labelledby="related-posts">
              <h2 id="related-posts" className="eyebrow text-brand">
                Read next
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {related.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/blog/${other.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-panel/80 transition-colors duration-500 hover:border-line-strong"
                  >
                    {other.titleImage && (
                      <div className="relative aspect-video overflow-hidden">
                        <Image
                          src={other.titleImage}
                          alt=""
                          fill
                          sizes="(min-width: 640px) 302px, 100vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <p className="meta text-fg-muted">{other.readingMinutes} min read</p>
                      <h3 className="mt-2 title transition-colors group-hover:text-highlight">{other.title}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </footer>
      </div>
    </article>
  )
}
