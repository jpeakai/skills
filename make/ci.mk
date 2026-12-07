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
