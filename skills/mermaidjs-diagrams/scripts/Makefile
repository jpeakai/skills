# Quality gates for the mermaidjs-diagrams skill's scripts: make -C skills/mermaidjs-diagrams/scripts ci
# The shared standard lives in make/ at the repository root (make/README.md).
#
# Every diagram gate, sequence-diagram contrast included, lives in the
# published package @jpeakai/remark-lint-slopstopper (MJ-001 in ../docs/adrs/).
# color_contrast stays because the package has no ad-hoc colour-pair
# calculator and certifies no border or host-forced label pair.
# design_profile reads a design profile for Mermaid: a port of the design-profiles
# resolver, since this skill never imports another skill's code.
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../../make)

include $(MAKE_DIR)/bun-ts.mk
include $(MAKE_DIR)/gate.mk

# End-to-end demo of the design profile reader and the ad-hoc pair calculator.
# Non-zero exits are expected (the demo shows passing and failing pairs), so
# each command is prefixed with `-` to keep `make cli-demo` running to the end.
.PHONY: cli-demo
cli-demo:
	@echo "=== design_profile.ts: which profile applies ==="
	-bun run $(THIS_DIR)design_profile.ts status
	@echo ""
	@echo "=== design_profile.ts: bundled v2ai palette, light mode ==="
	-bun run $(THIS_DIR)design_profile.ts palette --design-profile v2ai --mode light
	@echo ""
	@echo "=== color_contrast.ts: single pair (passes AA) ==="
	-bun run $(THIS_DIR)color_contrast.ts "#ffffff" "#2563eb"
	@echo ""
	@echo "=== color_contrast.ts: single pair (fails AA) ==="
	-bun run $(THIS_DIR)color_contrast.ts "#aaaaaa" "#ffffff"
	@echo ""
	@echo "=== color_contrast.ts: batch via stdin, JSON output ==="
	-echo '[["#fff","#2563eb"],["#aaa","#fff"],["red","blue"]]' | bun run $(THIS_DIR)color_contrast.ts --stdin --json
