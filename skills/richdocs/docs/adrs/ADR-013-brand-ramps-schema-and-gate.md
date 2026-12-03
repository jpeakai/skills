# ADR-013: If a brand ships a ramp, the schema must hold it and the gate must check it

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06; superseded in part |
| **Provenance** | ADR-013 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | extends ADR-012; superseded in part by ADR-037 (gates that fail a brand's stated ramps, including the deuteranopia separation checks) and ADR-042 (the ramps live in theme.css and the producer gates them) |
| **Enforced in** | `scripts/themecheck.py`, `resources/rich-blocks.md` |

## Decision

### The lens

#### Given

The showcase "did not reflect the true colour palette" because it could not: `canvas.plotly.<mode>` held only `series`, so **five sixths** of a documented data-viz system (muted, sequential, diverging ×2, status) had nowhere to live.
The palette was not wrong, it was *absent*, and nothing failed because nothing was looking.

#### We prefer

The schema carries `muted`, `sequential`, `diverging` (`good`/`zero`/`bad`), optional `divergingAlt`, and a top-level `status` (`colours` + `labels`). `themecheck.py` gates every one of them:

- sequential must be **monotone in OKLab lightness** with ΔL ≥ 0.06 (else the steps cannot be ranked);
- the diverging **poles must separate by ΔE ≥ 12 under simulated deuteranopia**;
- the midpoint must be **achromatic** (a hue at zero reads as a value);
- status colours must clear AA **and carry a label** (colour never alone);
- adjacent categorical slots must clear the CVD relief floor.

Over a schema that cannot express what a brand documents.

#### Because

A token schema is a *contract about what can be expressed*. When a brand documents something the schema cannot hold, the schema is the bug.
The moment a ramp becomes expressible, it becomes renderable, so it must simultaneously become **checkable**. Ship the field and the gate in the same change, or you have just built a new way to be silently wrong.

#### Unless

A gate would fail a brand's own stated ramp; ADR-037 makes that information, not a failure.

## Consequences

### Pros

- The gate found a real defect on its first run: V2's categorical slots 4/5 separated by only ΔE 7.7; the order was re-optimised to 13.8.
- Green↔red diverging cannot ship by accident: its poles collapse to ΔE ≈ 1–3.

### Cons

- V2 ships **no** `divergingAlt`, because no green-adjacent hue survives against its pink (scan: hue 160 gives ΔE 1.8; only ≥220, which is blue, clears 12); the honest answer was to omit it, not invent one.
