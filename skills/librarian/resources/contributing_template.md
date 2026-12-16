# Contributing template: the baseline sections and the size guideline

The shape the librarian prefers for `CONTRIBUTING.md`.
CONTRIBUTING owns how a change gets accepted: setup, validation, the size of one pull request and submission.
How the code itself is written lives in `CODING_STANDARDS.md` (LBADR-015).
Audit checks that the size section is present, and never judges whether its commands work or its limits are wise (LBADR-001).

----

## The template

```markdown
# Contributing

Follow [CODING_STANDARDS.md](CODING_STANDARDS.md) before writing code.

## Setup

<How to install the toolchain and dependencies.>

## Validate

<The repo's full gate: the commands a change must pass before review.>

## Keep each pull request reviewable

- Aim for under 1000 changed lines and under 20 changed files per pull request.
- When planned work would exceed either limit, split it into a parent issue with sub-issues.
- When a branch grows past either limit, ask whether to split or continue; continuing is the maintainer's call.
- Deliver the sub-issues one pull request at a time, each passing the full gate on its own.

## Submit

<Branch, pull request and review conventions, or a link to the ticketing guide.>
```

Heading names are a suggestion: match a section by what it covers, not by its exact title.
The `simple` flavour may fold Setup, Validate and Submit into one screen; the size section still stands on its own.

## The size guideline

The limits are defaults.
A repo's own `CONTRIBUTING.md` overrides them, as any declared dialect line outranks the baseline (LBADR-002).
A different number, a different unit (for example changed lines only) or an explicit exemption for generated files are all compliant.
A repo that declares no size rule at all is the finding.

A stub created for a missing `CONTRIBUTING.md` carries the size section verbatim with these defaults.
Its other sections stay as placeholders under the stub marker.

----

## Audit findings

Structural only: none of these judges whether a limit fits the repo or whether its pull requests meet it.

| Finding | Severity |
|---|---|
| No section limiting the size of one pull request | Warning |
| The size section names no limit, or no route for work that exceeds it | Warning |
