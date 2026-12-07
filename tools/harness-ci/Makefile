# The harness-ci quality checks take every rule and threshold from make/ (see make/README.md).
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../make)
# mypy resolves imports against the installed Tool and its dependencies.
MYPY_WITH := $(THIS_DIR)

# The install test ships as package data rather than beside the Makefile.
SH_SRC := $(THIS_DIR)src/harness_ci/assets/install.sh

include $(MAKE_DIR)/python.mk
include $(MAKE_DIR)/shell.mk
include $(MAKE_DIR)/ci.mk

# install.sh drives external CLIs on a maintainer's machine, so it also passes
# ShellCheck and shfmt at four-space indentation; both run as pinned PyPI wheels.
SHELLCHECK := uv run --no-project --with shellcheck-py==0.11.0.1 shellcheck
SHFMT := uv run --no-project --with shfmt-py==3.12.0.2 shfmt -i 4

.PHONY: shell-lint shell-format-check shell-format
CI_TARGETS += shell-lint shell-format-check
FIX_TARGETS += shell-format

shell-lint:
	$(SHELLCHECK) $(SH_SRC)

shell-format-check:
	$(SHFMT) -d $(SH_SRC)

shell-format:
	$(SHFMT) -w $(SH_SRC)
