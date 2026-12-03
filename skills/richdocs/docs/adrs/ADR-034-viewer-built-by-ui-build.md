# ADR-034: the viewer page is built by the UI Build, not written by hand

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-11-21; superseded in part |
| **Provenance** | ADR-034 in the richdocs ADR log (resources/adr-log.md), 2026-11-21; applies root ADR-0011 |
| **Relates to** | superseded in part by ADR-035 (classic helpers kept for the showcase); supersedes in part ADR-008 |
| **Enforced in** | `web/richdocs-ui/`, `scripts/md2html.py`, `assets/viewer.html` |

## Decision

### The lens

#### Given

The viewer chrome was being rebuilt from shadcn components, which need React, Tailwind and a bundler.
The skill itself must stay Tier B: no toolchain on an end user's machine.
ADR-008's generator split and `#rd-config` contract stay.

#### We prefer

`web/richdocs-ui/` builds `assets/viewer.html` (the shell, still the only file with `{{...}}`), `assets/viewer.bundle.js` (one IIFE) and `assets/viewer.bundle.css`.
These are Generated Files, committed, and `make ci` fails when they are stale.
The React header owns `#rd-toc-toggle`, `#rd-theme-toggle` and `#rd-title`; the classic helpers stay hand-written and inlined before the bundle, because the showcase shares them.
md2html escapes `</script` in the bundle.
Tailwind's reset is scoped away from `#rd-article`, `#rd-toc` and `.rd-zoom`, so rendered markdown keeps browser defaults.
The seam tests are `test_viewer_bundle_has_no_template_placeholders` and `test_assembled_html_inlines_every_asset`; the header's contract markup is pinned by a fixture here and by `Header.test.tsx` in the UI Build.
Over hand-written `viewer.html`, `viewer.css` and `viewer.js`.

#### Because

When a page needs a toolchain the skill must not ship, build it beside the skill and ship only its output.
Pin the seam on both sides of the build.

#### Unless

The skill may ship a toolchain to end users.

## Consequences

### Pros

- The viewer uses shadcn components while the skill stays Tier B.

### Cons

- Generated assets must be rebuilt and committed with every UI change.
