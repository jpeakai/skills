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
| `scripts/drawing.py` | The SVG: hourly calendar and timeline |
| `scripts/scheduliser.py` | Command line, theme colours and the PNG |
| `scripts/profile_resolver.py` | A literal copy of the `/richdocs` reader; `tests/test_design_profile_copies.py` holds them equal |
| `resources/themes/osakanights/theme.css` | Generated fallback theme; rebuild with `make profile-themes` |

## Rules

- Take every time and note in a drawing from `schedule.py`, so the drawing and the text cannot disagree.
- Keep `tzdata` unpinned above its lower bound, and never read the operating system's copy.
  Several regions changed their clock rules during 2026, so old rules give wrong meeting times.
- Kinds are commitment states, not categories, so they take neutral and brand roles rather than the categorical palette.
  A palette slot could paint a fixed commitment green, which reads as free time.
- Give a new kind its own outline, pattern or shape as well as a colour.
- After changing the drawing, render both examples and a schedule across a clock change, and look at them.
