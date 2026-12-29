"use client"

import { useEffect, useState } from "react"
import { Check, Link2 } from "lucide-react"

/** Copies the public address of a post, without any "?topic=" or "#section" the reader arrived with. */
export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      // The browser refused access to the clipboard: show the address so it can be copied by hand.
      window.prompt("Copy this link:", url)
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-black/40 px-4 text-sm text-fg-soft transition-colors hover:border-highlight/40 hover:text-highlight"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-brand" /> : <Link2 className="h-3.5 w-3.5" />}
      {/* Both labels share one cell, so the button keeps its width. */}
      <span className="grid" aria-live="polite">
        <span className={`col-start-1 row-start-1 ${copied ? "invisible" : ""}`}>Copy link</span>
        <span className={`col-start-1 row-start-1 ${copied ? "" : "invisible"}`}>Copied</span>
      </span>
    </button>
  )
}
