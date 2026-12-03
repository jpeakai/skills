# ADR-010: The brandpack is paired with the doc, not with the output directory

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-010 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | superseded in part by ADR-042 (no brandpack file remains; each page inlines its theme.css) |
| **Enforced in** | `scripts/md2html.py` |

## Decision

### The lens

#### Given

Multi-file mode wrote one `design-tokens.json` per output dir, fetched by a fixed name, so a second doc rendered with a different `--theme` into the same dir **silently overwrote the first doc's brandpack**, and both then loaded the survivor's palette.
A shared mutable filename in a dir designed to hold many docs was the bug.

#### We prefer

The pack is paired with the doc, exactly as the markdown already is: `<stem>.md`, `<stem>.html`, **`<stem>.tokens.json`**.
The filename travels in `#rd-config` as `tokensSource`, so the viewer fetches its own pack.
Over one fixed-name brandpack per output directory.

#### Because

In a directory that holds N of something, nothing may have a fixed singular name. If a file is *about* a doc, name it after the doc.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- One output dir can hold any mix of themes.
- The "edit the tokens in the output dir and refresh" loop still works; the file is named after the doc.

### Cons

- Two docs with the same stem in one dir still collide.
