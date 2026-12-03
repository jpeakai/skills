# RD-024: the showcase builds each brand's theme construction from its seed.css with the vendored producer

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | A store profile made with `init --preset` lost its Theme Construction section without a word, because the construction came from a generated file holding only the five examples |
| **Relates to** | Extends RD-003 (a narrower vendored copy), RD-023 (the Sankey every brand shows); replaces the generated construction file RD-010 and RD-016 name; applies design-profiles DT-002 and DT-020 |
| **Enforced in** | `scripts/showcase.py`, `vendor/design-profiles/scripts/`, `resources/themes/<name>/seed.css` |

## Decision

### The lens

#### Given

Every brand the showcase shows is a theme.css built by design-profiles from a seed.css: built-in themes, store profiles and ad-hoc builds alike.
The Theme Construction Sankey needs the producer's lineage, which theme.css does not carry.
A construction precomputed at UI Build time covers only the brands known then, so any other brand loses the section.

#### We prefer

The showcase finds each brand's seed.css beside its theme.css and runs the vendored producer (`bun vendor/design-profiles/scripts/profiles.ts construction SEED.css`) at generation time.
The rebuilt colours must equal the brand's theme.css in both modes.
A missing seed.css or a mismatch stops the showcase with the path and the cause.
Built-in themes ship their seed.css beside theme.css so they take the same path.

The vendored copy is only the producer's runtime modules, byte-identical to design-profiles and held so by a root test, refreshed with `make vendor-design-profiles`.
Over a generated construction file, a section that disappears for unknown brands, or a construction shown beside a theme.css it no longer describes.

#### Because

A seed.css and its theme.css are all the construction needs, so the showcase can always draw it.
Building from the producer's own code means the Sankey cannot drift from what design-profiles builds.
A silent gap or a stale theme would make the visual test bench approve something it never checked.

#### Unless

design-profiles writes the lineage into theme.css itself; then the showcase reads it and vendors nothing.

## Consequences

### Pros

- Every brand kind shows its construction, and a stale theme.css is caught when the showcase runs.
- No Generated File to keep fresh; the UI Build no longer imports design-profiles.

### Cons

- The showcase needs Bun at generation time and spends one producer build per brand.
- A theme.css shipped without its seed.css can no longer be shown.
