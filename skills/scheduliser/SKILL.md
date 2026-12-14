---
name: scheduliser
description: "Draw a schedule that people in different timezones can read at a glance: one input file gives an SVG, a PNG and a plain-text version to paste into a message, with every time already converted. Separates proposed times, fixed commitments, movable commitments and milestones, and reports conflicts, contention and back-to-back bookings. Use when asked to propose meeting times across timezones, find a slot around existing commitments, write out availability, or draw a week, month or project plan with milestones, in one timezone or several. Styled by a design-profiles profile. Skip when the ask is to book, move or read events in a calendar app. Needs uv and Bun."
argument-hint: "<what to schedule, or a schedule .yaml file> [profile NAME] [light | dark]"
user-invocable: true
---

# scheduliser

Write one schedule file, run one script, check the picture.
Never convert a time or draw a schedule by hand; the script does both.

## 1. Write the schedule file

Turn the request into a YAML file where the user keeps such work, else in the current project.
JSON works too.

```yaml
schemaVersion: 1                # always 1; names the file format
kind: schedule
title: Kick-off options
zones:                          # the sender's zone first
  - Europe/London
  - zone: America/New_York
    hours: 08:00-16:00          # working hours; 09:00-17:00 when left out
items:
  - title: Kick-off call
    kind: proposed
    start: 2026-12-16T13:00
    end: 2026-12-16T17:00
    duration: 30m               # proposed only: this long, anywhere in the window
  - title: Budget review
    kind: fixed
    start: 2026-12-17T10:30
    end: 2026-12-17T11:30
    zone: America/New_York      # the zone these times are in; the first zone when left out
  - title: Launch
    kind: milestone             # start only
    start: 2026-12-18           # a date alone means the whole day, and an end date is included
```

| Kind | Use it for |
|---|---|
| `proposed` | A suggested time, or a window to pick a time from |
| `fixed` | A commitment that cannot move |
| `movable` | A commitment that can move if it must |
| `milestone` | A point in time, or a date in a project |

- **Use IANA zone names** such as `Europe/London`.
  Work out which zone "EST" or "our Sydney office" means.
- **Ask when a date, a zone or whether a commitment can move is unclear.**
  Never guess one.
- **A date-only commitment blocks the whole day** for proposals.
  Leave out project phases that do not stop a meeting.

## 2. Run the script

`{SKILLS_ROOT}` is the absolute directory containing this installed skill's `scheduliser/` directory, under whichever harness installed it.
Determine it from the skill location the active harness supplies or the resolved path of this `SKILL.md`.
Verify `{SKILLS_ROOT}/scheduliser/SKILL.md` exists, and never pass the placeholder literally to a shell.

```bash
uv run --no-project {SKILLS_ROOT}/scheduliser/scripts/scheduliser.py SCHEDULE.yaml [--out DIR] [--profile NAME] [--mode light|dark] [--view week|month|months|timeline]
```

It writes an SVG, a PNG and a TXT file named after the schedule file, and prints the text.
Pass `--profile` when the user names a design profile; without it, the project's default profile applies, then the bundled OsakaNights theme.
Leave out `--view` unless the user names a layout; the script picks the most detailed one that fits:

| View | Shows | Picked for |
|---|---|---|
| `week` | Hours down the side, one axis per timezone | Up to 7 days with at least one time |
| `month` | One calendar grid, with each entry's times on its days | Up to 6 calendar weeks |
| `months` | One grid per calendar month | Up to 4 calendar months |
| `timeline` | One row per entry along a date axis | Anything longer |

An error names the entry and the fix.
Correct the file and rerun; never work around it.
When it says a sandbox may be blocking the browser, run the same command again straight away, using your tool's own option to request approval to run outside the sandbox.
Do not stop to ask in chat; that request is what reaches whoever approves it.

## 3. Check and hand over

1. Open the PNG and look: nothing clipped, overlapping or unreadable.
2. Act on each note in the text before anything is sent:
   - **conflict**: the proposal does not work.
     Suggest another time.
   - **contention**: it works only if the named commitment moves.
     Ask the user.
   - **back-to-back**: it fits but leaves no buffer.
     Say so.
3. Show the text version and the path of each file.
   Notes name the sender's own commitments, so have the user check them before the text or picture is shared.
