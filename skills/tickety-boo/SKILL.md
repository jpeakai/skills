---
name: tickety-boo
description: "Follow a repo's own ticketing conventions from its TICKETING.md (or docs/TICKETING.md), and recommend any sections it lacks. Use when creating a ticket or issue (deduplicating against existing ones), when asking what work is in flight for the current user (assigned issues, draft and ready PRs, branches, git worktrees), or when cleaning up finished work (closing issues whose PR merged, deleting merged branches and worktrees). Also use when planning a ticket whose estimated change exceeds the repo's pull request size rule, or when a branch grows past that rule. Invoke as /tickety-boo create {description}, /tickety-boo wip, or /tickety-boo cleanup."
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
   If the sources it names disagree, stop and say which said what, unless [troubleshooting](resources/troubleshooting.md) resolves the case.
3. Compare the file's sections against [resources/TICKETING-guidelines.md](resources/TICKETING-guidelines.md).
   For each section it lacks, recommend adding it and say which command it would unblock.
4. When the file names a command or script for a step, use it as written.
   When a step is not documented, say so and ask, rather than inventing one.
5. Run each command yourself and confirm its result; never hand commands back to the user.
   For agent-session problems, such as identity mismatch or limited CLI writes, see [resources/troubleshooting.md](resources/troubleshooting.md).

## Name the work, not just the number

Refer to tickets and PRs the way the file says, else the default in [resources/TICKETING-guidelines.md](resources/TICKETING-guidelines.md#referring-to-tickets-and-prs).
Every `wip` report and `cleanup` plan shows each slug again, even when the conversation already did.

## Where the work happens

Follow the file's section on where work happens, else the default in [resources/TICKETING-guidelines.md](resources/TICKETING-guidelines.md#where-the-work-happens).
Never create a worktree that section does not call for.

## `create {issue description}`

Deduplicate first, the way the file's deduplication section describes.
When a duplicate exists, act on it as that section says and do not file a new ticket.
Otherwise create the ticket the way `TICKETING.md` describes, covering each of these:

- system
- category
- title
- labels
- assignee

Report the URL of the ticket created or matched.

## `wip`

Report the current user's work in progress, as `TICKETING.md` defines it:

- open assigned tickets
- open PRs, draft and ready
- their branches
- any git worktrees

Group them by the stages the file names, and list anything that fits none.
When picking up the next issue, start it where [the work happens](#where-the-work-happens).

When there are no open PRs and no branches of active development, look at the backlog instead.
Follow `TICKETING.md` for how issues relate (for example blocked-by links forming a dependency graph) and for how to choose what comes next.
Report the issues ready to start, in that order, with what each one unblocks.

## Pull request size

The repo's pull request size rule is the one `TICKETING.md` links to, else the size section of its `CONTRIBUTING.md`.
Never estimate a ticket's size on its own account; the rule applies only in the two moments below.
If the repo states no rule, skip both.

- **Planning out the work:** when the plan's estimate exceeds a limit, show the estimate against the rule.
  Propose sub-issues under the ticket as their parent, each small enough for one pull request.
  Order them with blocked-by links, filed the way `TICKETING.md` creates tickets and links relationships.
  Ask once before filing them.
- **While changing a branch:** when its diff against the default branch grows past a limit, stop and ask once.
  Offer to split the remaining work into sub-issues, or to continue in the same pull request.
  Continuing is the user's call for the scenario at hand; do not ask again for that branch.

## `cleanup`

The remote default branch (for example `origin/main`) is the source of truth.
Judge what is finished against it, never against a stale local copy.
Fetch with pruning before planning, so branches whose remote was deleted on merge show up as gone.

Find finished work and plan only the actions the file's completion rules state.
Plan worktree removal only for worktrees that exist; none are expected when [the work happens](#where-the-work-happens) in the working directory.
The plan always starts by updating the local default branch to match the remote.
If uncommitted changes would block that update, name the files in that step.

Write the plan so that approving it approves each command:

- **One section per trigger**, such as a closed issue or a merged PR.
- **One item per line:** branches, worktrees and tickets are nested lists, never a comma-joined run.
- **Name every ticket and PR** by number and slug.
- **Show the exact command for every item**, with the branch, path or ticket written out.
  Use the file's cleanup commands; when it has none, propose commands and recommend adding them.
- **Mark every force deletion**, such as `git branch -D`, with the evidence that no commit is lost.
- **Flag only what the user must weigh**, such as commits that are not on the remote and would be lost.
- **Close with one question** that repeats the commands and asks for explicit approval of them.

Ask once, before closing tickets or removing branches and worktrees.
Use the Harness's question tool when it has one, and make the approving answer name each operation and target.
Then run each approved command on its own, exactly as shown, with no variables, loops or added flags.
If a command must change, ask again.

A squash-merged branch needs `git branch -D`, because `git branch -d` refuses it as not fully merged.
Plan `git branch -D` only when the file allows it and the pull request holds every local commit.
Run it only once the user has approved that exact command.
Never force a worktree removal, and report anything left untouched in one line with the reason.
When the Harness refuses an approved command, see [troubleshooting](resources/troubleshooting.md#the-harness-refuses-a-cleanup-command).
