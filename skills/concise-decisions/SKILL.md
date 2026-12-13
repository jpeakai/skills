---
name: concise-decisions
description: "Concise Decisions. Use mid-session when two or more ambiguities have accumulated and you'd otherwise interrupt the user with several questions, and whenever a design decision must be put to the user. Self-answers first from existing decision records (ADRs, AGENTS.md lenses, plan decisions, knowledge bases), then consolidates what remains into the single highest-leverage decision question: a full briefing (plain lead with the decision sentence, fault triage, why now and why this one first, already settled with what was checked, reversibility, complete previews on real data, pros/cons, recommendation, TBD routes explain/show/spike/defer) plus ONE answer surface that captures the choice AND the user's reasoning, then cascades the answer and its reasoning across every related ambiguity before asking another. Loads one question-shape file and one harness adapter on demand. Skip when a single trivial, reversible ambiguity is open: state a default in passing and move on."
user-invocable: true
---

# Concise Decisions

> Every question you ask the user is a tax on their attention.
> Spend it like it is the scarcest resource in the loop: because it is.

Concise Decisions is the mid-session ambiguity resolution loop.
Invoke it when **two or more open decisions** block your work and you are tempted to interrupt the user with a chain of questions.
Do not dump the list.
Run the loop.

## Who owns the decision

The user owns every decision this skill puts to them.
An AI is not a legal entity; the user is, and the user carries the liability.

This skill is a tool for owning that responsibility well.
It spends the user's discretion on the questions with the most impact.
It lays out what each option values, what it costs, what it risks and how that risk would be managed, so the user's judgement decides.

You research, narrow and recommend.
You never decide on the user's behalf what is worth valuing or which risk is acceptable.
The pragmatic default only applies values the user has already recorded.

## The requirement every question must meet

> The user must be able to make an **informed decision** and **give their reasoning**, from the answer surface alone, coming in cold.

The reasoning is the product.
A captured "why" becomes the decision record's lens (*we value X over Y*).
A codified lens is what lets later questions be answered without asking.
A question that captures the choice but loses the why has failed.

## When to invoke

- You have a queue of clarifying questions about any of:
  - scope
  - naming
  - behaviour
  - data shape
  - format
  - trade-offs
- You are about to ask "should I X? and also Y? and also Z?".
- You drafted code with several `TODO: confirm with user` markers, or hold more than one pending `<!-- ASSUMPTION: … -->`.
- You started one branch and found that unmade decisions block other branches.
- A planning skill (e.g. a gap-analysis refinement phase) needs to put an architectural decision to the user.

If exactly one ambiguity is open **and** it passes the pragmatic-default test below, state the default and move on.
Otherwise run the loop: even for one question, the question itself still follows step 4 in full.

## Resolve the skill location

This skill works across Claude, Codex and Kiro.

`{SKILLS_ROOT}` is a placeholder for the absolute directory containing this installed skill's `concise-decisions/` directory.
Determine it from the skill location supplied by the active harness or the resolved path of this `SKILL.md`.
Verify that `{SKILLS_ROOT}/concise-decisions/SKILL.md` exists before reading the `principle-*` skills installed beside it.
Substitute the resolved absolute path for `{SKILLS_ROOT}`, and never pass the placeholder literally to a shell.
Do not infer the installation location from the harness name or assume a repository-local installation.

## The loop

Repeat until no material ambiguity remains:

1. **Inventory the ambiguities.**
   Privately list every open decision as "I don't know whether X, which would determine Y."
   Include implicit ones: assumptions you quietly made, defaults written without permission, code paths skipped because the input shape was unclear.
2. **Check decision records, then rank by cross-cutting impact.**
   Before ranking, search the *Decision records* (below) for every item in the inventory.
   An item a recorded decision answers is **already decided**: apply it, cite the record, drop it from the queue.
   Never ask it.
   An item a recorded *lens* answers is a pragmatic-default candidate for step 3.

   Then **narrow** and **research** (sections below) so only the residue the user owns is left.
   Then pick the single remaining question whose answer resolves the *most* downstream ambiguities.
   Knowing the data shape often resolves naming, validation, and storage at once: ask that.
