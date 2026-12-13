# Quality checks for the scheduliser skill's scripts: make -C skills/scheduliser/scripts ci
# The shared standard lives in make/ at the repository root (make/README.md).
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../../make)

include $(MAKE_DIR)/python.mk
include $(MAKE_DIR)/bun-ts.mk
include $(MAKE_DIR)/ci.mk
