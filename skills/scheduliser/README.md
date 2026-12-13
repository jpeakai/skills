# scheduliser

Draws a schedule that people in different timezones can read without converting anything.
One input file gives an SVG, a PNG of it, and a text version to paste into a message.

## Quickstart

In an agent session, describe the schedule:

```text
/scheduliser propose a 30 minute kick-off with New York on Wednesday afternoon, around my 1pm team sync
```

The agent writes a schedule file, runs the script and shows you the result:

```text
Options: Kick-off call
- Tuesday 2-3:30pm GMT // 9-10:30am EST
- Wednesday 1-5pm GMT // 8am-12pm EST (any 30 min in this window; during Team sync only if it moves)
- Thursday 3-4pm GMT // 10-11am EST (conflict with Budget review)
```

## How it works

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    R["Your request"]:::input --> F["Schedule file"]:::input
    F --> S["scheduliser.py"]:::process
    S --> G["SVG"]:::output
    G --> P["PNG"]:::output
    S --> T["Text"]:::output
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef output fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
```

All three outputs come from the same converted times, so they cannot disagree.

<details>
<summary>Complete flow: checks, conversion, clashes and layout</summary>

```mermaid
---
config:
  themeVariables:
    textColor: '#010101'
    edgeLabelBackground: '#ffffff'
---
flowchart LR
    F["Schedule file"]:::input --> C["Check fields<br/>and zones"]:::process
    C -->|bad input| E["Stop with<br/>the fix"]:::rule
    C --> U["Convert with<br/>IANA rules"]:::process
    U --> J["Find conflicts<br/>and contention"]:::process
    J --> T["Text"]:::output
    J --> D["Pick the view"]:::process
    D --> V["Week, month,<br/>months or timeline"]:::process
    B["Design profile<br/>theme.css"]:::input --> V
    V --> G["SVG"]:::output
    G --> P["PNG"]:::output
    classDef input fill:#1e40af,stroke:#93c5fd,color:#fff,stroke-width:2px
    classDef process fill:#6d28d9,stroke:#c4b5fd,color:#fff,stroke-width:2px
    classDef output fill:#047857,stroke:#6ee7b7,color:#fff,stroke-width:2px
    classDef rule fill:#b91c1c,stroke:#fca5a5,color:#fff,stroke-width:2px
```

</details>

## What it draws

| Entry | How it looks | When it overlaps a proposal |
|---|---|---|
| Proposed | Dashed outline; a small solid bar shows the real length inside a longer window | Nothing: options may overlap |
| Committed, fixed | Solid | Conflict: the proposal does not work |
| Committed, can move | Hatched | Contention: names what would have to move |
| Milestone | Diamond | Nothing |

The script picks the most detailed view that fits, and you can name another:

| View | Good for |
|---|---|
| Week | Finding a time: hours down the side, one axis per timezone |
| Month | Up to six weeks in one calendar grid |
| Months | Up to four calendar months, one grid each |
| Timeline | Longer projects, one row per entry |

- The week view redraws an axis after a clock change, and shades the hours every timezone works.
- Colours and fonts come from the named [design profile](../design-profiles/README.md), in light or dark mode.

## Requirements and boundaries

- Needs `uv`, which fetches the script's two small packages on first use.
- Needs [Bun](https://bun.com) 1.3.12 or newer, whose built-in browser takes the PNG screenshot.
  Outside macOS it also needs Chrome, Chromium, Edge or Brave installed.
  A sandbox that blocks the network, the `uv` cache folder or a browser, such as the Codex default, needs your approval to run it.
- The PNG uses the first installed font the profile names, so it can differ slightly between machines.
- Working days are Monday to Friday in every timezone.
- It does not read or change any calendar.

## Reference

- [Operating instructions](SKILL.md) and the input format
- One example per view: [week](resources/examples/meeting-week.yaml), [month](resources/examples/month-sessions.yaml), [months](resources/examples/launch-quarter.yaml) and [timeline](resources/examples/project-plan.yaml)
- [Decision records](docs/adrs/README.md)
