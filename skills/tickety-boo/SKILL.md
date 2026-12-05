---
name: tickety-boo
description: "Follow a repo's own ticketing conventions from its TICKETING.md (or docs/TICKETING.md), and recommend any sections it lacks. Use when creating a ticket or issue (deduplicating against existing ones), when asking what work is in flight for the current user (assigned issues, draft and ready PRs, branches, git worktrees), or when cleaning up finished work (closing issues whose PR merged, deleting merged branches and worktrees). Also use before starting work on a ticket: size it against the repo's pull request size rule and propose sub-issues when it is too big for one PR. Invoke as /tickety-boo create {description}, /tickety-boo wip, or /tickety-boo cleanup."
argument-hint: "create <issue description> | wip | cleanup"
user-invocable: true
---

# tickety-boo

A top-level skill that respects local conventions.
`TICKETING.md` decides **what** to do and **how**: the ticketing system, the commands, the naming rules and any repo scripts.
This skill only routes each command to what the file says, and never fills a gap with conventions of its own.

## First, every time

1. Read `TICKETING.md` at the repo root, else `docs/TICKETING.md`.
   If neither exists, stop and say so.
2. Identify the current user exactly as the file documents.
   If the sources it names disagree, stop and say which said what.
3. Compare the file's sections against [resources/TICKETING-guidelines.md](resources/TICKETING-guidelines.md).
   For each section it lacks, recommend adding it and say which command it would unblock.
4. When the file names a command or script for a step, use it as written.
   When a step is not documented, say so and ask, rather than inventing one.

## `create {issue description}`

Deduplicate first, the way the file's deduplication section describes.
When a duplicate exists, act on it as that section says and do not file a new ticket.
Otherwise create the ticket the way `TICKETING.md` describes: its system, category, title, labels and assignee.
Report the URL of the ticket created or matched.

## `wip`

Report the current user's work in progress, as `TICKETING.md` defines it:
open assigned tickets, open PRs (draft and ready), their branches and their git worktrees.
Group them by the stages the file names, and list anything that fits none.

When there are no open PRs and no branches of active development, look at the backlog instead.
Follow `TICKETING.md` for how issues relate (for example blocked-by links forming a dependency graph) and for how to choose what comes next.
Report the issues ready to start, in that order, with what each one unblocks.

## Before starting a ticket

Size every ticket before any code is written for it, whether the user names it or `wip` proposed it.

1. Find the repo's pull request size rule: the one `TICKETING.md` links to, else the size section of the repo's `CONTRIBUTING.md`.
   If neither states one, say so and ask, rather than assuming limits.
2. Estimate the changed lines and changed files the ticket needs, and show both against the rule's limits.
3. Within every limit: proceed.
4. Over any limit: propose sub-issues under the ticket as their parent, each small enough for one pull request.
   Order them with blocked-by links, filed the way `TICKETING.md` creates tickets and links relationships.
   Ask once before filing them, and start no code until the split is agreed.

## `cleanup`

The remote default branch (for example `origin/main`) is the source of truth.
Judge what is finished against it, never against a stale local copy.

Find finished work and plan only the actions the file's completion rules state.
The plan always starts by updating the local default branch to match the remote.
If uncommitted changes would block that update, name the files in that step.

Write the plan for the objective, not the mechanics:

- **One section per trigger**, such as a closed issue or a merged PR.
- **One item per line.** Branches, worktrees and tickets are nested lists, never a comma-joined run.
- **Say what gets cleaned up**, not which git command does it or why git might refuse.
- **Flag only what the user must weigh**, such as commits that are not on the remote and would be lost.
- **Close with one question** asking to go ahead.

Ask once before closing tickets or removing branches and worktrees.
Never force a removal, and report anything left untouched in one line with the reason.
