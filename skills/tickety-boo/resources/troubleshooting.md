# Troubleshooting Agent sessions

Recovery steps for when `tickety-boo` runs as an Agent inside a Harness, such as a Cloud Worker.
These are defaults: a section of the repo's `TICKETING.md` that covers the same case overrides them.

## Identity sources disagree

**Symptom:** `git config user.name` names the Agent, while the ticketing CLI's login names the Maintainer.

- **This mismatch is expected inside a Harness.**
  It commits as the Agent and authenticates the CLI as the person.
- **Treat the ticketing CLI's login as the current user.**
  For GitHub, that is `gh api user --jq .login`.
- **Say so in one line, then continue.**
  Name both sources and which one you used.
- **Stop only when both name different people.**
  A mismatch between two human identities still needs the user to resolve it.

## The Harness limits ticketing CLI writes

**Symptom:** the Harness defaults the ticketing CLI to read-only use, such as search only.

- **Ticket housekeeping in the current repo is this skill's purpose.**
  It covers creating, editing, labelling, assigning, linking and closing tickets, and managing `blocked by` / `blocking` relationships.
- **Proceed when the user invoked the skill.**
  The invocation is the request for that housekeeping.
- **Ask once when the Harness still refuses.**
  Quote the refusal and the command, then follow the answer.
- **Stay in the current repo.**
  This scope never extends to other repositories.

## Commands come back as instructions

**Symptom:** the Agent prints the commands for the user to run instead of running them.

- **Run each command yourself.**
  Do not hand back a step the skill can perform.
- **Read the result back to confirm it.**
  For example, run `gh issue view {number}` after creating or editing a ticket.
- **Report what changed.**
  Give the ticket URL, labels, assignee and links as the system now shows them.

## The Harness refuses a cleanup command

**Symptom:** the user approved the cleanup, but an auto-approver blocks `git branch -D`, `git branch -d` or `git worktree remove`.

- **The approval was probably too general.**
  Auto-approvers look for the user naming the operation and its target, and may not count the Agent's own plan text.
- **Do not work around the refusal.**
  Never reach the same deletion through another command, an alias or a wrapper script.
- **Ask once more with the exact command.**
  Quote the refusal, then offer a reply that stands on its own, such as "Run `git branch -D {branch}`".
- **Check whether force is needed.**
  `git branch -d` accepts a squash-merged branch while its remote-tracking branch still exists and holds every local commit.
- **Leave git's advice settings alone.**
  `advice.forceDeleteBranch=false` hides the hint to use `-D`; the refusal stays.
- **If it is still refused, leave the branch and report it.**
  The user can approve it through the Harness's own permission prompt or rules.

## Destructive steps

- **Ask first before destructive steps.**
  Closing tickets and deleting branches or worktrees still need one confirmation, as `cleanup` describes.
- **Harness permission does not replace that question.**
  An allowed command is not an approved action.
