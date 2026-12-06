# Quality gates for the richdocs skill's scripts: make -C skills/richdocs/scripts ci
# The shared standard lives in make/ at the repository root (make/README.md).
# profile_resolver.py ports design-profiles' theme.css reader; md2html's tests cover it.
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../../make)

include $(MAKE_DIR)/python.mk
include $(MAKE_DIR)/gate.mk
