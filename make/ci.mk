# Composite targets for a skill ci target (see make/README.md). Include last.
# Language fragments append to CI_TARGETS, FIX_TARGETS, INSTALL_TARGETS and CLEAN_PATHS;
# a skill appends its own checks the same way, before or after this include.

include $(MAKE_DIR)/test-env.mk

.DEFAULT_GOAL := ci
.SECONDEXPANSION:
.PHONY: all ci fix help clean format format-check lint lint-fix typecheck test test-cov install

all: fix ci
ci: $$(CI_TARGETS)
fix: $$(FIX_TARGETS)
# Locked dependencies; every test target depends on it, so ci installs before testing.
install: $$(INSTALL_TARGETS)

clean:
	rm -rf $(addprefix $(THIS_DIR),$(CLEAN_PATHS))

help:
	@echo "ci   - every check: $(CI_TARGETS)"
	@echo "fix  - auto-fixers (mutates): $(FIX_TARGETS)"
	@echo "all  - fix, then ci"
	@echo "install - locked dependencies, run before tests: $(INSTALL_TARGETS)"
	@echo "clean - remove caches: $(CLEAN_PATHS)"
	@echo "stale - report pins behind their latest release, never fails: $(STALE_TARGETS)"
	@echo "audit - fail on a published vulnerability advisory: $(AUDIT_TARGETS)"

# Network checks (ADR-0015): stale only reports, and audit fails on a published advisory.
# uv.mk and bun.mk append to STALE_TARGETS and AUDIT_TARGETS.
# OFFLINE=1 skips both and says so. AUDIT_IGNORE holds advisory IDs a skill accepts, each with a reason.
.PHONY: stale audit

CI_TARGETS += stale audit
AUDIT_FAILED = $@ failed: fix or list each advisory above in AUDIT_IGNORE, or set OFFLINE=1 when offline

ifeq ($(OFFLINE),1)
stale audit:
	@echo "$@: skipped, OFFLINE=1"
else
stale: $$(STALE_TARGETS)
audit: $$(AUDIT_TARGETS)
endif
