# TICKETING.md guidelines

The broad sections a `TICKETING.md` should cover.
Each section names a responsibility, not a convention: the repo's file decides how it is met.
Heading names are a suggestion, so match a section by what it covers, not by its exact title.

## Who Am I

How to identify the current user, and which sources must agree (for example the `git` config and the ticketing CLI's login).
Without it, `wip` cannot filter to the right person.

## Backlog

The ticketing system, the ticket categories, the title format, the labels and the default assignee.
Without it, `create` cannot file a ticket.

## Referring to tickets and PRs

How to name a ticket or PR so the maintainer can choose without looking up its number.
Recommend this default when the file lacks the section:

- **Number and slug:** follow the number with a 3 to 6 word kebab-case description, such as `#12-retry-failed-uploads`.
- **One slug per piece of work:** reuse the branch's description, else derive one from the ticket title.
- **First mention in a conversation:** show the slug, then use the number alone.
- **Every work in progress report, backlog list and cleanup plan:** show every slug again, because asking again can mean the maintainer wants a reminder.

Without it, `wip` and `cleanup` can list numbers that mean nothing to the maintainer.

## Deduplication

How to search for an existing ticket before filing a new one, and what to do when a duplicate is found.
Name which ticket is canonical, how a duplicate is closed and linked to it, and how repeat demand is recorded on the canonical ticket.
Say whether the canonical ticket may be reworded with what a duplicate adds.
Without it, `create` cannot check for duplicates.

## Relationships

How tickets depend on each other, how to keep that graph sound, and how to choose the next piece of work.
Link the contributing guide's pull request size rule from here, and say how oversized planned work splits into a parent ticket with sub-tickets.
Without it, `wip` cannot plan from the backlog when nothing is in flight, and oversized plans or branches have no rule to check against.

## Where the work happens

Who chooses between the current working directory and git worktrees, and where work happens when the maintainer says nothing.
Recommend this default when the file lacks the section:

| The maintainer's request | Work happens |
|---|---|
| Says nothing about where | One issue at a time, in the current working directory |
| Says "one by one" or "one at a time" | One issue at a time, in the current working directory |
| Says "working dir" | In the current working directory |
| Says "worktrees" | In git worktrees, one per issue, beside the main checkout |

- **Worktrees suit small, well-scoped tasks:** several can run in parallel when each is easy to review.
- **The working directory suits complex or critical work:** one issue at a time keeps the maintainer steering.

The maintainer makes this choice; an agent never picks worktrees on its own.
Without it, `wip` and `cleanup` cannot tell whether worktrees are expected.

## Works In Progress

The stages work passes through, and the naming rules for branches, PRs and any worktrees that tie them to a ticket.
Without it, `wip` cannot group work by stage.

## Completed Work

What happens to tickets, branches and any worktrees when a PR merges, when a PR closes unmerged and when a ticket closes.

Write out the cleanup commands and their order, and say whether the repo squash merges.
For a squash-merging repo, recommend a pruning fetch before planning.
Also recommend checking that the pull request holds every local commit, and say when `git branch -D` is allowed.
Include a cleanup plan template that lists every command in full and asks for explicit approval of those commands.
Without it, `cleanup` has nothing it may act on.
