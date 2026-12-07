# Coding standards

Coding conventions and their enforcement for this repository.
Setup and contribution process live in [CONTRIBUTING.md](CONTRIBUTING.md).
Scoped skill instructions take precedence where they document an established local convention.

## Baseline tenets

These are the standard-flavour baseline.
The language tables distinguish observed enforcement from gaps; this document does not claim a missing gate already exists.

1. Autoformat code and fail checks on formatting drift.
2. Use strict lint rules and treat warnings as errors.
3. Use strict type checking.
4. Require at least 90 percent unit test coverage.
5. Test real code with real dependencies, temporary files and dependency injection; avoid mocks.
6. Test observable behavior against independently known expected results, never implementation tautologies.
7. Measure and cap complexity where tooling exists; keep thresholds in the enforcing configuration.

## Python

| Tenet | Observed enforcement or gap |
|---|---|
| Autoformatting | The shared fragments [make/python.mk](make/README.md) for skills and `make/python-project.mk` for Tools run `ruff format --check` at width 120 |
| Strict linting | `make/ruff.toml` enables, for skills and Tools, broad error, import, modernization and correctness rules (E, F, I, UP, B, SIM, PL, RUF) |
| Strict typing | `make/python.mk` and `make/python-project.mk` run strict mypy on every non-test module |
| Coverage | `make/python.mk` and `make/python-project.mk` enforce at least 90 percent coverage, per module for skills and per package for Tools; root hook tests have no threshold |
| Real dependencies | ADR audit tests use real temporary Git repositories; no repository-wide mock prohibition is mechanically enforced |
| Behavioral tests | Publication and hook suites check observable contracts; review remains responsible for test quality |
| Complexity | `make/python.mk` and `make/python-project.mk` enforce cognitive complexity at most 15 per function |

Repository Tools own their dependencies and lockfiles under [tools/](tools/README.md).
The root [pyproject.toml](pyproject.toml) owns hook tests and evaluation dependencies.
Shipped Python helpers declare standalone dependencies through PEP-723 headers and run with `uv run --no-project`.
Do not add consumer dependencies to the repository's development environment to hide a missing script declaration.

## TypeScript and JavaScript

| Tenet | Observed enforcement or gap |
|---|---|
| Autoformatting | The shared skill fragment [make/bun-ts.mk](make/README.md) runs Biome with `make/biome.json` at width 120 |
| Strict linting | Skill ci targets and `web/richdocs-ui` run Biome recommended rules with `--error-on-warnings`; `web/richdocs-ui` extends `make/biome.json` only to parse Tailwind CSS directives |
| Strict typing | Skill ci targets and `web/richdocs-ui` run `tsc --strict --noUncheckedIndexedAccess`; JavaScript assets have no uniform strict type-check gate |
| Coverage | Skill ci targets and `web/richdocs-ui` use Bun's per-file `--coverage-threshold=0.90`; `web/richdocs-ui` loads every source module in one test, so no file escapes it |
| Real dependencies | Bun suites exercise real modules and DOM fixtures; no universal mock ban is mechanically enforced |
| Behavioral tests | Scoped Bun suites and review check behavior; no universal automatic tautology detector is configured |
| Complexity | Skill ci targets and `web/richdocs-ui` cap Biome `noExcessiveCognitiveComplexity` at 15 |

Skill ci targets and `web/richdocs-ui` take their rules from [make/](make/README.md); a skill keeps only its `tsconfig.json` module settings.
Keep browser assets separate from Python generators that assemble them.
Do not duplicate a published tool's implementation inside a skill.
Tests read the shipped asset they cover in place; never copy a shipped file into test data, where it drifts.
CLI help names each placeholder in capitals, such as `NAME,NAME,...`, and says what the value stands for.

## Dependencies

Every skill ci target reports pinned tools and dependencies behind their latest release.
It fails on a published vulnerability advisory, through `uv audit` and `bun audit` in the [make/](make/README.md#stale-and-audit-checks) fragments.
[ADR-0015](docs/adrs/0015-skill-ci-stale-and-audit-checks.md) records why a stale pin only reports.
Accept an advisory only when no fix fits its dependents' version ranges, by ID in the skill Makefile's `AUDIT_IGNORE` with the reason.

## Shell

| Tenet | Observed enforcement or gap |
|---|---|
| Autoformatting | Only the harness-ci install script is gated, by `shfmt` at four-space indentation |
| Strict linting | Only the harness-ci install script passes ShellCheck; `make/shell.mk` requires a Bash shebang and parses skill and Tool scripts with `bash -n` |
| Strict typing | No static shell type-check gate is declared |
| Coverage | No shell coverage threshold is declared |
| Real dependencies | Harness installation scripts use isolated real installs; routine test runs do not invoke them |
| Behavioral tests | Harness checks assert installed skill visibility; review checks changes to shell behavior |
| Complexity | No shell complexity gate is declared |

Quote paths and preserve argument boundaries.
Keep shell changes scoped to the command's actual contract.

## Markdown and structured data

Keep authored documentation generic and follow [docs/CONVENTIONS.md](docs/CONVENTIONS.md).
Use one sentence per line where practical and plain punctuation.
Keep each skill README's overview visible and its detailed diagram collapsed.
Derive diagram palettes from the Mermaid skill's color references and pass the published Mermaid lint without relaxing gates.

Decision records under [docs/adrs/](docs/adrs/README.md) must pass `make adr-ci`.
Generated plugin mirrors are never edited by hand.
Publication constraints are enforced by [tools/plugin-ci/tests/test_publication_contract.py](tools/plugin-ci/tests/test_publication_contract.py).
