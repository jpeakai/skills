# Quality checks for the richdocs skill's scripts: make -C skills/richdocs/scripts ci
# The shared standard lives in make/ at the repository root (make/README.md).
# profile_resolver.py ports design-profiles' theme.css reader; md2html's tests cover it.
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../../make)

include $(MAKE_DIR)/python.mk
include $(MAKE_DIR)/bun.mk
include $(MAKE_DIR)/ci.mk

# Advisories with no fix inside their dependents' ranges (ADR-0015); remove each once one is.
# happy-dom 20.9.0 is pinned exactly by @jpeakai/remark-lint-slopstopper, which reads only local Markdown.
AUDIT_IGNORE += GHSA-5fpq-26gf-qwcr GHSA-834v-8h66-3h79 GHSA-c8p4-j97h-3vg8
# glob ^10 comes from unified-engine 11, and minimatch ^9 from glob 10.
AUDIT_IGNORE += GHSA-3g3m-2fjr-6pw4 GHSA-c6wh-w8c3-cv3g GHSA-g3hv-75wg-m249 GHSA-c859-jr93-m5j4
