# Scripts Maintenance Guide: mermaidjs-diagrams

This file is the self-contained developer reference for maintaining the scripts under `{SKILLS_ROOT}/mermaidjs-diagrams/scripts/`, where `{SKILLS_ROOT}` is resolved as `../SKILL.md` describes.
In this repository it is `skills/`.
It covers the SDLC workflow, conventions, tool choices, file layout and the decision log for the public-facing `SKILL.md` assets.

> **Scope.**
> Everything here applies to *this* scripts directory: TypeScript scripts on Bun, with a single `Makefile` orchestrating every gate.

## The SDLC Loop (read this first)

**Every script change is complete when these two commands are green:**

```bash
# Auto-fix everything a machine can fix (biome format and lint fixes).
make -C skills/mermaidjs-diagrams/scripts fix

# Test everything and be loud about QC breaches (format-check, lint,
# typecheck, test-cov). Treat failure as "not done."
make -C skills/mermaidjs-diagrams/scripts ci
```

1. **`make fix` mutates.**
   It reshapes your source.
   Run it before committing.
2. **`make ci` is the gate.**
   It must exit 0 before you hand work off.
   The individual targets exist for debugging a failure; the contract is `ci`.

Run `make -C skills/mermaidjs-diagrams/scripts install` once to install the locked dependencies (`tsc`, `colorjs.io` and the Slopstopper plugin that `design_profile.ts lint-config` points at).

## Files in this Directory

### Public (documented in `SKILL.md`)

No diagram gate lives in this directory.
Parse, complexity and contrast, sequence diagrams included, run from the published package `@jpeakai/remark-lint-slopstopper` (MJ-001), and `SKILL.md` tells agents to run `bunx @jpeakai/remark-lint-slopstopper`.
Rendering is `mmdc`, driven from the recipes in `../resources/pattern_render_markdown.md` (MJ-006).

| File | Purpose |
|------|---------|
| `design_profile.ts` | Reads a design profile's `theme.css`: the five-tier cascade, `.default-profile`, the bundled themes by name (MJ-005), the theme.css reader, and the `status` / `mermaid-config` / `lint-config` / `palette` commands. A port of the design-profiles resolver. Slopstopper reads no design profile, so this stays. |
| `color_contrast.ts` | WCAG + APCA calculator for arbitrary CSS colour pairs, with `--over` compositing. Kept: Slopstopper has no ad-hoc pair calculator and certifies no border or host-forced label pair (MJ-003). |

### Retired

| File | Superseded by |
|------|---------------|
| `mermaid_complexity.ts`, `mermaid_contrast.ts` and their tests | Slopstopper's parse, complexity and contrast policies (MJ-001) |
| `render_mermaid.sh` and `render_mermaid.test.ts` | `mmdc` recipes in `../resources/pattern_render_markdown.md` and the triage in `../resources/render_troubleshooting.md` (MJ-006) |
| `_update_examples_readme.py`, its test and `conftest.py` | Nothing: the skill's examples gallery left with them, in favour of Slopstopper's published examples (MJ-007) |

A new diagram rule or fix belongs in the package, not here.

### Test files and fixtures

| Source | Test |
|--------|------|
| `design_profile.ts` | `design_profile.test.ts`, with fixture `testdata/osakanights/theme.css` |
| `color_contrast.ts` | `color_contrast.test.ts` |

### Shared configuration

| File | Role |
|------|------|
| `Makefile` | Orchestrator for every quality gate. Do not fork per script. |
| `package.json` | Bun dependencies shared by both scripts. |
| `bun.lock` | Committed lockfile; install with `--frozen-lockfile`, then `bun update --no-save` the unpinned lint (MJ-001). |
| `bunfig.toml` | Bun test reporter settings; the Makefile owns the coverage gate. |
| `tsconfig.json` | Strict TS config, `types: ["bun"]`. |
| `biome.json` | Biome formatter and linter config (spaces, 120 wide, double quotes). |
| `.gitignore` | `node_modules/` and tool caches |

## Target Surface

