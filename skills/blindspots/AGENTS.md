# Maintaining the blindspots skill

Read the [decision records](docs/adrs/README.md) before changing this skill.

Read only the records directly in `docs/adrs/`: they are the current decisions.
Never read or apply a record in `docs/adrs/superseded/`.
Supersession is whole: the successor restates whatever still holds.
Once a human accepts it, the old record moves to `docs/adrs/superseded/` and keeps its file name.

`SKILL.md` and `resources/` are the runtime surface; this file and `docs/` guide maintenance only.

## Development contract

Run the script gate after changing anything under `scripts/`, from the repository root:

```bash
make -C skills/blindspots/scripts ci
```

Run `make docs-ci` after changing `README.md` or any `scripts/*.md`.
Tests never reach the network: lookups take an injected fetcher, and the default fetcher is tested on loopback.

## File map

| File | Role |
|---|---|
| `SKILL.md` | Runtime path: Anchor, the confirmation stop, Research Tracks, verification, the RichDocs Explainer |
| `resources/research-brief.md` | The brief each research subagent receives, and the citation format |
| `resources/explainer-template.md` | The RichDocs Explainer's sections and the closed-question ranking rubric |
| `scripts/verify_citations.py` | Standard-library citation check against the arXiv API and Crossref |
| `scripts/verify_citations.md` | Human documentation for the check: usage, data model and event model |
| `scripts/test_verify_citations.py` | Offline tests for the check |
| `docs/adrs/` | Scoped decision records, `BS-NNN-slug.md` |

## Rules

- Keep rendering and document gates in `/richdocs`; this skill fills a template and delegates (BS-003).
- Keep the Anchor confirmation a hard stop; never add a flag that skips it (BS-001).
- A lookup that cannot reach its service raises; only a source that is absent or mismatched is dropped (BS-002).
- Give every script in `scripts/`, other than tests and `conftest.py`, a sibling `<script>.md` for human readers, with Mermaid diagrams of what it does.
  Use an `erDiagram` for its data model and a `sequenceDiagram` for its event model; `make docs-ci` runs Slopstopper on it.
- Never ask an agent for a free-form score, such as 1 to 3.
  Rank with closed Yes or No questions and sum the Yes answers.
  Record which questions were Yes, so a score is traceable and each question can later be weighted.
- Name an Agent Skill as its slash command in backticks, such as `/richdocs`, and write RichDocs Explainer as a term of art.
- Keep examples and fixtures generic under `/agnostic`.

## Not yet done

- Evals: a `pytest-xharness-eval` suite, including a NotFailure case that research never starts before the Anchor is confirmed, is tracked in #139.
- Plugin membership: the skill ships in a cognitive tools Plugin created by its own issue, not in an existing Plugin.
- An adversarial review phase for research findings is tracked in #140.
