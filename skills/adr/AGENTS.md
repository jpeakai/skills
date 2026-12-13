# adr: Maintainer Decision Lens

Read the decision log in [docs/adrs/](docs/adrs/README.md) before changing anything.
Each ADR carries a **Lens**: apply it to the next decision instead of re-deriving the trade-off.

## Development contract

Code gates come first.
The skill carries `scripts/` in Python (uv): `adr_validate.py`, the structural ADR Validate.
Run from repo root, never `cd`:

```sh
make -C skills/adr/scripts fix   # mutates: format + lint --write
make -C skills/adr/scripts ci    # the gate: format-check, lint, typecheck, test-cov (≥90%)
```

Doc gates before handoff, also from repo root:

```sh
bunx @jpeakai/remark-lint-slopstopper skills/adr/README.md
uvx --from md-toc md_toc --in-place --no-list-coherence github --header-levels 4 skills/adr/README.md
```

All prose files ≤ 500 lines (the workspace skills rule).

## File map

| File | Role |
|------|------|
| `SKILL.md` | Agent operating manual: modes, finding codes, surface discovery, the ADR Validate table, the ADR Audit and ADR Coherence passes, setup and migrate steps |
| `README.md` | Human explainer: purpose, quickstart, architecture diagram, troubleshooting |
| `resources/adr_template.md` | Preferred shape of one ADR, one block per layout (lazy; setup, migrate, validate) |
| `resources/adr_decision_theory.md` | What a decision record captures; the theory behind the lens (lazy) |
| `resources/adr_compliance_theory.md` | Value System compliance: Proposed vs Accepted, Tension, Gap (lazy) |
| `resources/SCHEMA_TEMPLATE_CHANGELOG.md` | Every record schema version and the steps that upgrade a record to it (lazy; `migrate schema`) |
| `scripts/adr_validate.py` | ADR Validate: discovery (including each surface's `superseded/` or `-superseded.md` sibling), the checks, the findings table with TitleCase codes, exit 1 on error |
| `scripts/test_adr_validate.py` | pytest suite (PEP-723 entry point), real git repos in `tmp_path` |
| `scripts/conftest.py` | Coverage reload fixture |
| `scripts/Makefile` | `fix` / `ci` quality gates |
| `AGENTS.md` | This file: development contract, principles and checklists |
| `docs/adrs/` | The decision log, one record per file, indexed by its README |

## Architecture principles

- Structure only: a record's reasoning is cargo, never judged.
- Accepted means immutable to an Agent: a change of mind is a new record that supersedes the old one, both ways.
  The Maintainer curates the set and may amend, merge or remove records (ADR-31, Proposed).
- No partial supersession: a record is current or wholly superseded, and a successor restates every surviving part (ADR-33).
- A superseded record moves to `<surface>/superseded/`, so `<surface>/*` is the minimal set of what is currently true; it still counts for ids and relations (ADR-33).
  A single-file log uses a sibling `<log>-superseded.md` as the equal partition (ADR-37, Proposed).
- ADR Compaction is Maintainer-driven: an Agent purges `superseded/` or renumbers the log only on explicit instruction.
  ADR Validate shows a purge as a warning: curation to confirm.
- ADR Validate exits 1 only on error; anything a human must still decide (NotAccepted, curation, naming) is a warning (ADR-32).
- Every finding is a TitleCase code, `{Severity}ADR{Check}{Condition}` such as `ErrorADRTensionConflict`, never an emoji (ADR-35).
- Records carry explicit names and pass a glossary self-review when proposed (ADR-34).
- ADR Validate is read-only and deterministic; setup, migrate and compact mutate, and each ends by running ADR Validate.
- ADR Validate, ADR Coherence and ADR Audit run in that order (ADR-35).
  Each stops on an error from the one before, and the subagent modes report and never fix.
  ADR Coherence cross-checks records for Tension and historian records; ADR Audit checks the repo applies each Accepted record.
- Every record and surface template declares a `schemaVersion`; a schema change is a new major version (ADR-36, Proposed).

## ADR log

Decision records live one per file in [docs/adrs/](docs/adrs/README.md), indexed there.

## Extension checklist

- [ ] A new check enters `adr_validate.py` with its severity fixed (ADR-32).
  Name each finding with a TitleCase code, `{Severity}ADR{Check}{Condition}`, never an emoji.
  Add a compliant test and one test per violation, and a row in SKILL.md's check table.
- [ ] A change to the record shape lands in both layout blocks of `adr_template.md` (ADR-16/17).
  It bumps `SCHEMA_VERSION` in `adr_validate.py` and the template's `schemaVersion`, and adds a version with its upgrade steps to `SCHEMA_TEMPLATE_CHANGELOG.md` (ADR-36).
- [ ] A change to what supersession may edit updates `MUTABLE_LINE` and adds a passing and a failing test (ADR-27).
- [ ] A new place a record can live (a folder like `superseded/`) updates these functions together:
  - `layout_of`
  - `read_current`
  - `read_at`
  - `record_name`
  - `Surface.superseded_path` and `parse`, for a single-file log

  Give both layouts an equal partition, with one test per layout.
- [ ] Supersession stays whole: no change reintroduces partial-supersession markers as permitted, and a purge of `superseded/` stays a warning, never an error.
- [ ] Any change under `scripts/` leaves `make -C skills/adr/scripts ci` at exit 0, coverage ≥ 90%.
- [ ] Prose stays brand-agnostic, and every prose file ≤ 500 lines.

## Known gotchas

- Discovery skips any directory holding its own `.git`, and every `fixtures/` directory.
  An ADR Validate run from a parent repo would otherwise sweep in child repos, worktrees and test data.
- A record mentioned only as `ADR-NNNN` inside a template section is not a record: log sections are recognised by a heading with digits.
- A repo without git history cannot prove immutability; that is a warning, never a silent pass.
