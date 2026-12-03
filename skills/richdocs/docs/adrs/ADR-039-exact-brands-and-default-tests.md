# ADR-039: osakanights and v2ai render exactly from their profiles; the scraped brands test the defaults

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02; superseded in part |
| **Provenance** | Maintainer direction while aligning the decision logs with design-profiles |
| **Relates to** | supersedes in part ADR-028 (the clause that design-profiles ships the built-in brands as exact-accent example seeds); applies design-profiles DT-034; superseded in part by ADR-043 (gandalf among the scraped brands) |
| **Enforced in** | `resources/themes/`, `scripts/showcase.py` |

## Decision

### The lens

#### Given

richdocs ships six built-in brands.
osakanights is the maintainer's own customised theme, and v2ai is the maintainer's employer's brand pack.
fernline, gandalf, freshgreens and locomotif were derived from web scraping.
ADR-028 treated every built-in brand alike: design-profiles ships each as an exact-accent example seed.

#### We prefer

osakanights and v2ai rendered from their design profiles exactly as their built-in themes render, checked side by side in the showcase.
fernline, gandalf, freshgreens and locomotif rendered from their profiles as tests of the reasonable defaults.
Over holding all six brands to the same exact-accent standard.

#### Because

The two real brands prove richdocs can carry a customised personal theme and a company brand through a profile without loss.
The scraped brands matter less in themselves, so their value is in exercising the defaults across varied inputs.

#### Unless

Another real brand needs exact support, which then joins osakanights and v2ai.

## Consequences

### Pros

- Effort goes first to the brands in real use.

### Cons

- A scraped brand can look different from its built-in theme where the defaults decide.
