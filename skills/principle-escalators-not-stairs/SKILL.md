---
name: principle-escalators-not-stairs
description: "Treat every stated requirement as mandatory and implement it correctly before designing any degradation path. Also known as escalators-not-stairs. Use during planning, implementation and review to catch requirement erosion: an explicit requirement silently downgraded to optional, a fallback, a skip-with-warning branch, a swallowed import error or a preemptive --skip flag. Not a failure is not success."
user-invocable: true
---

# Escalators, Not Stairs

The failure mode of an escalator is a set of stairs.
When an escalator breaks, people still reach the top, so nobody reports a failure.
An agent that plans the stairs first, then stops when the stairs work, has built an expensive staircase and called it an escalator.

## The lens

- **Given** a requirement the user or maintainer has explicitly stated.
- **We prefer** implementing the requirement and failing loudly when it cannot be met **over** optional, fallback or skip-with-warning paths.
- **Because** a silent downgrade reports success while missing the requirement, and that false signal hides the work still to do.
- **Unless** the user explicitly asks for a degradation path, or confirms one when you ask.

## Not a failure is not success

The only check most degradation paths pass is "did anything crash?".
A missing requirement that crashes nothing is a silent failure: the output looks complete and is wrong.
Judge success against the stated requirement, not against the absence of errors.

## Apply it

- **Plan the requirement first.**
  Design the path that meets it before considering any fallback.
- **Import what the requirement needs.**
  A missing dependency stops the run with a clear error.
- **Raise when a required step fails.**
  Let the caller decide what happens next.
- **Ask before making anything optional.**
  If a requirement looks genuinely optional, ask; never decide it silently.
- **Report a requirement you could not meet.**
  Say so plainly instead of shipping the reduced version.

## Signs of requirement erosion

- An import wrapped in a handler that sets a feature flag to off.
- "If X is unavailable, skip this phase and log a warning."
- A fallback that substitutes a weaker method for the requested one.
- A `--skip-X` flag nobody asked for.
- A summary that reports done because nothing failed.

Graceful degradation belongs to user interfaces facing unknown environments.
It does not belong to interpreting or implementing a stated requirement.
