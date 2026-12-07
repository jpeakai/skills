# Bun dependency checks, run by the stale and audit composites in ci.mk (see make/README.md).
# bun-ts.mk includes it for its pinned tools project in make/.
# It also checks a bun.lock beside the including Makefile; a Makefile without bun-ts.mk includes it directly.

BUN_PROJECTS += $(patsubst %bun.lock,%,$(wildcard $(THIS_DIR)bun.lock))

STALE_TARGETS += stale-bun
AUDIT_TARGETS += audit-bun

.PHONY: stale-bun audit-bun

stale-bun:
	-@for project in $(BUN_PROJECTS); do bun outdated --cwd "$$project"; done

audit-bun:
	@for project in $(BUN_PROJECTS); do \
		echo "$@: $${project}bun.lock"; \
		bun audit --cwd "$$project" $(addprefix --ignore=,$(AUDIT_IGNORE)) || { echo "$(AUDIT_FAILED)"; exit 1; }; \
	done
