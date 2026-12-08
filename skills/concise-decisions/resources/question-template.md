# Question template

- Fill every `<…>` angle bracket template location.
- Delete no section. Two blocks are conditional: `Fault triage` when nothing is broken, and the appendix when
  no review finding added detail.
- The shape file you loaded tells you which variant below to apply
- The harness adapter tells you how section 9 is bound.

## Base template

````markdown
## <DECISION-ID> — <short noun phrase for the choice>

<Plain-language lead, at most two sentences and no record IDs: what is broken or needed, and where the fault is.>
**Decision to make:** <one complete sentence: choose <what>, for <which surface>, under <operating constraints>.>

### Fault triage

<Problem-driven questions only: delete this block, heading included, when nothing is broken.>

| Component | Verdict | Evidence |
|---|---|---|
| <each component involved: a check, a generator, a rule, a config, a consumer> | <correct \| faulty \| gap> | <one line> |

**Fault:** <one plain sentence naming where the fault is, or that the components disagree by design.>

### Why decide this now

| Context | Effect on this decision |
|---|---|
| <blocked work> | <the file, ticket, or step that cannot proceed until this is fixed> |
| <downstream decision 1> | <how this answer resolves or narrows it> |
| <downstream decision 2> | <…> |
| Why this one first | <the other open questions still queued, and why this answer resolves or narrows more of them than any of those would> |
| Outside this decision | <things that look related but are independent and will be asked separately> |

**Already settled:** Checked <the decision records searched: e.g. `docs/adrs/`, `CLAUDE.md`, `plan.md` Decisions, removed planning files in git history, the tracker and closed PRs, installed `principle-*` skills>. Researched <the precedents read at their source and the real-data simulations run, with what each showed — or "nothing external bears on this">. <prior decision(s)> fixed <what>, and removed <the options or sub-choices it rules out>; <why that does not answer this question — the constraint it left open, or the constraints it made compete>. <If nothing bears on it, say "nothing recorded bears on this". If a prior decision is assumed rather than recorded, say so and name `explain` as the route to reopen it.>

**Reversibility:** <low | high | asymmetric> — <affected surfaces and the cost of changing later, in one line>.

### A: <self-describing title>

```<lang>
<COMPLETE preview on the user's real data — their actual command / file / path / output>
```

**Pros:** <one line>.
**Cons:** <one line>.

### B (Recommended): <self-describing title>

```<lang>
<complete preview>
```

**Pros:** <…>.
**Cons:** <…>.

### C: <self-describing title>

```<lang>
<complete preview>
```

**Pros:** <…>.
**Cons:** <…>.

### Compare

| Option | <domain column 1> | <domain column 2> | <domain column 3> | Main cost |
|---|---|---|---|---|
| A: <short> | … | … | … | … |
| B: <short> | … | … | … | … |
| C: <short> | … | … | … | … |

### Lens alignment

| Lens or record | A | B | C |
|---|---|---|---|
| <record path or `principle-*` name: its rule in a few words> | <fits \| breaks \| silent> | <…> | <…> |
| <next applicable lens> | <…> | <…> | <…> |

**Gap:** <the part of this decision no lens speaks to, which your reasoning will become — or "none: the lenses decide it">.

**Tension:** <lenses that conflict with each other, and lenses whose `Given` no longer holds or whose `Unless` has triggered, each with what changed — or "none">.

**Recommendation:** choose <B>. <One sentence of why that cites the alignment rows or the gap that decide it.> <When unsure: "I'm unsure; this hinges on <claim>.">

### Appendix: detail from review

<Only when a review finding added detail: the records, caveats and measurements it asked for, one bullet each. Omit otherwise.>

<ANSWER CHANNEL — bound by the harness adapter. Session feed: the reply footer below. Structured picker: the picker call, with the footer's semantics.>

Your reasoning becomes <DECISION-ID>'s Why; a route reply is an answer, not a decision.

