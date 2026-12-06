# Quality gates for the design-profiles skill's scripts: make -C skills/design-profiles/scripts ci
# TypeScript run directly by Node 22.18+ (type stripping) and Bun (DT-020).
# The shared standard lives in make/ at the repository root (make/README.md).
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../../make)

include $(MAKE_DIR)/bun-ts.mk
include $(MAKE_DIR)/gate.mk

# Node itself must run the CLI from source: erasable syntax and .ts specifiers only.
.PHONY: node-check
CI_TARGETS += node-check
node-check:
	node $(THIS_DIR)profiles.ts --help > /dev/null
