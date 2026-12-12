# concise-decisions: ADR log

The decision record for this skill, one file per decision (`NNNN-short-name.md`, four digits so lexical sort is chronological).
Parent: [AGENTS.md](../../AGENTS.md), which owns the dev contract, file map, principles, extension checklist, and gotchas.

**None of this is loaded at runtime.**
`SKILL.md` and `resources/` are the only runtime authority (ADR-0018).
These files govern the people and agents *editing* those surfaces.
When a runtime surface and an ADR disagree, the surface is wrong: fix the surface, never edit the record.

**Read the lens first.**
Each ADR's lens is a forward-looking rule that answers the next question of its kind without re-deriving the trade-off.
The index below lists every one; open a file only when you need its argument.

## Index

| Id | Decision | Lens | Status |
|---|---|---|---|
| [ADR-0001](0001-two-surfaces-briefing-then-answer-channel.md) | A question is two surfaces: a briefing, then one answer channel | Reasoning material stays in the body; only the choice moves into the answer surface | accepted |
| [ADR-0002](0002-no-cheap-question-form.md) | There is no cheap question form | A variant that removes a section is a defect. Shrink content, never structure | accepted |
| [ADR-0003](0003-tbd-route-family-defer-is-partial-decision.md) | The escape hatch is a route family, and `defer` is a partial decision | A new "I can't answer yet" joins the route table with a what-happens-next and a decision status, never as a fourth ordinary option | accepted, superseded in part by ADR-0030 |
| [ADR-0004](0004-shapes-and-harnesses-are-separate-lazy-files.md) | Shapes and harnesses are separate lazy files | Every-shape rules live in `SKILL.md` or the template; one-harness rules live in its adapter. Delete restatements | accepted |
| [ADR-0005](0005-no-multi-select-composing-options-become-permutations.md) | Multi-select is never used; composing options become permutations | When a surface cannot carry per-option reasoning, change the question shape, not the requirement | accepted |
| [ADR-0006](0006-text-feed-is-a-first-class-adapter.md) | The text feed is a first-class adapter | Environment degradation changes where the answer is typed; requirement degradation is never an adapter's call | accepted |
| [ADR-0007](0007-five-question-check-is-the-acceptance-rubric.md) | The five-question check is the acceptance rubric | Grade a question cold from the answer surface, not against how it reads with full context in mind | accepted |
| [ADR-0008](0008-check-decision-records-before-asking.md) | Decision records are searched before any question is ranked | The first cost of a question is a search, not a sentence. No `Checked:` line means you are not ready to ask | accepted, superseded in part by ADR-0020 |
| [ADR-0009](0009-defer-logs-the-whole-question-as-a-ticket.md) | `defer`/`handoff` logs the entire question as a backlog ticket | A TBD route leaves behind everything needed to take its next step without the agent present, content, never a pointer | accepted |
| [ADR-0010](0010-headings-index-the-hierarchy-of-information.md) | Headings index the hierarchy of information in an ADR | Every part a reader returns to needs a name. Prefer a heading over a bold run-in when the part is read out of order | accepted |
| [ADR-0011](0011-lens-grammar-given-prefer-because-unless.md) | A lens is written `Given` / `We prefer` / `Because` / `Unless` | A lens without an `Unless` is an assertion, not a decision, and cannot be safely reused when the context moves | accepted |
| [ADR-0012](0012-one-decision-per-turn.md) | One decision per turn; a wizard cannot cascade | Batching questions destroys information: the first answer can no longer change the second question | accepted |
| [ADR-0013](0013-free-text-on-the-chosen-option-is-the-contract.md) | Free text on the chosen option is the contract, not a courtesy | A surface that captures the choice but not the why is not an answer surface | accepted |
| [ADR-0014](0014-previews-are-complete-outcomes-on-real-data.md) | Previews are complete outcomes on real data; the pane holds a card | An illustration of the outcome is not a smaller preview; it is a different and useless thing | accepted |
| [ADR-0015](0015-the-briefing-is-scanned-not-read.md) | The briefing is scanned, not read | Assume the reader lands mid-document. Labels and self-describing titles are how they find their place; prose is not | accepted |
| [ADR-0016](0016-the-cascade-carries-the-lens-not-only-the-choice.md) | The cascade carries the lens, not only the choice | An answer resolves its own question; the reasoning resolves questions nobody has asked yet | accepted |
| [ADR-0017](0017-reply-grammar-is-two-prose-lines.md) | The reply grammar is two prose lines, and a bare route name is a valid answer | A reply grammar is instructions to a person, not a parser spec. Write the sentence, then accept what they type | accepted |
| [ADR-0018](0018-runtime-authority-is-skill-md-and-resources.md) | Runtime authority is `SKILL.md` and `resources/`; everything else is dev-time | A document not loaded during a run cannot constrain the run, only the people editing what is loaded | accepted, superseded in part by ADR-0020 |
| [ADR-0019](0019-ranking-is-shown-not-only-performed.md) | The ranking is shown, not only performed | Claiming a question is the most important one is not evidence. Name what it outranks | accepted |
| [ADR-0020](0020-the-adr-log-is-the-only-knowledge-store.md) | The ADR log is the only knowledge store; there is no adjudications ledger | One store, or none. Write the ruling where the rule lives, or do not write it | accepted |
| [ADR-0021](0021-ask-only-what-records-and-precedents-leave-open.md) | Ask only what records and precedents leave open | Never offer an option a record forbids, and never ask what precedent settles. The question is the residue | accepted |
| [ADR-0022](0022-the-search-includes-removed-planning-files.md) | The record search includes planning files the history removed | A decision does not stop being recorded because its file was deleted | accepted |
| [ADR-0023](0023-research-before-the-options-are-fixed.md) | Research before the options are fixed | Verify precedents and simulate on real data before fixing options, and show what was found | accepted |
| [ADR-0024](0024-render-then-recommend.md) | A visual decision is rendered before it is recommended | When the subject is something to look at, look at it first | accepted |
| [ADR-0025](0025-adversarial-pass-before-sending.md) | An adversarial pass runs before the five-question check | Every option must earn the user's attention, and the premise must be verified, not assumed | accepted |
| [ADR-0026](0026-follow-ups-re-rank-never-append.md) | A follow-up question re-ranks the options; it never appends to them | A follow-up narrows the decision; a new candidate enters only by replacing a weaker one | accepted |
| [ADR-0027](0027-too-much-means-split-not-shorten.md) | "Too much at once" means split the decision, not shorten the briefing | Focus is scope, never compression | accepted |
| [ADR-0028](0028-a-rejected-question-is-never-re-asked.md) | A rejected question is never re-asked | Change what is being decided, never only its wording | accepted |
| [ADR-0029](0029-the-picker-other-option-carries-the-tbd-routes.md) | In the picker, the `Other:` option carries the TBD routes | One slot for every answer that is not a listed option keeps room for three real options | accepted |
| [ADR-0030](0030-routes-are-named-in-the-footer-not-tabled-per-question.md) | The TBD routes are named in the reply footer, not tabled in every question | A route the user rarely takes does not earn a section in every question | accepted |
| [ADR-0031](0031-installed-principles-are-the-portable-value-system.md) | Installed principle skills are the portable value system | Where no record speaks, the installed principles do; a specific record wins any disagreement | accepted |
| [ADR-0032](0032-a-fresh-context-reviewer-grades-the-draft.md) | A fresh-context reviewer grades the draft | The drafter cannot read its own question cold; a reader without its context runs both gates | accepted |
| [ADR-0033](0033-the-recommendation-shows-its-lens-alignment.md) | The recommendation shows its lens alignment | A recommendation is evidence the lenses were applied; show each lens against each option and name the gap | accepted |
| [ADR-0034](0034-the-user-owns-the-decision.md) | The user owns the decision and its liability | The skill helps the user own a decision: it lays out values, costs, risks and their management, and never chooses what to value | accepted |
| [ADR-0035](0035-lateral-probes-extend-the-adversarial-pass.md) | Lateral probes extend the adversarial pass | Challenge the question, the options and the recommendation from the angles the literature found missing | accepted |
| [ADR-0036](0036-lenses-in-conflict-are-raised-to-be-resolved.md) | Lenses in conflict are raised to be resolved | Two lenses pointing opposite ways mean the value system is in tension; flag it and queue resolving it | accepted |
| [ADR-0037](0037-a-lens-in-a-new-context-is-flagged-for-review.md) | A lens in a new context is flagged for review | A lens holds while its Given describes the situation and its Unless has not triggered; otherwise flag it | accepted |
| [ADR-0038](0038-due-diligence-audits-the-value-system.md) | Due diligence audits the Value System | Every record search flags ProposedNotAccepted records and Tension; a Gap is raised only for the ambiguity at hand | accepted |
| [ADR-0039](0039-recorded-decisions-start-proposed.md) | Recorded decisions start Proposed | The agent writes the record; only the human who carries the liability accepts it | accepted |
| [ADR-0040](0040-triage-the-fault-before-framing.md) | A problem-driven question triages the fault before framing | When something is broken, say where before asking how to fix it: a verdict per component, then the fault | accepted |
| [ADR-0041](0041-a-plain-language-lead-opens-every-question.md) | A plain-language lead opens every question | At most three plain sentences before any table; record IDs stay in `Already settled` and `Lens alignment` | accepted |
| [ADR-0042](0042-the-reviewer-restates-the-fault-and-the-choice.md) | The reviewer restates the fault and the choice | Check 1 is tested, not asserted: a restatement that misses the intent fails it | accepted |
| [ADR-0043](0043-a-revision-never-grows-the-lead.md) | A revision never grows the lead | Findings add detail to an appendix, never length to the lead; one that cannot fit splits the question | accepted |
| [ADR-0044](0044-a-second-rejection-stops-the-loop.md) | A rejection changes the question's shape; a second one stops the loop | Diagnose first or split after one rejection; after two, ask only what is unclear | accepted |
| [ADR-0045](0045-zoom-out-before-framing.md) | Zoom out before framing: purposes decide before local rules | If the components' purposes answer it, act; a gate that conflicts with the goal is a bug, not a decision | accepted |
| [ADR-0046](0046-each-re-ask-escalates.md) | Each re-ask escalates: plainer, harsher, more reviewed | Each pass at the same problem gets a shorter lead and twice the review rounds of the pass before | accepted |
| [ADR-0047](0047-records-follow-the-root-template.md) | Records in this log follow the repository's root template | One record shape across every log, with the problem in Given and the practice in We prefer | proposed |

