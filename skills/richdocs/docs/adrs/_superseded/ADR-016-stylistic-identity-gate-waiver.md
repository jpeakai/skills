# ADR-016: a stated stylistic identity waives a gate via an explicit per-theme waiver

| Field | Value |
|---|---|
| **Status** | Superseded, 2026-09-06 |
| **Provenance** | ADR-016 in the richdocs ADR log (resources/adr-log.md), 2026-09-06 |
| **Relates to** | superseded by ADR-037 (a brand's stated choice never fails a gate, so no waiver is needed) |
| **Enforced in** | `scripts/themecheck.py` |

## Decision

### The lens

#### Given

OsakaNights' `Ghibli Pastel` series (L0.80/C0.11) is a defining identity, used identically Day/Night.
On the light plot its marks are about 1.7:1, under the 3:1 mark-contrast rule.
The maintainer ruled the palette higher priority than that gate (three times); marks are always legended and clear CVD adjacency (ΔE 9.3).

#### We prefer

A pack may declare `waivers.seriesContrast` (a required justification string).
`check_series` then skips mark-contrast for the PRIMARY series only, prints a visible `[note]`, still enforces CVD adjacency, and still checks `seriesAlt` strictly.
No waiver means the strict rule for every other pack.
Over a silent global loosening of the gate.

#### Because

When a deliberate stated identity conflicts with a gate, the identity wins, but only via an explicit, self-printing, per-artifact waiver, never a silent global loosen.
Waive the negotiable check (contrast, mitigated by labels), never the non-negotiable one (CVD distinguishability).

#### Unless

A stated choice stops failing gates at all (it did: see ADR-037).

## Consequences

### Pros

- The identity ships, and the waiver prints its justification.

### Cons

- Every identity that conflicts with a gate needs its own waiver.
