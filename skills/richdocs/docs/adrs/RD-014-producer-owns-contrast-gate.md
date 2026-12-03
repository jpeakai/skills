# RD-014: design-profiles is the only contrast gate; richdocs runs none of its own

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer direction during the richdocs decision reset, 2026-12-03; replaces the gate in ADR-012 and the themecheck clause of ADR-042, keeps ADR-037's "a stated choice is reported, never failed"; retires ADR-013's ramp gates and ADR-016's waiver |
| **Relates to** | RD-010 (every theme is the producer's build), RD-013 (the roles the page pairs); applies design-profiles DT-001 and DT-008 |
| **Enforced in** | `SKILL.md`, `resources/rich-blocks.md`, `scripts/Makefile` (no theme gate) |

## Decision

### The lens

#### Given

Every theme richdocs renders is a theme.css built by design-profiles (RD-010).
The build already scores every text pairing the page renders, in both modes: body and muted text and links on the page, card and muted grounds, text on the primary fill, status text, and graph node labels (`foreground` on `primary-subtle`).
Only the producer knows which values the seed stated, so only it can tell a defect in the defaults from a brand's choice (DT-008).
richdocs once ran its own gate, `themecheck.py`, which could not make that distinction and failed both alike.

#### We prefer

design-profiles as the single contrast gate: `build` fails a defect in the defaults, reports a stated choice as information, and `status` lists every verdict.
richdocs reads theme.css and checks no colour pairing; a theme that reads badly is fixed in its seed.css and rebuilt.
Over a second gate in richdocs that re-scores the producer's output without knowing what was chosen.

#### Because

A gate belongs with the one component that knows intent; a second gate either duplicates the first or contradicts it.

#### Unless

richdocs renders a pairing the producer does not score; then that pairing is added to the producer's checks, not to a richdocs gate.

## Consequences

### Pros

- One verdict per pairing, and a brand's stated choice is never failed downstream.
- richdocs' CI no longer depends on contrast arithmetic it does not own.

### Cons

- A new richdocs surface that pairs two roles in a new way is unchecked until design-profiles adds the pair.
