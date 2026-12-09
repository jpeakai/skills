# DT-025: flowchart and state diagrams draw SVG labels, so edge labels read in both modes

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-04 |
| **Provenance** | A sweep of every Mermaid 12.4.0 theme variable and label setting for edge label contrast, then the five repaired examples rendered with HTML and SVG labels on light and dark hosts, measured from screenshot pixels |
| **Relates to** | relates to DT-023 (MermaidJS Frontmatter is the only styling a published diagram carries) |
| **Enforced in** | the mermaidjs-diagrams skill's `scripts/design_profile.ts` (`mermaid-config --diagram`) and its tests; the examples harness's profile post-check |

## Decision

### The lens

#### Given

When a diagram's MermaidJS Frontmatter pins no theme, the host's theme draws its edge labels.
Mermaid's dark theme backs an HTML edge label with an opaque `#585858` box under `#ccc` text, 4.43:1.
An SVG edge label's box is drawn at half opacity, so the host page shows through it: about 7.8:1 in a flowchart and 11:1 in a state diagram on a dark page.
An ER relationship label is the reverse: its HTML label already reaches 11:1, and its SVG label falls to 4.43:1.

#### We prefer

`mermaid-config --diagram TYPE` printing `htmlLabels: false` for flowchart and state diagrams, and nothing for other types, over one MermaidJS Frontmatter for every diagram type

#### Because

The half-opacity box lets each host's own page colour do the work that one fixed colour cannot do in both modes, with no colour stated in the MermaidJS Frontmatter

#### Unless

Mermaid gives HTML edge labels a box that passes in its dark theme, or an SVG label stops drawing its box translucent

## Consequences

### Pros

- Flowchart and state edge labels pass 4.5:1 in both modes without the linter's tolerance.
- Each diagram's MermaidJS Frontmatter names its own diagram type, so the post-check knows which config to expect.

### Cons

- The edge line shows through an SVG label's box, which the linter accepts.
- Node labels become SVG text too, which wraps slightly differently from HTML.
