---
type: Architecture Decision
schemaVersion: 2
title: rendering is plain mmdc, themed per mode, with triage as written procedure
description: The Mermaid CLI runs directly, with one config per mode
tags: [rendering]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/mermaidjs-diagrams/SKILL.md
  - skills/mermaidjs-diagrams/resources/pattern_render_markdown.md
  - skills/mermaidjs-diagrams/resources/render_troubleshooting.md
---

# MJ-006: rendering is plain mmdc, themed per mode, with triage as written procedure

## Relates to

- [MJ-004](MJ-004-design-profile-colours.md) (the config source).
- [MJ-007](MJ-007-examples-and-evals-leave.md) (what else left with the render wrapper).

## Decision

### The lens

#### Given

`mmdc` drives a real Chromium, so a render can fail for reasons unrelated to the diagram.
The causes are the package cache, a missing browser, a sandbox denial or the network.
An undifferentiated failure teaches an agent to blame the diagram, the one thing it can edit.
The skill once wrapped `mmdc` in a script that classified and retried these failures.
Slopstopper now parses the MermaidJS syntax in every Markdown Code Fence, so a lint-clean diagram that fails to render almost always has an environmental cause.

#### We prefer

`npx -p @mermaid-js/mermaid-cli mmdc` run directly, two variants by default (dark on transparent, default on white).
With a profile, `design_profile.ts mermaid-config` writes one config per mode on the profile's own theme, passed with `-c`.
`resources/render_troubleshooting.md` holds the triage ladder: classify from stderr, apply that class's remedy, re-render, verify each output is a real image.
MermaidJS syntax is published in Markdown Code Fences; rendered images stay local for inspection.
Over a wrapper script that owns triage, or rendering with a stock theme when a profile exists.

#### Because

Classification is procedure an agent can follow without code to maintain or test.
Keeping the procedure stops agents damaging a diagram that already passed the gates.

#### Unless

Rendering becomes routine in CI, where an automated classifier would pay for its tests.

## Consequences

### Pros

- The scripts directory is TypeScript only, with no browser-dependent code.

### Cons

- A render with a profile is three commands rather than one flag.
- An upstream stderr wording change surfaces only when an agent reads the triage table.
