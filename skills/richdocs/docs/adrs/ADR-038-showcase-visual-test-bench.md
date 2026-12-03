# ADR-038: the showcase is the visual test bench for every theme and profile

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02 |
| **Provenance** | Maintainer direction while aligning the decision logs with design-profiles, after the showcase fell behind the growing set of semantic roles |
| **Relates to** | extends ADR-011 and ADR-035; applies design-profiles DT-035 |
| **Enforced in** | `scripts/showcase.py`, `web/richdocs-ui/src/showcase/` |

## Decision

### The lens

#### Given

A design profile now covers many semantic roles across page chrome, components, charts, graphs and diagrams.
The showcase renders brands in light and dark across every content type, and it has gaps against those roles.

#### We prefer

The showcase as the one place to check every theme visually, in light and dark, across all content types, as a neat and clean minisite.
It renders every role a profile defines, including:

- a Sankey diagram mapping seed values to the values derived from them
- shadcn/ui components shown with the colour roles each one uses

Over judging themes and profiles from token files, tests or prose alone.

#### Because

Taste is judged by looking, and a role the showcase does not render is a role no one checks.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Every theme or profile change can be seen and approved in one place.

### Cons

- The showcase must grow with every new role.
