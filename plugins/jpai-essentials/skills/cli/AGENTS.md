# Maintaining the `cli` skill

Read the [decision records](docs/adrs/README.md) before changing this skill.
Each one carries a **Lens**: a forward-looking rule to apply to the next decision so you don't re-litigate it.

Read only the records directly in `docs/adrs/`: they are the current decisions.
Never read or apply a record in `docs/adrs/superseded/`.
Supersession is whole: the successor restates whatever still holds.
Once a human accepts it, the old record moves to `docs/adrs/superseded/` and keeps its file name.

This file is for maintainers only; operating detail lives in [SKILL.md](SKILL.md) and the resources, and the human explainer in [README.md](README.md).

## Development contract

This is a **knowledge skill** (no `scripts/`, no Makefile `fix`/`ci`).
The gates are documentation gates, run from the repo root (never `cd`):

```bash
# regenerate the README TOC after editing headings
uvx --from md-toc md_toc --in-place --no-list-coherence github --header-levels 4 \
  skills/cli/README.md
# must exit 0 (README diagrams: parse, complexity, contrast)
bunx @jpeakai/remark-lint-slopstopper --mermaid-only skills/cli/README.md
```

Every file must stay **≤ 500 lines** (the `claude_skills/index.md` invariant) and **brand-agnostic** (`agnostic_examples.md`).

## File map

| File | Role |
|------|------|
| `SKILL.md` | agent runtime: trigger frontmatter, route-by-intent table, the non-negotiable conventions, resource pointers |
| `README.md` | human explainer: purpose, quickstart, architecture diagram, pattern catalog, troubleshooting |
| `AGENTS.md` | this file: file map, principles, extension checklist, gotchas |
| `docs/adrs/` | the decision records, one per file, indexed by its `README.md` |
| `resources/cli-foundations.md` | the shared CLI skeleton everything builds on |
| `resources/static-spa-viewer.md` | static HTML SPA viewer (the largest pattern) |
| `resources/gha-templating.md` | workflow templating + glob distillation |
| `resources/git-worktrees.md` | cross-ref worktree lifecycle |
| `resources/svg-diagrams.md` | stencil-pack diagram generation |
| `resources/pr-comments.md` | sticky PR comments + CI-artifact embed |

## Architecture principles

- **Hub-and-spoke.**
  `cli-foundations` is the base; each feature resource is independent and loaded on demand.
  The always-loaded surface (`SKILL.md`) only *routes*.
- **One pattern family per resource**, each self-contained and cohesive.
  A resource that needs two unrelated halves is a split candidate (rebalance the tree, don't trim).
- **Skeletons, not copies.**
  Each resource carries the minimal *load-bearing* skeleton (≈20–60 lines) to paste and adapt.
  It is never a verbatim dump of a real 1000-line implementation, which would be brand-tied and would drift.
- **The cross-cutting conventions live once** in `SKILL.md` (fail-loud, root discovery, packaged assets, output discipline) and are referenced, not repeated, by resources.

## Decision records

Every decision lives in [docs/adrs/](docs/adrs/README.md), one file per record.
Check them before raising a question.

## Extension checklist

- [ ] New pattern?
      Add `resources/<pattern>.md` (problem, mechanism, minimal skeleton, pitfalls), link it up to `SKILL.md` and laterally where it cross-references.
- [ ] Add a row to the `SKILL.md` route-by-intent table **and** the README pattern catalog.
- [ ] Generic names only, with placeholder hex/identifiers and no project nouns.
- [ ] Every touched file ≤ 500 lines; split at a seam if it would exceed.
- [ ] README headings changed → regenerate the TOC (mdtoc).
- [ ] README diagrams → `bunx @jpeakai/remark-lint-slopstopper --mermaid-only` exits 0.
- [ ] Any skeleton that claims to run was sanity-checked, not invented.

## Known gotchas

- **Diagram gate failures:** a same-hue darker *stroke* on a primary fill fails the border-AA check; teal-600 under white text fails text-AA (use teal-700).
  Pair every   `fill:` with an explicit `color:`.
  Primary = 600–700 fill + `stroke:#fff,color:#fff`; secondary = 100-shade fill + 500 stroke + `color:#1e293b`.
- **TOC markers:** the README's `<!--TOC-->` pair must stay; mdtoc fills between them.
  Hand-editing the TOC drifts from the headings.
- **Resource bloat:** `static-spa-viewer.md` is the densest and closest to the ceiling.
  If it grows, split the renderer-specific (Cytoscape vs Plotly) detail into a child rather than trimming the shared skeleton.
- **Skeleton drift:** these are *distilled* skeletons, not synced copies.
  When a source pattern genuinely evolves (e.g. a new verified artifact schema), update the skeleton deliberately.
  Don't auto-track an implementation.
