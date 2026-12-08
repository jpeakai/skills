# The shared Python standard (see make/README.md).
# Include after setting THIS_DIR, then include ci.mk.
# Optional input: MYPY_WITH, extra packages mypy needs to resolve imports.
#
# Sources are found beside the Makefile by convention:
# - *.py are PEP 723 scripts; each test_NAME.py runs in its own environment and covers NAME.py.
# - src/ and tests/ are a uv project's package and suite, run in its locked environment.

MAKE_DIR ?= $(abspath $(dir $(lastword $(MAKEFILE_LIST))))

PY_COMPLEXITY := 15
PY_COVERAGE := 90

# Ruff, mypy and complexipy are pinned in make/pyproject.toml and locked in make/uv.lock.
PY_TOOLS := uv run --locked --project $(MAKE_DIR)
RUFF := $(PY_TOOLS) ruff
RUFF_CONFIG := --config $(MAKE_DIR)/ruff.toml --config "src = ['$(THIS_DIR)', '$(THIS_DIR)src']"
COMPLEXIPY := $(PY_TOOLS) complexipy
MYPY := $(PY_TOOLS) $(addprefix --with ,$(MYPY_WITH)) mypy
# `--no-project` stops uv discovering the root pyproject.toml for a PEP 723 script.
UV := uv run --no-project

PY_SCRIPTS := $(wildcard $(THIS_DIR)*.py)
PY_TESTS := $(wildcard $(THIS_DIR)test_*.py)
PY_PACKAGE := $(wildcard $(THIS_DIR)src)
PY_SUITE := $(wildcard $(THIS_DIR)tests)
PY_SRC := $(PY_SCRIPTS) $(PY_PACKAGE) $(PY_SUITE)
PY_MODULES := $(filter-out $(PY_TESTS) $(THIS_DIR)conftest.py,$(PY_SCRIPTS)) $(PY_PACKAGE)

PY_TEST_TARGETS := $(patsubst $(THIS_DIR)test_%.py,test-py-%,$(PY_TESTS))
PY_COV_TARGETS := $(patsubst $(THIS_DIR)test_%.py,test-cov-py-%,$(PY_TESTS))
PY_SUITE_TARGETS := $(patsubst $(THIS_DIR)%,test-py-%,$(PY_SUITE))
PY_SUITE_COV_TARGETS := $(patsubst $(THIS_DIR)%,test-cov-py-%,$(PY_SUITE))

# `-c /dev/null` isolates a script's tests from every root configuration.
PYTEST_ARGS := -v -c /dev/null --rootdir $(THIS_DIR)
PYTEST_COV_ARGS := --cov-branch --cov-report=term-missing --cov-fail-under=$(PY_COVERAGE)

.PHONY: format-py format-check-py lint-py lint-fix-py lint-cognitive typecheck-py test-py test-cov-py \
	$(PY_TEST_TARGETS) $(PY_COV_TARGETS) $(PY_SUITE_TARGETS) $(PY_SUITE_COV_TARGETS)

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
	$(MYPY) --strict --ignore-missing-imports $(PY_MODULES)

# Every test depends on the install composite in ci.mk, so a sibling bun.lock is installed first.
test-py: $(PY_TEST_TARGETS) $(PY_SUITE_TARGETS)

test-cov-py: $(PY_COV_TARGETS) $(PY_SUITE_COV_TARGETS)

$(PY_TEST_TARGETS): test-py-%: $(THIS_DIR)test_%.py install
	$(UV) $< $(PYTEST_ARGS)

$(PY_COV_TARGETS): test-cov-py-%: $(THIS_DIR)test_%.py install
	$(UV) $< $(PYTEST_ARGS) --cov=$* $(PYTEST_COV_ARGS)

$(PY_SUITE_TARGETS): install
	uv run --locked --project $(THIS_DIR) pytest $(PY_SUITE)

$(PY_SUITE_COV_TARGETS): install
	uv run --locked --project $(THIS_DIR) pytest $(PY_SUITE) --cov=$(PY_PACKAGE) $(PYTEST_COV_ARGS)

# Network checks on the pinned tools, any uv.lock and every PEP 723 script.
UV_PROJECTS += $(MAKE_DIR)/
include $(MAKE_DIR)/uv.mk

CLEAN_PATHS += __pycache__ .pytest_cache .mypy_cache .ruff_cache .complexipy_cache .coverage htmlcov
