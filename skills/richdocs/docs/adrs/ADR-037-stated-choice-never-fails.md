# ADR-037: a brand's stated choice is reported by a gate, never failed

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02 |
| **Provenance** | Maintainer direction while aligning the decision logs with design-profiles: reasonable defaults must never interfere with user taste |
| **Relates to** | supersedes ADR-016; supersedes in part ADR-012 (the gate failing the build on a brand's stated pairings) and ADR-013 (gates that fail a brand's stated ramps, including the deuteranopia separation checks); applies design-profiles DT-012, DT-004 and DT-028 |
| **Enforced in** | `scripts/themecheck.py` |

## Decision

### The lens

#### Given

`themecheck.py` fails the build when a built-in theme's pairings or ramps miss a contrast or colour-vision threshold.
Brands state values by choice: OsakaNights' pastel series, V2's yellow, a brand's own diverging pair.
ADR-016 let one such choice through only by an explicit per-theme waiver.
design-profiles holds that defaults maximise contrast while a stated deviation is the author's choice and never a failure (DT-012), that CVD safety never blocks (DT-004), and that a seed may override any final value (DT-028).

#### We prefer

A gate that reports every miss on a value the brand stated as information, and fails only what the defaults produced.
Over failing the build on a brand's stated choices, or requiring a waiver to keep them.

#### Because

Reasonable defaults exist to fill gaps, never to override taste.
A gate that fails a deliberate choice pushes the brand toward colours it does not own, which is the defect ADR-012 set out to stop.
A waiver for every deliberate choice is ceremony once stated values never fail.

#### Unless

A miss comes from the defaults rather than from a stated value; that remains a failure, fixed in the defaults.

## Consequences

### Pros

- Brands ship as designed, with every miss still visible.
- No waiver mechanism to maintain.

### Cons

- A stated value can ship below a contrast or CVD threshold.
