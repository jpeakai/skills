---
name: blindspots
description: "Find what a skill, plan, design or document is not looking at. Phase 1 (Anchor) restates the subject's premise, intent and core value and inventories its rules and the decisions behind them, then stops until the user confirms. Phase 2 derives Research Tracks from the confirmed Anchor, at least one lateral to the subject's own field, fans out parallel research subagents (literature, state of the art, practitioner precedent), and verifies every citation against arXiv or Crossref before use. Output is a RichDocs Explainer rendered by /richdocs: what the evidence supports, Blindspots mapped to where they arise, contradicted rules with candidate changes, adversarial questions, the questions behind the user's questions, ranked changes and a verified bibliography. Use when asked what a subject misses, for blind spots, a lateral or literature review of a skill or plan, or on 'blindspots'. Skip for a code review or a doc-drift audit."
argument-hint: "[subject: a skill, plan, design or document path]"
user-invocable: true
---

# blindspots

A curated subject reflects what its author already looks at.
This skill first agrees what the subject **is**, then researches what it **misses**.
Run the two phases in order and never skip the stop between them.

## Resolve the skill location

`{SKILLS_ROOT}` is a placeholder for the absolute directory containing this installed skill's `blindspots/` directory.
Determine it from the skill location supplied by the active harness or the resolved path of this `SKILL.md`.
Verify that `{SKILLS_ROOT}/blindspots/SKILL.md` exists before running its script.
Substitute the absolute path in commands, and keep the working directory at the target repository root.

Write every working file under `tmp/blindspots/<subject-slug>/` in the target repository.
`<subject-slug>` is three to six words in `kebab-case` describing the subject.

## Phase 1: Anchor

1. Read the subject and the decisions behind it: decision records, agent files, installed principles and plans.
   Read only current decision records: skip any `superseded/` folder, any `*-superseded.md` file and any record whose Status says superseded.
2. Write the **Anchor** in your own words:
   - **Premise:** the problem the subject assumes exists.
   - **Intent:** what it sets out to do, and for whom.
   - **Core value:** the one thing it must keep to be worth having.
   - **Inventory:** each current rule or mechanism, with the decision that justifies it, or `unrecorded`.
3. **Stop:** show the Anchor and ask the user to confirm or correct it.
   Do not search, spawn subagents or draft tracks until the user explicitly confirms.
   A correction means revise and ask again; anything short of confirmation is not confirmation.

Every finding is later measured against the confirmed Anchor, so a wrong Anchor wastes the whole run.

## Phase 2: Look laterally

1. **Derive Research Tracks** from the confirmed Anchor, three to six of them.
   Each names its question, the Anchor part it tests and its kind: literature (arXiv and peer-reviewed), state of the art, or practitioner precedent.
   At least one must be a **Lateral Track**: an adjacent field the subject never cites.
   List the tracks for the user, then proceed.
2. **Fan out** one subagent per track, in parallel, each briefed with [resources/research-brief.md](resources/research-brief.md).
3. **Treat every report as model output to check**, not as findings.
   Collect each cited work into `tmp/blindspots/<subject-slug>/citations.json` in the brief's citation format.
4. **Verify every scholarly citation** against its source:

   ```bash
   uv run --no-project {SKILLS_ROOT}/blindspots/scripts/verify_citations.py \
     tmp/blindspots/<subject-slug>/citations.json --out tmp/blindspots/<subject-slug>/verified.json
   ```

   Use the verified metadata, never the subagent's.
   Verify a web source yourself: fetch it and confirm the passage the claim rests on.
   Drop every citation that fails, count the drops, and drop each claim left without verified support.
   A network or service error stops the run; fix access and rerun rather than dropping citations.

## Write the RichDocs Explainer

1. Fill [resources/explainer-template.md](resources/explainer-template.md) into `tmp/blindspots/<subject-slug>/blindspots.md`.
2. Rank candidate changes with the closed-question rubric in the template; never assign a free-form score.
3. Load `/richdocs` and follow its document structure gate, source lint and render route for this Markdown.
   Render `html+inline` unless the user names another mode.
   Do not duplicate `/richdocs` here; a failing `/richdocs` gate blocks delivery.
4. Report the paths, the track count, the Lateral Track and the cited, verified and dropped counts.

## Never

- Never research before the user confirms the Anchor.
- Never cite a work that failed verification, or reword a dropped claim to keep it.
- Never present a subagent's claim as a finding before it is checked against a verified source.
- Never let every track stay inside the subject's own field.
