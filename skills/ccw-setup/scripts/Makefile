# Quality gates for the ccw-setup skill's scripts (Python and shell).
# Run from repo root: make -C skills/ccw-setup/scripts <target>
# The standard is CODING_STANDARDS.md: width 120, warnings fail, strict types,
# 90 percent coverage and cognitive complexity capped at 15.

THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))

PY_SRC := $(wildcard $(THIS_DIR)*.py)
PY_MODULES := $(THIS_DIR)ccw_check.py
SH_SRC := $(wildcard $(THIS_DIR)*.sh)

# `--no-project` stops uv walking up and discovering a root pyproject.toml.
UV := uv run --no-project
RUFF := $(UV) --with ruff==0.17.6 ruff
# The rule set matches the repository Tools (tools/plugin-ci/pyproject.toml).
RUFF_CONFIG := --line-length 120 \
	--config "lint.select = ['E', 'F', 'I', 'UP', 'B', 'SIM', 'PL', 'RUF']" \
	--config "lint.per-file-ignores = { 'test_*.py' = ['PLR2004'], 'conftest.py' = ['PLR2004'] }" \
	--config "src = ['$(THIS_DIR)']"
COMPLEXIPY := $(UV) --with complexipy==9.0.0 complexipy
MYPY := $(UV) --with mypy==2.4.1 mypy
# `-c /dev/null` isolates pytest from every root configuration.
PYTEST_ARGS := -v -c /dev/null --rootdir $(THIS_DIR)

.PHONY: format format-check lint lint-fix lint-cognitive typecheck shell-check test test-cov ci fix clean help
.DEFAULT_GOAL := ci

format:         ; $(RUFF) format $(RUFF_CONFIG) $(PY_SRC)
format-check:   ; $(RUFF) format --check $(RUFF_CONFIG) $(PY_SRC)
lint:           ; $(RUFF) check $(RUFF_CONFIG) $(PY_SRC)
lint-fix:       ; $(RUFF) check --fix $(RUFF_CONFIG) $(PY_SRC)
lint-cognitive: ; $(COMPLEXIPY) --max-complexity-allowed 15 --failed $(PY_SRC)
typecheck:      ; $(MYPY) --strict --ignore-missing-imports $(PY_MODULES)

# Shell is parsed only; no shell formatter or linter is part of the standard.
shell-check:
	@for f in $(SH_SRC); do bash -n "$$f" || exit 1; done

test:
	$(UV) $(THIS_DIR)test_ccw_check.py $(PYTEST_ARGS)

test-cov:
	$(UV) $(THIS_DIR)test_ccw_check.py $(PYTEST_ARGS) \
		--cov=ccw_check --cov-report=term-missing --cov-fail-under=90

ci: format-check lint lint-cognitive typecheck shell-check test-cov
fix: format lint-fix

clean:
	rm -rf $(THIS_DIR)__pycache__ $(THIS_DIR).pytest_cache $(THIS_DIR).mypy_cache \
	       $(THIS_DIR).ruff_cache $(THIS_DIR).complexipy_cache $(THIS_DIR).coverage

help:
	@echo "fix  - format + lint --fix (mutates)"
	@echo "ci   - format-check, lint, lint-cognitive, typecheck, shell-check, test-cov (the gate)"