```text
Reply with A, B or C and your reasoning.
Alternatively choose from <explain|show|spike|defer|handoff|other|task> and your reasoning to revise/iterate.
```
````

## Filling rules

- **The lead comes first and stays plain.** At most three sentences before any table: the problem in plain words,
  where the fault is, and the `Decision to make` sentence as the last of them. Name the physical problem ("the
  fence states one text colour; the page can be light or dark"), never record mechanics. Record IDs appear only in
  `Already settled` and `Lens alignment`. A question with no problem behind it may use the decision sentence alone.
- **Triage before options when something is broken.** A problem-driven question gets one `Fault triage` row per
  component involved, a verdict of `correct`, `faulty` or `gap`, and one line of evidence each. The `Fault:` line
  says where the fault is in one plain sentence. A component judged by its current rules alone is not triaged: judge
  it by what it is for.
- **Review findings never grow the lead.** A revision keeps the lead the same length or shorter. A finding that adds
  records, caveats or measurements goes into `Appendix: detail from review`, never into the lead or the options.
- **Real data or nothing.** The preview is the user's own command, names,
  paths, data set. Collect it before composing; a placeholder preview fails
  the first check.
- **Visual subjects link rendered artifacts.** Each option's preview links
  its rendering at a real path; a table of colour values is not a preview.
- **`Checked:` is not optional.** `Already settled` opens with the decision
  records that were actually searched (SKILL.md *Decision records*). It is
  how the user verifies check 3 without redoing the search; a line that
  names no records fails that check.
- **`Why this one first` names the queue.** The user should see the other
  open questions this one outranks, in one line — that is check 2's
  "worthy of my attention".
- **One decision per message.** Cascade and re-rank before choosing the next.
- **The recommendation shows its alignment.** Every lens the record search
  found that bears on the options gets a row: a record, a `principle-*` skill,
  or the user's prior feedback, each named so the user can open it. Cells say
  `fits`, `breaks` or `silent`, with a few words when the reason is not
  obvious. The recommended option is the one the rows favour; if it is not,
  the Recommendation names the lens it overrules and the evidence. A decision
  no lens touches says so in `Gap:` — that is where the framework is missing a
  lens, and the user's reasoning fills it.
- **`Tension:` is the coherence check.** Two lenses pointing opposite ways,
  or a lens evaluated in a new context, means the value system needs
  attention. Name each one and what changed; the decision to resolve it is
  queued and ranked like any other.
- **Recommendation twice**: in the option title and in the Recommendation
  line. Recommended option goes first where the harness orders options.
- **Labelled context, not prose.** `Decision to make`, `Why decide this now`,
  `Already settled`, `Reversibility` stay as visible labels — they are what
  the user scans for.
- **Separate Pros/Cons lines** under every preview; never a blended paragraph.
  A Con names the cost or risk and, where the option has one, how it would be
  managed — the user is accepting that risk, not you.
- **Say what the reasoning becomes** ("becomes <DECISION-ID>'s Why", "is the
  lens reused for every future <class> question").
- **The reasoning is recorded as a four-clause lens** — `Given` the context,
  `We prefer` X over Y, `Because` …, `Unless` … (or "never; unconditional").
  Write it that way when recording; never ask the user to phrase it that way.
- **No meta text** in the question ("grade this", "do not answer"). If a
  rehearsal needs it, it goes in the surrounding turn.
- **Sizing:** low stakes ⇒ the preview is the value itself (a path, a key
  name). Everything else keeps the full outcome.

## Variants

Each shape file holds its own variant and a worked generic example. Summary:

| Shape | Delta from the base |
|-------|---------------------|
| Exclusive choice | none |
| Subset as permutations | an **atomic options** table *before* the options; options are combinations titled by their members |
| Binary | two options; a sub-choice inside one option rides in the reply footer ("picking B, also name <x\|y\|z>") |
| Low stakes | say "low stakes"; previews shrink to the value; every section stays |
| Resolved by cascade | `Already settled` names the prior decision, what it fixed, and the constraints it left competing; `explain` reopens it |
