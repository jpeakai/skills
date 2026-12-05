# concise-decisions — research log

The rules in this skill were derived from practice: failed questions, the maintainer's rulings and the ADR log.
This file corroborates them against peer-reviewed literature, after the fact. It records which rules the evidence
supports, which it contests, and which it does not yet cover.

**None of this is loaded at runtime** (ADR-0018). It informs the people editing `SKILL.md` and `resources/`.

## Adding an entry

- Verify every citation at its source before adding it: the arXiv API for arXiv IDs, Crossref for DOIs.
- State the finding in one line, then what it means for this skill's rule.
- A finding that contradicts a rule goes under *Contested*, with the decision taken on it.
- Changing a rule because of a finding still needs an ADR; this file holds evidence, not decisions.

## Supported

### Search the records before asking (ADR-0008, ADR-0021)

- Agents over-ask about half the time when the answer was reachable, and goal clarification loses most of its value
  early in a task. Gulati et al. 2026, [2605.07937](https://arxiv.org/abs/2605.07937).
- Ask only when the ambiguity changes the response. Zhang and Choi 2023, [2311.09469](https://arxiv.org/abs/2311.09469).

### One decision per turn, then cascade (ADR-0012, ADR-0016)

- Sequential, adaptive questions drew out more of a user's preferences, with less effort, than one-shot prompts.
  Li et al. 2023, [2310.11589](https://arxiv.org/abs/2310.11589).
- Choosing each next question by expected information gain beats a fixed batch.
  BED-LLM 2025, [2508.21184](https://arxiv.org/abs/2508.21184).

### Two or three options (shape files)

- Choice overload is real once tested with enough statistical power. Dean et al. 2022,
  [2212.03931](https://arxiv.org/abs/2212.03931).
- Working memory holds about four chunks. Cowan 2001, DOI 10.1017/S0140525X01003922.

### Too much at once means split (ADR-0027)

- Overload rises with the complexity of each option and the difficulty of the task, not count alone.
  Chernev et al. 2015, DOI 10.1016/j.jcps.2014.08.002.

### Complete previews on real data (ADR-0014)

- Explanations reduce overreliance only when they make checking cheaper than trusting. Vasconcelos et al. 2022,
  [2212.06823](https://arxiv.org/abs/2212.06823).
- Explanations help only when they let the person verify the answer. Fok and Weld 2023,
  [2305.07722](https://arxiv.org/abs/2305.07722).

### Separate Pros and Cons lines (question template)

- Contrastive explanations, arguing both for and against, cut overreliance on wrong answers. Si et al. 2023,
  [2310.12558](https://arxiv.org/abs/2310.12558).

### The recommendation shows its lens alignment (ADR-0033)

- Verifiable support beats persuasive support: an alignment table is something the user can check, where a sentence
  of why can only be believed. Fok and Weld 2023, [2305.07722](https://arxiv.org/abs/2305.07722).
- Persuasive narrative explanations raised reliance without raising accuracy. Marusich et al. 2026,
  [2605.23867](https://arxiv.org/abs/2605.23867).

### Adversarial pass on options and premise (ADR-0025)

- Questions with false or questionable premises are common, and models answer them anyway.
  (QA)^2 2022, [2212.10003](https://arxiv.org/abs/2212.10003);
  CREPE 2022, [2211.17257](https://arxiv.org/abs/2211.17257).
- Imagining that a plan has already failed surfaces more reasons for failure. Mitchell et al. 1989,
  DOI 10.1002/bdm.3960020103.
- Considering the opposite reduces biased judgement. Lord et al. 1984, DOI 10.1037/0022-3514.47.6.1231.
- Devil's advocacy and dialectical inquiry produce better decisions than consensus. Schweiger et al. 1986,
  DOI 10.2307/255859.

### Lateral probes in the adversarial pass (ADR-0035)

- Probe 6, the answer changes the next action: clarify only when the ambiguity changes the response.
  Zhang and Choi 2023, [2311.09469](https://arxiv.org/abs/2311.09469).
- Probe 7, presuppositions: (QA)^2 2022, [2212.10003](https://arxiv.org/abs/2212.10003); models accept the user's
  framing to preserve face, Cheng et al. 2025, [2505.13995](https://arxiv.org/abs/2505.13995).
- Probe 8, a predictable answer gains little: rank questions by expected information gain.
  BED-LLM 2025, [2508.21184](https://arxiv.org/abs/2508.21184).
- Probe 9, timing: goal clarification loses most of its value early. Gulati et al. 2026,
  [2605.07937](https://arxiv.org/abs/2605.07937).
- Probe 10, distinct options: decisions that considered more than one real alternative failed less often.
  Nutt 1999, DOI 10.5465/ame.1999.2570556.
- Probe 11, argue the last option: Lord et al. 1984, DOI 10.1037/0022-3514.47.6.1231; Si et al. 2023,
  [2310.12558](https://arxiv.org/abs/2310.12558).
- Probe 12, order and framing: Tversky and Kahneman 1981, DOI 10.1126/science.7455683; Echterhoff et al. 2024,
  [2403.00811](https://arxiv.org/abs/2403.00811).
- Probe 13, verify the flip claim outside the draft: Dhuliawala et al. 2023,
  [2309.11495](https://arxiv.org/abs/2309.11495); Ghosh et al. 2026, [2601.18033](https://arxiv.org/abs/2601.18033).
- Probe 14, evidence over echo: Sharma et al. 2023, [2310.13548](https://arxiv.org/abs/2310.13548).
- Probe 15, wording matches confidence: first-person uncertainty cut agreement with wrong answers. Kim et al. 2024,
  [2405.00623](https://arxiv.org/abs/2405.00623).
- Considered and not adopted: the premortem (Mitchell et al. 1989), the base rate (Flyvbjerg 2006), holding under
  pushback (Laban et al. 2023, [2311.08596](https://arxiv.org/abs/2311.08596)), rechecking output against an answer
  (Zheng et al. 2026, [2611.01087](https://arxiv.org/abs/2611.01087)) and naming absent stakeholders.

### The user owns the decision (ADR-0034)

- Levels of autonomy are a design choice; the user's role (operator, collaborator, consultant, approver, observer)
  should be deliberate. Feng et al. 2025, [2506.12469](https://arxiv.org/abs/2506.12469).

### A fresh-context reviewer grades the draft (ADR-0032)

- Models do not reliably correct their own reasoning without outside feedback. Huang et al. 2023,
  [2310.01798](https://arxiv.org/abs/2310.01798); Kamoi et al. 2024, [2406.01297](https://arxiv.org/abs/2406.01297).
- Models rate their own output higher than others'. Panickssery et al. 2024,
  [2404.13076](https://arxiv.org/abs/2404.13076).

### The pragmatic default skips a question (SKILL.md § Pragmatic default)

- Asking and not asking are both errors to be balanced; Ask-F1 scores the trade-off. HiL-Bench 2026,
  [2604.09408](https://arxiv.org/abs/2604.09408).

## Contested

### Always recommend, and put the recommendation first

- **Against:** asking the person to decide first cut overreliance. Buçinca et al. 2021,
  [2102.09692](https://arxiv.org/abs/2102.09692).
- **Against:** radiologists who answered before seeing the AI agreed with it less, at no time cost. Fogliato et al.
  2022, [2205.09696](https://arxiv.org/abs/2205.09696).
- **Against:** anchoring on AI advice grows under time pressure. Rosbach et al. 2026,
  [2603.11821](https://arxiv.org/abs/2603.11821).
- **For:** recommendations raised correct decisions over no AI support. Mastrianni et al. 2025,
  [2505.11996](https://arxiv.org/abs/2505.11996).
- **Position is a different effect from the label.** Response-order effects arise when respondents satisfice and
  have little information. Krosnick and Alwin 1987, DOI 10.1086/269029; Miller and Krosnick 1998,
  DOI 10.1086/297848. Randomising where `(Recommended)` appears counters order effects, not the pull of the label.
- **Maintainer observation, 2026-12-06:** the maintainer disagrees with most recommendations and reads a misaligned
  one as a signal of a framework gap or skipped diligence.
- **Decision:** keep the recommendation and its position; make it checkable instead (ADR-0033). Revisit if the
  maintainer starts adopting recommendations unread.

### The reasoning is the product (ADR-0011, ADR-0013)

- **Against:** analysing reasons made preferences agree less with expert judgement. Wilson and Schooler 1991,
  DOI 10.1037/0022-3514.60.2.181.
- **Against:** for unfamiliar choices, the question builds the preference it claims to measure. Slovic 1995,
  DOI 10.1037/0003-066X.50.5.364.
- **For:** edge cases put to the user surfaced considerations they had not anticipated. Li et al. 2023,
  [2310.11589](https://arxiv.org/abs/2310.11589).
- **Decision, 2026-12-06:** "gut call" is not accepted as an answer. It swaps justifiable reasoning for tacit
  heuristics, and the user who carries the liability must be able to articulate why (ADR-0034). The `Unless` clause
  guards against a rationalised lens.

### Lenses inferred by the agent (SKILL.md § After the answer)

- **Against:** systems that treat preferences as fixed are rewarded for shaping them. Carroll et al. 2024,
  [2405.17713](https://arxiv.org/abs/2405.17713).
- **Against:** assistants tell users what they want to hear. Sharma et al. 2023,
  [2310.13548](https://arxiv.org/abs/2310.13548).
- **Open:** an unconfirmed lens can still feed the pragmatic default.

## No evidence yet

- **Lenses in conflict are raised (ADR-0036).** Derived from the maintainer's decision theory; not yet sourced here.
- **A lens in a new context is flagged (ADR-0037).** Related: preferences change and can be shaped, so treating them
  as fixed is unsafe. Carroll et al. 2024, [2405.17713](https://arxiv.org/abs/2405.17713).
- **Installed principles are the value system (ADR-0031).** Chosen by the maintainer; no study tests portable lenses.
- **The briefing is scanned, not read (ADR-0015).** Plausible from reading research, not yet sourced here.
- **A rejected question is never re-asked (ADR-0028).** Derived from practice.
