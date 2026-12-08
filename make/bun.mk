# Bun dependency installs and checks, run by the install, stale and audit composites in ci.mk (see make/README.md).
# bun-ts.mk includes it for its pinned tools project in make/.
# It also checks a bun.lock beside the including Makefile; a Makefile without bun-ts.mk includes it directly.

BUN_LOCAL := $(wildcard $(THIS_DIR)bun.lock)
BUN_PROJECTS += $(patsubst %bun.lock,%,$(BUN_LOCAL))

INSTALL_TARGETS += $(if $(BUN_LOCAL),install-bun)
STALE_TARGETS += stale-bun
AUDIT_TARGETS += audit-bun

.PHONY: install-bun stale-bun audit-bun

# The bun.lock beside the Makefile, exactly as locked; a no-op once node_modules matches it.
install-bun:
	bun install --cwd $(THIS_DIR) --frozen-lockfile

stale-bun:
	-@for project in $(BUN_PROJECTS); do bun outdated --cwd "$$project"; done

audit-bun:
	@for project in $(BUN_PROJECTS); do \
		echo "$@: $${project}bun.lock"; \
		bun audit --cwd "$$project" $(addprefix --ignore=,$(AUDIT_IGNORE)) || { echo "$(AUDIT_FAILED)"; exit 1; }; \
	done
