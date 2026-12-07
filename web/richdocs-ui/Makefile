# Quality checks and builds for the richdocs UI Build: make -C web/richdocs-ui ci
# The shared standard lives in make/ at the repository root (make/README.md).
# Only the source discovery, the CSS parser and the Vite builds are local.
THIS_DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
MAKE_DIR := $(abspath $(THIS_DIR)../../make)

include $(MAKE_DIR)/bun-ts.mk
include $(MAKE_DIR)/ci.mk

# Sources sit under src/ as TypeScript, TSX and Tailwind CSS. The HTML shells
# carry {{...}} placeholders, so they are templates rather than HTML.
TS_SRC := $(wildcard $(THIS_DIR)*.ts) \
	$(shell find $(THIS_DIR)src -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.css' \) | sort)

# biome.json here extends make/biome.json and only enables Tailwind's CSS directives.
BIOME_ARGS := $(patsubst --config-path=%,--config-path=$(THIS_DIR),$(BIOME_ARGS))

typecheck-ts test-ts test-cov-ts build dev: install-ts

# Each page is its own IIFE build, written into skills/richdocs/assets (ADR-0011).
.PHONY: build dev
CI_TARGETS += build
build:
	cd $(THIS_DIR) && bunx --bun vite build
	cd $(THIS_DIR) && bunx --bun vite build --mode showcase

dev:
	cd $(THIS_DIR) && bunx --bun vite --host 127.0.0.1 --port 4174
