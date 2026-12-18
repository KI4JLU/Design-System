---
id: LAY-02
title: The page width is a Container size
status: accepted
rule: A page's width is a `Container` `size` (`page`, `content`, `reading`), never a `max-w-*`
  class at the call site.
why: Three named widths give every page one of three measures; a call-site width is a fourth that
  nobody can find again.
enforcement: review-only
enforcementNote: "`design-system/layout-only-classname` only checks controls, and `Container` is a
  composition component (KI-711)."
decided: 2026-09-10
decidedIn: cef2ea4
---

Three named roles: `page` (1440px, the page maximum — dashboards, wide tables, editor views),
`content` (1000px — the ordinary page of cards, grids and sections) and `reading` (672px —
running text or form fields). A new page starts at `content`. If the width you need has no name,
add a token and a variant in the design system — see `container.mdx`, which also carries the
measured characters per line per width.
