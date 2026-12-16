MAKE_DIR := $(abspath make)
include $(MAKE_DIR)/test-env.mk

.PHONY: fix ci clean tools-ci skills-ci docs-ci docs-changed harness-ci ui-ci profile-themes codex-setup kiro-setup

# Rebuild the prebuilt themes. Generated plugin copies are never written locally:
# `plugin-ci validate` checks them in tmp/plugin-preview, and the workflow on main commits them.
fix: profile-themes

# Delete what local checks leave in tmp/. tmp/_archived/ stays, because agents move
# files there for review instead of deleting them. No target depends on this one.
clean:
	@if [ -d tmp ]; then find tmp -mindepth 1 -maxdepth 1 ! -name _archived -exec rm -rf {} +; fi

# The prebuilt themes: each design-profiles example built by the producer CLI.
# richdocs also ships each seed.css, so its showcase rebuilds the construction (RD-024).
# mermaidjs-diagrams ships osakanights (its fallback) and v2ai; scheduliser ships only its fallback; richdocs ships them all.
PREBUILT_STORE := tmp/design-profiles-prebuilt
RICHDOCS_THEMES := osakanights v2ai freshgreens locomotif fernline
MERMAID_THEMES := osakanights v2ai
SCHEDULISER_THEMES := osakanights

profile-themes:
	for n in $(RICHDOCS_THEMES); do \
		node skills/design-profiles/scripts/profiles.ts init $$n --example $$n --force --store $(PREBUILT_STORE) >/dev/null && \
		node skills/design-profiles/scripts/profiles.ts build $$n --store $(PREBUILT_STORE) && \
		mkdir -p skills/richdocs/resources/themes/$$n && \
		cp $(PREBUILT_STORE)/$$n/theme.css skills/richdocs/resources/themes/$$n/theme.css && \
		cp skills/design-profiles/resources/examples/$$n/seed.css skills/richdocs/resources/themes/$$n/seed.css || exit 1; \
	done
	for n in $(MERMAID_THEMES); do \
		mkdir -p skills/mermaidjs-diagrams/resources/themes/$$n && \
		cp $(PREBUILT_STORE)/$$n/theme.css skills/mermaidjs-diagrams/resources/themes/$$n/theme.css || exit 1; \
	done
	for n in $(SCHEDULISER_THEMES); do \
		mkdir -p skills/scheduliser/resources/themes/$$n && \
		cp $(PREBUILT_STORE)/$$n/theme.css skills/scheduliser/resources/themes/$$n/theme.css || exit 1; \
	done

# Validate the plugin preview while requiring a clean working tree, before and after.
# The main-branch publication workflow owns generated plugin commits.
ci: fix
	uv run --project tools/plugin-ci plugin-ci check-worktree
	uv run --project tools/plugin-ci plugin-ci validate
	uv run pytest
	$(MAKE) tools-ci
	$(MAKE) docs-ci
	$(MAKE) skills-ci
	$(MAKE) ui-ci
	uv run --project tools/plugin-ci plugin-ci check-worktree

TOOL_GATES := $(patsubst %/Makefile,%,$(wildcard tools/*/Makefile))

tools-ci:
	@test -n "$(TOOL_GATES)"
	@for directory in $(TOOL_GATES); do $(MAKE) -C "$$directory" ci || exit 1; done

# A skill opts into its own script gate by shipping scripts/Makefile with a `ci`
# target. Discovered, never listed here: adding the file is the opt-in, and the
# four skills with no scripts/ at all need no entry anywhere to be exempt.
#
# The glob is one level deep on purpose, which puts
# skills/*/vendor/*/scripts/Makefile out of scope. A vendored copy is read-only
# and upstream-owned, its gate re-asserts what the upstream skill's own gate
# already covers, and richdocs RD-003's refresh procedure is where it belongs.
#
# An empty discovery is a failure, not a pass: every one of these Makefiles
# disappearing should be loud rather than quietly green.
#
# `make -n ci` asks Make itself, because `ci` comes from the shared make/ci.mk
# include rather than a literal `ci:` line in the skill Makefile.
SKILL_GATES := $(patsubst %/Makefile,%,$(foreach m,$(wildcard skills/*/scripts/Makefile),\
	$(if $(shell $(MAKE) -s -n -C $(dir $(m)) ci >/dev/null 2>&1 && echo y),$(m))))

skills-ci:
	@test -n "$(SKILL_GATES)" || { \
		echo "ERROR: no skills/*/scripts/Makefile declares a ci target - discovery found nothing"; \
		exit 1; }
	@echo "Skill script gates ($(words $(SKILL_GATES)) opted in): $(notdir $(patsubst %/scripts,%,$(SKILL_GATES)))"
	@for d in $(SKILL_GATES); do \
		printf '\n── %s\n' "$$d"; \
		$(MAKE) -C "$$d" ci || exit 1; \
	done

