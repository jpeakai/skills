# librarian: Maintainer Decision Lens

Read the [decision records](docs/adrs/README.md) before changing anything.
Each one carries a **Lens**: apply it to the next decision instead of re-deriving the trade-off.

Read only the records directly in `docs/adrs/`: they are the current decisions.
Never read or apply a record in `docs/adrs/superseded/`.
Supersession is whole: the successor restates whatever still holds.
Once a human accepts it, the old record moves to `docs/adrs/superseded/` and keeps its file name.

## Development contract

The skill ships no scripts: every mode is instructions the agent follows.
Run the doc gates before handoff, from repo root, never `cd`:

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
| `resources/flavours.md` | Named presets (simple/standard/complex) + graduation triggers (lazy; init + audit) |
| `resources/glossary_template.md` | Preferred shape of GLOSSARY.md + structural finding table (lazy; init + audit) |
| `resources/coding_standards_template.md` | Preferred shape of CODING_STANDARDS.md: seven baseline tenets mapped per language, structural findings (lazy; init + audit) |
| `resources/contributing_template.md` | Preferred shape of CONTRIBUTING.md: pull request size guideline with overridable defaults, structural findings (lazy; apply + audit) |
| `resources/evidence.md` | Research citations + counter-evidence, dated 2026-07-23 |
| `AGENTS.md` | This file: the development contract, principles and checklists |
| `docs/adrs/` | The decision records, one per file, indexed by its `README.md` |

## Architecture principles

- Placement, existence, naming, linking only: content is cargo, never judged.
- Loss-free operations: `git mv`, inbound-link rewrites, link stubs; deletion is never an operation.
- Authority ladder: declared dialect > observed dialect > baseline; the user beats all.
- Audit is read-only; only apply and init mutate.

## Decision records

Every decision lives in [docs/adrs/](docs/adrs/README.md), one file per record.
Check them before raising a question.

## Extension checklist

- [ ] New smells enter `misplacement_smells.md` with symptom, detection, fix, and severity: and never a content-quality judgement (LBADR-001).
- [ ] New baseline claims cite a source in `evidence.md` with the research date; deployment/adoption stats re-verified if load-bearing (LBADR-002).
- [ ] Any new apply operation defines its loss-free invariant before use (LBADR-005).
- [ ] New required documents enter via the flavour table (all flavours or a graduation trigger) with their cross-link obligations stated (LBADR-006/007).
- [ ] New scale-up elements define an observable graduation trigger before entering `flavours.md` (LBADR-007).
- [ ] Anything inside the ADR surface (record shape, layouts, compliance) lands in the `adr` skill; here only presence and the link change.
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
- The `@AGENTS.md` stub exists only because Claude Code does not read AGENTS.md natively (evidence.md).
  If that changes, re-verify before keeping the stub as a requirement (LBADR-013).