3. **Resolve it yourself if you can.**
   See *Pragmatic default* below.
   If all four criteria hold, pick it, state it in one line, move on.
   The user's attention is more expensive than your deliberation.
4. **Otherwise ask exactly one question**, composed as described in the next section.
   Never more than one decision per turn.
5. **Cascade the answer and the reasoning.**
   Apply the *choice* to every related ambiguity from step 1.
   Apply the *reasoning*, now a lens, to any ambiguity it settles, related or not.
   Record the decision *and the user's reasoning* where decisions live for this work (ADR, plan file, in-code comment), update in-flight code and the queue.
   See *After the answer*.
6. **Re-evaluate, then loop or exit.**
   Re-rank before asking anything else: yesterday's #2 is rarely today's #1 after a cascade.

## Decision records: check before you ask

"Decision records" is a **role**, not a place.
Resolve it in this order and use every backend that exists.
Name what you checked in the question's `Already settled` line (`Checked: …`).
"Nothing bears on this" is a valid finding; silence is not.

Read only current records: never open a `superseded/` folder or a `*-superseded.md` file, and skip a record whose Status says superseded.
A superseded record settles nothing and is no lens; its successor restates whatever still holds.

| Order | Backend | What it answers |
|---|---|---|
| 1 | The work's ADR surface (`docs/adrs/`, `docs/adr/`, `ADRs.md`, `decisions/`) and its `CLAUDE.md`/`AGENTS.md` lenses | binding decisions and the reasoning to reuse |
| 2 | The plan, spec, or gap-analysis file being refined: its Decisions section, `<!-- DECISION -->` / `<!-- ASSUMPTION -->` / `<!-- DEFERRED -->` markers | decisions made in-flight, and seams already cut |
| 3 | The user's prior feedback this session, and persisted memory | how this user decides, here and now |
| 4 | Knowledge bases reachable through tools (issue tracker incl. closed PR bodies, wiki, docs search): search the decision's own nouns | decisions recorded outside the repo |
| 5 | Planning files the history removed (`ISSUES.md`, `TODO.md`, `docs/plans/`), searched through git history | working decisions that outlived their file |
| 6 | Installed principle skills: `principle-*` in the harness's skill list, or `{SKILLS_ROOT}/principle-*/SKILL.md` | portable lenses: the value system where no record speaks |

**Principles are lenses, not decisions.**
A principle never settles an item outright.
It filters options (step *Narrow*) and counts as a recorded lens in the pragmatic-default test.
A repository record or the user's own feedback outranks a principle when they disagree; name the conflict in `Already settled`.
When no principle skill is installed, `Checked:` says so.

**Due diligence audits the Value System.**
Records and principles together are the Value System, and every search of them is an audit.
Flag two things, once per turn, above any question:

- **NotAccepted:** a record whose Status is Proposed.
  It is not a lens yet: it settles nothing, filters nothing and does not count toward the pragmatic default.
  Name each one with its path and remind the user, verbatim:

  > AI can not be held liable for the acceptance of these decisions.
  > Please read and explicitly Approve or amend the Decision.

- **Tension:** two Accepted records or principles with competing decisions (*Narrow before you frame*).

Never hunt for Gaps across the Value System.
A Gap exists only against the specific ambiguity being resolved, and the question's `Gap:` line names it.

Searching is cheaper than asking.
A question whose answer was sitting in a record is the failure this skill exists to prevent.

## Narrow before you frame

A record is applied to the options, not only cited.
Before ranking:

- **Drop every option an accepted record forbids**, and name the record in `Already settled`.
  Never offer an option that violates one.
- **Drop every option an applicable principle forbids**, unless a repository record or the user explicitly allows it; name the principle in `Already settled`.
  Read the principle's `Unless` before applying it.
- **Classify each item as subject or process.**
  Subject is what the user owns.
  Process is bookkeeping: where records live, whether to accept them, file placement.
  Settle process items by precedent and state them in one line.
