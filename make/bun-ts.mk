# The shared TypeScript standard for skill scripts run by Bun (see make/README.md).
# Include from a skill Makefile after setting THIS_DIR, then include ci.mk.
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

# Network checks, run by the stale and audit composites in ci.mk.
# Biome stays out of package.json, so audit locks it in a generated project of its own.
STALE_TARGETS += stale-ts
AUDIT_TARGETS += audit-ts
BIOME_AUDIT_DIR = $(AUDIT_CACHE)/biome

.PHONY: stale-ts audit-ts

stale-ts:
	@name=@biomejs/biome; pinned=$(BIOME_VERSION); \
		latest=$$(bun info "$$name" version 2>/dev/null); \
		$(STALE_REPORT)

audit-ts:
	@mkdir -p $(BIOME_AUDIT_DIR)
	@printf '{"private": true, "dependencies": {"@biomejs/biome": "%s"}}\n' $(BIOME_VERSION) > $(BIOME_AUDIT_DIR)/package.json
	@bun install --cwd $(BIOME_AUDIT_DIR) --lockfile-only --silent || { echo "$(AUDIT_FAILED)"; exit 1; }
	@bun audit --cwd $(BIOME_AUDIT_DIR) $(addprefix --ignore=,$(AUDIT_IGNORE)) || { echo "$(AUDIT_FAILED)"; exit 1; }
