# Quality gates for the adr skill's scripts: make -C skills/adr/scripts ci
# The shared standard lives in make/ at the repository root (make/README.md).
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../../make)
MYPY_WITH = types-PyYAML Jinja2 jsonschema

include $(MAKE_DIR)/python.mk
include $(MAKE_DIR)/gate.mk

# Regenerate the shipped example bundle: it is the golden fixture the Python
# suite diffs against, so a template change must be reflected here.
.PHONY: docs
CI_TARGETS += docs
CLEAN_PATHS += tmp
docs:
	$(UV) --with PyYAML --with Jinja2 --with jsonschema \
		$(THIS_DIR)okf_render.py $(THIS_DIR)../resources/okf_yaml/example
