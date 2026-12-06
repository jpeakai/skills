# Shell scripts in a skill (see make/README.md): every *.sh must parse.
# Include from a skill Makefile after setting THIS_DIR, then include gate.mk.

SH_SRC := $(wildcard $(THIS_DIR)*.sh)

.PHONY: shell-check

CI_TARGETS += shell-check

shell-check:
	@for f in $(SH_SRC); do bash -n "$$f" || exit 1; done
