# Shell scripts in a skill (see make/README.md).
# Include from a skill Makefile after setting THIS_DIR, then include ci.mk.
# Optional input: SH_SRC, the scripts to check when they are not beside the Makefile.
#
# A skill script runs in whatever environment installs the skill, so it never relies on the
# caller's interactive shell (zsh, fish or another). Its first line names Bash, which then
# runs it whatever shell launched it, and `bash -n` reads the whole script and reports
# any syntax error without executing a single command.

SH_SRC ?= $(wildcard $(THIS_DIR)*.sh)
SH_SHEBANG := \#!/usr/bin/env bash

.PHONY: shell-check

CI_TARGETS += shell-check

shell-check:
	@for f in $(SH_SRC); do \
		[ "$$(head -n 1 "$$f")" = "$(SH_SHEBANG)" ] || { echo "$$f: first line must be $(SH_SHEBANG)"; exit 1; }; \
		bash -n "$$f" || exit 1; \
	done
