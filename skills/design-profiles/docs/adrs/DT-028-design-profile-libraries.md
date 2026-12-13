---
type: Architecture Decision
schemaVersion: 2
title: a GitHub repository can be a library of profiles, copied into the store once
description: The add command copies one seed from a repository at one commit, using the caller's git access
tags: [format, resolution]
status: accepted
accepted_on: 2026-12-13
enforced_in:
  - skills/design-profiles/scripts/library.ts
  - skills/design-profiles/scripts/library.test.ts
  - skills/design-profiles/scripts/profiles.ts
---

# DT-028: a GitHub repository can be a library of profiles, copied into the store once

## Relates to

- [DT-001](DT-001-single-producer-shared-store.md) (the name lookup, which stays unchanged).
- [DT-002](DT-002-seed-css-to-theme-css.md) (seed in, theme out).
- [DT-006](DT-006-preset-string-seed.md) (a preset also resolves once into a seed); `add` is a second command that uses the network.
- [DT-020](DT-020-typescript-runtime.md) (the standard library only).

## Decision

### The lens

#### Given

A profile lives in one project or one home folder.
Sharing a curated set means copying files by hand or shipping them inside this skill.
Some sets belong in a private repository.
shadcn/ui already shares components from GitHub repositories with the address `owner/repo/item#ref`.

#### We prefer

`add OWNER/REPO/PATH/NAME[#REF]` copies one profile into the store and builds it there.

- The address follows shadcn's grammar: the path names the profile folder, and `#` names a tag, branch or full commit SHA.
- The last path segment names the profile; `--as` gives it another name.
- Only `seed.css` is copied, so the installed skill builds every theme.css.
- The first line of the copied seed records the address at the exact commit.
- `git` fetches the repository with the access the caller already has.

Over teaching every consumer to resolve a remote name, or `owner/repo#path/name`, where `#` would mean something else than it does in shadcn.

#### Because

A copy keeps rendering offline and leaves the lookup that three skills share as it is.
The copy is committed and reviewed like any other seed, and changes only when someone adds it again.
Git already handles private repositories, so the skill never holds a token.

#### Unless

Projects need a library's changes without adding the profile again, or libraries move to hosts other than GitHub.

## Consequences

### Pros

- A private repository of profiles needs no package, registry file or server.
- One address works for components and profiles.

### Cons

- A copied profile does not follow its library; updating means running `add --force`, which replaces local edits.
- An abbreviated commit SHA cannot be fetched, so a pin needs the full one.
