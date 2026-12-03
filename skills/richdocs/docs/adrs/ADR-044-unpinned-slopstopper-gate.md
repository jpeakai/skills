# ADR-044: the Mermaid gate is unpinned Slopstopper, and the legacy lint retires everywhere

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer direction after `@jpeakai/remark-lint-slopstopper` 0.3.0 shipped with Mermaid 12 support, 2026-12-03 |
| **Relates to** | supersedes in part ADR-026 (one exact `@jpeakai/mermaidjs-lint` version as the gate) and ADR-030 (the pinned Slopstopper version) |
| **Enforced in** | `SKILL.md`, `resources/change-documents.md`, `scripts/package.json`, `scripts/md2html.py`, `scripts/test_md2html.py` |

## Decision

### The lens

#### Given

ADR-026 pinned the legacy lint exactly and derived the viewer's Mermaid from it.
ADR-030 replaced that lint with Slopstopper but still pinned a release that measured Mermaid 11.
Slopstopper 0.3.0 measures diagrams as Mermaid 12.4 renders them, the release the viewer already loads.
A pinned command in a skill goes stale the moment the package ships, and every skill doc must then change.

#### We prefer

Every richdocs surface runs `bunx @jpeakai/remark-lint-slopstopper`, never with a version, and the local plugin dependency tracks `latest` for `md2html.py --lint-config`.
No richdocs file names `@jpeakai/mermaidjs-lint` outside the accepted records that describe its history.
The viewer's Mermaid CDN pin stays the Mermaid release Slopstopper measures, checked by hand when Slopstopper changes its Mermaid major.
Over pinning the gate and deriving the viewer's pin from the lockfile.

#### Because

The gate's verdict should follow the published policies, and an unpinned command never instructs an agent to run a superseded release.

#### Unless

A Slopstopper release changes its Mermaid version in a way that breaks the viewer's pin; then pin until the viewer catches up, and record it.

## Consequences

### Pros

- A Slopstopper release reaches every gate without a documentation change.

### Cons

- Two runs on different days can disagree when a release changes a policy.
- No test derives the viewer's Mermaid pin from the gate any more.
