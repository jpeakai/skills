# Blindspots RichDocs Explainer template

Copy the Markdown below into `tmp/blindspots/<subject-slug>/blindspots.md` and fill every section.
`<subject-slug>` is three to six words in `kebab-case` describing the subject.
Keep each section even when it is empty, and say why it is empty.
Cite verified works by key, such as `[lovelace2024]`, and never cite a dropped one.
The `/richdocs` structure gate numbers the headings; write them unnumbered.

## Template

```markdown
# Blindspots: <subject>

<Two sentences: what was reviewed and the single most important finding.>

## Anchor

The confirmed premise, intent, core value and rule inventory, as the user approved them.

## What the evidence supports

Rules to keep, each with the verified works that support it.

## Blindspots

| Blindspot | Where it arises in the subject | Evidence | Track |
|---|---|---|---|

## Rules the evidence contradicts

For each rule: the rule, the contradicting evidence, and one candidate change.

## Adversarial questions

Questions a hostile but fair reviewer would ask that the subject does not ask yet.

## What you are not asking

The questions behind the user's questions: what they would need to know to trust the subject.

## Candidate changes, ranked

| Rank | Change | Effect: Yes answers | Complexity: Yes answers | Score | Evidence |
|---|---|---|---|---|---|

## Research Tracks

| Track | Kind | Lateral | Anchor part tested |
|---|---|---|---|

## Bibliography

<Cited> cited, <verified> verified, <dropped> dropped as unverifiable.

- [key] Authors (year). Title. Database. URL
```

## Ranking

Never assign a candidate change a free-form score.
Answer each closed question below Yes or No, and record the identifier of every Yes so the score can be traced.

Effect on the core value, one point per Yes:

- **E1:** Does it close a Blindspot listed in this RichDocs Explainer?
- **E2:** Does it replace a rule the evidence contradicts?
- **E3:** Does it protect or strengthen the confirmed core value?
- **E4:** Do at least two verified works support it?

Complexity to adopt, one point per Yes:

- **C1:** Does it add a new step, file or mechanism to the subject?
- **C2:** Does it change a rule backed by a recorded decision?
- **C3:** Does it need a new dependency, service or tool?
- **C4:** Does it change behaviour that current users rely on?

Score each change as effect divided by one plus complexity, and rank by score.
Break ties by the number of verified works behind the change.
A change that would give up the core value is not a candidate; list it under adversarial questions instead.
