# ADR-012: `accent` has three jobs; a gate checks the pairings CSS actually renders

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06; superseded in part |
| **Provenance** | ADR-012 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | superseded in part by ADR-033 (token names) and ADR-037 (the gate failing the build on a brand's stated pairings) |
| **Enforced in** | `scripts/themecheck.py` |

## Decision

### The lens

#### Given

The V2 AI theme shipped **contrast-clean and completely off-brand**.
Its `#FFC000` yellow accent served BOTH text AND fills, but yellow is **1.64:1 on white**: legal as a surface, impossible as text.
Unable to satisfy that token, the pack quietly substituted a cyan V2 does not own, and every check passed. **The gate was green because it was measuring the wrong thing.**

#### We prefer

Split the accent into three tokens, with fallbacks so older packs keep working:

- `accent`: the **fill** (CTAs, rules, active states). No text-contrast duty.
- `onAccent`: the text that sits **on** that fill (defaults to `bg`).
- `link`: the **text-safe** accent for headings and links (defaults to `accent`).

Geometry joins them (`radius`, `pill`), because "square corners" is a brand rule that CSS defaults were silently overriding.
Then `themecheck.py`, wired into `make ci`, validates **the pairings the CSS actually renders**, each check naming the rule it guards. It fails the build; it never "helpfully" adjusts a colour.
Over one accent token asked to be both fill and text.

#### Because

When a design token cannot satisfy every job it is asked to do, the token is wrong: **split it**.
A contrast check that does not mirror the CSS is theatre: check `onAccent`-on-`accent`, not `fg`-on-`bg`, because the button is what the reader has to read.

#### Unless

A gate would fail a brand's own stated pairing; ADR-037 makes that information, not a failure.

## Consequences

### Pros

- No invented colours remain in the V2 pack: every hex is one V2 actually owns.
- A brand with no text-safe accent (V2 has none) declares `link` = its ink and lets the accent reach text as a **rule** (a yellow underline), never as a glyph, which is what the brand does in real life.

### Cons

- Three tokens to set where there was one.
