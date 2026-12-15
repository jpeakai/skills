# Contributing

Follow [CODING_STANDARDS.md](CODING_STANDARDS.md) before writing code.
Read [AGENTS.md](AGENTS.md), [documentation conventions](docs/CONVENTIONS.md) and the affected skill's maintainer instructions.

## Setup

Use the Python version declared in [pyproject.toml](pyproject.toml) with `uv`.
Use Bun for TypeScript tools and documentation gates.
Run `uv sync` to install repository development dependencies.
[Tools](tools/README.md) own independent environments and lockfiles under `tools/<category>/`.
Skill executables declare their own dependencies and run independently of the repository environment.

## Make a change

Edit canonical files under `skills/` or `hooks/`.
Change plugin membership in [plugins/composition.yaml](plugins/composition.yaml).
`plugin-ci validate` builds the generated plugin copies in a plugin preview under `tmp/plugin-preview` and checks them there.
Local commands never write those copies, so the working tree stays clean for `git worktree remove`.
Run `make clean` to delete what local checks leave in `tmp/`; it keeps `tmp/_archived/`.

Feature PRs contain canonical changes, root plugin manifests and plugin overviews; omit generated `plugins/*/skills/` and `plugins/*/hooks/` changes.
The main-branch publication workflow validates and commits those generated copies before creating release tags.
Edit a plugin's version and description only in its root `plugin.json`; plugin sync derives both in the other manifests.
See [plugins/README.md](plugins/README.md#editing) for the source-to-plugin workflow.

Update each affected skill's README when its behavior changes.
Keep examples generic and link new documentation from an existing entry point.
Record binding repository decisions in [docs/adrs/](docs/adrs/README.md).

## Choose plugin versions

Every PR must assess its semantic changes against the latest `origin/main` before choosing plugin version increments.
Fetch the current base and verify that it is included in the PR branch:

```sh
git fetch --no-tags origin main
git merge-base --is-ancestor origin/main HEAD
git diff --name-only origin/main...HEAD
```

If the ancestry check fails, update the PR branch from the latest `origin/main` through the repository's authorised branch-update workflow before calculating versions.
Repeat the assessment after the base advances or the PR's scope changes.

Identify every affected plugin using `plugins/composition.yaml`, including shared skills and hooks.
Read each affected plugin's version from the freshly fetched `origin/main` manifest.
Calculate one increment for the complete PR relative to that version; do not increment an already bumped branch version for each additional commit.

| Semantic change | Increment |
|---|---|
| Incompatible public behaviour or contract at version `1.0.0` or later | Major |
| New functionality compatible with existing usage | Minor |
| Corrections that preserve the public contract | Patch |
| Incompatible changes during `0.y.z` development | Minor |
| Repository-only maintenance with no shipped plugin change | None |

Use the highest required increment for each affected plugin.
Changes to shipped skill instructions count when they alter agent behaviour.
Unchanged plugins retain their versions.
Apply each affected plugin's increment with the version command:

```sh
uv run --project tools/plugin-ci plugin-ci version <major|minor|patch> <plugin> [--commit | --push]
```

It reads the base version from a freshly fetched `origin/main`, writes the result to `plugins/<plugin>/plugin.json` and runs `validate`.
Repeat runs give the same version, so rerunning after more commits never bumps twice.
Add `--commit` to commit that manifest, or `--push` to commit and push the PR branch; a failed validation commits nothing.

`plugins/<plugin>/plugin.json` is the only file a PR changes to bump a version.
Plugin sync writes that version and the description into `plugins/<plugin>/.claude-plugin/plugin.json` and `plugins/<plugin>/.codex-plugin/plugin.json`.
Those two files update automatically, so leave those changes out of the PR, like the generated `plugins/*/skills/` copies.
The main-branch publication workflow commits them with the mirrors before tagging ([ADR-0016](docs/adrs/0016-derive-harness-manifest-versions.md)).

The PR description must state each affected plugin's base version, proposed version and semantic reason, or explain why no increment is needed.
Reviewers check that assessment against the current base before merge.
Version selection is a contributor and review responsibility.
The version command applies the chosen increment.
The main-branch workflow publishes mirrors and tags but never chooses versions.

## Validate

```sh
uv run --project tools/plugin-ci plugin-ci validate
uv run pytest
make tools-ci
make docs-ci
```

Run the affected skill's `scripts/Makefile` `ci` target when changing its executable code.
Skill and Tool ci targets share one standard from [make/](make/README.md); change rules and thresholds there, never in a skill or Tool.
`make skills-ci` runs every opted-in skill gate.
`make ci` requires a clean working tree, before and after its checks, and fails when generated plugin copies are modified.
`make harness-ci` clones HEAD into isolated harness installs; it verifies committed changes and depends on both external CLIs.

Live evaluation suites run only when an explicit eval path is supplied.
They may start billed agent sessions, so routine validation uses the repository's default test paths.

## Keep each pull request reviewable

- Aim for under 1000 changed lines and under 20 changed files per pull request.
- When planned work would exceed either limit, split it into a parent issue with sub-issues, linked as [docs/TICKETING.md](docs/TICKETING.md#relationships) describes.
- When a branch grows past either limit, ask whether to split or continue; continuing in one pull request is the maintainer's call.
- Deliver the sub-issues one pull request at a time, each passing the full [validation](#validate) gate on its own.

## Submit

Follow [docs/TICKETING.md](docs/TICKETING.md) for issues, branch naming and PR conventions.
Describe the resulting behavior and the validation actually performed.
Keep generated plugin copies out of feature PRs; the publication workflow owns their commits.
Publish or release only when requested.
Merging a plugin version bump to `main` tags that release automatically; see [release tags](plugins/README.md#release-tags).
