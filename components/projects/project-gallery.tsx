"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react"
import type { GalleryImage } from "@/lib/projects"

/**
 * Screenshot grid for a project page. A click opens the image in a lightbox (a native <dialog>,
 * so focus, Escape and the top layer come for free); arrow keys and the buttons page through.
 */
export function ProjectGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<number | null>(null)

  const open = (i: number) => {
    setIndex(i)
    dialog.current?.showModal()
    document.documentElement.style.overflow = "hidden"
  }
  const close = useCallback(() => dialog.current?.close(), [])
  // Clicks on the empty space around the image close the lightbox.
  const closeOnBackdrop = (event: React.MouseEvent) => {
    if (event.target === event.currentTarget) close()
  }
  const step = useCallback(
    (delta: number) => setIndex((i) => (i === null ? i : (i + delta + images.length) % images.length)),
    [images.length],
  )

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    const onClose = () => {
      document.documentElement.style.overflow = ""
      setIndex(null)
    }
    el.addEventListener("close", onClose)
    return () => el.removeEventListener("close", onClose)
  }, [])

  useEffect(() => {
    if (index === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1)
      if (event.key === "ArrowLeft") step(-1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, step])

  const current = index === null ? null : images[index]

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image, i) => {
          const ratio = image.width / image.height
          const cover = ratio >= 1.3 && ratio <= 2.1
          return (
            <figure key={image.src} className="group">
              <button
                type="button"
                onClick={() => open(i)}
                aria-label={`Open screenshot: ${image.caption ?? `${name} ${i + 1}`}`}
                className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[#050909] transition-colors hover:border-[var(--color-accent)]/50 focus-visible:border-[var(--color-accent)] focus-visible:outline-none"
              >
                <Image
                  src={image.src}
                  alt={image.caption ?? `${name} screenshot ${i + 1}`}
                  fill
                  sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                  unoptimized={image.src.endsWith(".svg")}
                  className={
                    cover
                      ? "object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                      : "object-contain p-3 transition-transform duration-500 group-hover:scale-[1.02]"
                  }
                />
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-[var(--color-text-primary)] opacity-0 transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </button>
              {image.caption && (
                <figcaption className="mt-3 text-sm leading-snug text-[var(--color-text-muted)]">{image.caption}</figcaption>
              )}
            </figure>
          )
        })}
      </div>

      <dialog
        ref={dialog}
        aria-label={`${name} screenshots`}
        onClick={closeOnBackdrop}
        className="m-0 h-full max-h-none w-full max-w-none bg-black/95 p-0 text-[var(--color-text-primary)] backdrop:bg-black/60"
      >
        {current && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-4 py-6 sm:px-16" onClick={closeOnBackdrop}>
            <div className="relative flex min-h-0 w-full flex-1 items-center justify-center" onClick={closeOnBackdrop}>
              <Image
                key={current.src}
                src={current.src}
                alt={current.caption ?? `${name} screenshot ${index! + 1}`}
                width={current.width}
                height={current.height}
                sizes="100vw"
                unoptimized={current.src.endsWith(".svg")}
                className="h-auto max-h-full w-auto max-w-full rounded-lg border border-[var(--color-border-strong)] object-contain"
              />
            </div>
            <div className="flex w-full max-w-4xl items-center justify-between gap-4">
              <p className="text-sm text-[var(--color-text-secondary)]">{current.caption}</p>
              {images.length > 1 && (
                <span className="shrink-0 font-mono text-xs text-[var(--color-text-muted)]">
                  {index! + 1} / {images.length}
                </span>
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-black/60 transition-colors hover:border-[var(--color-accent)]/60 hover:text-[var(--color-accent)]"
        >
          <X className="h-4 w-4" />
        </button>
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous screenshot"
              className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-black/60 transition-colors hover:border-[var(--color-accent)]/60 hover:text-[var(--color-accent)]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next screenshot"
              className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-black/60 transition-colors hover:border-[var(--color-accent)]/60 hover:text-[var(--color-accent)]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </dialog>
    </>
  )
}
