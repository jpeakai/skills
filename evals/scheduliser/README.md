# Evals

Live cases for scheduliser, run by the [`pytest-xharness-eval`](https://github.com/neozenith/pytest-xharness-eval) pytest plugin.
They check that the tier 1 and tier 2 models of Claude Code and Codex can use the skill.

| Case | Starts from | Passes when |
|---|---|---|
| `eval_plain_language_request` | A meeting request in plain words | The script ran, and the text holds the right converted window, movable and fixed commitments |
| `eval_every_view_from_yaml` | Every file in `skills/scheduliser/resources/examples/` | The script ran, each text matches its golden, and each SVG is the expected view |

| Tier | Claude Code | Codex |
|---|---|---|
| 1 | `claude-haiku-5-5` | `gpt-6-luna` |
| 2 | `claude-sonnet-5-5` | `gpt-6.1-terra` |

## What the examples look like

Each picture is the expected output for a schedule in `skills/scheduliser/resources/examples/`.

### Week

Drawn from [meeting-week.yaml](../../skills/scheduliser/resources/examples/meeting-week.yaml), with the same schedule as [text](goldens/meeting-week.txt).

![Week view: hours down the side, with one axis per timezone](goldens/meeting-week.png)

### Month

Drawn from [month-sessions.yaml](../../skills/scheduliser/resources/examples/month-sessions.yaml), with the same schedule as [text](goldens/month-sessions.txt).

![Month view: one calendar grid, with each entry's times on its days](goldens/month-sessions.png)

### Months

Drawn from [launch-quarter.yaml](../../skills/scheduliser/resources/examples/launch-quarter.yaml), with the same schedule as [text](goldens/launch-quarter.txt).

![Months view: one calendar grid for each month](goldens/launch-quarter.png)

### Timeline

Drawn from [project-plan.yaml](../../skills/scheduliser/resources/examples/project-plan.yaml), with the same schedule as [text](goldens/project-plan.txt).

![Timeline view: one row per entry along a date axis](goldens/project-plan.png)

## Run

Run from the repository root.
Preview the matrix first; nothing is invoked or billed:

```sh
uv run pytest evals/scheduliser --dry-run
```

Then run it live.
**Every cell is a billed agent session.**

```sh
uv run pytest evals/scheduliser -v
uv run pytest evals/scheduliser -v --harness codex
```

Codex runs `uv` and the browser outside its sandbox, so each such command needs approval.
`xharness_approval` in `pyproject.toml` sends those requests to the automatic reviewer built into Codex.

Session logs and a browsable report land in `.xharness_eval_cache/` at the repository root.
