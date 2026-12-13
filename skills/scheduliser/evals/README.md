# Evals

Live cases for scheduliser, run by the [`pytest-xharness-eval`](https://github.com/neozenith/pytest-xharness-eval) pytest plugin.
They check that the tier 1 and tier 2 models of Claude Code and Codex can use the skill.

| Case | Starts from | Passes when |
|---|---|---|
| `eval_plain_language_request` | A meeting request in plain words | The script ran, and the text holds the right converted window, movable and fixed commitments |
| `eval_every_view_from_yaml` | Every file in `resources/examples/` | The script ran, each text matches its golden, and each SVG is the expected view |

| Tier | Claude Code | Codex |
|---|---|---|
| 1 | `claude-haiku-5-5` | `gpt-6-luna` |
| 2 | `claude-sonnet-5-5` | `gpt-6.1-terra` |

## What the examples look like

| View | Schedule | Picture | Text |
|---|---|---|---|
| Week | [meeting-week.yaml](../resources/examples/meeting-week.yaml) | [PNG](goldens/meeting-week.png) | [text](goldens/meeting-week.txt) |
| Month | [month-sessions.yaml](../resources/examples/month-sessions.yaml) | [PNG](goldens/month-sessions.png) | [text](goldens/month-sessions.txt) |
| Months | [launch-quarter.yaml](../resources/examples/launch-quarter.yaml) | [PNG](goldens/launch-quarter.png) | [text](goldens/launch-quarter.txt) |
| Timeline | [project-plan.yaml](../resources/examples/project-plan.yaml) | [PNG](goldens/project-plan.png) | [text](goldens/project-plan.txt) |

## Run

Run from the repository root.
Preview the matrix first; nothing is invoked or billed:

```sh
uv run pytest skills/scheduliser/evals --dry-run
```

Codex cells run in a sandbox with no network, where `uv` cannot fetch the script's packages.
Fill a cache in the temporary folder first, which the sandbox can write to:

```sh
export UV_CACHE_DIR="${TMPDIR%/}/scheduliser-evals-uv"
uv run --no-project skills/scheduliser/scripts/scheduliser.py skills/scheduliser/resources/examples/meeting-week.yaml --out tmp/warm
export UV_OFFLINE=1
```

Then run it live in the same shell.
**Every cell is a billed agent session.**

```sh
uv run pytest skills/scheduliser/evals -v
uv run pytest skills/scheduliser/evals -v --harness codex
```

Session logs and a browsable report land in `.xharness_eval_cache/` at the repository root.
