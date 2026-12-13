# Ticketing

This repo will use Github Issues to track work items.
Github Issue may be shortened to 'GH Issues'.

## Who Am I

When working in a repo with multiple contributors identity is important.

Look at the `git` config as well as the `gh` CLI to corroborate we are filtering to the right person.

## Backlog

Issues are subdivided into:
- Bugs
- Features

(Other categories may be added overtime)

Issue titles use `(<target-skill>) <concise summary>`.
Use the canonical skill name exactly, for example `(ccw-setup) GCP Support`.
The issue number is supplied by GitHub and is not part of the title.

For work spanning multiple skills, list their names separated by commas inside the parentheses, for example `(art-gen, art-edit) Import image skills`.
For work on a hook, use `(<target-hook> hook)` with the hook's script name from `hooks/`, for example `(tool_coach hook) Block Perl scripts`.
For repository-wide work without a target skill or hook, use `(repository)`.

Keep bug and feature categories in labels rather than title prefixes.
Use `bug` for bugs and `enhancement` for features.

This categorisation will assist with prioritising types of work to work on.

For this repo, the owener is `neozenith` and all tickets should be assigned to them.

## Deduplication

Before creating an issue, search open and closed issues for the same work.

```sh
gh issue list --state all --search "{key words} in:title,body" --json number,title,state,createdAt --limit 50
```

The earliest issue is the **canonical** issue.
Every later issue for the same work is closed as a duplicate of it, never the other way round.

```sh
gh issue close {duplicate} --duplicate-of {canonical}
```

The canonical issue keeps a count of its duplicates in one tracking comment, edited in place rather than added to:

```
Duplicates: 2
- #31
- #35
```

Create the comment on the first duplicate, then edit it for each later one, increasing the count and adding the issue number.

When a duplicate sheds new light on the work, rewrite the canonical issue's title and body into a refined, updated version.
GH Issues keeps every edit of the body in its history, so nothing is lost.

```sh
gh issue edit {canonical} --title "{refined title}" --body-file {refined body}
```

Emoji reactions on the canonical issue are upvotes.
Anyone who hits the same need reacts with 👍 instead of filing a new issue.
An issue's **demand** is its duplicate count plus its total reactions.

## Relationships

Issues are linked with GH Issues `blocked by` / `blocking` relationships so the backlog forms a DAG of the work.

- An issue that cannot start until another is done is `blocked by` it.
- The graph must stay acyclic: before adding a link, check the blocker is not already (transitively) blocked by the issue.
- When creating an issue, ask whether it is blocked by or blocking any open issue, and link it then.

```sh
gh issue create ... --blocked-by 12,14 --blocking 20
gh issue edit 23 --add-blocked-by 12
gh issue edit 23 --remove-blocked-by 12
gh issue list --state open --json number,title,labels,blockedBy,blocking --limit 200
```

An issue is **ready** when every issue it is blocked by is CLOSED.

To choose the next piece of work, take the ready issues in dependency order (topological order of the DAG).
Among ready issues, prefer the one blocking the most open work.
Break ties in this order:

1. Issues labelled `bug` before those labelled `enhancement`.
2. The highest demand.
3. The lowest issue number.

The [pull request size rule](../CONTRIBUTING.md#keep-each-pull-request-reviewable) applies when planning and while changing a branch, never as an upfront estimate of every issue.
When a plan's estimate exceeds either limit, propose sub-issues under the issue as their parent, ordered with `blocked by` links.
When a branch grows past either limit, ask whether to split the remaining work or continue in the same pull request.

## Works In Progress (WIP)

There are 3 possible stages of WIP:
- feature branch (no PR yet)
- draft PR
- Open PR

When work is opened the branch naming convention should be:
- bug: `fix/SKILLS-{issue_number}-{4 words description in kebab-case}`
- feature: `feat/SKILLS-{issue_number}-{4 words description in kebab-case}`

The PR title should be named:
- bug: `[bug] SKILLS-{issue_number} {4 words description}`
- feat: `[feat] SKILLS-{issue_number} {4 words description}`

The related GH Issue should be mentioned in the PR as `Closes #{issue_number}`.

When working on an open issue it should ideally be in a new git worktree named `SKILLS-{issue_number}-{4 words description in kebab-case}`.

Worktrees are sibling directories of the main checkout, never inside it.

```sh
git worktree add -b feat/SKILLS-{issue_number}-{description} ../SKILLS-{issue_number}-{description} main
```

## Completed Work

When a PR is MERGED the related branch should also be cleaned up too.
When a PR is MERGED the related GH Issue should be CLOSED.

When a PR is CLOSED the related branch should also be cleaned up too.
When a PR is CLOSED the related GH Issue should remain OPEN.

When an Issue is CLOSED, any related git worktrees can be cleaned up.
When an Issue is CLOSED, any related branches can be cleaned up.

### Cleanup commands

Pull requests here are squash merged, so git never sees the branch as merged into `main`.
Delete the local branch before pruning: while `origin/{branch}` still exists locally, `git branch -d` accepts a branch whose commits were all pushed.
It prints a "not yet merged to HEAD" warning, which is expected after a squash merge.

Run the commands in this order, one branch or worktree per command, with every name written out:

```sh
git fetch --no-prune origin
git -C {main checkout} merge --ff-only origin/main
git worktree remove {worktree path}
git branch -d {branch}
git fetch --prune origin
```

Run the second command only while the main checkout has `main` checked out.
Run the prune last, once every branch in the plan is deleted.

When `origin/{branch}` is already pruned, `git branch -d` refuses with "not fully merged".
No git setting changes that: `advice.forceDeleteBranch=false` only hides the hint.
First confirm that the pull request holds every local commit:

```sh
git fetch --no-prune origin refs/pull/{pr_number}/head
git merge-base --is-ancestor {branch} FETCH_HEAD
```

- **The check passes:** plan `git branch -D {branch}`.
  The commits stay recoverable from the pull request.
- **The check fails:** leave the branch alone and list its extra commits for the maintainer.

Never use `git worktree remove --force`.

### Cleanup plan template

Auto-approving harnesses refuse a deletion that the user has not named.
While curating the plan, list every command in full and get explicit approval for those commands before running any of them.

````markdown
## PR #{pr_number} merged, issue #{issue_number} closed

- Worktree: `git worktree remove {worktree path}`
- Branch: `git branch -d {branch}`

## PR #{pr_number} merged, already pruned

- Branch: `git branch -D {branch}`
  Force delete: every commit is in PR #{pr_number}.

## Left alone

- `{branch}`: {reason}

Approve these exact commands?
````

Put the same commands inside the approval question, and make the approving answer name the operation and its targets.
A bare "yes" to a summary such as "clean up the merged branches" does not approve a force delete.
