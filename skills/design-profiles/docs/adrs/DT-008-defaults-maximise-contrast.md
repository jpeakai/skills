# DT-008: defaults maximise text contrast; a stated deviation is reported, never failed

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02 |
| **Provenance** | Maintainer reset of the design-profiles decisions, 2026-12-02: the records state the current design only |
| **Relates to** | DT-005 (a seed may state any value) |
| **Enforced in** | `scripts/profiles.ts` |

## Decision

### The lens

#### Given

Every text role is checked on every ground or fill it can sit on, in both modes, against WCAG 2.2.

#### We prefer

Defaults that clear each role's target with the most contrast its tier allows, so `muted-foreground` stays distinct from `foreground`.

| Seed states | A miss is | Reported as |
|---|---|---|
| nothing that drives the pair | a defect in the defaults | a build failure, fixed in the defaults |
| a value that drives the pair | the author's choice | information, never a failure |

Colour-vision separation (for example adjacent categorical colours under deuteranopia) is measured and reported, and never blocks: it informs a choice, it does not make one.
Over failing every miss regardless of who chose the colour, or blocking on colour-vision checks.

#### Because

The defaults are ours and must be right; a stated colour is the author's and must survive.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Brands ship as designed, with every miss still visible.

### Cons

- A stated value can ship below a threshold.
