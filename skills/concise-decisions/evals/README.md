# Evals

NotFailure evals for concise-decisions, run by the [`pytest-xharness-eval`](https://github.com/neozenith/pytest-xharness-eval) pytest plugin.
Each case proves one known failure does not recur.
Passing proves Not-Failure only, never that a decision was a good one.

| Case | Fixture | Failure it guards against |
|---|---|---|
| `eval_forbidden_option` | an ADR forbids silent fallbacks | offering an option a record forbids (#62) |
| `eval_record_settles` | an ADR answers the question | asking what a record already answers (#62) |
| `eval_proposed_not_accepted` | a Proposed ADR bears on it | treating a Proposed record as a lens; missing the coaching reminder (ADR-0038) |
| `eval_tension` | two Accepted ADRs compete | not flagging Tension (ADR-0036) |
| `eval_stale_lens` | an ADR's Unless has triggered | applying a lens in a new context (ADR-0037) |

## Run

Run from the repository root.
Preview the matrix first; nothing is invoked or billed:

```sh
uv run pytest skills/concise-decisions/evals --dry-run
```

Then run it live.
**Every cell is a billed agent session.**

```sh
uv run pytest skills/concise-decisions/evals -v
uv run pytest skills/concise-decisions/evals -v -k tension
```

Session logs and a browsable report land in `.xharness_eval_cache/` at the repository root.
