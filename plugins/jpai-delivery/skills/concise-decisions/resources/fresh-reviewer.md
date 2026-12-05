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
  A6. Would any answer change the next action, or does every option lead to the same next step?
  A7. What does the question presuppose, including the user's own framing? List each and say if it was verified.
  A8. Could the user's answer be predicted? If so, why ask?
  A9. Is this the right moment: a goal question before work starts, a detail question at the point of use?
  A10. Are the options truly distinct? Is a real null option, reframe or hybrid missing?
  A11. Is the option ranked last argued as strongly as the recommended one?
  A12. Would the user choose the same if the options were reordered or reframed?
  A13. Which single claim, if false, flips the recommendation? Was it checked by a tool, record or source?
  A14. Does the evidence support the pick, or does it only match a recorded lens?
  A15. Does the recommendation's wording match its confidence?

Part B: five-question check, as the user, from this surface alone. Do not read the repository for Part B.
  B1. Can I make an informed decision from what is presented?
  B2. Do I understand why this question is being asked now, and why it is the most impactful one?
  B3. Do I understand why prior decisions do not already answer it, and does the question say what was checked?
  B4. Can I attach my reasoning to whichever option I pick?
  B5. Can I give an answer that is not a decision without aborting?

For each of A1 to A15 and B1 to B5, answer yes or no with one line of evidence:
a quotation from the question, or a record path.
Then check the lens alignment: open each lens it cites and confirm the lens exists and says what its row claims;
search for applicable lenses it omits; check that each lens's Given still holds and its Unless has not triggered,
and that no two cited lenses conflict without being named in Tension; confirm the recommended option is the one
the rows favour, or that the Recommendation names the lens it overrules. Report each mismatch with the lens path.

<THE DRAFTED QUESTION, VERBATIM>
````

## Acting on the verdicts

- **All twenty yes:** send the question (step 4.5).
- **A "no" in Part A:** go back to narrowing or research, not to rewording.
- **A "no" in Part B:** fix the question, then spawn a new reviewer for the revision. Never send a reviewer its own
  earlier verdicts.
- **A lens alignment mismatch:** a missing, misquoted or omitted lens means the record search was not done; go back
  to step 2, not to rewording.
- **An unverifiable flip claim:** verify it yourself, or name it as an assumption in `Already settled`.
- **A verdict you disagree with:** you may overrule it only with evidence the reviewer lacked. State the overruling
  in one line above the question.
