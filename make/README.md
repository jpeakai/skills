# Shared skill Makefile fragments

Every skill with `scripts/` runs the same quality checks:

```sh
make -C skills/<skill>/scripts ci
```

Every repository Tool runs the same standard:

```sh
make -C tools/<tool> ci
```

The rules and thresholds live here, once.
Each skill or Tool Makefile includes the fragments for its languages and adds only targets that are genuinely its own.
The decision is recorded in [ADR-0012](../docs/adrs/0012-shared-skill-make-standard.md).

## Fragments

| File | Provides |
|---|---|
| `python.mk` | Ruff format and lint, complexipy, strict mypy and coverage, for PEP 723 scripts and a uv project's `src/` and `tests/` |
| `bun-ts.mk` | Biome format and lint, strict `tsc`, and per-file coverage for every `*.test.ts` |
| `shell.mk` | Every `*.sh` starts `#!/usr/bin/env bash` and passes `bash -n` |
| `ci.mk` | The `ci`, `fix`, `all`, `install`, `clean` and `help` composites, and the `stale` and `audit` composites; include it last |
| `test-env.mk` | Pins `TMPDIR` inside the repository for everything make runs; `ci.mk` and the root `Makefile` include it |
| `uv.mk` | `stale` and `audit` for a `uv.lock` and every PEP 723 script; `python.mk` includes it |
| `bun.mk` | `install` of the locked `bun.lock` beside the Makefile, and `stale` and `audit` for each `bun.lock`; `bun-ts.mk` includes it, and a Makefile without TypeScript includes it directly |
| `pyproject.toml`, `uv.lock` | The pinned Ruff, mypy and complexipy that `python.mk` runs |
| `package.json`, `bun.lock` | The pinned Biome that `bun-ts.mk` runs |
| `ruff.toml` | The shared Ruff configuration used by `python.mk` |
| `biome.json` | The shared Biome configuration used by `bun-ts.mk` |

