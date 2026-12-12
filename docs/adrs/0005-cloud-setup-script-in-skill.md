---
type: Architecture Decision
schemaVersion: 2
title: Ship the cloud setup script inside the ccw-setup skill and release it under ccw/ tags
description: Machine setup is downloaded from an immutable tag, and per-session state is applied by a skill
tags: [cloud, release]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/ccw-setup/scripts/cloud-setup.sh
  - skills/ccw-setup/scripts/cloud-setup-stub.sh
  - skills/ccw-setup/scripts/ccw_check.py
  - plugins/composition.yaml
generated: { by: human:maintainer, at: 2026-12-06T00:00:00Z }
---

# ADR-0005: Ship the cloud setup script inside the ccw-setup skill and release it under ccw/ tags

## Relates to

- Extended by [ADR-0006](0006-auto-tag-plugin-versions.md) (Release tags are created by a workflow.)

## Decision

### The lens

#### Given

A cloud environment's setup script runs once per cached snapshot and cannot read the environment's saved variables.
It is pasted by hand into each environment's settings, while a raw branch URL can serve a stale copy for minutes.

#### We prefer

cloud-setup.sh inside the ccw-setup skill, downloaded by a per-environment stub from a ccw/vX.Y.Z tag matching the jpai-ccw version.
Every per-session value is applied by the skill's check script.
Over a top-level scripts/ path, a branch download, or a SessionStart hook.

#### Because

The setup script versions with the plugin it installs, and an immutable tag makes each environment's run reproducible.
A session-side check is the only place saved variables such as an admin external ID can be read.

#### Unless

The setup script gains access to saved variables.
Or plugin hooks are confirmed to fire in cloud sessions and the maintainer wants the check to run unprompted.

## Consequences

### Pros

- Developer and admin environments share one script and differ only in their stub's exported values.
- The version check names the exact setup script change a lagging environment needs.

### Cons

- The skill must be invoked each session, because no hook runs it.
- The script's download path is a contract, so moving the skill breaks every pinned stub.
