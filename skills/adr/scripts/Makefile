# Quality gates for the adr skill's scripts (Python only).
# Run from repo root: make -C skills/adr/scripts <target>
# The standard is CODING_STANDARDS.md: width 120, warnings fail, strict types,
# 90 percent coverage and cognitive complexity capped at 15.

# ── Paths ───────────────────────────────────────────────────────────────
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
EXAMPLE  := $(THIS_DIR)../resources/okf_yaml/example

# ── Python source ───────────────────────────────────────────────────────
PY_SCRIPTS := okf_render adr_audit
PY_MODULES := $(addprefix $(THIS_DIR),$(addsuffix .py,$(PY_SCRIPTS)))
PY_SRC := $(wildcard $(THIS_DIR)*.py)

# ── Tools ───────────────────────────────────────────────────────────────
# `--no-project` stops uv walking up and discovering a root pyproject.toml.
UV := uv run --no-project
RUFF := $(UV) --with ruff==0.17.6 ruff
# The rule set matches the repository Tools (tools/plugin-ci/pyproject.toml).
RUFF_CONFIG := --line-length 120 \
	--config "lint.select = ['E', 'F', 'I', 'UP', 'B', 'SIM', 'PL', 'RUF']" \
	--config "lint.per-file-ignores = { 'test_*.py' = ['PLR2004'], 'conftest.py' = ['PLR2004'] }" \
	--config "src = ['$(THIS_DIR)']"
COMPLEXIPY := $(UV) --with complexipy==9.0.0 complexipy
MYPY := $(UV) --with mypy==2.4.1 --with types-PyYAML --with Jinja2 --with jsonschema mypy
# `-c /dev/null` isolates pytest from every root configuration.
PYTEST_ARGS := -v -c /dev/null --rootdir $(THIS_DIR)

.PHONY: all help clean \
        format format-py format-check format-check-py \
        lint lint-py lint-cognitive lint-fix lint-fix-py \
        typecheck typecheck-py \
        test test-py test-cov test-cov-py \
        docs ci fix
.DEFAULT_GOAL := ci

all: format lint typecheck test-cov docs

# ── Format ──────────────────────────────────────────────────────────────
format: format-py
format-py:       ; $(RUFF) format $(RUFF_CONFIG) $(PY_SRC)
format-check: format-check-py
format-check-py: ; $(RUFF) format --check $(RUFF_CONFIG) $(PY_SRC)

# ── Lint ────────────────────────────────────────────────────────────────
lint: lint-py lint-cognitive
lint-py:         ; $(RUFF) check $(RUFF_CONFIG) $(PY_SRC)
lint-cognitive:  ; $(COMPLEXIPY) --max-complexity-allowed 15 --failed $(PY_SRC)
lint-fix: lint-fix-py
lint-fix-py:     ; $(RUFF) check --fix $(RUFF_CONFIG) $(PY_SRC)

# ── Typecheck ───────────────────────────────────────────────────────────
typecheck: typecheck-py
typecheck-py:    ; $(MYPY) --strict --ignore-missing-imports $(PY_MODULES)

# ── Test ────────────────────────────────────────────────────────────────
test: test-py
test-py:
	$(UV) $(THIS_DIR)test_okf_render.py $(PYTEST_ARGS)
	$(UV) $(THIS_DIR)test_adr_audit.py $(PYTEST_ARGS)

test-cov: test-cov-py
test-cov-py:
	$(UV) $(THIS_DIR)test_okf_render.py $(PYTEST_ARGS) \
		--cov=okf_render --cov-report=term-missing --cov-fail-under=90
	$(UV) $(THIS_DIR)test_adr_audit.py $(PYTEST_ARGS) \
		--cov=adr_audit --cov-report=term-missing --cov-fail-under=90

# ── Docs / Misc ─────────────────────────────────────────────────────────
# Regenerate the shipped example bundle: it is the golden fixture the Python
# suite diffs against, so a template change must be reflected here.
docs:
	$(UV) --with PyYAML --with Jinja2 --with jsonschema \
		$(THIS_DIR)okf_render.py $(EXAMPLE)

ci: format-check lint typecheck test-cov docs
fix: format lint-fix

clean:
	rm -rf $(THIS_DIR)__pycache__ $(THIS_DIR).pytest_cache $(THIS_DIR).mypy_cache \
	       $(THIS_DIR).ruff_cache $(THIS_DIR).complexipy_cache $(THIS_DIR).coverage $(THIS_DIR)tmp

help:
	@echo "fix  - format + lint --fix (mutates)"
	@echo "ci   - format-check, lint, lint-cognitive, typecheck, test-cov, docs (the gate)"
