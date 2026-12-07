# The shared Python standard for skill scripts and Tools (see make/README.md).
# Include from a skill or Tool Makefile after setting THIS_DIR, then include ci.mk.
# Optional input: MYPY_WITH, extra packages mypy needs to resolve imports.
#
# Two layouts, one standard:
# - Script mode (no pyproject.toml beside the Makefile): PEP 723 scripts, each
#   test_NAME.py in its own environment, held to coverage for NAME.py.
# - Project mode (a pyproject.toml beside the Makefile): a uv project Tool with a
#   src/ package, tests/ and uv.lock, run through `uv run --locked`.
# Both run the same pinned Ruff, mypy and complexipy, rules and thresholds.

MAKE_DIR ?= $(abspath $(dir $(lastword $(MAKEFILE_LIST))))

PY_COMPLEXITY := 15
PY_COVERAGE := 90

# Pinned tools: the stale report compares each pin with its latest release, and audit checks them.
RUFF_VERSION := 0.17.6
MYPY_VERSION := 2.4.1
COMPLEXIPY_VERSION := 9.0.0
PY_TOOL_PINS := ruff==$(RUFF_VERSION) mypy==$(MYPY_VERSION) complexipy==$(COMPLEXIPY_VERSION)

PY_PROJECT := $(wildcard $(THIS_DIR)pyproject.toml)

ifeq ($(PY_PROJECT),)
# `--no-project` stops uv discovering the root pyproject.toml.
UV := uv run --no-project
# Sibling scripts are first-party: resolve src from the skill, not from make/.
PY_FIRST_PARTY := $(THIS_DIR)
PY_SRC := $(wildcard $(THIS_DIR)*.py)
PY_TESTS := $(wildcard $(THIS_DIR)test_*.py)
PY_MODULES := $(filter-out $(PY_TESTS) $(THIS_DIR)conftest.py,$(PY_SRC))
PY_TEST_TARGETS := $(patsubst $(THIS_DIR)test_%.py,test-py-%,$(PY_TESTS))
PY_COV_TARGETS := $(patsubst $(THIS_DIR)test_%.py,test-cov-py-%,$(PY_TESTS))
MYPY_ARGS := --ignore-missing-imports $(PY_MODULES)
else
# The Tool's locked environment, with the pinned tools layered on top.
UV := uv run --locked --project $(THIS_DIR)
PY_FIRST_PARTY := $(THIS_DIR)src
PY_SRC := $(THIS_DIR)src $(THIS_DIR)tests
PY_PACKAGE := $(notdir $(patsubst %/,%,$(dir $(wildcard $(THIS_DIR)src/*/__init__.py))))
MYPY_ARGS := $(THIS_DIR)src
endif

RUFF := $(UV) --with ruff==$(RUFF_VERSION) ruff
# The shared configuration replaces any local configuration.
RUFF_CONFIG := --config $(MAKE_DIR)/ruff.toml --config "src = ['$(PY_FIRST_PARTY)']"
COMPLEXIPY := $(UV) --with complexipy==$(COMPLEXIPY_VERSION) complexipy
MYPY := $(UV) --with mypy==$(MYPY_VERSION) $(addprefix --with ,$(MYPY_WITH)) mypy

.PHONY: format-py format-check-py lint-py lint-fix-py lint-cognitive typecheck-py test-py test-cov-py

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
	$(MYPY) --strict $(MYPY_ARGS)

ifeq ($(PY_PROJECT),)
# `-c /dev/null` isolates pytest from every root configuration.
PYTEST_ARGS := -v -c /dev/null --rootdir $(THIS_DIR)

.PHONY: $(PY_TEST_TARGETS) $(PY_COV_TARGETS)

# Each PEP 723 test file runs in its own environment, and covers its namesake module.
test-py: $(PY_TEST_TARGETS)

$(PY_TEST_TARGETS): test-py-%: $(THIS_DIR)test_%.py
	$(UV) $< $(PYTEST_ARGS)

test-cov-py: $(PY_COV_TARGETS)

$(PY_COV_TARGETS): test-cov-py-%: $(THIS_DIR)test_%.py
	$(UV) $< $(PYTEST_ARGS) --cov=$* --cov-report=term-missing --cov-fail-under=$(PY_COVERAGE)
else
test-py:
	$(UV) pytest $(THIS_DIR)tests

# Coverage is measured over the whole package, with branches.
test-cov-py:
	$(UV) pytest $(THIS_DIR)tests --cov=$(PY_PACKAGE) --cov-branch --cov-report=term-missing \
		--cov-fail-under=$(PY_COVERAGE)
endif

# Network checks, run by the stale and audit composites in ci.mk.
STALE_TARGETS += stale-py
AUDIT_TARGETS += audit-py
PY_TOOLS_SCRIPT = $(AUDIT_CACHE)/py-tools.py

.PHONY: stale-py audit-py

# uv resolves each pinned tool's latest release, and lists a Tool's locked dependencies
# against their latest releases; stale versions are reported, never failed.
stale-py:
	@for pin in $(PY_TOOL_PINS); do \
		name=$${pin%%==*}; pinned=$${pin##*==}; \
		latest=$$(echo "$$name" | uv pip compile --no-deps --no-header --no-annotate --quiet - 2>/dev/null | sed 's/.*==//'); \
		$(STALE_REPORT); \
	done
ifneq ($(PY_PROJECT),)
	-uv tree --project $(THIS_DIR) --locked --outdated --depth 1
endif

# The pinned tools as a generated PEP 723 script, then every PEP 723 script's
# dependencies in script mode, or the Tool's uv.lock in project mode.
audit-py:
	@mkdir -p $(AUDIT_CACHE)
	@printf '# /// script\n# requires-python = ">=3.12"\n# dependencies = [%s]\n# ///\n' '$(foreach pin,$(PY_TOOL_PINS),"$(pin)",)' > $(PY_TOOLS_SCRIPT)
	@for f in $(PY_TOOLS_SCRIPT) $(if $(PY_PROJECT),,$(PY_SRC)); do \
		grep -q '^# /// script' "$$f" || continue; \
		echo "audit-py: $$f"; \
		$(UV_AUDIT) --script "$$f" $(addprefix --ignore ,$(AUDIT_IGNORE)) || { echo "$(AUDIT_FAILED)"; exit 1; }; \
	done
ifneq ($(PY_PROJECT),)
	@echo "audit-py: $(THIS_DIR)uv.lock"
	@$(UV_AUDIT) --project $(THIS_DIR) --locked $(addprefix --ignore ,$(AUDIT_IGNORE)) || { echo "$(AUDIT_FAILED)"; exit 1; }
endif

CLEAN_PATHS += __pycache__ .pytest_cache .mypy_cache .ruff_cache .complexipy_cache .coverage htmlcov
