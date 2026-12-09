# review-pr maintainer instructions

Read the [decision log](docs/adrs/README.md) before changing this skill or asking the Maintainer to decide again.
Every record there is Proposed until the Maintainer accepts it; never mark one Accepted yourself.

`SKILL.md` and `resources/` define runtime behaviour.
Everything else is for maintainers and never binds a run.

## Boundaries

- Produce Findings and leave the code unchanged.
  Addressing Findings belongs to snr-pr.
- Keep every mechanical rule in `scripts/merge_findings.py`, from schema checks to the verdict.
  Do not move a rule the script enforces into prose, or a judgment into the script.
- Add a Persona only when an eval or a recorded miss shows a gap the existing Personas leave.
  Each Persona is one file in `resources/personas/` with its trigger, focus and exclusions, plus one row in the `SKILL.md` table.
- Keep the resource count small; the runtime path must not depend on reading many files in order.

## Checks

- Run `make -C skills/review-pr/scripts ci` after changing the script or its tests.
- Run `uv run pytest skills/review-pr/evals --dry-run` after changing a fixture; it runs every precheck without billing.
- A live eval run starts billed agent sessions; run it only on request.
- A new fixture holds the repository after the patch, the patch as `change.diff`, and a precheck naming the seeded line.
