# ADR-021: a heading sidebar is navigation, not rung 4

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-24 |
| **Provenance** | ADR-021 in the richdocs ADR log (resources/adr-log.md), 2026-09-24 |
| **Relates to** | refines ADR-002 |
| **Enforced in** | `web/richdocs-ui/`, `assets/viewer.bundle.js` |

## Decision

### The lens

#### Given

Long companions had no navigation, so readers scrolled end to end.
A sidebar patched into one generated page worked, but regeneration erased it, because the HTML is never the source (ADR-001).
ADR-002 had filed every sidebar under rung 4 (a standalone SPA), which left no home for the simplest kind: an index of the document's own headings.

#### We prefer

The viewer builds a collapsible sidebar from the rendered `h1` to `h4` headings whenever a document has three or more.
It lives in `assets/viewer-toc.js`, hoisted before `viewer.js` like the other renderers, and runs once after the markdown is parsed and before any fenced block is upgraded.
Anchors are GitHub-style slugs, unique in document order (`setup`, `setup-1`), and never reuse an id already on the page.
Selecting an entry scrolls to the heading, records the fragment, marks the entry `aria-current` and moves focus to the heading.
The wide layout remembers collapsed or open in `localStorage` (`richdocs-toc`).
Below 72rem the sidebar becomes a drawer that always opens closed, takes focus when opened, and closes on Escape, on an outside tap, or on a choice.
The article keeps its 52rem column, and print hides the sidebar.
Fewer than three headings leaves the page exactly as before.
Over treating every sidebar as rung 4.

#### Because

Rung 4 is **routing and views**: state the markdown does not hold.
A feature derived wholly from the rendered document, and rebuilt on every render, belongs in the companion.
Ask "could the markdown alone regenerate this?" If yes, it is not rung 4.

#### Unless

The sidebar starts holding state the markdown does not, which makes it rung 4.

## Consequences

### Pros

- The sidebar is derived, never authored, so ADR-001 holds: it is rebuilt on every render, in both output modes.

### Cons

- Its behaviour is tested in happy-dom, which makes bun and happy-dom test-time dependencies.
- Which heading is under the header needs a layout engine, so it is checked in a real browser.
