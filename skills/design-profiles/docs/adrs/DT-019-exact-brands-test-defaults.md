# DT-019: osakanights and v2ai must render exactly; the scraped brands test the defaults, all checked in the showcase

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02; superseded in part |
| **Provenance** | Maintainer reset of the design-profiles decisions, 2026-12-02: the records state the current design only |
| **Relates to** | DT-004 (defaults), DT-005 (a seed may state any value); superseded in part by DT-021 (the gandalf seed) |
| **Enforced in** | `resources/examples/`, the richdocs showcase |

## Decision

### The lens

#### Given

Six example brands ship as seeds. osakanights is the maintainer's own customised theme, v2ai is the maintainer's employer's brand, and fernline, gandalf, freshgreens and locomotif were scraped from websites.
Taste is judged by looking.

#### We prefer

- osakanights and v2ai: seeds that state whatever it takes for their theme.css to render exactly as the brands do.
- fernline, gandalf, freshgreens and locomotif: seeds that state little beyond their colour and fonts, so they exercise the reasonable defaults across varied inputs.
- The richdocs showcase as the bench where every brand is checked in light and dark across every content type, including a Sankey from seed values to derived values and shadcn/ui components shown with the roles they use.

Over holding every example to the same standard, or judging profiles from files and tests alone.

#### Because

The two real brands prove a profile can carry a personal theme and a company brand without loss; the scraped brands are most useful as tests of the defaults.

#### Unless

Another real brand needs exact support; it joins osakanights and v2ai.

## Consequences

### Pros

- Effort goes to the brands in real use, and weak defaults show up on the scraped ones.

### Cons

- A scraped brand can differ from its website where the defaults decide.