ADR-0020 supersedes one clause each of ADR-0018 and ADR-0008, and ADR-0030 supersedes the table clause of ADR-0003.
*Adding an ADR* below describes partial supersession.
No ADR has been superseded whole, and no ADR's decision has been rewritten.
The literature that corroborates or contests these records lives in [../research.md](../research.md).

## Compliance map

There is no per-ADR Compliance section: the audit anchor is each file's `enforced_in` list.
This table adds the step or section within each surface.
To check whether the skill still honours its own decisions, walk it row by row.
Open the named surfaces and confirm they say what that ADR's `We prefer` clauses require.

| # | Enforced in |
|---|---|
| 0001 | `SKILL.md` §§ Requirement, Never, steps 4, 4.3, 4.5, `question-template.md`, `harnesses/*.md` |
| 0002 | `SKILL.md` §§ Rules/Never/Pragmatic default, `question-template.md`, `shapes/low-stakes.md` |
| 0003 | `SKILL.md` step 4.3 row 8, check 5, § After the answer 5, § Never, `tbd-routes.md`, `harnesses/*.md` |
| 0004 | `SKILL.md` steps 4.1, 4.2, § Resources, `shapes/*.md`, `harnesses/*.md` |
| 0005 | `SKILL.md` step 4.1, § Never, `shapes/subset-as-permutations.md`, `harnesses/claude-code.md` |
| 0006 | `SKILL.md` step 4.2, `harnesses/session-feed.md`, `harnesses/codex.md` |
| 0007 | `SKILL.md` steps 4.4, 4.5 |
| 0008 | `SKILL.md` step 2, §§ Decision records, Never, step 4.3 row 3, check 3, `question-template.md` |
| 0009 | `tbd-routes.md` §§ Routes/Where the ticket goes, `SKILL.md` § After the answer 5, `question-template.md` |
| 0010 | none: dev-time only |
| 0011 | `SKILL.md` § After the answer 3, `question-template.md` § Filling rules |
| 0012 | `SKILL.md` steps 4, 4.5, 6, § Never, `harnesses/claude-code.md`, `harnesses/session-feed.md` |
| 0013 | `SKILL.md` § The requirement, step 4.3 row 9, check 4, § Never, `harnesses/*.md` |
| 0014 | `SKILL.md` §§ Rules, Never, `question-template.md` § Filling rules, `harnesses/claude-code.md` |
| 0015 | `SKILL.md` § Rules that do not bend, `question-template.md` § Filling rules, `harnesses/session-feed.md` |
| 0016 | `SKILL.md` step 5, § After the answer 2–4, § Never, `harnesses/*.md` |
| 0017 | `question-template.md` footer, `tbd-routes.md` § Presenting the routes, `harnesses/*.md` |
| 0018 | `SKILL.md` § Resources |
| 0019 | `SKILL.md` step 4.3 row 2, check 2, `question-template.md` § Why decide this now |
| 0020 | `SKILL.md` § Resources, § Decision records row 3 |
| 0021 | `SKILL.md` step 2, § Narrow before you frame, § Never |
| 0022 | `SKILL.md` § Decision records |
| 0023 | `SKILL.md` § Research before you frame, `question-template.md` § Already settled |
| 0024 | `SKILL.md` § Research before you frame, § Never, `tbd-routes.md` § The routes |
| 0025 | `SKILL.md` step 4.4 |
| 0026 | `SKILL.md` § After the answer, § Never |
| 0027 | `SKILL.md` § After the answer, § Never |
| 0028 | `SKILL.md` § After the answer, § Never |
| 0029 | `harnesses/claude-code.md`, `tbd-routes.md` § Presenting the routes |
| 0030 | `SKILL.md` step 4.3 row 8, `question-template.md`, `tbd-routes.md`, `harnesses/session-feed.md`, `shapes/*.md` |
| 0031 | `SKILL.md` § Decision records, § Narrow before you frame, § Pragmatic default, § Never |
| 0032 | `SKILL.md` step 4.4, § Resources, § Never, `resources/fresh-reviewer.md` |
| 0033 | `SKILL.md` step 4.3 row 7, `question-template.md`, `shapes/*.md`, `resources/fresh-reviewer.md` |
| 0034 | `SKILL.md` § Who owns the decision, `question-template.md` § Filling rules |
| 0035 | `SKILL.md` step 4.4, `resources/fresh-reviewer.md`, `question-template.md` Recommendation line |
| 0036 | `SKILL.md` § Narrow before you frame, `question-template.md` `Tension:`, `resources/fresh-reviewer.md` |
| 0037 | `SKILL.md` § Narrow before you frame, `question-template.md` `Tension:`, `resources/fresh-reviewer.md` |
| 0038 | `SKILL.md` § Decision records, § Never |
| 0039 | `SKILL.md` § After the answer 2–3, § Never |
| 0040 | `SKILL.md` § Zoom out before you frame, step 4.3 row 1, § Never, `question-template.md` |
| 0041 | `SKILL.md` step 4.3 row 1, § Never, `question-template.md` §§ Base template, Filling rules |
| 0042 | `SKILL.md` step 4.4, `resources/fresh-reviewer.md` |
| 0043 | `SKILL.md` step 4.4, § Never, `question-template.md`, `resources/fresh-reviewer.md` |
| 0044 | `SKILL.md` § Replies that are not answers, § Never |
| 0045 | `SKILL.md` § Zoom out before you frame, § Never |
| 0046 | `SKILL.md` § Replies that are not answers, `resources/fresh-reviewer.md` § Re-asks escalate |
| 0047 | none, dev-time only |

