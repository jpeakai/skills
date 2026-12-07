# The shared Python standard for skill scripts (see make/README.md).
# Include from a skill Makefile after setting THIS_DIR, then include ci.mk.
# Optional input: MYPY_WITH, extra packages mypy needs to resolve imports.

MAKE_DIR ?= $(abspath $(dir $(lastword $(MAKEFILE_LIST))))

include $(MAKE_DIR)/python-thresholds.mk

# `--no-project` stops uv discovering the root pyproject.toml.
UV := uv run --no-project
# Pinned tools: the stale report compares each pin with its latest release, and audit checks them.
RUFF_VERSION := 0.17.6
MYPY_VERSION := 2.4.1
COMPLEXIPY_VERSION := 9.0.0
PY_TOOL_PINS := ruff==$(RUFF_VERSION) mypy==$(MYPY_VERSION) complexipy==$(COMPLEXIPY_VERSION)
RUFF := $(UV) --with ruff==$(RUFF_VERSION) ruff
# Sibling scripts are first-party: resolve src from the skill, not from make/.
RUFF_CONFIG := --config $(MAKE_DIR)/ruff.toml --config "src = ['$(THIS_DIR)']"
COMPLEXIPY := $(UV) --with complexipy==$(COMPLEXIPY_VERSION) complexipy

PY_SRC := $(wildcard $(THIS_DIR)*.py)
PY_TESTS := $(wildcard $(THIS_DIR)test_*.py)
PY_MODULES := $(filter-out $(PY_TESTS) $(THIS_DIR)conftest.py,$(PY_SRC))
PY_TEST_TARGETS := $(patsubst $(THIS_DIR)test_%.py,test-py-%,$(PY_TESTS))
PY_COV_TARGETS := $(patsubst $(THIS_DIR)test_%.py,test-cov-py-%,$(PY_TESTS))

# `-c /dev/null` isolates pytest from every root configuration.
PYTEST_ARGS := -v -c /dev/null --rootdir $(THIS_DIR)

.PHONY: format-py format-check-py lint-py lint-fix-py lint-cognitive typecheck-py \
        test-py test-cov-py $(PY_TEST_TARGETS) $(PY_COV_TARGETS)

format: format-py
format-check: format-check-py
lint: lint-py lint-cognitive
lint-fix: lint-fix-py
typecheck: typecheck-py
test: test-py
test-cov: test-cov-py

CI_TARGETS += format-check-py lint-py lint-cognitive typecheck-py test-cov-py
FIX_TARGETS += format-py lint-fix-py

format-py:
	$(RUFF) format $(RUFF_CONFIG) $(PY_SRC)

format-check-py:
	$(RUFF) format --check $(RUFF_CONFIG) $(PY_SRC)

lint-py:
	$(RUFF) check $(RUFF_CONFIG) $(PY_SRC)

lint-fix-py:
	$(RUFF) check --fix $(RUFF_CONFIG) $(PY_SRC)

lint-cognitive:
	$(COMPLEXIPY) --max-complexity-allowed $(PY_COMPLEXITY) --failed $(PY_SRC)

typecheck-py:
	$(UV) --with mypy==$(MYPY_VERSION) $(addprefix --with ,$(MYPY_WITH)) mypy --strict --ignore-missing-imports $(PY_MODULES)

# Each PEP 723 test file runs in its own environment, and covers its namesake module.
test-py: $(PY_TEST_TARGETS)

$(PY_TEST_TARGETS): test-py-%: $(THIS_DIR)test_%.py
	$(UV) $< $(PYTEST_ARGS)

test-cov-py: $(PY_COV_TARGETS)

$(PY_COV_TARGETS): test-cov-py-%: $(THIS_DIR)test_%.py
	$(UV) $< $(PYTEST_ARGS) --cov=$* --cov-report=term-missing --cov-fail-under=$(PY_COVERAGE)

# Network checks, run by the stale and audit composites in ci.mk.
STALE_TARGETS += stale-py
AUDIT_TARGETS += audit-py
PY_TOOLS_SCRIPT = $(AUDIT_CACHE)/py-tools.py

.PHONY: stale-py audit-py

# uv resolves each tool's latest release; a stale pin is reported, never failed.
stale-py:
	@for pin in $(PY_TOOL_PINS); do \
		name=$${pin%%==*}; pinned=$${pin##*==}; \
		latest=$$(echo "$$name" | uv pip compile --no-deps --no-header --no-annotate --quiet - 2>/dev/null | sed 's/.*==//'); \
		$(STALE_REPORT); \
	done

# Every PEP 723 script's dependencies, then the pinned tools as a generated PEP 723 script.
audit-py:
	@mkdir -p $(AUDIT_CACHE)
	@printf '# /// script\n# requires-python = ">=3.12"\n# dependencies = [%s]\n# ///\n' '$(foreach pin,$(PY_TOOL_PINS),"$(pin)",)' > $(PY_TOOLS_SCRIPT)
	@for f in $(PY_SRC) $(PY_TOOLS_SCRIPT); do \
		grep -q '^# /// script' "$$f" || continue; \
		echo "audit-py: $$f"; \
		$(UV_AUDIT) --script "$$f" $(addprefix --ignore ,$(AUDIT_IGNORE)) || { echo "$(AUDIT_FAILED)"; exit 1; }; \
	done

CLEAN_PATHS += __pycache__ .pytest_cache .mypy_cache .ruff_cache .complexipy_cache .coverage htmlcov
