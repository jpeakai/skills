# librarian: Maintainer Decision Lens

Read the [decision records](docs/adrs/README.md) before changing anything.
Each one carries a **Lens**: apply it to the next decision instead of re-deriving the trade-off.

Read only the records directly in `docs/adrs/`: they are the current decisions.
Never read or apply a record in `docs/adrs/superseded/`.
Supersession is whole: the successor restates whatever still holds.
Once a human accepts it, the old record moves to `docs/adrs/superseded/` and keeps its file name.

## Development contract

Code gates come first.
The skill carries `scripts/` in TypeScript (bun) for the indexer; the okf-yaml generator moved to the `adr` skill (LBADR-024).
Run from repo root, never `cd`:

```sh
make -C skills/librarian/scripts fix   # mutates: format + lint --write
make -C skills/librarian/scripts ci    # the gate: format-check, lint, typecheck, test-cov (≥90%)
```

Doc gates before handoff, also from repo root:

```sh
bunx @jpeakai/remark-lint-slopstopper --mermaid-only skills/librarian/README.md skills/librarian/ARCHITECTURE.md
uvx --from md-toc md_toc --in-place --no-list-coherence github --header-levels 4 skills/librarian/README.md
```

All files ≤ 500 lines (the workspace skills rule, `../../.claude/rules/claude_skills/index.md` from repo root).

## File map

| File | Role |
|------|------|
| `SKILL.md` | Agent operating manual: modes, authority ladder, audit steps, apply invariants |
| `README.md` | Human explainer: purpose, quickstart, architecture diagram |
| `ARCHITECTURE.md` | Dual-density diagrams per lens + the permutation axes |
| `resources/baseline.md` | Universal compliance baseline: required set, locations, naming, ADR-surface presence, agent-file rules (lazy) |
| `resources/misplacement_smells.md` | Detection catalogue: M1-M10 whole-doc + P1-P8 within-file smells (lazy; audit) |
| `resources/conventions_template.md` | docs/CONVENTIONS.md template + bootstrapping guidance (lazy; init) |
| `resources/flavours.md` | Named presets (minimal/standard/rigorous) + graduation triggers (lazy; init + audit) |
| `resources/glossary_template.md` | Preferred shape of GLOSSARY.md + structural finding table (lazy; init + audit) |
| `resources/coding_standards_template.md` | Preferred shape of CODING_STANDARDS.md: seven baseline tenets mapped per language, structural findings (lazy; init + audit) |
| `resources/contributing_template.md` | Preferred shape of CONTRIBUTING.md: pull request size guideline with overridable defaults, structural findings (lazy; apply + audit) |
| `resources/structured_siblings.md` | Machine-readable layouts in general: authored-YAML vs indexed-markdown, triggers, output shape, gotchas (lazy; index mode) |
| `resources/evidence.md` | Research citations + counter-evidence, dated 2026-07-23 |
| `scripts/md2yaml.ts` | The markdown → YAML/JSON indexer; `--check` is the byte-exact round-trip gate |
| `scripts/md2yaml.test.ts` | `bun:test` suite: structure, tables, lists, whitespace fields, CLI via subprocess |
| `scripts/Makefile` | `fix` / `ci` quality gates, plus `install` (bun deps) |
| `resources/learned/` | User adjudications on placement rulings (created on first rejection; already-decided) |
| `AGENTS.md` | This file: the development contract, principles and checklists |
| `docs/adrs/` | The decision records, one per file, indexed by its `README.md` |

## Architecture principles

- Placement, existence, naming, linking only: content is cargo, never judged.
- Loss-free operations: `git mv`, inbound-link rewrites, link stubs; deletion is never an operation.
- Authority ladder: declared dialect > observed dialect > baseline; user adjudications beat all.
- Audit is read-only; apply, init and index mutate, and index writes only generated files.

## Decision records

Every decision lives in [docs/adrs/](docs/adrs/README.md), one file per record.
Check them before raising a question.

## Extension checklist

- [ ] New smells enter `misplacement_smells.md` with symptom, detection, fix, and severity: and never a content-quality judgement (LBADR-001).
- [ ] New baseline claims cite a source in `evidence.md` with the research date; deployment/adoption stats re-verified if load-bearing (LBADR-002).
- [ ] Any new apply operation defines its loss-free invariant before use (LBADR-005).
- [ ] Rejected findings appended to `resources/learned/adjudications.md` in the same session (the `resources/learned/` state pathway of the workspace skills rule).
- [ ] New required documents enter via the flavour table (all flavours or a graduation trigger) with their cross-link obligations stated (LBADR-006/007).
- [ ] New scale-up elements define an observable graduation trigger before entering `flavours.md` (LBADR-007).
- [ ] Deterministic checks (presence, naming, link resolution) are candidates for further `scripts/` helpers per the skills scripts contract.
- [ ] Any change under `scripts/` leaves `make -C skills/librarian/scripts ci` at exit 0, coverage ≥ 90% (LBADR-009).
- [ ] A new generated-artifact kind states its regenerate banner and its reversibility proof before it ships (LBADR-009).
- [ ] A new **named** convention ships as its own resource with a layout, a shelving-plan finding table, a migration operation and a verification gate.
  It never ships as prose inside the general resource (LBADR-010).
- [ ] Anything inside the ADR surface (record shape, layouts, okf-yaml, compliance) lands in the `adr` skill; here only presence and the link change (LBADR-024).
- [ ] A new required document adds an init write in the same change (LBADR-018).
- [ ] Both mermaid gates re-run if README or ARCHITECTURE is touched, and mdtoc if README is touched.
- [ ] All files stay ≤ 500 lines.
- [ ] Prose stays brand-agnostic.

## Known gotchas

- A single existing file is not a convention: the observed-dialect rung needs ≥3 consistent instances, or the librarian will canonise an accident (LBADR-002).
- Grep-only audits miss every P-smell: partial misplacement requires reading sections; budget subagents for it on large repos (LBADR-004).
- `git mv` alone doesn't rewrite links; the inbound-reference grep must cover agent files, configs, and code comments, not just markdown (LBADR-005).
- Health files moved *out* of the three GitHub-recognised locations silently lose platform surfacing.
  The file still exists, so nothing errors, and only the audit's location check catches it.
- Renaming a heading during an extract changes its anchor; inbound `#anchor` links break invisibly.
  Grep old anchors, not just old paths.
- Whitespace is content.
  Blank lines before a heading, two fences butted together, and a missing final newline are invisible in a diff viewer.
  All three break a round trip.
  `md2yaml.ts` models them as `gap` / `leading` / `trailing`; a new block type that ignores them reformats documents silently (LBADR-009).
- Flattening a heading to text (right for a slug) and *storing* that flattened text (wrong for anything reconstruction reads) are different operations.
  Store the slice, or an inline-code heading loses its backticks.
- Content before the first heading is normal wherever the title lives in frontmatter.
  A parser that assumes a heading comes first drops the document's opening with no error.
- The `@AGENTS.md` stub exists only because Claude Code does not read AGENTS.md natively (evidence.md).
  If that changes, re-verify before keeping the stub as a requirement (LBADR-013).
