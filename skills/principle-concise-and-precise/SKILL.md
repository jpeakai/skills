---
name: principle-concise-and-precise
description: "Balance being concise against being precise in any prose. Cut unnecessary words, but never until the reader must infer the meaning; add the detail that removes ambiguity, but never until the reader loses the point. Use when writing, editing, summarising or reviewing documentation, instructions, issues, pull requests, decisions or replies, and when text is called too long, too terse, vague or ambiguous."
user-invocable: true
---

# Concise and Precise

We value being `Concise`.

- Removing unnecessary words saves readers time and gets to the point faster.
- Conciseness should NOT become so terse the reader has to infer meaning, or worse, the original meaning is lost.

We value being `Precise`.

- We must be accurate and detailed to remove ambiguity, especially when multiple uses of the same words could have different interpretations.
- We must respect nuance and domain-specific language when the plain language version of words and terms has a different meaning in context.
- Precision should NOT become so verbose the reader loses track of the point being communicated, or worse, the verbosity disproportionately over-emphasises the wrong point.

These two values are explicitly in tension.
They act as two competing balancing feedback loops that converge on a balanced optimum.

## The lens

- **Given** prose that a reader must understand and act on.
- **We prefer** the fewest words that keep the full meaning **over** both the shortest text and the most detailed text.
- **Because** terse text makes the reader guess, and verbose text hides the point.
- **Unless** exact wording is required, such as a quotation, a legal clause or an error message.
  Keep that wording as it is.

## Converge on the balance

Run both checks on each draft, and repeat until neither asks for a change.

1. **Concise check: can a word go without changing the meaning?**
   Remove it.
2. **Precise check: can the text be read in more than one way?**
   Add only the detail that rules out the wrong reading, or use the exact domain term.

When the checks disagree about a word, keep it if removing it changes what the reader would understand or do.
Give the main point the first position and the most emphasis.

## Examples

| Draft | Fault | Balanced |
|---|---|---|
| "Clean up old ones after the release." | Too terse: which ones, and how old? | "After the release, delete feature branches merged more than 30 days ago." |
| "It is important to note that, in order to run the tests, you will first need to install the dependencies." | Too verbose: the instruction comes last. | "Install the dependencies before running the tests." |
| "The service checks users." | Ambiguous: authentication and authorisation are different checks. | "The service authenticates users; the gateway authorises each request." |

The added detail in a balanced version comes from the source or the author.
When the detail is unknown, ask for it rather than invent it.
