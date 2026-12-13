---
type: Architecture Decision
title: "CODING_STANDARDS.md is a required document, distinct from CONTRIBUTING.md"
description: "How code is written has its own document, apart from CONTRIBUTING.md"
tags: [librarian]
status: accepted
accepted_on: 2026-10-05
enforced_in:
  - skills/librarian/resources/baseline.md
  - skills/librarian/resources/coding_standards_template.md
---

# ADR-15: CODING_STANDARDS.md is a required document, distinct from CONTRIBUTING.md

## Context

The required set had no home for how code is written.
So naming, idioms, error handling and test style landed in CONTRIBUTING.md or the agent file.
That blurs two charters: CONTRIBUTING is the process for getting a change accepted, and coding standards are the shape of the code in that change.
Agents need the standards on every edit and the process only at hand-off, so mixing them costs either context or compliance.

## Decision

CODING_STANDARDS.md joins the core set in every flavour, at root beside CONTRIBUTING.
CONTRIBUTING and AGENTS.md each link to it; neither restates a standard.
Coding rules found elsewhere are smell P8, and process steps found inside it are the reverse case of the same smell.

## Consequences

Init stubs it per language with links to linter and formatter config; audits gain a charter boundary between process and code shape.

## Lens

Split a document when two audiences read it at different moments: process is read once per change, standards on every line.
A rule a tool enforces is a pointer to that tool's config, never prose.
