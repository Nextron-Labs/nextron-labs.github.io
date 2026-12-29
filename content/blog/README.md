# Writing a blog post

1. Add a Markdown file to this folder. Start from the template below.
2. Open a pull request and merge it into `main`.
3. A few minutes later the post is online at `https://labs.nextron-systems.com/blog/<file-name>/`.

**The exception is drafts.** A file with the line `draft: true` at the top does not appear on the website, even after
it is merged into `main`. See [Drafts](#drafts).

The file name becomes the address: `faster-yara-scans.md` → `/blog/faster-yara-scans/`.
Use lowercase letters, digits and hyphens.

## Template

This post goes online as soon as it is merged:

```markdown
---
title: "Faster YARA scans"
date: 2026-12-15
summary: "One or two sentences for the overview page, link previews and the RSS feed."
author: "Jane Doe"
tags: [yara, performance]
titleImage: /images/blog/faster-yara-scans.png
---

Text in Markdown, starting with `##` for headings.

![What the picture shows](/images/blog/scan-times.png)
```

| Field        | Needed | Notes                                                                          |
| ------------ | ------ | ------------------------------------------------------------------------------ |
| `title`      | yes    | Can be left out if the text starts with a `# Title` line                       |
| `date`       | yes    | `YYYY-MM-DD`; newest posts come first. A future date does not delay publishing |
| `summary`    | no     | Recommended                                                                    |
| `author`     | no     | Shown next to the date                                                         |
| `tags`       | no     | A list                                                                         |
| `titleImage` | no     | Shown on the overview page, at the top of the post and in link previews        |
| `draft`      | no     | `true` hides the post from the website, see [Drafts](#drafts)                  |

## Drafts

To merge a post without publishing it yet, add `draft: true` between the `---` lines at the top of the file:

```markdown
---
title: "Faster YARA scans"
date: 2026-12-15
draft: true
---
```

**To publish the draft**, delete the `draft: true` line and merge that change into `main`.

- The post is left out of the overview page and the RSS feed, and its address shows "not found".
- Don't link to a draft from a published post, because the link would be broken.
- A draft is hidden, not secret. This repository is public, so anyone can read the file on GitHub, and the images in
  `public/images/blog/` are on the website as soon as they are merged.

## My post is not on the website

1. **Is it a draft?** Look for `draft: true` at the top of the file.
2. **Is it merged?** The file has to be in this folder on the `main` branch.
3. **Is the deployment finished?** Look at
   [Deploy to GitHub Pages](https://github.com/Nextron-Labs/nextron-labs.github.io/actions/workflows/deploy-pages.yml).
   It usually takes two to three minutes. If it failed, open the failed run. A mistake such as a missing date or image
   stops the build with a message naming the file, and the website stays as it was until that is fixed.
4. **Is the file name right?** It has to end in `.md` or `.mdx`. This README and files starting with `_` are ignored.

## Images, Markdown and preview

- **Images** go in `public/images/blog/` and are linked as `/images/blog/...`. They are resized automatically.
- **Title images** work best in 16:9, about 1600 × 900 pixels, with the subject in the middle: the overview page cuts
  off the sides.
- **Captions** are a line in italics directly below an image: `*Figure 1. What it shows.*`
- **Callout boxes** work as on GitHub: start a quote with `> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]` or
  `> [!CAUTION]` and write the text in the next lines, each starting with `>`.
- **Markdown** works as on GitHub: tables, task lists, footnotes and code blocks. Code is highlighted if you name
  the language (`yaml`, `bash`, `python`, `go`, …). There is no highlighting for YARA. HTML tags are not rendered.
- **Preview** with `pnpm dev`, then open http://localhost:3000/blog/. Drafts are visible there, marked "Draft".
