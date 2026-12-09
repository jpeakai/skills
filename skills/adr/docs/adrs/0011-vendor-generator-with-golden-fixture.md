---
type: Architecture Decision
title: "The convention ships its artifacts, and the skill goes mixed-language to run them"
description: "Vendor the proven okf-yaml generator and pin its output with a golden fixture"
tags: [adr]
status: accepted
accepted_on: 2026-08-30
provenance: "Maintainer decision, 2026-08-30; carried from the librarian when Decision Records became their own skill (ADR-25-decision-records-are-their-own-skill); reshaped to the lens template on the Maintainer's instruction, 2026-12-09"
enforced_in:
  - skills/adr/scripts/okf_render.py
  - skills/adr/resources/okf_yaml/
---

# ADR-11: The convention ships its artifacts, and the skill goes mixed-language to run them

## Decision

### The lens

#### Given

The okf-yaml convention was invocable, but `adr_okf_yaml.md` only described the schema and the bundle in Markdown Code Fences.
The lens of [ADR-8-skill-carries-its-record-template](0008-skill-carries-its-record-template.md) already names that failure, and it had been applied to the record but not to the bundle.
Three options were weighed:

- schema plus golden fixtures only
- a TypeScript port keeping the skill single-language
- vendoring the working Python and Jinja generator as it is

#### We prefer

Vendoring the proven generator and its Jinja templates, unchanged in substance, over a cleaner single-language rewrite.
The scripts contract is mixed-language:

- one Makefile fanning out to `-py` and `-ts` sub-targets
- `conftest.py`
- pytest via PEP-723
- ruff and mypy alongside biome and tsc
- at least 90 percent coverage on both

The schema and a two-record worked bundle ship under `resources/okf_yaml/`, and that bundle is the golden fixture.
The `docs` target in `ci` regenerates it, and the Python suite fails if the output drifts.
Hardcoded group names became data (`group`, or `--group-by tag|plan_id`), and the author became `--author`.

#### Because

The generator is proven over a real corpus, and a port would trade that evidence for toolchain tidiness.
The generator is the part that will be replaced.
The bytes it produces are the part that must not change, so a fixture pins them.

#### Unless

The implementation carries no evidence a rewrite would discard, or no fixture can pin its output.

## Consequences

### Pros

- An adopting repo can port the generator to its own language and conform to the golden bytes.
- Porting found a real defect: a null field rendered as `plan_id: None`, which parses as the string `'None'`, fixed here and at the origin.

### Cons

- A contributor needs both `uv` and `bun` to run `ci`, so the README lists both under requirements.
