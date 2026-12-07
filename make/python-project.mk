# The shared Python standard for uv project Tools under tools/ (see make/README.md).
# Include from a Tool Makefile after setting THIS_DIR, then include ci.mk.
# Use instead of python.mk: a Tool is a uv project with a src/ package, tests/ and uv.lock.
# Ruff, mypy, complexipy and pytest come from the Tool's locked dev dependency group.

MAKE_DIR ?= $(abspath $(dir $(lastword $(MAKEFILE_LIST))))

include $(MAKE_DIR)/python-thresholds.mk

UV_LOCKED := uv run --locked --project $(THIS_DIR)
# The shared configuration replaces any Tool configuration; src/ holds first-party code.
RUFF_CONFIG := --config $(MAKE_DIR)/ruff.toml --config "src = ['$(THIS_DIR)src']"

PY_PROJECT_DIRS := $(THIS_DIR)src $(THIS_DIR)tests
PY_PACKAGE := $(notdir $(patsubst %/,%,$(dir $(wildcard $(THIS_DIR)src/*/__init__.py))))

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
	$(UV_LOCKED) ruff format $(RUFF_CONFIG) $(PY_PROJECT_DIRS)

format-check-py:
	$(UV_LOCKED) ruff format --check $(RUFF_CONFIG) $(PY_PROJECT_DIRS)

lint-py:
	$(UV_LOCKED) ruff check $(RUFF_CONFIG) $(PY_PROJECT_DIRS)

lint-fix-py:
	$(UV_LOCKED) ruff check --fix $(RUFF_CONFIG) $(PY_PROJECT_DIRS)

lint-cognitive:
	$(UV_LOCKED) complexipy --max-complexity-allowed $(PY_COMPLEXITY) --failed $(PY_PROJECT_DIRS)

typecheck-py:
	$(UV_LOCKED) mypy --strict $(THIS_DIR)src

test-py:
	$(UV_LOCKED) pytest $(THIS_DIR)tests

# Coverage is measured over the whole package, with branches.
test-cov-py:
	$(UV_LOCKED) pytest $(THIS_DIR)tests --cov=$(PY_PACKAGE) --cov-branch --cov-report=term-missing \
		--cov-fail-under=$(PY_COVERAGE)

CLEAN_PATHS += .pytest_cache .mypy_cache .ruff_cache .complexipy_cache .coverage htmlcov
