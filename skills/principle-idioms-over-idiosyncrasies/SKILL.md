---
name: principle-idioms-over-idiosyncrasies
description: "Apply before adding a script, wrapper, linter, check, helper library or convention of your own. Stay inside the chosen language's idioms and toolchain: prefer less code first, then mature community tooling, and write bespoke tooling only after a state-of-the-art review shows neither can solve the problem. Use when planning or reviewing a change that introduces custom tooling, wraps a compiler or standard tool, or enforces a rule that convention and review already cover."
user-invocable: true
---

# Idioms Over Idiosyncrasies

Every repository chooses a language and toolchain.
Their idioms are knowledge a new reader already has; an invented mechanism is knowledge they must acquire and someone must maintain.

## The lens

- **Given** a problem in a codebase built on a chosen language and toolchain.
- **We prefer** the language's idioms, then mature community tooling, **over** bespoke scripts, wrappers and conventions.
- **Because** every bespoke mechanism carries its own code, tests, documentation and upgrade path, and readers must learn it before they can trust it.
- **Unless** a state-of-the-art review shows that idioms and community tooling cannot solve the problem, and the problem is worth the maintenance.

## Order of preference

Work down this list and stop at the first rung that solves the problem.

1. **Less code, the language's own way.**
   Use the language's idioms, standard library, compiler or interpreter options and first-party toolchain.
   Removing code, or leaving a rule to convention and review, counts as a solution.
2. **Mature community tooling.**
   Adopt a widely used, maintained library, linter rule or plugin when step 1 falls short.
   Configure it rather than wrap it.
3. **Bespoke tooling, as a last resort.**
   Write it only after steps 1 and 2 fail.
   Record the review that ruled them out next to the code, so the next reader can re-check it.

## Before writing bespoke tooling

Answer each question with evidence, not recall.

- **What does the language or its toolchain already offer?**
  Check current documentation, compiler flags and standard library.
- **What do mature projects in this ecosystem use?**
  Search for the established tool, rule or library.
- **Does convention plus review already cover it?**
  A documented rule that reviewers enforce needs no automation unless violations recur.
- **What will this cost to keep?**
  Count the new code, its tests, its documentation and its upgrade burden.

## Signs you skipped this

- A script wraps a compiler or standard tool to enforce a rule the tool, a config option or review already covers.
- A helper re-implements a standard-library function under a new name.
- The custom tool needs its own test suite, but the rule it guards has never been broken.
- A reader must open the bespoke tool to learn a convention the ecosystem names differently.

## Example

A repository wrote a script that ran the TypeScript compiler and parsed its output to enforce a TypeScript-only rule.
The repository's conventions and code review already enforced that rule.
The script added its own tests and maintenance, and caught nothing review missed.
Step 1 solved the problem: delete the script and keep the documented convention.
