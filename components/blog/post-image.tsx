"use client"

import { type CSSProperties, type MouseEvent, useCallback, useState } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { Maximize2, X } from "lucide-react"

interface PostImageProps {
  src: string
  alt: string
  title?: string
  width: number
  height: number
  /** Leaves the text column on wide screens, see .prose-post in globals.css. */
  wide: boolean
}

/**
 * An image in a blog post that opens large on a tap or click. On phones the large version is wider than the screen
 * and can be moved around, because the small labels in charts and screenshots are the reason to open it.
 */
export function PostImage({ src, alt, title, width, height, wide }: PostImageProps) {
  const [open, setOpen] = useState(false)

  // A native <dialog> brings focus handling, Escape and the top layer. It only exists while it is open.
  const showDialog = useCallback((dialog: HTMLDialogElement | null) => {
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    document.documentElement.style.overflow = "hidden"
    return () => {
      document.documentElement.style.overflow = ""
    }
  }, [])

  // Closing the dialog itself, not just removing it, puts the focus back on the image.
  const close = (event: MouseEvent<HTMLElement>) => event.currentTarget.closest("dialog")?.close()

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Enlarge image: ${alt || "figure"}`}
        className="group relative block w-full cursor-zoom-in"
      >
        <Image
          src={src}
          alt={alt}
          title={title}
          width={width}
          height={height}
          data-wide={wide ? "" : undefined}
          sizes={wide ? "(min-width: 960px) 860px, 100vw" : "(min-width: 728px) 680px, 100vw"}
        />
        <span
          aria-hidden
          className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white transition-opacity sm:right-3 sm:top-3 sm:h-8 sm:w-8 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <Maximize2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        </span>
      </button>

      {/* Outside the text, because a <dialog> must not be inside a paragraph. */}
      {open &&
        createPortal(
          <dialog
            ref={showDialog}
            onClose={() => setOpen(false)}
            aria-label={alt || "Enlarged image"}
            className="m-0 h-full max-h-none w-full max-w-none overflow-auto overscroll-contain bg-black/95 p-0 text-fg backdrop:bg-black/60"
          >
            <div
              className="flex min-h-full w-max min-w-full items-center justify-center px-4 py-20 sm:px-6"
              onClick={(event) => event.target === event.currentTarget && close(event)}
            >
              <Image
                src={src}
                alt={alt}
                width={width}
                height={height}
                sizes="1600px"
                style={{ "--large": `${Math.min(Math.max(width, 1100), 1600)}px` } as CSSProperties}
                className="h-auto w-[1100px] max-w-none rounded-lg border border-line-strong md:w-[min(var(--large),calc(100vw-4rem))]"
              />
            </div>
            <button type="button" onClick={close} aria-label="Close" className="fixed right-4 top-4 btn-icon h-11 w-11 bg-black/80">
              <X className="h-4 w-4" />
            </button>
          </dialog>,
          document.body,
        )}
    </>
  )
}