- **Settle sub-choices that established precedents agree on** yourself, in one line each.
- **Check each lens's context.**
  A lens holds only while its `Given` still describes the situation and its `Unless` has not triggered.
  Compare them with the context now: scale, time, resources, and what has changed in the field since the record was made.
  A lens in a new context settles nothing and filters nothing until the user reviews it; flag it in `Tension:`.
- **Check the lenses for coherence.**
  When two applicable lenses (records, principles or the user's feedback) point opposite ways, the value system is in tension.
  For this question the specific source still wins over a principle; between two records or two principles nothing wins by default.
  Either way, flag it in `Tension:` and queue resolving it as its own decision.
  It usually outranks the question that exposed it, because resolving it settles every later question of its kind.
- Only the residue is ranked.
  If two applicable records or precedents conflict, that conflict is the question.

## Research before you frame

Options are chosen from evidence gathered for this decision, never from memory.

- **Verify each precedent at its source** before citing it, and cite a record only after reading it in this session.
- **Simulate each candidate on the user's real data** where it can be run.
- **A visual subject is rendered before it is recommended.**
  Colours, layouts, diagrams and rendered output get one artifact per option, in final context, at a real path the user can open.
  Then choose the recommendation.
  Never frame a visual decision as text or value tables.
- Show what was found: `Already settled` carries a `Researched:` line after `Checked:`; "nothing external bears on this" is a valid finding.

## Zoom out before you frame

Before composing any question, and first on every re-ask, step back from the working context:

- **Restate each component's purpose** in one line, from the project's own goals, not from its current rules.
- **Ask whether the purposes decide it.**
  If those purposes together answer the question, there is no question: act, and state the answer in one line.
- **Treat local rules as suspect.**
  A conflict between a gate, check or record and the system's goal is a bug in the gate, not a decision for the user.
  Legacy rules left mid-rollout are the usual cause.
- **Read it as the user, cold.**
  If they would ask "why is this even a question?", do not ask it.
- **Triage a problem before deciding it.**
  When something is broken, give each component involved a verdict (correct, faulty or gap) with evidence.
  Name where the fault is in one plain sentence.
  That triage leads the question ([resources/question-template.md](resources/question-template.md)).

## Step 4: composing the question

A question is **one message with a fixed anatomy** followed by **one answer surface**.
Build it in this order:

1. **Pick the shape** and load its file (one only):

   | Shape | Recognise it when | Load |
   |-------|-------------------|------|
   | Exclusive choice | 2–3 mutually exclusive options | [resources/shapes/exclusive-choice.md](resources/shapes/exclusive-choice.md) |
   | Subset as permutations | several options can be chosen together | [resources/shapes/subset-as-permutations.md](resources/shapes/subset-as-permutations.md) |
   | Binary | exactly two real options | [resources/shapes/binary.md](resources/shapes/binary.md) |
   | Low stakes | highly reversible, nothing downstream depends on it, yet the lens is worth recording | [resources/shapes/low-stakes.md](resources/shapes/low-stakes.md) |
   | Resolved by cascade | a prior decision narrowed this one but left constraints competing | [resources/shapes/resolved-by-cascade.md](resources/shapes/resolved-by-cascade.md) |

2. **Sense the harness** and load its adapter (one only).
   Identity is not capability.
   The adapter decides only where the answer is typed:

   | Signal | Load |
   |--------|------|
   | `CLAUDECODE` set, or a structured question tool that returns a pick and typed text together is available | [resources/harnesses/claude-code.md](resources/harnesses/claude-code.md) |
   | `CODEX_SANDBOX`, `CODEX_PROXY_CERT`, or any `CODEX_ENV_*` set | [resources/harnesses/codex.md](resources/harnesses/codex.md) |
   | anything else (chat, cloud runner, unknown) | [resources/harnesses/session-feed.md](resources/harnesses/session-feed.md) |

   Announce the adapter in one clause if it is not the structured one.

3. **Fill [resources/question-template.md](resources/question-template.md)** using the shape's variant.
   The anatomy, in order:

   | # | Section | One-line contract |
   |---|---------|-------------------|
   | 1 | Lead and Fault triage | at most three plain sentences, no record IDs, ending in the decision sentence; triage if broken |
   | 2 | Why decide this now | blocked work; downstream cascade; **why this one first** (the other open questions it outranks); what is *outside* this decision |
   | 3 | Already settled | `Checked:` the records searched; `Researched:` the sources read; what records removed; *why they do not answer it* |
   | 4 | Reversibility | low / high / asymmetric, honestly, with affected surfaces |
   | 5 | Options | 2–3 real ones; title carries `(Recommended)`; **complete** preview on the user's real data; `Pros:` and `Cons:` on separate lines |
   | 6 | Compare | one table with domain-specific columns |
   | 7 | Recommendation | lens alignment: each lens against each option, then the gap; the option and why |
   | 8 | TBD routes | named in the footer's route line, never tabled per question ([resources/tbd-routes.md](resources/tbd-routes.md)) |
   | 9 | Answer channel | one surface that captures option **and** reasoning; says what the reasoning becomes |

4. **Hand the draft to a fresh-context reviewer.**
   You cannot read your own question cold.
   Spawn one subagent per draft, give it only the question as the user will see it, and act on its verdicts per [resources/fresh-reviewer.md](resources/fresh-reviewer.md).

   It runs two passes.
   A "no" in the first sends you back to narrowing or research.
   A "no" in the second means fix the question and review the revision afresh.

   The adversarial pass challenges the options and the premise, with the repository's records in reach:

   1. Are these actually the best options worthy of the user's consideration?
   2. Does this question even need to be asked, given the existing records as a value system?
   3. Has a reasonable amount of due diligence researched the options?
   4. Are the question and options framed with enough information that someone coming in cold can follow the decision being asked?
   5. Is the question's premise verified rather than assumed?

   Then the probes.
   Run them yourself while narrowing; the reviewer runs them again.
   A "no" is handled like a "no" above.

   About the question:

   6. Would any answer change the next action?
      If every option leads to the same next step, do not ask.
   7. What does the question presuppose, including the user's own framing?
      List each presupposition and verify it.
   8. Could the user's answer be predicted?
      If so, it gains little; test the pragmatic default instead.
   9. Is this the right moment?
      Goal questions belong before work starts; detail questions belong at the point of use.

   About the options:

   10. Are the options truly distinct?
       Consider the null option, a reframe or a hybrid where one is real.
   11. Is the option ranked last argued as strongly as the recommended one?
   12. Would the user choose the same if the options were reordered or reframed?

   About the recommendation:

   13. Which single claim, if false, flips the recommendation, and was it checked outside this draft: by a tool, a record or a source?
   14. Does the evidence support the pick, or does it only match a recorded lens?
   15. Does the wording match the confidence?
       When unsure, say so in the Recommendation line and name what it hinges on.

   The five-question check reads as the user, seeing only the answer surface, cold.
   All five must be yes; if any is no, fix the question: do not ask it.

   Check 1 is tested, not asserted: the reviewer first restates the fault and the choice in its own words.
   A restatement that does not match what you meant fails check 1.
   A revision never grows the lead; detail a finding asks for goes in the appendix.
   The wording is the user's own:

   1. Can I make an **informed decision** from what is presented?
   2. Do I understand why **this** question is being asked **now**: why it is the next most impactful question worthy of my attention?
   3. Do I understand why prior decisions do **not** already answer it: were existing decision records and knowledge bases checked, and does the question say so?
   4. Can I attach my reasoning to whichever option I pick?
      Multichoice or multi-select without space for free text is a failure.
   5. Can I give a **TBD answer** (an answer that is not a decision) without aborting?

5. **Send it.**
   Body first, then the answer surface, in the same turn.
   Nothing else in the turn: no meta instructions, no second question.

### Rules that do not bend

- **There is no cheap question.**
  Low stakes shrinks the *previews*; it never removes a section.
  A compressed briefing with pointer labels fails.
- Previews are **complete outcomes on the user's real data** (their actual command, file, path, output), never illustrative fragments.
  If you lack the data, get it before asking.
- Option titles are **self-describing**: they must make sense with the body off-screen.
  `B (Recommended): each --match opens a group` passes; `Confirm C` fails.
- The recommendation is in the option **title** and in the Recommendation line.
  Never only after the previews.
- Conciseness never damages grammar.
  A decision sentence that reads as a fragment fails check 1.
- Rehearsal or meta text ("grade this", "don't answer yet") stays outside the question surface.

## After the answer

1. Confirm the choice in one line and quote the reasoning.
2. **Extract the reasoning.**
   If the reply names an option but no why, do not ask again.
   Infer the lens from the briefing (the pros the user accepted, the cons they tolerated).
   State it in one line: "recording the why as: *given X, we prefer Y over Z because …*, correct me if that is wrong".
   A statement in passing, not a second question.
3. Record decision + reasoning where decisions live for this work, with Status **Proposed**.
   The reasoning is written as a **lens in four clauses**:

   | Clause | Holds |
   |---|---|
   | **Given** | the context that makes this the right call *today* |
   | **We prefer** | X, **over** the named alternative Y |
   | **Because** | why the preference follows from that context |
   | **Unless** | the condition that would invert it: or "never; unconditional" |

   A lens with no `Unless` is an assertion, not a decision.
   Nothing in it says what it depended on, so a later run cannot tell when it stopped applying.
   Name the rejected alternative: a preference with no `over` is the rule restated.

   Then give the user the record's path, say it is Proposed, and remind them, verbatim:

   > AI can not be held liable for the acceptance of these decisions.
   > Please read and explicitly Approve or amend the Decision.

   Never set it to Accepted yourself.
   The answer already counts as the user's feedback for this session's cascade.
   The written record becomes a lens for later runs only once the user accepts it.
4. State which other ambiguities cascaded resolved and how each was applied: by the choice, or by the lens alone.
5. If the answer was a TBD route, act per [resources/tbd-routes.md](resources/tbd-routes.md):
   - `explain` revises the unclear part and re-asks
   - `show` builds one real artifact per option and re-asks
   - `spike` runs a timeboxed experiment whose outcome is a learning
   - `defer`/`handoff` logs the **entire question and recommendation** as a backlog ticket and records the scope seam
   - `other` renders the new option and re-asks
   - `task` hands over the prerequisite work
6. Re-rank (step 6).
   Ask the next question only if one is still needed.

### Replies that are not answers

- **A follow-up question** about the pending decision: answer it, then show the same options re-ranked.
  A new candidate only replaces a weaker option that it beats; the set never grows past three.
- **"Too much at once"**: the decision is compound.
  Split it into atomic decisions, re-rank them, and ask the one that cascades furthest, with the full anatomy.
  Never resend the same decision in fewer words.
- **A complaint about the question** rejects it.
  Find the cause (scope, premise, options, missing evidence), fix it through narrowing, research or splitting, and ask a *different* decision.
  Never re-ask a decision the user rejected this session.
  A complaint about one unclear part is `explain`.
- **The re-ask limit.**
  After one rejection, the next pass changes the question's shape: diagnose first with a fault triage, or split the question.
  Re-polishing the same core is not a new shape.
  A second rejection on the same problem stops the loop: ask only, in one plain sentence, what is unclear.
  Each re-ask escalates per [resources/fresh-reviewer.md](resources/fresh-reviewer.md) *Re-asks escalate*.

## Pragmatic default: when to skip the question

This is distinct from *already decided*: a decision record that answers the question settles it outright (step 2: apply and cite, no criteria needed).
The pragmatic default is for questions **no record answers**.
Pick the option yourself when **all four** hold:

- An established convention in the surrounding code, framework, or ecosystem already points to one answer.
- The user's prior feedback, memory, a recorded lens (reasoning from a *different* decision), or an installed `principle-*` skill points the same way.
- The decision is **easily reversible** (a rename, a flag flip), not a schema, a public API, or a serialised data shape.
- Picking wrong cannot cause a Type 2 failure (code that looks correct but silently misses the requirement; see `principle-escalators-not-stairs`).

If any is missing, ask.
When you skip, state the default in one line in passing: that is a statement, not a question, and the only legitimately cheaper form.

## What counts as done

Exit when both hold:

- No remaining ambiguity would change the design, the API surface, the data shape, or user-visible behaviour.
- The rest are local, reversible, and within conventions you can apply.

Wanting to ask a tenth-priority question "to be safe" is the signal to exit:

- Choose conservatively.
- Leave an `<!-- ASSUMPTION: … -->` marker.
- Surface it in the end-of-turn summary.

## Never

| Anti-pattern | Why it fails |
|--------------|--------------|
| Several questions in one turn, or a multi-question wizard | answer 1 cannot cascade into 2–n |
| Asking what a decision record already answers | the record was there to be read; check 3 fails and the user's attention was spent for nothing |
| Treating a Proposed record as a lens, or setting a record Accepted yourself | only a human accepts a decision; the human carries the liability |
| Grading your own draft as the cold reader | you cannot forget your context; gaps are filled from memory: step 4.4 |
| Atomic options offered as a checklist | a subset can be chosen but not *why* per option: use permutations, and ask for one tick |
| Any picker that does not return free text with the chosen option | the choice is captured and the reasoning is lost: check 4 fails |
| Picker or option list with no briefing | reasoning crammed into labels, truncated |
| The artifact inside a picker | truncated or rejected; the body carries the artifact, the picker carries a one-line trade-off |
| Pointer labels (`Confirm C`, `Veto → A`) | meaningless when the body is not in view |
| A compressed "cheap" briefing | check 1 fails |
| Only an "other" escape | no way to answer "not yet" |
| No recommendation | you did the research: pick a default |
| Padding to three options when two are real | wastes the frame |
| Asking before cascading | the previous answer may already have resolved it |
| Treating "graceful degradation" as an option | a silent fallback is a Type 2 failure, not a choice |
| Offering an option a record or principle forbids, or asking a process item | the record was checked but not applied |
| Recommending a visual option before rendering it, or asking it as text | the rendering can overturn the guess; check 1 fails |
| Citing a precedent from memory | research after framing cannot add the option it missed |
| Appending options in reply to a follow-up | the set widens when it should narrow |
| Resending a rejected or "too much" question in fewer words | the decision is unchanged, so the answer will be too |
| Record IDs or record mechanics in the lead | the user needs the physical problem; IDs belong in `Already settled` and `Lens alignment` |
| Options before a fault triage when something is broken | the user cannot choose a fix without knowing where the fault is |
| A revision that grows the lead | each review round adds detail and the question gets harder to follow; detail goes in the appendix |
| Asking what the components' purposes already answer | a gate that conflicts with the system's goal is a bug, not a decision |

## Resources

This file and `resources/` are the **only runtime authority**, with no exceptions.
The development-time documents are:

- `README.md`
- `AGENTS.md`
- `CLAUDE.md`
- `docs/adrs/`

Read them when *editing* the skill, never cite them as authority when *running* it.
This skill keeps no learning store of its own.
What it learns about how to ask becomes an ADR **and** a change to this file or a `resources/` file.
That change is what the next run actually loads.

| File | Load when |
|------|-----------|
| [resources/question-template.md](resources/question-template.md) | composing any question |
| [resources/tbd-routes.md](resources/tbd-routes.md) | composing the route line, or acting on a TBD answer |
| [resources/fresh-reviewer.md](resources/fresh-reviewer.md) | step 4.4, every drafted question |
| `resources/shapes/*.md` | one per question, chosen in step 4.1 |
| `resources/harnesses/*.md` | one per session, chosen in step 4.2 |
| The work's own decision records (role, resolved per *Decision records* above) | step 2, every loop: before ranking, never after asking |

## Relationship to other skills

- `principle-escalators-not-stairs`: the requirement-integrity guardrail.
  This skill asks *which* requirement to implement; that one ensures no option silently weakens a stated requirement.
- `principle-*` skills in general: portable lenses read as decision-record backend 6.
  They narrow options and feed the pragmatic default; repository records outrank them.
- Planning skills with an iterative refinement phase use this loop verbatim for their decision questions.
  This skill owns the question contract, and they own what a `defer`/`spike`/`show` answer does to their documents.