## Adding an ADR

1. Copy [TEMPLATE.md](TEMPLATE.md) and follow the filling rules below.
2. Name it `NNNN-short-name.md` with the next number.
   Add a row to the index **and** a row to the compliance map.
3. Link a supersession both ways.
   - **Whole:** once a human accepts the new ADR, set the earlier one's `status` to `superseded by ADR-NNNN`.
   - **One clause:** append `superseded in part by ADR-NNNN` to the earlier `status` and name the clause in both `Relates to` sections.
     Mark the affected clause with a parenthetical note pointing forward.
   - Either way, the earlier ADR's argument and remaining clauses stay exactly as written, and both sides describe the relation with the same word.
4. Write the ruling that forced it, in the user's own words, into `Given`.
   There is no ledger to promote from and none to leave evidence in (ADR-0020).
5. Change the runtime surfaces named in `enforced_in` in the same commit.
   An ADR whose surfaces were not updated is the drift this log exists to prevent.

### Filling rules

- **One rule per ADR.**
  If a file needs two lenses, it is two ADRs.
- **`description` is the short lens.**
  It is the forward-looking rule a reader applies to the next decision of this kind.
- **`Unless` is never blank.**
  When a preference is absolute, write "never; this one is unconditional" out loud.
  That is information the reader would otherwise have to infer.
- **`enforced_in` names surfaces, not conditions.**
  What a surface must *do* belongs in `We prefer`.
- **A new ADR starts Proposed.**
  Only a human sets Accepted, after reading it.
