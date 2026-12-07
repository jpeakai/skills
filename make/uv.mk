# uv dependency checks, run by the stale and audit composites in ci.mk (see make/README.md).
# python.mk includes it for its pinned tools project in make/.
# It also checks a uv.lock and every PEP 723 script beside the including Makefile.

UV_PROJECTS += $(patsubst %uv.lock,%,$(wildcard $(THIS_DIR)uv.lock))
UV_SCRIPTS = $(shell grep -l '^# /// script' $(wildcard $(THIS_DIR)*.py) /dev/null)
UV_AUDIT = uv audit --preview-features audit-command $(addprefix --ignore ,$(AUDIT_IGNORE))

STALE_TARGETS += stale-uv
AUDIT_TARGETS += audit-uv

.PHONY: stale-uv audit-uv

# Each locked direct dependency, annotated with its latest release when it is behind.
stale-uv:
	-@for project in $(UV_PROJECTS); do uv tree --project "$$project" --locked --outdated --depth 1; done

audit-uv:
	@for project in $(UV_PROJECTS); do \
		echo "$@: $${project}uv.lock"; \
		$(UV_AUDIT) --project "$$project" --locked || { echo "$(AUDIT_FAILED)"; exit 1; }; \
	done
	@for script in $(UV_SCRIPTS); do \
		echo "$@: $$script"; \
		$(UV_AUDIT) --script "$$script" || { echo "$(AUDIT_FAILED)"; exit 1; }; \
	done
