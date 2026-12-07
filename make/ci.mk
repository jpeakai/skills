# Composite targets for a skill ci target (see make/README.md). Include last.
# Language fragments append to CI_TARGETS, FIX_TARGETS and CLEAN_PATHS;
# a skill appends its own checks the same way, before or after this include.

.DEFAULT_GOAL := ci
.SECONDEXPANSION:
.PHONY: all ci fix help clean format format-check lint lint-fix typecheck test test-cov install

all: fix ci
ci: $$(CI_TARGETS)
fix: $$(FIX_TARGETS)

clean:
	rm -rf $(addprefix $(THIS_DIR),$(CLEAN_PATHS))

help:
	@echo "ci   - every check: $(CI_TARGETS)"
	@echo "fix  - auto-fixers (mutates): $(FIX_TARGETS)"
	@echo "all  - fix, then ci"
	@echo "clean - remove caches: $(CLEAN_PATHS)"
	@echo "stale - report pins behind their latest release, never fails: $(STALE_TARGETS)"
	@echo "audit - fail on a published vulnerability advisory: $(AUDIT_TARGETS)"

# Network checks (ADR-0015): stale only reports, and audit fails on a published advisory.
# OFFLINE=1 skips both and says so. AUDIT_IGNORE holds advisory IDs a skill accepts, each with a reason.
.PHONY: stale audit stale-bun audit-bun stale-uv audit-uv

CI_TARGETS += stale audit
CLEAN_PATHS += .audit_cache
AUDIT_CACHE = $(THIS_DIR).audit_cache
UV_AUDIT := uv audit --preview-features audit-command
AUDIT_FAILED = $@ failed: fix or list each advisory above in AUDIT_IGNORE, or set OFFLINE=1 when offline
# One report line from the shell variables name, pinned and latest; an empty latest means no answer.
STALE_REPORT = if [ -z "$$latest" ]; then echo "$@: $$name: could not reach the registry"; \
	elif [ "$$latest" = "$$pinned" ]; then echo "$@: $$name $$pinned is current"; \
	else echo "$@: $$name $$pinned is stale, latest is $$latest"; fi

# A skill with a committed bun.lock has its own package.json dependencies checked.
ifneq ($(wildcard $(THIS_DIR)bun.lock),)
STALE_TARGETS += stale-bun
AUDIT_TARGETS += audit-bun
endif

stale-bun:
	-bun outdated --cwd $(THIS_DIR)

audit-bun:
	@bun audit --cwd $(THIS_DIR) $(addprefix --ignore=,$(AUDIT_IGNORE)) || { echo "$(AUDIT_FAILED)"; exit 1; }

# A uv project with a committed uv.lock has its locked dependencies checked.
ifneq ($(wildcard $(THIS_DIR)uv.lock),)
STALE_TARGETS += stale-uv
AUDIT_TARGETS += audit-uv
endif

stale-uv:
	-uv tree --project $(THIS_DIR) --locked --outdated --depth 1

audit-uv:
	@$(UV_AUDIT) --project $(THIS_DIR) --locked $(addprefix --ignore ,$(AUDIT_IGNORE)) || { echo "$(AUDIT_FAILED)"; exit 1; }

ifeq ($(OFFLINE),1)
stale audit:
	@echo "$@: skipped, OFFLINE=1"
else
stale: $$(STALE_TARGETS)
audit: $$(AUDIT_TARGETS)
endif
