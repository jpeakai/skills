# Quality checks for the design-profiles skill's scripts: make -C skills/design-profiles/scripts ci
# TypeScript run directly by Node 22.18+ (type stripping) and Bun (DT-020).
# The shared standard lives in make/ at the repository root (make/README.md).
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../../make)

include $(MAKE_DIR)/bun-ts.mk
include $(MAKE_DIR)/ci.mk

# Advisories with no fix inside their dependents' ranges (ADR-0015); remove each once one is.
# minimatch ^10 comes from shadcn through ts-morph and @ts-morph/common 0.27.
AUDIT_IGNORE += GHSA-g3hv-75wg-m249 GHSA-c859-jr93-m5j4

# Node itself must run the CLI from source: erasable syntax and .ts specifiers only.
.PHONY: node-check
CI_TARGETS += node-check
node-check:
	node $(THIS_DIR)profiles.ts --help > /dev/null
