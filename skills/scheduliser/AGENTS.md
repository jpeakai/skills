# Maintaining the scheduliser skill

Read the [decision records](docs/adrs/README.md) before changing this skill.
`SKILL.md` and `resources/` are the runtime surface; this file and `docs/` guide maintenance only.

Run the script gate after changing anything under `scripts/`, from the repository root:

```bash
make -C skills/scheduliser/scripts ci
```

## File map

| File | Role |
|---|---|
| `scripts/schedule.py` | Input, timezone conversion, clashes and the text version |
| `scripts/drawing.py` | The week and timeline views, and the parts every view shares |
| `scripts/month.py` | The month and multi-month views |
| `scripts/views.py` | Which view a schedule gets |
| `scripts/scheduliser.py` | Command line and theme colours |
| `scripts/svg_to_png.ts` | The PNG, as a screenshot from Bun's built-in browser |
| `scripts/profile_resolver.py` | A literal copy of the `/richdocs` reader; `tests/test_design_profile_copies.py` holds them equal |
| `resources/examples/` | One schedule per view; the evals draw these, so there is no second copy |
| `evals/scheduliser/` (repository root) | Live cases on both harnesses, and the expected text and pictures |
| `resources/themes/osakanights/theme.css` | Generated fallback theme; rebuild with `make profile-themes` |

## Rules

- Take every time and note in a drawing from `schedule.py`, so the drawing and the text cannot disagree.
- Keep `tzdata` unpinned above its lower bound, and never read the operating system's copy.
  Several regions changed their clock rules during 2026, so old rules give wrong meeting times.
- Raise `schemaVersion` in `schedule.py` when a change would break an existing schedule file, and say in the error how to update the file.
  An optional new field needs no new version.
- Kinds are commitment states, not categories, so they take neutral and brand roles rather than the categorical palette.
  A palette slot could paint a fixed commitment green, which reads as free time.
- Give a new kind its own outline, pattern or shape as well as a colour.
- After changing the drawing, render every example in light mode into a scratch folder.
  Look at each one, then copy its PNG and text into `evals/scheduliser/goldens/` at the repository root.
  Show each picture in `evals/scheduliser/README.md`; a link alone hides what the view looks like.
- Build every view the Maintainer asks for, rather than a narrower set with a record arguing for it.
