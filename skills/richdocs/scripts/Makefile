# Shared Makefile for all richdocs skill scripts (pure Python).
# Run from repo root: make -C {SKILLS_ROOT}/richdocs/scripts <target>

# ── Python source ──────────────────────────────────────────────────────────

# Public Python scripts (referenced in SKILL.md)
PY_SCRIPTS = serve stencil md2html showcase structure legends

# Private scripts: maintenance helpers for the skill itself (none yet)
PRIVATE_PY_SCRIPTS =

# Python port of design-profiles' canonical theme.css reader (profile_resolver.ts).
# Root contract tests check agreement; md2html's tests exercise it here.
COPIED_PY_SCRIPTS = profile_resolver

PY_TESTS := $(wildcard test_*.py)
PY_TEST_TARGETS := $(patsubst test_%.py,test-py-%,$(PY_TESTS))
PY_COV_TARGETS := $(patsubst test_%.py,test-cov-py-%,$(PY_TESTS))

PY_SRC = $(addsuffix .py,$(PY_SCRIPTS)) $(PY_TESTS) \
         $(addsuffix .py,$(PRIVATE_PY_SCRIPTS)) \
         $(addsuffix .py,$(COPIED_PY_SCRIPTS)) conftest.py

# ── Paths ──────────────────────────────────────────────────────────────────

THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))

# --no-project prevents uv from discovering the root pyproject.toml,
# which would otherwise inject unrelated coverage config and deps.
UV = uv run --no-project
RUFF := $(UV) --with ruff==0.17.6 ruff
# The rule set matches the repository Tools (tools/plugin-ci/pyproject.toml).
RUFF_CONFIG := --line-length 120 \
	--config "lint.select = ['E', 'F', 'I', 'UP', 'B', 'SIM', 'PL', 'RUF']" \
	--config "lint.per-file-ignores = { 'test_*.py' = ['PLR2004'], 'conftest.py' = ['PLR2004'] }" \
	--config "src = ['$(THIS_DIR)']"

# Isolate pytest from any root pyproject.toml config (addopts, plugins).
PYTEST_ARGS = -v -c /dev/null --rootdir .

.PHONY: all debug help clean \
        format format-py \
        format-check format-check-py \
        lint lint-py lint-cognitive \
        lint-fix lint-fix-py \
        typecheck typecheck-py \
        test test-py \
        test-cov test-cov-py \
        ci fix $(PY_TEST_TARGETS) $(PY_COV_TARGETS)

# Default target
all: format lint typecheck test-cov

debug:
	echo $(MAKEFILE_LIST)
	echo $(THIS_DIR)
	echo $(PY_SRC)

# ── Format ─────────────────────────────────────────────────────────────────

format: format-py

format-py: $(PY_SRC)
	$(RUFF) format $(RUFF_CONFIG) $(PY_SRC)

format-check: format-check-py

format-check-py: $(PY_SRC)
	$(RUFF) format --check $(RUFF_CONFIG) $(PY_SRC)

# ── Lint ───────────────────────────────────────────────────────────────────

lint: lint-py lint-cognitive

lint-cognitive: $(PY_SRC) pyproject.toml
	$(UV) --with complexipy==9.0.0 complexipy --config $(THIS_DIR)pyproject.toml --failed $(PY_SRC)

lint-py: $(PY_SRC)
	$(RUFF) check $(RUFF_CONFIG) $(PY_SRC)

lint-fix: lint-fix-py lint-cognitive

lint-fix-py: $(PY_SRC)
	$(RUFF) check --fix $(RUFF_CONFIG) $(PY_SRC)

# ── Typecheck ──────────────────────────────────────────────────────────────

typecheck: typecheck-py

# mypy resolved hermetically via `uv run --with mypy` — no system install assumed.
typecheck-py: $(addsuffix .py,$(PY_SCRIPTS) $(PRIVATE_PY_SCRIPTS) $(COPIED_PY_SCRIPTS))
	$(UV) --with mypy==2.4.1 mypy $(addsuffix .py,$(PY_SCRIPTS) $(PRIVATE_PY_SCRIPTS) $(COPIED_PY_SCRIPTS)) --ignore-missing-imports --strict

# ── Test ───────────────────────────────────────────────────────────────────

test: test-py

# Discover PEP-723 test entry points while preserving their isolated dependencies.
test-py: $(PY_TEST_TARGETS)

$(PY_TEST_TARGETS): test-py-%: test_%.py
	$(UV) $< $(PYTEST_ARGS)

test-cov: test-cov-py

test-cov-py: $(PY_COV_TARGETS)

$(PY_COV_TARGETS): test-cov-py-%: test_%.py
	$(UV) $< $(PYTEST_ARGS) \
		--cov=$* --cov-report=term-missing --cov-fail-under=90

# ── CI / Fix / Misc ────────────────────────────────────────────────────────

# Run all checks with coverage enforcement (CI standard).
ci: format-check lint typecheck test-cov

# Run all auto-fixers (local development)
fix: format lint-fix

# Clean up cache and temp files
clean:
	rm -f *.pyc
	rm -rf __pycache__ .pytest_cache .mypy_cache .ruff_cache .complexipy_cache htmlcov .coverage

# Show help
help:
	@echo "Composite targets:"
	@echo "  all          - format + lint + typecheck + test-cov (default)"
	@echo "  format       - Auto-format source"
	@echo "  format-check - Check formatting without modifying (CI-safe)"
	@echo "  lint         - Lint source and cognitive complexity (non-mutating)"
	@echo "  lint-fix     - Lint and auto-fix"
	@echo "  typecheck    - Type check public scripts (mypy --strict)"
	@echo "  test         - Run tests"
	@echo "  test-cov     - Run tests with coverage (>=90%)"
	@echo "  ci           - format-check + lint + typecheck + test-cov"
	@echo "  fix          - format + lint-fix"
	@echo "  clean        - Remove temp files and caches"
