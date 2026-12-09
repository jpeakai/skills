---
type: Architecture Decision
title: "the convention ships its artifacts, and the skill goes mixed-language to run them"
description: "the convention ships its artifacts, and the skill goes mixed-language to run them"
tags: [adr]
status: "accepted"
accepted_on: 2026-08-30
provenance: "2026-08-30, user decision; carried verbatim from the librarian skill by librarian ADR-24"
---

# ADR-11: the convention ships its artifacts, and the skill goes mixed-language to run them

- **Status:** Accepted (2026-08-30, user decision)

## Context

ADR-10 made the convention invocable, but `adr_okf_yaml.md` still only *described* the schema and the bundle in fenced blocks.
ADR-8's lens already names that failure: "ship the shape as a file it owns, not as prose describing one".
That lens had been applied to the record and not to the bundle.
Three options were weighed:
- schema plus golden fixtures only
- a TypeScript port keeping the skill single-language
- vendoring the working Python/Jinja generator as-is

The maintainer chose the last: the generator is proven over a real corpus, and a port would trade that evidence for toolchain tidiness.

## Decision

Vendor the generator and its Jinja templates unchanged in substance.
Accept the **mixed-language scripts contract**:
- one Makefile fanning out to `-py` and `-ts` sub-targets
- `conftest.py`
- pytest via PEP-723
- ruff and mypy alongside biome and tsc
- ≥90% coverage on both

The schema and a two-record worked bundle ship under `resources/okf_yaml/`, and that bundle is the **golden fixture**.
`ci`'s `docs` target regenerates it, and the Python suite fails if the output drifts.
So a generator ported to any other language has bytes to conform to.
Genericisation is the price of vendoring: hardcoded group names became data (`group`, or `--group-by tag|plan_id`), and the author became `--author`.

## Consequences

A contributor now needs both `uv` and `bun` to run `ci`.
The README says so under requirements rather than letting it surface as a failure.
Adopting repos are expected to port the generator to their own language, which is exactly what the golden fixture is for.
Porting found a real defect the prose could not have.
A null field rendered as `plan_id: None`, which parses as the string `'None'`.
The defect was present in the origin bundle too, and fixed in both.

## Lens

Vendor the working implementation over a cleaner rewrite when the implementation carries evidence a rewrite would discard.
Pay the toolchain cost openly in the requirements.
But never vendor an artifact without a **fixture that pins its output**.
The generator is the part that will be replaced, and the bytes it produces are the part that must not change.