| Target | What it does | Mutates? |
|--------|--------------|----------|
| `all` | `format + lint + typecheck + test-cov` (default) | Yes |
| `ci` | `format-check + lint + typecheck + test-cov` | No |
| `fix` | `format + lint-fix` | Yes |
| `format` / `format-check` | Biome format, writing or checking | Yes / No |
| `lint` / `lint-fix` | Biome lint, checking or fixing | No / Yes |
| `typecheck` | `tsc --noEmit` from the local install | No |
| `test` / `test-cov` | `bun test`, the latter with the 90% floor | No |
| `install-ts` | `bun install --frozen-lockfile` into this directory | Yes |
| `cli-demo` | Runs `design_profile.ts` and `color_contrast.ts` on sample inputs | No |

### Design rules for targets

- **`lint` does NOT depend on `format`.**
  Mutating source as a side effect of a check target is a footgun.
  Users who want both run `make fix`.
- **`ci` uses the non-mutating variants.**
  `format-check`, not `format`;   `lint`, not `lint-fix`.
- **Adding a new script:** add it to `TS_SCRIPTS` in the Makefile with a sibling `.test.ts`.
  The format, lint and test targets expand from that list.

## Tool Choices

| Concern | Tool |
|---------|------|
| Formatter | `biome format` (via `bunx --bun @biomejs/biome`) |
| Linter | `biome lint --error-on-warnings` |
| Typechecker | `tsc --noEmit` (strict in `tsconfig.json`) |
| Test runner | `bun test` |
| Coverage | `bun test --coverage`, gated by the Makefile |

**Why biome via `bunx --bun`?**
Keeping biome out of `package.json` `devDependencies` avoids polluting the skill's dependency graph.
The `--bun` flag forces bunx to run biome on Bun's runtime rather than Node.

## TypeScript Script Conventions

### File Layout

```typescript
#!/usr/bin/env bun
// Single-line description.

// ── Imports (stdlib → packages → relative) ─────────────────────────────
import { parseArgs } from "node:util";

// ── Core ───────────────────────────────────────────────────────────────
export const doTheThing = (input: string): Result => { /* ... */ };

// ── CLI ────────────────────────────────────────────────────────────────
export const main = (argv: string[]): string => {
  const { values, positionals } = parseArgs({ args: argv, options: { /* ... */ }, allowPositionals: true, strict: true });
  // ... dispatch ...
};

if (import.meta.main) {
  try {
    console.log(main(Bun.argv.slice(2)));
  } catch (err: unknown) {
    console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
```

1. **`export`**: core functions are exported so tests can import them without executing `main()`.
2. **`if (import.meta.main)`**: guards the CLI bootstrap so the module is importable without side effects.

### Tests via `bun:test`

Test real code with real inputs: temp directories under the repository's `tmp/`, real theme.css fixtures, and the real CLI.
Never use mocks.

### Coverage Requirement

**Minimum 90% coverage**, measured on the "All files" row of `bun test
--coverage` by the `test-cov` recipe, for functions and lines both.
There is no per-line exclusion: the `if (import.meta.main)` bootstrap counts against the total, so it stays short.
It uses `try`/`catch` because `.then`/`.catch` callbacks would count as functions coverage never sees.

## Debugging a Failing `make ci`

```bash
make -C skills/mermaidjs-diagrams/scripts format-check   # Biome formatting drift
make -C skills/mermaidjs-diagrams/scripts lint           # Biome lint rules
make -C skills/mermaidjs-diagrams/scripts typecheck      # tsc --noEmit
make -C skills/mermaidjs-diagrams/scripts test-cov       # bun test --coverage
```

Once you've fixed the root cause, **always re-run `make ci` end to end**.
Run from the repository root with `make -C`; never `cd` into this directory.

## Design Decisions

The decisions live one per file in [`../docs/adrs/`](../docs/adrs/README.md), as `MJ-NNN`.
Its index maps the earlier inline numbering to the current records.
Check it before changing a gate, the theming path or the render recipes.

Read only the records directly in `../docs/adrs/`: they are the current decisions.
Never read or apply a record in `../docs/adrs/superseded/`.
Supersession is whole: the successor restates whatever still holds.
Once a human accepts it, the old record moves to `../docs/adrs/superseded/` and keeps its file name.

## Related

- `../SKILL.md`: public-facing skill surface (what this skill does).
- `../resources/render_troubleshooting.md`: the render triage procedure MJ-006 keeps.
- `../README.md`: human overview with the workflow diagrams.
