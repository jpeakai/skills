# Quality gates for the librarian skill's scripts: make -C skills/librarian/scripts ci
# The shared standard lives in make/ at the repository root (make/README.md).
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../../make)

include $(MAKE_DIR)/bun-ts.mk
include $(MAKE_DIR)/gate.mk

CLEAN_PATHS += tmp
