# Makefile for the mermaidjs-diagrams skill scripts (TypeScript on Bun).
# Run from the repository root: make -C skills/mermaidjs-diagrams/scripts <target>

# ── Source ─────────────────────────────────────────────────────────────────

# Every diagram gate, sequence-diagram contrast included, lives in the
# published package @jpeakai/remark-lint-slopstopper (MJ-001 in ../docs/adrs/).
# color_contrast stays because the package has no ad-hoc colour-pair
# calculator and certifies no border or host-forced label pair.
# design_profile reads a design profile for Mermaid: a port of the design-profiles
# resolver, since this skill never imports another skill's code.
TS_SCRIPTS = color_contrast design_profile

TS_SRC = $(addsuffix .ts,$(TS_SCRIPTS)) $(addsuffix .test.ts,$(TS_SCRIPTS))

# ── Paths ──────────────────────────────────────────────────────────────────

THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))

# Biome: invoked via bunx so it stays out of package.json devDependencies.
# `--bun` forces it to run on Bun's runtime rather than Node.
#
# NOTE: `biome lint`, `biome format`, and `biome check` exit 0 when the only
# findings are warnings; only errors produce a non-zero exit. That silently
# masks lint regressions in CI. `--error-on-warnings` promotes any warning
# to a non-zero exit code so the instrumentation is loud.
BIOME = bunx --bun @biomejs/biome
BIOME_FLAGS = --error-on-warnings

.PHONY: all help format format-check lint lint-fix typecheck test test-cov install-ts ci fix cli-demo

# Default target
all: format lint typecheck test-cov

# ── Format ─────────────────────────────────────────────────────────────────

format: $(TS_SRC)
	$(BIOME) format $(BIOME_FLAGS) --write $(TS_SRC)

format-check: $(TS_SRC)
	$(BIOME) format $(BIOME_FLAGS) $(TS_SRC)

# ── Lint ───────────────────────────────────────────────────────────────────

lint: $(TS_SRC)
	$(BIOME) lint $(BIOME_FLAGS) $(TS_SRC)

lint-fix: $(TS_SRC)
	$(BIOME) lint $(BIOME_FLAGS) --write $(TS_SRC)

# ── Typecheck ──────────────────────────────────────────────────────────────

# We invoke the local tsc binary directly rather than `bunx tsc`, because
# `bunx --cwd` has dependency-resolution quirks when the current directory
# and the cwd differ.
typecheck:
	$(THIS_DIR)node_modules/.bin/tsc --project $(THIS_DIR)tsconfig.json --noEmit

# ── Test ───────────────────────────────────────────────────────────────────

test:
	bun test --cwd $(THIS_DIR)

# test-cov enforces a 90% coverage floor on both function and line coverage.
# Bun's bunfig `coverageThreshold` key enforces per file, so we parse the
# "All files" row of the text reporter and fail the target ourselves.
#
# CRITICAL: the `bun test | tee` pipeline needs `set -o pipefail`; without
# it `$?` captures tee's exit code (always 0), not bun's, so failing tests
# silently pass. Every shell line in this recipe runs in ONE sub-shell
# (backslash continuation), so the `set -o pipefail` at the top applies to
# the whole recipe.
COVERAGE_THRESHOLD = 90
SHELL := /bin/bash
test-cov:
	@set -o pipefail; \
	bun test --cwd $(THIS_DIR) --coverage 2>&1 | tee $(THIS_DIR)tmp-cov.log; \
	bun_status=$$?; \
	line="$$(grep '^All files' $(THIS_DIR)tmp-cov.log || true)"; \
	funcs=$$(printf '%s' "$$line" | awk -F'|' '{gsub(/ /,""); print $$2}'); \
	lines=$$(printf '%s' "$$line" | awk -F'|' '{gsub(/ /,""); print $$3}'); \
	rm -f $(THIS_DIR)tmp-cov.log; \
	if [ $$bun_status -ne 0 ]; then \
		printf "\n[FAIL] test-cov: bun test exited %s (failing tests)\n" "$$bun_status" >&2; \
		exit $$bun_status; \
	fi; \
	if [ -z "$$funcs" ] || [ -z "$$lines" ]; then \
		printf "\n[FAIL] test-cov: could not parse coverage totals from bun output\n" >&2; \
		exit 1; \
	fi; \
	if awk -v f="$$funcs" -v l="$$lines" -v t=$(COVERAGE_THRESHOLD) 'BEGIN { exit (f+0 < t || l+0 < t) ? 1 : 0 }'; then \
		printf "\n[PASS] test-cov: funcs=%s%% lines=%s%% (threshold %s%%)\n" "$$funcs" "$$lines" "$(COVERAGE_THRESHOLD)"; \
	else \
		printf "\n[FAIL] test-cov: coverage below %s%% -- funcs=%s%% lines=%s%%\n" "$(COVERAGE_THRESHOLD)" "$$funcs" "$$lines" >&2; \
		exit 1; \
	fi

# ── Install / Misc ─────────────────────────────────────────────────────────

# Install TS deps into this directory's node_modules
install-ts:
	bun install --cwd $(THIS_DIR) --frozen-lockfile

# Run every check with coverage enforcement (CI standard).
ci: format-check lint typecheck test-cov

# Run all auto-fixers (local development)
fix: format lint-fix

# End-to-end demo of the design profile reader and the ad-hoc pair calculator.
# Non-zero exits are tolerated (the demo shows passing and failing pairs), so
# each command is prefixed with `-` to keep `make cli-demo` running to the end.
cli-demo:
	@echo "=== design_profile.ts: which profile applies ==="
	-bun run $(THIS_DIR)design_profile.ts status
	@echo ""
	@echo "=== design_profile.ts: bundled v2ai palette, light mode ==="
	-bun run $(THIS_DIR)design_profile.ts palette --design-profile v2ai --mode light
	@echo ""
	@echo "=== color_contrast.ts: single pair (passes AA) ==="
	-bun run $(THIS_DIR)color_contrast.ts "#ffffff" "#2563eb"
	@echo ""
	@echo "=== color_contrast.ts: single pair (fails AA) ==="
	-bun run $(THIS_DIR)color_contrast.ts "#aaaaaa" "#ffffff"
	@echo ""
	@echo "=== color_contrast.ts: batch via stdin, JSON output ==="
	-echo '[["#fff","#2563eb"],["#aaa","#fff"],["red","blue"]]' | bun run $(THIS_DIR)color_contrast.ts --stdin --json

# Show help
help:
	@echo "  all          - format + lint + typecheck + test-cov (default)"
	@echo "  format       - Auto-format source"
	@echo "  format-check - Check formatting without modifying (CI-safe)"
	@echo "  lint         - Lint source (non-mutating)"
	@echo "  lint-fix     - Lint and auto-fix"
	@echo "  typecheck    - Type check source"
	@echo "  test         - Run tests"
	@echo "  test-cov     - Run tests with the 90% coverage floor"
	@echo "  ci           - format-check + lint + typecheck + test-cov"
	@echo "  fix          - format + lint-fix"
	@echo "  install-ts   - Install the locked Bun dependencies"
	@echo "  cli-demo     - Run design_profile.ts and color_contrast.ts against sample inputs"
