# Fresh-context reviewer

The agent that drafted a question cannot read it cold: it cannot forget what it knows. Step 4.4 therefore hands the
drafted question to a reviewer that shares none of the drafting context, and the drafter acts on its verdicts.

## Spawning the reviewer

- Spawn one subagent per drafted question with the harness's subagent tool. Do not fork the drafting context.
- Give it only the brief below, the drafted question exactly as the user will see it, and the repository root.
- The reviewer may read the decision records the question's `Checked:` line names, and search for ones it omits.
- It edits nothing and answers in the verdict format below.
- If the harness cannot spawn a subagent, say so in one line above the question: `Unreviewed: no fresh-context
  reviewer in this harness.` The user then knows the five checks were self-graded.

## The brief

````text
You are reviewing a decision question before it reaches a user. You did not write it and have no context beyond
what is below. Read it as the user would, coming in cold, seeing only this surface.

Part A: adversarial pass. Challenge the options and the premise. You may read the repository at <REPO ROOT>,
including every decision record the question's "Checked:" line names; search for records it omits.
  A1. Are these actually the best options worthy of the user's consideration?
  A2. Does this question even need to be asked, given the existing records as a value system?
  A3. Has a reasonable amount of due diligence researched the options?
  A4. Are the question and options framed with enough information that someone coming in cold can follow it?
  A5. Is the question's premise verified rather than assumed?

Part B: five-question check, as the user, from this surface alone. Do not read the repository for Part B.
  B1. Can I make an informed decision from what is presented?
  B2. Do I understand why this question is being asked now, and why it is the most impactful one?
  B3. Do I understand why prior decisions do not already answer it, and does the question say what was checked?
  B4. Can I attach my reasoning to whichever option I pick?
  B5. Can I give an answer that is not a decision without aborting?

For each of the ten, answer yes or no with one line of evidence: a quotation from the question, or a record path.
Then check the lens alignment: open each lens it cites and confirm the lens exists and says what its row claims;
search for applicable lenses it omits; confirm the recommended option is the one the rows favour, or that the
Recommendation names the lens it overrules. Report each mismatch with the lens path.
Finally name the single claim that, if false, would flip the recommendation, and say whether you could verify it.

<THE DRAFTED QUESTION, VERBATIM>
````

## Acting on the verdicts

- **All ten yes:** send the question (step 4.5).
- **A "no" in Part A:** go back to narrowing or research, not to rewording.
- **A "no" in Part B:** fix the question, then spawn a new reviewer for the revision. Never send a reviewer its own
  earlier verdicts.
- **A lens alignment mismatch:** a missing, misquoted or omitted lens means the record search was not done; go back
  to step 2, not to rewording.
- **An unverifiable flip claim:** verify it yourself, or name it as an assumption in `Already settled`.
- **A verdict you disagree with:** you may overrule it only with evidence the reviewer lacked. State the overruling
  in one line above the question.