Tool versions are pinned in native manifests here and locked: the Python tools in `pyproject.toml` and `uv.lock`, and Biome in `package.json` and `bun.lock`.
The `stale` check reports each pin behind its latest release; [update stale pins and dependencies](#stale-and-audit-checks) here.

Each package manager has one fragment for its locked `install` and its `stale` and `audit` checks.
Every test target depends on `install`, so a fresh checkout installs locked dependencies before any test reads them.

`test-env.mk` pins `TMPDIR` to `node_modules/.cache/tmp` at the repository root, for every target of every gate and of the root `Makefile`.
That is the folder the agent hooks prescribe, so every test run through `make` sees a temporary folder inside a git work tree.
A test that needs a folder outside any repository fails for every caller, and `override` stops any caller changing the pin.

`ci.mk` holds only composites, never a language or package manager command.
Declare every pinned tool in its package manager's own manifest and lockfile, so native commands check it; never generate a manifest at run time.

## The standard

| Tenet | Python, `python.mk` | TypeScript, `bun-ts.mk` |
|---|---|---|
| Formatting drift fails | `ruff format --check`, width 120 | `biome format`, width 120 |
| Lint warnings fail | `ruff check` with E, F, I, UP, B, SIM, PL and RUF | `biome lint --error-on-warnings`, recommended rules |
| Strict types | `mypy --strict` on every non-test module | `tsc --strict --noUncheckedIndexedAccess` |
| Coverage of at least 90 percent, with branches | Per module, from each `test_NAME.py` covering `NAME.py`; per package for `src/` | Per file, from `bun test --coverage-threshold` |
| Complexity capped at 15 | complexipy cognitive complexity | Biome `noExcessiveCognitiveComplexity` |
| Tests discovered | Every `test_*.py`, each in its own PEP 723 environment, and a uv project's `tests/` | Every `*.test.ts` |

A skill script runs wherever the skill is installed.
Its first line names Bash, so it never relies on the caller's shell, such as zsh.
`bash -n` reads each script and reports syntax errors without running it; no shell formatter or linter is part of the standard.

## Include a fragment

A skill Makefile sets `THIS_DIR`, finds `make/` from it, and includes the fragments:

```makefile
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../../make)

include $(MAKE_DIR)/python.mk
include $(MAKE_DIR)/ci.mk
```

`make -C skills/<skill>/scripts ci` then works from any directory, and a bare `make` runs `ci`.

## Configure a fragment

Fragments discover sources by naming convention, so most skills set nothing.

| Variable | Fragment | Purpose |
|---|---|---|
| `MYPY_WITH` | `python.mk` | Extra packages mypy needs to resolve imports, such as `types-PyYAML`, or a Tool's own directory |
| `AUDIT_IGNORE` | `uv.mk`, `bun.mk` | Advisory IDs the skill accepts, each with a comment giving the reason |
| `OFFLINE` | `ci.mk` | Set to `1` on the command line to skip the `stale` and `audit` network checks |
| `SH_SRC` | `shell.mk` | The scripts to check when they are not beside the Makefile, such as package data |

A Python test file must be named after the module it covers: `test_NAME.py` is held to the coverage threshold for `NAME.py`.
A TypeScript skill keeps its own `tsconfig.json` for module settings; `bun-ts.mk` adds the strict flags.

## Include a fragment in a Tool

A Tool includes the same `python.mk` as a skill:

```makefile
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../make)
MYPY_WITH := $(THIS_DIR)

include $(MAKE_DIR)/python.mk
include $(MAKE_DIR)/ci.mk
```

`python.mk` finds a uv project's `src/` package and `tests/` suite beside the Makefile, as it finds PEP 723 scripts.
The suite runs in the Tool's locked environment, `uv run --locked`; every other check runs the same pinned tools as a skill.

Ruff runs with `make/ruff.toml` in place of any Tool configuration.
A Tool's `pyproject.toml` extends that file only so a bare `ruff` run agrees with the gate.
Tools are never published, so they include the fragments in place and need no copies.

## Extend a ci target

Add a skill-specific check as an ordinary target and append it to a composite list:

```makefile
.PHONY: node-check
CI_TARGETS += node-check
node-check:
	node $(THIS_DIR)profiles.ts --help > /dev/null
```

| List | Composite |
|---|---|
| `CI_TARGETS` | `ci` |
| `FIX_TARGETS` | `fix` |
| `INSTALL_TARGETS` | `install`, a prerequisite of every test target |
| `CLEAN_PATHS` | `clean`, relative to `THIS_DIR` |

The lists expand when the composite runs, so an append works before or after the `ci.mk` include.
Never override a shared threshold, rule set or width in a skill or Tool; change it here for every one at once.
Point a command at `THIS_DIR` through its own flag, such as `bun test --cwd` or `bun run --cwd`, as the fragments do, rather than `cd $(THIS_DIR) &&`.

## Stale and audit checks

Every `ci` run ends with two network checks, recorded in [ADR-0015](../docs/adrs/0015-skill-ci-stale-and-audit-checks.md).

| Check | Reports or fails | `uv.mk` | `bun.mk` |
|---|---|---|---|
| `stale` | Reports, never fails | `uv tree --outdated` for `make/uv.lock` and any `uv.lock` beside the Makefile | `bun outdated` for `make/bun.lock` and any `bun.lock` beside the Makefile |
| `audit` | Fails on a published advisory | `uv audit` for each `uv.lock` and every PEP 723 script | `bun audit` for each `bun.lock` |

A stale pin prompts an update without blocking unrelated work.
Update a shared tool here once for every skill: `uv lock --upgrade --project make`, or edit `make/package.json` and run `bun install --cwd make`.
A published advisory fails `ci`: upgrade the dependency, or run `bun audit fix` for a lockfile.
Sometimes no fixed release fits the dependents' version ranges.
Then add the advisory ID to `AUDIT_IGNORE` in the skill Makefile with the reason, and remove it once a fix is in range:

```makefile
# Advisories with no fix inside their dependents' ranges (ADR-0015); remove each once one is.
# example-parser 1.2.0 is pinned exactly by example-linter, which reads only local files.
AUDIT_IGNORE += GHSA-xxxx-xxxx-xxxx
```

Both checks need the registry and advisory services.
Without network access, run `make -C skills/<skill>/scripts ci OFFLINE=1`; both checks then print that they were skipped.
An unreachable advisory service otherwise fails `audit`, so a green `ci` always includes a completed audit.

## Publication

Skill Makefiles are maintenance tools.
Plugin sync leaves every `Makefile`, test file and `testdata/` folder out of `plugins/*/skills/`, because installed skills need only their runtime scripts.
