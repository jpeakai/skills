# ADR-022: the sidebar folds, the article folds, and the showcase shares both

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-29 |
| **Provenance** | ADR-022 in the richdocs ADR log (resources/adr-log.md), 2026-09-29 |
| **Relates to** | extends ADR-021; extended by ADR-035 |
| **Enforced in** | `web/richdocs-ui/` |

## Decision

### The lens

#### Given

A hand-patched companion added a sidebar that collapses to a rail, contents branches that fold per level, and article sections that fold in place.
Regeneration would erase them (ADR-001); the showcase had no navigation.

#### We prefer

`viewer-toc.js` builds all three; styles live in `viewer-toc.css`.
The fold button sits beside its heading, never inside it.
The lone top heading does not fold, and navigating to a heading unfolds everything around it.
A folded body stays in the layout (`height: 0`, `visibility: hidden`), so a diagram re-rendered while folded still measures a real width.
The showcase inlines both files and calls `rdInitToc` with a `header` and `selector`.
Over a separate navigation implementation per page.

#### Because

One module drives both pages, so they cannot drift.
Another page passes options to the module, never forks it.
Anything a fold hides must stay measurable.

#### Unless

The two pages need navigation behaviour options cannot express.

## Consequences

### Pros

- Viewer and showcase navigation cannot drift.

### Cons

- Folded content still occupies layout work.
