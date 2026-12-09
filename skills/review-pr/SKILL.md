---
name: review-pr
description: Review a pull request, the current branch or a patch file for defects and report evidence-backed Findings with a merge verdict. Trigger-gated reviewer Personas (correctness, project standards, testing, security) each cite the exact changed line; a deterministic script validates, deduplicates, sorts and numbers their Findings. Reads review lessons that snr-pr recorded in the repository's instructions as filters. Report-only. Use when asked to review code, a diff, a branch or a PR before merge. Skip for triaging existing review feedback; snr-pr does that.
argument-hint: "[PR number or URL | base:<ref> | path/to/change.diff] [json | comment]"
---

# Review PR

Produce Findings for a change; never fix them.
Judgment stays with the model and the mechanics stay in [merge_findings.py](scripts/merge_findings.py).
Triage of the resulting feedback belongs to the snr-pr skill.

## Resolve the skill location

`{SKILLS_ROOT}` is a placeholder for the absolute directory containing this installed skill's `review-pr/` directory.
Determine it from the skill location supplied by the active harness or the resolved path of this `SKILL.md`.
Verify that `{SKILLS_ROOT}/review-pr/SKILL.md` exists before running the script.
Substitute the resolved absolute path in commands, quote paths containing spaces, and never pass the placeholder literally to a shell.
Keep the working directory at the target repository root.

## Select the target

Never check out, switch, reset or stash; the review reads and does not touch the working tree.

- **PR number or URL:** verify the repository through the hosting service, not the directory name.
  Read the PR intent, linked requirements, base branch and head SHA, and save `gh pr diff <PR>` to a file.
- **`base:<ref>`:** save `git diff $(git merge-base <ref> HEAD)` to a file; this includes uncommitted tracked changes.
- **A patch file:** review it as given; the working tree holds the files after the patch.
- **Nothing named:** use the current branch's open PR in the checkout's repository.
  With no PR, diff against the default branch as for `base:<ref>`.
  If several PRs match, ask for the target rather than choosing one.

Write the diff and every intermediate file to a scratch directory the repository ignores, such as `tmp/review-pr/`.
Stop and say so when the diff is empty.

## Read the context

- Read the repository's agent file, `CODING_STANDARDS.md`, `CONTRIBUTING.md`, decision records and review instructions where present.
- Collect the review lessons the snr-pr skill records in those files.
  A **Noise** filter names a category of feedback to suppress and the evidence that would overturn it.
  A **Signal** safeguard names a problem category to look for.
- Read beyond the diff where a Finding depends on it: callers, callees and existing tests.
  For a PR that is not checked out, read files at the head SHA with `git show <sha>:<path>` after fetching it.

## Run the Personas

Select each Persona whose trigger the change matches; absence means skip, not run just in case.

| Persona | Runs when | Prompt |
|---|---|---|
| Correctness | Always | [correctness.md](resources/personas/correctness.md) |
| Project standards | The repository has written rules | [project-standards.md](resources/personas/project-standards.md) |
| Testing | The diff changes executable code or tests | [testing.md](resources/personas/testing.md) |
| Security | The diff touches input, auth, secrets, shell, queries, paths, network or dependencies | [security.md](resources/personas/security.md) |

Give each Persona its prompt, [findings.md](resources/findings.md), the diff path, the change's intent and the review lessons.
Run them as parallel subagents in one batch when the harness offers subagents; otherwise run them one after another.
Each Persona writes its JSON object to `<scratch>/<persona>.json`.
Drop a Finding that matches a recorded Noise filter unless it meets the evidence that filter names.
Never send code to another model provider.

## Merge

```sh
uv run --no-project {SKILLS_ROOT}/review-pr/scripts/merge_findings.py --diff <scratch>/change.diff <scratch>/<persona>.json ... --format markdown
```

Name every Persona file that ran.

The script keeps Findings that cite an added line and quote it, drops low confidence, merges Findings on the same line and sets the verdict.
Do not edit, renumber or re-rank its output.
Use `--format json` when the user asks for JSON or another skill will consume the report.

## Report

- **Chat (default):** print the merged Markdown, then the target, base and head revisions and the Personas that ran or were skipped.
- **JSON (on request):** write the `--format json` output to the path the user names.
- **PR comments (on explicit request only):** post one review with event `COMMENT` through `gh api`, one inline comment per Finding on its line.
  Begin each comment with `Agent:` and a space.
  Never approve or request changes.

State the number of dropped Findings when the script reports any.
Make no edits, commits or pushes; addressing Findings is the snr-pr skill's work.
