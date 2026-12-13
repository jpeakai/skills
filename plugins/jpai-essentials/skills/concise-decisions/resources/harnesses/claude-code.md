# Harness adapter: Claude Code (`AskUserQuestion`)

Part of `concise-decisions` ([../../SKILL.md](../../SKILL.md) step 4).
Load when `CLAUDECODE` is set, or when the harness exposes a structured question tool that returns a ticked option together with typed text.

An adapter binds **only section 9** (the answer channel) of the template.
It may not drop sections, shrink previews, or rename TBD routes.

## Pattern: body, then picker

Render sections 1 to 7 as the message body, then call `AskUserQuestion` once in the **same turn**.
The body carries the reasoning material.
The picker carries the choice and the user's reasoning: they tick one option and type why in the free-text row the tool adds last.

```jsonc
AskUserQuestion({ questions: [{              // exactly ONE question, never 2 to 4
  header: "<≤12 chars>",
  question: "<DECISION-ID>: <decision sentence>. <stakes in 3 to 6 words>. Tick ONE, then type your why in the last row. Not ready to decide? Tick nothing and type explain, show, spike, defer, handoff, other or task, and why.",
  multiSelect: true,                         // keeps the tick AND the typed why
  options: [                                 // real options only: label and description
    { label: "B: <self-describing title> (Recommended)",     // recommended FIRST
      description: "Solves: <…>. Cost: <…>." },
    { label: "A: <self-describing title>", description: "…" },
    { label: "C: <self-describing title>", description: "…" }
  ]
}]})
```

## Rules specific to this adapter

- **`multiSelect: true`, for one pick.**
  With it, the answer holds the ticked label and the typed text.
  Without it, typing replaces the pick and the choice is lost (check 4 fails).
- **The `question` text says "Tick ONE" and "last row".**
  The tool cannot limit the ticks, and it labels its free-text row `Type something else`.
- **Composing options are still permutations.**
  Each option is one whole combination, and the user ticks one of them.
  Never offer the atomic options as ticks.
- **No `preview` field.**
  The terminal rejects it.
  The complete preview lives in the body; the `description` carries `Solves:` and `Cost:` in one or two short sentences.
- **No `Other` option.**
  The tool adds its own free-text row, which carries every TBD route and any different answer.
  An `Other` option of yours could be ticked but not filled in.
- **Two to four real options.**
  Never spend a slot on a weak alternative.
- **The `question` text is the cold-start guard.**
  Restate the decision and stakes in it, because the picker has been observed rendering before, or over, the body.
  The user must be able to orient from the picker alone.
- **Labels are self-describing.**
  Never `Confirm C` / `Veto → A`.
- **Free text is the contract, not a courtesy.**
  If the question tool cannot return both the pick and typed text, route to [session-feed.md](session-feed.md).
- **A declined or cancelled tool call is not an answer.**
  Stop and wait for the user; do not re-ask in the same turn.

## Reading the answer

The answer is one string: ticked labels first, then the typed text.

| Answer | Meaning | Do next |
|---|---|---|
| `B: <title>, <text>` | B, and why | copy the text verbatim into the decision record's Why |
| `B: <title>` | B, with no reason | the missing-why case (SKILL.md *After the answer*): infer the lens, state it in passing |
| `spike: <why>` or a bare route name | a TBD answer | act per [../tbd-routes.md](../tbd-routes.md) |
| other text, nothing ticked | a different answer, or a pick named in words | if it names an option, take it as that pick; otherwise treat it as `other` |
| two labels | an ambiguous pick | ask in chat which one was meant; never choose for the user or record both |

## Known gaps

- The picker-over-body rendering has been observed once and not reproduced; the `question`-text guard above is the mitigation.
- The answers above were observed in the Claude Code 2.1.346 terminal.
  VS Code, the desktop and web apps and Remote Control have not been checked.
