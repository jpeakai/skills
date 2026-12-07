# The plugin-ci quality checks take every rule and threshold from make/ (see make/README.md).
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../make)

include $(MAKE_DIR)/python-project.mk
include $(MAKE_DIR)/ci.mk
