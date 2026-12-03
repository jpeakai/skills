# ADR-032: a brand switch keeps the viewer's mode

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-11-03 |
| **Provenance** | ADR-032 in the richdocs ADR log (resources/adr-log.md), 2026-11-03 |
| **Relates to** | supersedes in part ADR-011 |
| **Enforced in** | `web/richdocs-ui/` |

## Decision

### The lens

#### Given

The gallery exists to compare brands.
Forcing each brand's `defaultTheme` on every switch flipped the mode under the reader, so dark could not be compared with dark, nor light with light.

#### We prefer

The opening brand's `defaultTheme` sets the mode the gallery opens in.
A later brand switch keeps the current mode; only the mode toggle changes it.
The single-brand showcase is unaffected: it opens in its brand's `defaultTheme`.
Over each brand forcing its own mode on selection.

#### Because

A comparison control changes one variable at a time.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Brands can be compared in the same mode.

### Cons

- A brand may first appear in a mode other than its default.
