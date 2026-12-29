/** Small Markdown plugins for blog posts, used by components/blog/post-content.tsx. */

/** The few parts of a Markdown or HTML syntax tree node these plugins touch. */
interface TreeNode {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  data?: Record<string, unknown>
  children?: TreeNode[]
}

const CALLOUTS: Record<string, string> = {
  NOTE: "Note",
  TIP: "Tip",
  IMPORTANT: "Important",
  WARNING: "Warning",
  CAUTION: "Caution",
}

/** Turns GitHub's `> [!NOTE]` quotes into callout boxes. */
export function remarkCallouts() {
  return (tree: TreeNode) => {
    for (const node of tree.children ?? []) {
      const text = node.type === "blockquote" ? node.children?.[0]?.children?.[0] : undefined
      const kind = text?.type === "text" ? text.value?.match(/^\[!([A-Z]+)\][ \t]*(?:\n|$)/) : null
      if (!text || !kind || !CALLOUTS[kind[1]]) continue

      text.value = text.value?.slice(kind[0].length)
      node.data = { hName: "aside", hProperties: { className: ["callout", `callout-${kind[1].toLowerCase()}`] } }
      node.children?.unshift({
        type: "paragraph",
        data: { hProperties: { className: ["callout-title"] } },
        children: [{ type: "text", value: CALLOUTS[kind[1]] }],
      })
    }
  }
}

const isBlank = (node: TreeNode) => node.type === "text" && !node.value?.trim()

/** Marks a paragraph that is only an image, and the italic paragraph after it as its caption. */
export function rehypeFigures() {
  return (tree: TreeNode) => {
    const blocks = (tree.children ?? []).filter((node) => node.type === "element")
    const holdsOnly = (node: TreeNode | undefined, tagName: string) => {
      const children = node?.tagName === "p" ? (node.children ?? []).filter((child) => !isBlank(child)) : []
      return children.length === 1 && children[0].tagName === tagName
    }
    blocks.forEach((node, index) => {
      if (!holdsOnly(node, "img")) return
      node.properties = { ...node.properties, className: ["figure"] }
      const next = blocks[index + 1]
      if (holdsOnly(next, "em")) next.properties = { ...next.properties, className: ["figure-caption"] }
    })
  }
}

const textOf = (node: TreeNode): string => node.value ?? (node.children ?? []).map(textOf).join("")

const element = (tagName: string, className: string[], children: TreeNode[]): TreeNode => ({
  type: "element",
  tagName,
  properties: { className },
  children,
})

/**
 * Puts a table of contents in front of the first section, so the introduction stays on top. Needs heading ids, so it
 * runs after rehype-slug. Phones get it folded: a long list would push the text off the screen.
 */
export function rehypeTableOfContents() {
  return (tree: TreeNode) => {
    const nodes = tree.children ?? []
    // A "# Heading" in the text is shown as an h2 as well.
    const sections = nodes.filter((node) => node.tagName === "h1" || node.tagName === "h2")
    if (sections.length < 4) return

    const label = (tagName: string): TreeNode => element(tagName, ["toc-title"], [{ type: "text", value: "In this post" }])
    const list = (): TreeNode => ({
      ...element(
        "ol",
        ["toc-list"],
        sections.map((section) =>
          element("li", [], [
            {
              type: "element",
              tagName: "a",
              properties: { href: `#${section.properties?.id}` },
              children: [{ type: "text", value: textOf(section) }],
            },
          ]),
        ),
      ),
    })

    const wide = element("nav", ["toc", "toc-wide"], [label("p"), list()])
    wide.properties = { ...wide.properties, ariaLabel: "In this post" }
    const folded = element("details", ["toc", "toc-folded"], [label("summary"), list()])
    nodes.splice(nodes.indexOf(sections[0]), 0, wide, folded)
  }
}
