# ADR-0031 — Installed principle skills are the portable value system

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | maintainer instruction after the issue #62 change, 2026-12-06 |
| **Relates to** | extends ADR-0008 (a sixth backend) and ADR-0021 (principles also forbid options) |
| **Enforced in** | `SKILL.md` § Decision records · § Narrow before you frame · § Pragmatic default · § Never |

> **Lens** — When a repository has no record on a question, the installed principles are its value system. Apply them
> to the options and the pragmatic default, and let the repository's own records win any disagreement.

## Problem

### Symptom

Portable `principle-*` skills now state reusable lenses (Given, We prefer, Because, Unless) that apply in any
repository. The decision-record search did not read them, so a question could offer an option that a principle
rules out, such as a silent fallback or a bespoke wrapper around a standard tool.

### Pain point

The maintainer: the `principle-*` skills "should also be considered when available when concise-decisions is applying
decision filtering for our value system." Without them, a repository with few records falls back to the agent's own
judgement, and the user re-states the same values in every repository.

## Decision

### The lens

- **Given** — installed principle skills that state portable lenses, and repositories that may record nothing
- **We prefer** — reading principles as a lens backend that narrows options and feeds the pragmatic default, over
  treating them as decisions or ignoring them
- **Because** — a principle carries the user's values across repositories, but it is general, so a specific record
  must be able to overrule it
- **Unless** — a repository record or the user's own feedback disagrees; the specific source wins and the conflict is
  named in `Already settled`

### In practice

- Backend 6 of the search reads the `principle-*` skills the harness lists, or `{SKILLS_ROOT}/principle-*/SKILL.md`.
- An option an applicable principle forbids is dropped, unless a record or the user allows it.
- A principle counts as a recorded lens in the pragmatic-default test; it never settles an item outright.
- When no principle skill is installed, `Checked:` says so.

## Consequences

### Pros

- The user's values travel with the installed principles instead of being re-asked in each repository.

### Cons

- Each search reads more skills, and a principle's `Unless` must be judged before it can filter anything.
