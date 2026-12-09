# Maintaining the blindspots skill

Read the [decision records](docs/adrs/README.md) before changing this skill.
`SKILL.md` and `resources/` are the runtime surface; this file and `docs/` guide maintenance only.

## Development contract

Run the script gate after changing anything under `scripts/`, from the repository root:

```bash
make -C skills/blindspots/scripts ci
```

Run `make docs-ci` after changing `README.md`.
Tests never reach the network: lookups take an injected fetcher, and the default fetcher is tested on loopback.

## File map

| File | Role |
|---|---|
| `SKILL.md` | Runtime path: Anchor, the confirmation stop, Research Tracks, verification, the explainer |
| `resources/research-brief.md` | The brief each research subagent receives, and the citation format |
| `resources/explainer-template.md` | The explainer's sections and the ranking rule |
| `scripts/verify_citations.py` | Standard-library citation check against the arXiv API and Crossref |
| `scripts/test_verify_citations.py` | Offline tests for the check |
| `docs/adrs/` | Scoped decision records, `BS-NNN-slug.md` |

## Rules

- Keep rendering and document gates in the richdocs skill; this skill fills a template and delegates (BS-003).
- Keep the Anchor confirmation a hard stop; never add a flag that skips it (BS-001).
- A lookup that cannot reach its service raises; only a source that is absent or mismatched is dropped (BS-002).
- Keep examples and fixtures generic under the agnostic skill.

## Not yet done

- Evals: a NotFailure case should prove research never starts before the Anchor is confirmed.
  They start billed agent sessions, so they ship separately.
- Plugin membership: the skill ships in a cognitive tools Plugin created by its own issue, not in an existing Plugin.
