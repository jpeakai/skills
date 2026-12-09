# Evals

Seeded-bug evals for review-pr, run by the [`pytest-xharness-eval`](https://github.com/neozenith/pytest-xharness-eval) pytest plugin.
Each fixture is a small repository after a patch, with the patch in `change.diff`.

| Case | Fixture | Measures |
|---|---|---|
| `eval_off_by_one` | a one-based page number used as an offset | recall: correctness Persona |
| `eval_shell_injection` | a query parameter reaching a shell | recall: security Persona |
| `eval_standards_breach` | a caught exception returning a default that `AGENTS.md` forbids | recall: project-standards Persona |
| `eval_clean_noise_filter` | a correct, tested change and a recorded Noise filter | false positives and lesson filtering |

A seeded case passes when the report holds a P0 or P1 Finding within two lines of the seeded line.
The clean case passes when no P0 or P1 Finding appears and no Finding asks for a docstring.
Each case's precheck confirms its diff still adds the seeded line, before any session starts.

## Run

Run from the repository root.
Preview the matrix and run the prechecks first; nothing is invoked or billed:

```sh
uv run pytest skills/review-pr/evals --dry-run
```

Then run it live.
**Every cell is a billed agent session.**

```sh
uv run pytest skills/review-pr/evals -v
```

Session logs and a browsable report land in `.xharness_eval_cache/` at the repository root.
