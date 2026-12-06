# The shared TypeScript standard for skill scripts run by Bun (see make/README.md).
# Include from a skill Makefile after setting THIS_DIR, then include gate.mk.
# The skill keeps tsconfig.json for its module settings; strictness is set here.

MAKE_DIR ?= $(abspath $(dir $(lastword $(MAKEFILE_LIST))))

# Biome runs through bunx so it stays out of package.json; --bun pins the runtime.
BIOME_VERSION := 2.6.10
BIOME := bunx --bun @biomejs/biome@$(BIOME_VERSION)
BIOME_ARGS := --config-path=$(MAKE_DIR) --error-on-warnings
TSC := $(THIS_DIR)node_modules/.bin/tsc
TSC_ARGS := --project $(THIS_DIR)tsconfig.json --noEmit --strict --noUncheckedIndexedAccess
TS_COVERAGE := 0.90

TS_SRC := $(wildcard $(THIS_DIR)*.ts)

.PHONY: format-ts format-check-ts lint-ts lint-fix-ts typecheck-ts test-ts test-cov-ts install-ts

format: format-ts
format-check: format-check-ts
lint: lint-ts
lint-fix: lint-fix-ts
typecheck: typecheck-ts
test: test-ts
test-cov: test-cov-ts
install: install-ts

CI_TARGETS += format-check-ts lint-ts typecheck-ts test-cov-ts
FIX_TARGETS += format-ts lint-fix-ts

format-ts:
	$(BIOME) format $(BIOME_ARGS) --write $(TS_SRC)

format-check-ts:
	$(BIOME) format $(BIOME_ARGS) $(TS_SRC)

lint-ts:
	$(BIOME) lint $(BIOME_ARGS) $(TS_SRC)

lint-fix-ts:
	$(BIOME) lint $(BIOME_ARGS) --write $(TS_SRC)

# The local tsc binary: `bunx tsc` resolves dependencies oddly when the cwd differs.
typecheck-ts:
	$(TSC) $(TSC_ARGS)

# Bun discovers every *.test.ts; the threshold applies to each file.
test-ts:
	bun test --cwd $(THIS_DIR)

test-cov-ts:
	bun test --cwd $(THIS_DIR) --coverage --coverage-threshold=$(TS_COVERAGE)

install-ts:
	bun install --cwd $(THIS_DIR) --frozen-lockfile
