# The plugin-ci quality checks take every rule and threshold from make/ (see make/README.md).
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../make)
# mypy resolves imports against the installed Tool and its dependencies.
MYPY_WITH := $(THIS_DIR)

include $(MAKE_DIR)/python.mk
include $(MAKE_DIR)/ci.mk
