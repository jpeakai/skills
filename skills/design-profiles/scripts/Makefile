# TypeScript run directly by Node 22.18+ (type stripping) and Bun (DT-020).
# Bun runs the development gates; the runtime needs no install step.
# The standard is CODING_STANDARDS.md: width 120, warnings fail, strict types,
# 90 percent coverage per file and cognitive complexity capped at 15 (biome.json).
SRC = profiles.ts profile_resolver.ts seed_css.ts construction.ts shadcn_profile.ts shadcn.ts
TEST_SRC = profiles.test.ts construction.test.ts profile_resolver.test.ts seed_css.test.ts shadcn_profile.test.ts shadcn.test.ts
BIOME = bunx --bun @biomejs/biome@2.6.10

.PHONY: all ci fix format format-check lint lint-fix typecheck node-check test test-cov
all: ci
ci: format-check lint typecheck node-check test-cov
fix: format lint-fix
format:
	$(BIOME) format --write $(SRC) $(TEST_SRC)
format-check:
	$(BIOME) format $(SRC) $(TEST_SRC)
lint:
	$(BIOME) lint --error-on-warnings $(SRC) $(TEST_SRC)
lint-fix:
	$(BIOME) lint --write $(SRC) $(TEST_SRC)
typecheck:
	./node_modules/.bin/tsc --project tsconfig.json
# Node itself must run the CLI from source: erasable syntax and .ts specifiers only.
node-check:
	node profiles.ts --help > /dev/null
test:
	bun test $(TEST_SRC)
test-cov:
	bun test $(TEST_SRC) --coverage --coverage-threshold=0.90
