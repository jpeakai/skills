.PHONY: install typecheck test build construction ci dev

install:
	bun install --frozen-lockfile

typecheck: install
	bunx tsc --noEmit

test: install
	bun test

# The showcase's theme construction data, built by the design-profiles producer.
construction: install
	bun scripts/construction.ts

build: install construction
	bunx --bun vite build
	bunx --bun vite build --mode showcase

ci: typecheck test build

dev: install
	bunx --bun vite --host 127.0.0.1 --port 4174
