# adr: Maintainer Decision Lens

Read the decision log in [docs/adrs/](docs/adrs/README.md) before changing anything.
Each ADR carries a **Lens**: apply it to the next decision instead of re-deriving the trade-off.

## Development contract

Code gates come first.
The skill carries `scripts/` in Python (uv): the okf-yaml generator and the structural selfcheck.
`ci` regenerates the shipped example bundle via `docs`, so a template change that stops reproducing the golden fails the gate.
Run from repo root, never `cd`:

```sh
make -C skills/adr/scripts fix   # mutates: format + lint --write
make -C skills/adr/scripts ci    # the gate: format-check, lint, typecheck, test-cov (≥90%), docs
```

Doc gates before handoff, also from repo root:

```sh
bunx @jpeakai/remark-lint-slopstopper --mermaid-only skills/adr/README.md
uvx --from md-toc md_toc --in-place --no-list-coherence github --header-levels 4 skills/adr/README.md
```

All prose files ≤ 500 lines (the workspace skills rule).

## File map

| File | Role |
|------|------|
| `SKILL.md` | Agent operating manual: modes, surface discovery, the selfcheck table, the audit's Value System pass, setup and migrate steps |
| `README.md` | Human explainer: purpose, quickstart, architecture diagram, troubleshooting |
| `resources/adr_template.md` | Preferred shape of one ADR, one block per layout (lazy; setup, migrate, selfcheck) |
| `resources/adr_decision_theory.md` | What a decision record captures; the theory behind the lens (lazy) |
| `resources/adr_compliance_theory.md` | Value System compliance: Proposed vs Accepted, Tension, Gap (lazy) |
| `resources/adr_okf_yaml.md` | The named `okf-yaml` convention: schema, relation vocabulary, OKF conformance, finding table, migration, gate (lazy) |
| `resources/okf_yaml/record.schema.json` | The okf-yaml record contract, copied into an adopting repo |
| `resources/okf_yaml/example/` | Worked two-record bundle; the golden fixture `test_okf_render.py` diffs against |
| `scripts/okf_render.py` | Reference generator: validate, then build markdown + index + graph + viewer; `build()` writes nothing |
| `scripts/adr_selfcheck.py` | The structural selfcheck: discovery (including each surface's `superseded/`), the checks, the findings table, exit 1 on error |
| `scripts/templates/*.j2` | Jinja templates, one per generated artifact |
| `scripts/test_okf_render.py`, `scripts/test_adr_selfcheck.py` | pytest suites (PEP-723 entry points), real git repos in `tmp_path` |
| `scripts/conftest.py` | Coverage reload fixture for both modules |
| `scripts/Makefile` | `fix` / `ci` quality gates, plus `docs` (regenerate the example bundle) |
| `AGENTS.md` | This file: development contract, principles and checklists |
| `docs/adrs/` | The decision log, one record per file, indexed by its README |

## Architecture principles

- Structure only: a record's reasoning is cargo, never judged.
- Accepted means immutable to an Agent: a change of mind is a new record that supersedes the old one, both ways.
  The Maintainer curates the set and may amend, merge or remove records (ADR-31, Proposed).
- No partial supersession: a record is current or wholly superseded, and a successor restates every surviving part (ADR-33).
- A superseded record moves to `<surface>/superseded/`, so `<surface>/*` is the minimal set of what is currently true; it still counts for ids and relations (ADR-33).
- ADR Compaction is Maintainer-driven: an Agent purges `superseded/` or renumbers the log only on explicit instruction.
  Selfcheck shows a purge as a warning: curation to confirm.
- Selfcheck exits 1 only on error; anything a human must still decide (NotAccepted, curation, naming) is a warning (ADR-32).
- Records carry explicit names and pass a glossary self-review when proposed (ADR-34).
- Generated files are never hand-edited; the source record or the template is fixed instead.
- Selfcheck is read-only and deterministic; setup, migrate and render mutate, and each ends by running selfcheck.
- Audit runs selfcheck first, then applies the compliance theory with subagents; it reports and never fixes (ADR-35).

## ADR log

Decision records live one per file in [docs/adrs/](docs/adrs/README.md), indexed there.

## Extension checklist

- [ ] A new check enters `adr_selfcheck.py` with its severity fixed (ADR-26).
  Name the severity with the word `error` or `warning`, never an emoji.
  Add a compliant test and one test per violation, and a row in SKILL.md's check table.
- [ ] A change to the record shape lands in `adr_template.md` (both layout blocks), `record.schema.json`, `record.md.j2` and the example records together, then `make -C skills/adr/scripts docs` (ADR-16/17).
- [ ] A change to what supersession may edit updates `MUTABLE_LINE` / `LENS` and adds a passing and a failing test (ADR-27).
- [ ] A new place a record can live (a folder like `superseded/`) updates `layout_of`, `read_current`, `read_at` and `record_name` together, and `okf_render.load` callers for `okf-yaml`.
- [ ] Supersession stays whole: no change reintroduces partial-supersession markers as permitted, and a purge of `superseded/` stays a warning, never an error.
- [ ] Any change under `scripts/` leaves `make -C skills/adr/scripts ci` at exit 0, coverage ≥ 90%.
- [ ] Prose stays brand-agnostic, and every prose file ≤ 500 lines.

## Known gotchas

- YAML resolves an unquoted `2026-08-30` to a date, not a string, so a JSON Schema `"type": "string"` rejects it.
  Validate the JSON projection, not the raw load.
- `graph.html` embeds its bundle directory's name, so a bundle copied under a new name is stale until rendered again.
  Selfcheck reports it as a `fresh` finding.
- Discovery skips any directory holding its own `.git`, and every `fixtures/` directory.
  A selfcheck run from a parent repo would otherwise sweep in child repos, worktrees and test data.
- A record mentioned only as `ADR-NNNN` inside a template section is not a record: log sections are recognised by a heading with digits.
- A repo without git history cannot prove immutability; that is a warning, never a silent pass.
