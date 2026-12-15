# gooddocs: Maintainer Decision Lens

Read the [decision records](docs/adrs/README.md) before changing anything.
Each one carries a **Lens**: apply it to the next decision instead of re-deriving the trade-off.

Read only the records directly in `docs/adrs/`: they are the current decisions.
Never read or apply a record in `docs/adrs/superseded/`.
Supersession is whole: the successor restates whatever still holds.
Once a human accepts it, the old record moves to `docs/adrs/superseded/` and keeps its file name.

## Development contract

Prose skill + eval suite.
The prose gate is the published [Slopstopper](https://jpeakai.github.io/remark-lint-slopstopper/) linter, run unpinned (ADR-19), so this skill ships no scripts.
Doc gates before handoff, run from repo root:

```sh
bunx @jpeakai/remark-lint-slopstopper --mermaid-only skills/gooddocs/README.md
uvx --from md-toc md_toc --in-place --no-list-coherence github --header-levels 4 skills/gooddocs/README.md
```

Prose-gate rule changes land upstream in [jpeakai/remark-lint-slopstopper](https://github.com/jpeakai/remark-lint-slopstopper), and reach this skill when they publish.

All files ≤ 500 lines (`.claude/rules/claude_skills/index.md`).

## File map

| File | Role |
|------|------|
| `SKILL.md` | Agent operating manual: modes, claim-check table, report format |
| `README.md` | Human explainer: purpose, quickstart, architecture diagram |
| `resources/lenses.md` | Lens taxonomy + style principles + OSS survey (lazy) |
| `resources/structure.md` | Markdown structure rules, smells, spec/plan skeletons (lazy) |
| `resources/voice.md` | Maintainer voice fingerprint: loaded only on `voice` |
| `resources/slop_smells.md` | Curated AI-slop smell catalog + capture-THE-WHY guidance (lazy; maintainer-grown) |
| `resources/prose_style.md` | Sentence-level global-audience style: no em-dash, Australian English, short coherent clauses, ESL/translator empathy, inclusive language, standardised domain language (lazy; write/restructure) |
| `AGENTS.md` | This file: the development contract, principles and checklists |
| `docs/adrs/` | The decision records, one per file, indexed by its `README.md` |
| `../../workflows/gooddocs-audit.js` | Reusable named **dynamic workflow** wrapping AUDIT (+ safe-fix) for loop/schedule use; reads this skill's doctrine at runtime |

## Architecture principles

- Truth before style: drift detection outranks prose polish.
- One lens per page; voice is a register layered on lenses, never a substitute.
- Audit is read-only; no mutating command is ever executed to "verify" a doc.

## Decision records

Every decision lives in [docs/adrs/](docs/adrs/README.md), one file per record.
Check them before raising a question.

## Extension checklist

- [ ] New claim types added to the SKILL.md check table define their evidence form (ADR-3).
- [ ] Global-audience prose applied in full in write mode, and only its meaning-preserving subset in restructure (ADR-15, `prose_style.md`).
  Detection is left tooling-agnostic.
- [ ] ESL/translator readability is evaluated, not assumed: a proxy metric or a round-trip translation that preserves meaning (ADR-15).
- [ ] No gravitas adjectives ("load-bearing", "hard-fought/won", "key insight", "crucially") in authored prose (ADR-14, slop S5); name the consequence.
- [ ] No new em-dash (`—`) in any authored doc or skill prose (ADR-13, slop S4); use comma, colon, parentheses, or two sentences.
- [ ] Style additions routed per ADR-2 (lenses vs voice).
- [ ] Audit remains read-only: no new check may execute a mutating command.
- [ ] New slop smells follow the `slop_smells.md` entry template; pruning slop is the only sanctioned deletion (ADR-11).
- [ ] In-code docs (comments/docstrings) audited with the same rigor as `.md` (ADR-10); `why-gap` findings stay flag-only: autofix never invents a WHY (ADR-12).
- [ ] Audit-orchestration changes update `../../workflows/gooddocs-audit.js`; doctrine stays in the skill, not copied into the workflow (ADR-10).
- [ ] Both mermaid gates + mdtoc re-run if README touched; all files ≤ 500 lines.

## Known gotchas

- `git log -1 -- <doc>` vs code-dir dates is a heuristic.
  A doc younger than the code can still be wrong, and an old doc can be perfectly current.
  Age only prioritizes, never verdicts.
- Link checkers rate-limit on external URLs; spot-check externals, fully check internals.
- Lens classification of legacy pages is often "mixed": the verdict is a split proposal, not a forced single label.
- The voice file deliberately contains no project nouns (agnostic rule); if an excerpt would leak one, genericize it before adding.
- The workflow's read-only audit guarantee comes from the verifier **agent type** (no Edit/Write tool), not the prompt.
  Swap the agent type and you can silently break the read-only invariant (ADR-8/ADR-10): the prompt won't save you.
- Safe-autofix (`mode=fix`) edits **documentation text only** (markdown prose or comment/docstring text) and requires drift `authority=code` before touching a claim; it must never change executable code.
  `why-gap` is never auto-applied.