# The richdocs UI build: a dev-time Vite + shadcn project outside the skill
# (ADR-0011). Only its built output ships in skills/richdocs/assets/, so the
# gate rebuilds it and fails when the committed copy differs from the source.
UI_OUTPUT := skills/richdocs/assets/viewer.html skills/richdocs/assets/viewer.bundle.js \
             skills/richdocs/assets/viewer.bundle.css skills/richdocs/assets/showcase.html \
             skills/richdocs/assets/showcase.bundle.js skills/richdocs/assets/showcase.bundle.css

ui-ci:
	$(MAKE) -C web/richdocs-ui ci
	@test -z "$$(git status --porcelain -- $(UI_OUTPUT))" || { \
		git status --short -- $(UI_OUTPUT); \
		echo "ERROR: the UI Build output is stale or uncommitted - commit skills/richdocs/assets"; \
		exit 1; }

# Gate root documentation and canonical skill README diagrams once.
# Plugin mirrors and vendored references remain outside the authored corpus.
DOCS := README.md CONTRIBUTING.md CODING_STANDARDS.md GLOSSARY.md AGENTS.md \
        docs/CONVENTIONS.md make/README.md plugins/README.md hooks/README.md kiro-conf/README.md web/richdocs-ui/README.md $(wildcard rules/*.md) \
        tools/README.md tools/AGENTS.md $(wildcard tools/*/README.md) $(wildcard tools/*/AGENTS.md)
SKILL_READMES := $(wildcard skills/*/README.md)
PLUGIN_READMES := $(wildcard plugins/*/README.md)
# Script documentation: the human-readable sibling `<script>.md` of a skill script.
SCRIPT_DOCS := $(filter-out %/AGENTS.md %/CLAUDE.md,$(wildcard skills/*/scripts/*.md))

# One published CLI checks Markdown structure, prose and Mermaid. Preserve the
# existing prose scope; skill READMEs receive the Markdown and Mermaid checks,
# and script documentation receives the full checks.
SLOPSTOPPER := @jpeakai/remark-lint-slopstopper@latest

docs-ci:
	bunx $(SLOPSTOPPER) $(DOCS) $(PLUGIN_READMES) $(SCRIPT_DOCS)
	bunx $(SLOPSTOPPER) --mermaid-only $(SKILL_READMES)

# Full prose and Mermaid checks on every authored Markdown file a branch changes,
# so the whole corpus becomes consistent one pull request at a time.
# Generated plugin mirrors, the vendored snapshot and one-line CLAUDE.md stubs are skipped.
DOCS_BASE ?= origin/main
DOCS_CHANGED = $(shell git diff --name-only --diff-filter=d $(DOCS_BASE)...HEAD -- '*.md' \
	':!plugins/*/skills/**' ':!plugins/*/hooks/**' ':!skills/richdocs/vendor/**' ':!**/CLAUDE.md' ':!CLAUDE.md')

docs-changed:
	@if [ -z "$(strip $(DOCS_CHANGED))" ]; then echo "No authored Markdown changed since $(DOCS_BASE)"; \
	else bunx $(SLOPSTOPPER) $(DOCS_CHANGED); fi

# The real install test: clones HEAD and installs both packs into throwaway
# Claude and Codex sandboxes. Kept out of `ci` because it drives two external
# CLIs and retains isolated sandboxes, so it is slower and depends on
# more of the host than the other targets.
harness-ci:
	uv run --locked --project tools/harness-ci harness-ci run

# Use when this repo is cloned into a project as .claude/ to setup the sibling .codex/
codex-setup:
	cp -R codex-conf/ ../.codex/

# Use when this repo is cloned into a project as .claude/ to setup the sibling .kiro/.
# kiro-conf/ holds the hook wiring and agent profile; Kiro reads workspace skills
# from .kiro/skills/, so the canonical skills are copied there too, minus the
# same build artefacts, evals, tests and Makefiles that sync_plugins.py keeps out of the packs.
KIRO_EXCLUDES := --exclude README.md
SKILL_EXCLUDES := $(foreach d,node_modules __pycache__ .venv .mmdc_cache .pytest_cache .ruff_cache .mypy_cache .complexipy_cache .coverage evals Makefile test_*.py conftest.py *.test.ts testdata,--exclude '$(d)')

kiro-setup:
	rsync -a $(KIRO_EXCLUDES) kiro-conf/ ../.kiro/
	rsync -a $(SKILL_EXCLUDES) skills/ ../.kiro/skills/
