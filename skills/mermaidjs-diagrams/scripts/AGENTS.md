# Scripts Maintenance Guide: mermaidjs-diagrams

This file is the self-contained developer reference for maintaining the
scripts under `{SKILLS_ROOT}/mermaidjs-diagrams/scripts/`, where
`{SKILLS_ROOT}` is resolved as `../SKILL.md` describes. In this repository it
is `skills/`. It covers the SDLC workflow, conventions, tool choices, file
layout and the decision log for the public-facing `SKILL.md` assets.

> **Scope.** Everything here applies to *this* scripts directory: TypeScript
> scripts on Bun, with a single `Makefile` orchestrating every gate.

## The SDLC Loop (read this first)

**Every script change is complete when these two commands are green:**

```bash
# Auto-fix everything a machine can fix (biome format and lint fixes).
make -C skills/mermaidjs-diagrams/scripts fix

# Test everything and be loud about QC breaches (format-check, lint,
# typecheck, test-cov). Treat failure as "not done."
make -C skills/mermaidjs-diagrams/scripts ci
```

1. **`make fix` mutates.** It reshapes your source. Run it before committing.
2. **`make ci` is the gate.** It must exit 0 before you hand work off. The
   individual targets exist for debugging a failure; the contract is `ci`.

Run `make -C skills/mermaidjs-diagrams/scripts install-ts` once to install the
locked dependencies (`tsc`, `colorjs.io` and the Slopstopper plugin that
`design_profile.ts lint-config` points at).

## Files in this Directory

### Public (documented in `SKILL.md`)

No diagram gate lives in this directory. Parse, complexity and contrast,
sequence diagrams included, run from the published package
`@jpeakai/remark-lint-slopstopper` (ADR-009), and `SKILL.md` tells agents to
run `bunx @jpeakai/remark-lint-slopstopper`. Rendering is `mmdc`, driven from
the recipes in `../resources/pattern_render_markdown.md` (ADR-011).

| File | Purpose |
|------|---------|
| `design_profile.ts` | Reads a design profile's `theme.css`: the five-tier cascade, `.default-profile`, the bundled themes by name (ADR-012), the theme.css reader, and the `status` / `mermaid-config` / `lint-config` / `palette` commands. A port of the design-profiles resolver. Slopstopper reads no design profile, so this stays. |
| `color_contrast.ts` | WCAG + APCA calculator for arbitrary CSS colour pairs, with `--over` compositing. Kept: Slopstopper has no ad-hoc pair calculator and certifies no border or host-forced label pair (ADR-009). |

### Retired

| File | Superseded by |
|------|---------------|
| `mermaid_complexity.ts`, `mermaid_contrast.ts` and their tests | Slopstopper's parse, complexity and contrast policies (ADR-004, ADR-006, ADR-009) |
| `render_mermaid.sh` and `render_mermaid.test.ts` | `mmdc` recipes in `../resources/pattern_render_markdown.md` and the triage in `../resources/render_troubleshooting.md` (ADR-011) |
| `_update_examples_readme.py`, its test and `conftest.py` | Nothing: the skill's examples gallery left with them, in favour of Slopstopper's published examples (ADR-011) |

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
| `bun.lock` | Committed lockfile; install with `--frozen-lockfile`. |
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

- **`lint` does NOT depend on `format`.** Mutating source as a side effect of
  a check target is a footgun. Users who want both run `make fix`.
- **`ci` uses the non-mutating variants.** `format-check`, not `format`;
  `lint`, not `lint-fix`.
- **Adding a new script:** add it to `TS_SCRIPTS` in the Makefile with a
  sibling `.test.ts`. The format, lint and test targets expand from that list.

## Tool Choices

| Concern | Tool |
|---------|------|
| Formatter | `biome format` (via `bunx --bun @biomejs/biome`) |
| Linter | `biome lint --error-on-warnings` |
| Typechecker | `tsc --noEmit` (strict in `tsconfig.json`) |
| Test runner | `bun test` |
| Coverage | `bun test --coverage`, gated by the Makefile |

**Why biome via `bunx --bun`?** Keeping biome out of `package.json`
`devDependencies` avoids polluting the skill's dependency graph. The `--bun`
flag forces bunx to run biome on Bun's runtime rather than Node.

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

1. **`export`**: core functions are exported so tests can import them
   without executing `main()`.
2. **`if (import.meta.main)`**: guards the CLI bootstrap so the module is
   importable without side effects.

### Tests via `bun:test`

Test real code with real inputs: temp directories under the repository's
`tmp/`, real theme.css fixtures, and the real CLI. Never use mocks.

### Coverage Requirement

**Minimum 90% coverage**, measured on the "All files" row of `bun test
--coverage` by the `test-cov` recipe, for functions and lines both. There is
no per-line exclusion: the `if (import.meta.main)` bootstrap counts against the
total, which is why it stays short and uses `try`/`catch` rather than
`.then`/`.catch` callbacks, which would count as functions coverage never sees.

## Debugging a Failing `make ci`

```bash
make -C skills/mermaidjs-diagrams/scripts format-check   # Biome formatting drift
make -C skills/mermaidjs-diagrams/scripts lint           # Biome lint rules
make -C skills/mermaidjs-diagrams/scripts typecheck      # tsc --noEmit
make -C skills/mermaidjs-diagrams/scripts test-cov       # bun test --coverage
```

Once you've fixed the root cause, **always re-run `make ci` end to end**.
Run from the repository root with `make -C`; never `cd` into this directory.

## Design Decisions (ADR)

### ADR-001 — The contrast gate is context-aware (github vs mkdocs-material)

**Status:** accepted; implementation superseded by ADR-004 (the behaviour lives on in the package).

**Context.** The original gate scored `fill × color` (text ≥4.5) and `fill × stroke`
(border ≥3), assuming the author controls the label text. That holds on GitHub/`mmdc`.
It is **false** under Material for MkDocs: the host theme forces the label text from a CSS
variable (dark in light mode, light in dark) and ignores `classDef color:`. A palette that
"passes" the old gate (opaque fill + `color:#fff`) goes unreadable when the reader flips to
the other theme — the exact bug the gate exists to prevent, sailing straight through it.

**Decision.** `mermaid_contrast.ts` gained `--profile auto|github|mkdocs-material`. The
`mkdocs-material` profile ignores `color:`, composites each (usually translucent) fill over
**both** theme backgrounds, and scores the host-forced text against the resulting box in
light **and** dark. `auto` detects the context by walking up for an ancestor `mkdocs.yml`.
`compositeOver()` (in `color_contrast.ts`, exposed on the CLI as `--over`) does the sRGB
"simple alpha over" math. Borders are **advisory** under mkdocs (a saturated stroke cannot
clear 3:1 against a faint fill in both themes; the category is also carried by the AAA label
+ tint, so the stroke is reinforcement, not a gating signal).

**Consequences.** The gate now matches the renderer. `DiagramContrastReport` carries a
`profile`; `ContrastPair` carries optional `theme` + `advisory`. `fail_count` (and the exit
code) exclude advisory pairs. The Material anchor colours are baked-in constants — if a
project re-themes its palette, those drift (read them off `--md-*` and update, or add a flag).

**Lens.** *When a host environment overrides a styling property your tool assumes the author
controls, don't keep auditing the authored value — detect the context and audit what the host
actually renders, in every state the host can render (here: both themes). A gate that checks
the wrong layer is worse than no gate: it grants false confidence.*

### ADR-002 — The renderer triages its own failures instead of bailing

**Status:** accepted (2026-08); superseded by ADR-011.

**Context.** `render_mermaid.sh` used to be a thin `mmdc` wrapper: any non-zero exit
surfaced as an undifferentiated "render failure." In a restricted macOS workspace that
produced three *different* failures in sequence — an `EPERM` on the shared npm cache, a
missing Puppeteer `chrome-headless-shell`, and a sandbox denial of Chromium's macOS port
registration (`bootstrap_check_in ... Permission denied (1100)`) — all of which read
identically to an agent. The observed consequences were the expensive ones: retrying an
unfixable launch, "fixing" a diagram that had already passed both gates, and reporting a
render as done when no PNG existed. A passing complexity/contrast gate says nothing about
whether a browser started.

**Decision.** The script owns the top of the triage ladder. It (a) resolves an
already-installed Chromium — Puppeteer cache, Playwright cache, system browsers — and only
sets `PUPPETEER_SKIP_DOWNLOAD` when it actually has one; (b) isolates the npm cache under
the task workspace; (c) classifies stderr into `NPM_CACHE_PERMISSION` / `BROWSER_MISSING` /
`SANDBOX_DENIED` / `NETWORK_UNREACHABLE` / `DIAGRAM_SYNTAX` / `UNKNOWN`; (d) applies each
mechanical remedy at most once and retries; (e) verifies every output as a decodable PNG
with non-zero IHDR dimensions; and (f) on genuine failure prints `class` + `evidence` +
`remedy` and points at `resources/render_troubleshooting.md`. `--doctor`, `--verify`, and
`--classify` expose the pieces for use outside a full render.

**Consequences.** Classification is now load-bearing, so it is tested
(`render_mermaid.test.ts`) against verbatim stderr fixtures from npm, Puppeteer, Chromium,
and Mermaid — the tests are where an upstream wording change surfaces. The render path
itself is not tested (it needs a browser; a silently-skipping test is worse than none).
Class order encodes precedence: the earliest-failing input wins, because a run that never
unpacked `mmdc` cannot also have a browser bug. The one exception is `SANDBOX_DENIED` before
`BROWSER_MISSING`: Puppeteer wraps a denied launch in its generic "Failed to launch the
browser process!" line, so the more specific sandbox signatures must be tested first.

**Lens.** *When a tool's failure has several independent causes and only one of them is the
user's input, an undifferentiated error teaches the agent to blame the input — the one thing
it can edit. Name the classes, prove which one fired, and make the remedy for each one
explicit. "It failed" is an invitation to damage working work.*

### ADR-003 — `erDiagram` fences are scored against Mermaid's row surfaces

**Status:** accepted (2026-09); implementation superseded by ADR-004 (the behaviour lives on in the package). Refines ADR-001; see jpeakai/skills#6.

**Context.** The `github` profile assumes the declared `fill` backs every label.
`erDiagram` breaks that: Mermaid applies a `classDef`/`style` fill to even attribute
rows only, and odd rows keep the theme's `attributeBackgroundColorOdd`, while the
declared `color:` lands on every row. An opaque `fill` + `color:` pairing therefore
loses half of every entity in one theme, and the gate passed it because it only scored
`fill × color`. The translucent recipe that does read in both themes failed, because no
stroke can clear 3:1 against a declared fill and a page at once.

**Decision.** `auditFile`/`auditContent` detect the fence keyword (`detectKeyword`,
shared with the complexity gate). Under `github`, an `erDiagram` goes to
`scoreDirectivesEr`, which scores against Mermaid's measured `default` and `dark` row
anchors: text (declared `color:`, else the theme label) against the odd row and against
the fill composited over the even row, both gating; stroke against both rows, advisory.
The theme label on the theme's own odd row is not scored, and a missing `color:` is not
blocking. `mkdocs-material` is unchanged.

**Consequences.** Pairs carry an optional `row`. The row anchors are baked-in
constants measured from mermaid-cli 11.x; a Mermaid theme change would drift them.

**Lens.** *ADR-001 again, one level down: the unit a gate scores must be the surface the
renderer actually paints behind the text, and a diagram type is allowed to paint it
differently.*

### ADR-004 — The diagram gates run from the published @jpeakai/mermaidjs-lint package

**Status:** accepted (2026-10); superseded by ADR-009 (the gate package) and ADR-011 (`render_mermaid.sh`). Supersedes the implementations behind ADR-001 and ADR-003.

**Context.** `mermaid_complexity.ts` and `mermaid_contrast.ts` were extracted into
`@jpeakai/mermaidjs-lint`, a published npm package with its own tests, rules
reference and plugin system. Keeping a second copy here meant two gates that
could disagree, and every fix landing twice.

**Decision.** `SKILL.md`, the resources, the evals and the repository's
`docs-ci` run `bunx @jpeakai/mermaidjs-lint` for every parse, complexity and
contrast check. The package guarantees that every label reads in light and
dark themes, every diagram parses with Mermaid's own parsers, visual complexity
is scored, and extra rules plug in. Two scripts stay for capabilities the
package lacks: `render_mermaid.sh` (PNG rendering and failure triage) and
`color_contrast.ts` (an ad-hoc colour-pair calculator with APCA and alpha
compositing). The two superseded scripts and their tests are marked deprecated
rather than deleted, because this project never deletes files.

**Consequences.** The gates need `bunx` or `npx` and registry access to
npmjs.org the first time they run. The mermaid, `@mermaid-js/parser` and
happy-dom dependencies in `package.json` now serve only the deprecated scripts
and can go when those are archived.

**Lens.** *When a gate has been extracted into a tested, published package,
point every caller at the package and stop maintaining the local copy; keep a
local script only for a capability the package does not have, and say which.*

### ADR-005 — Sequence-diagram contrast stays in mermaid_contrast.ts

**Status:** accepted (2026-10); superseded by ADR-006. Narrowed ADR-004 for `sequenceDiagram` fences.

**Context.** `sequenceDiagram` colours come from theme variables, not
`classDef`/`style` directives: YAML frontmatter or a JSON `init` directive sets
some, and Mermaid's theme calculation derives the rest (message and loop text,
arrows, lifelines, actor labels, notes, frames). `@jpeakai/mermaidjs-lint` does
not resolve those, so a sequence diagram whose message labels vanish on a dark
canvas passes it clean. `mermaid_contrast.ts` resolves them through Mermaid's
own engine, scores both light and dark canvases, and blocks on colours it
cannot audit.

**Decision.** `SKILL.md`, `resources/contrast_tooling.md` and the change
documents run `mermaid_contrast.ts` on any document that holds a
`sequenceDiagram`, in addition to the lint. Every other check stays with the
package. The script's node, edge and ER checks remain deprecated under ADR-004.
The Mermaid version is pinned exactly in `package.json`, and richdocs asserts its
viewer CDN uses the same version, because inherited sequence colours change
between Mermaid releases.

**Consequences.** `mermaid`, `@mermaid-js/parser`, happy-dom and `yaml` stay
live dependencies, and `mermaid_complexity.ts` keeps the exports the audit
imports. When the package gains sequence auditing, point `SKILL.md` at it and
deprecate the rest of this script.

**Lens.** *Retire a local gate one capability at a time: what the package does
moves to the package, and what it cannot yet do stays local and named.*

### ADR-006 — Sequence-diagram contrast moves to the package

**Status:** accepted (2026-10); superseded by ADR-009. Supersedes ADR-005. Its custom host page
workaround is superseded by ADR-007.

**Context.** `@jpeakai/mermaidjs-lint` 0.5.0 scores `sequenceDiagram` contrast
in light and dark under its existing contrast rules. It reads frontmatter and
`%%{init}%%` theme variables with Mermaid's own parser, resolves inherited
colours with Mermaid's theme engine at an exactly pinned Mermaid version, and
reports `themeCSS`, unmodelled themes and unreadable colours as
`contrast-directive-unauditable`. That was the one job ADR-005 kept
`mermaid_contrast.ts` for. Run side by side on the script's own sequence
regression fixtures, the two agree on every failing pair and every exit code,
with two differences. The script also blocked a lowercase `themeCss` key, which
Mermaid ignores, so the package is right to pass it. And the script took
`--background-light` and `--background-dark` for a host page other than
GitHub's; the package scores against `#ffffff` and `#0d1117` only.

**Decision.** `SKILL.md`, `resources/contrast_tooling.md` and the richdocs
change documents run the lint alone for sequence diagrams. `mermaid_contrast.ts`,
`mermaid_complexity.ts` and their tests leave the tree, since nothing imports or
instructs them. `mermaid`, `@mermaid-js/parser`, `yaml` and `happy-dom` leave
`package.json` with them. For a host page the package does not model, the docs
score the page-backed sequence variables against that page with
`color_contrast.ts`. Removing the two scripts' tests took the coverage floor's
aggregate down to `color_contrast.ts` alone, so that file gained tests rather
than the floor being lowered.

**Consequences.** The Mermaid version that sequence colours depend on is now
the package's pin, not this directory's, so richdocs compares its viewer's
Mermaid pin with the package's. A custom host page is a manual pair check
until the package takes page colours.

**Lens.** *ADR-005's lens, carried to its end: once the package covers the last
capability a local gate held, retire the gate whole, and write down what the
package still does differently so the gap is a known one.*

### ADR-007 — A host page is scored by the package's canvas flags

**Status:** accepted (2026-10); superseded by ADR-009. Supersedes the custom host page clause of ADR-006.

**Context.** ADR-006 left one known gap: the package scored page-backed colours
on GitHub's page only, while the retired script took `--background-light` and
`--background-dark`. So `SKILL.md` and `resources/contrast_tooling.md` told
agents to score each page-backed sequence variable against a branded page by
hand with `color_contrast.ts`. `@jpeakai/mermaidjs-lint` 0.6.0 takes
`--canvas-light` and `--canvas-dark` under the `github` profile. It scores
translucent fills, edge label boxes and every page-backed sequence pair on that
canvas, and refuses a canvas for a file it scores under `mkdocs-material`.

**Decision.** `SKILL.md` and `resources/contrast_tooling.md` tell agents to pass
the host's page colours as the canvas flags, and drop the manual pair check for
page-backed sequence colours. `color_contrast.ts` stays, for ad-hoc pairs the
lint does not read, such as colours sampled from a screenshot.

**Consequences.** A branded host page is gated in the same run as every other
check, with the same exit codes. The calculator no longer has a mandated use
in the sequence workflow.

**Lens.** *When the package closes a gap a doc wrote down, the workaround goes
in the same change, and the record names which clause it replaces.*

### ADR-008 — A design profile is read first; the palettes are the fallback

**Status:** accepted (2026-10); its `render_mermaid.sh` clause superseded by ADR-011.

**Context.** The `design-profiles` skill curates one brand into a shared
`.design-profiles/<name>/design-tokens.json`, a DTCG 2025.10 resolver document
whose `surface.mermaid` group already sets every `themeVariables` key in light and
dark. This skill's colours were prose palettes and `mmdc`'s stock themes.

**Decision.** `design_profile.ts` ports the design-profiles resolver and reader,
since a skill never imports another skill's code. `render_mermaid.sh` asks it for
one `mmdc` config per mode, from `--design-profile NAME` or `.default-profile`,
and renders on the `base` theme with it. The lint package is published and
unchanged, so `design_profile.ts lint-flags` prints its canvas flags from the
profile's Mermaid background; the lint's `--profile` keeps meaning the host. With
no profile, everything runs as before. `color_theming.md` gains §0, and the hue
families become ordered slots (DT-CAT-1).

**Consequences.** Rendering with a profile needs `bun`. A profile that was asked
for and resolves nowhere stops the run before a browser starts, which is the only
part of the profile path `render_mermaid.test.ts` can exercise without a browser.
The repository tests hold the port to the Python resolver's answers on the same
profile.

**Lens.** *Read a shared artifact through a local copy of its reader, and keep
the meaning of every existing flag; add a command rather than overload one.*

### ADR-009: one source audit uses Slopstopper

**Status:** accepted; supersedes ADR-004 (with ADR-011), ADR-006 and ADR-007.

**Decision.** Use `bunx @jpeakai/remark-lint-slopstopper` for authored Markdown, prose and Mermaid policies.
Its standalone CLI loads both custom policy groups; the package root is only the recommended remark preset.
Custom canvases use generated native remark configuration, not retired host-profile or canvas CLI flags.
Pin the local dependency for configuration and rendering-version checks.
Retain the explicit pair calculator and visual verification for borders and host-overridden labels, which Slopstopper 0.1.2 does not certify.
The CLI fixes verified prose only and accepts Markdown inputs; diagrams remain source edits.

**Lens.** Verify replacement CLI contracts and audit coverage rather than translating unsupported flags by name.

### ADR-010: profile-driven colors with a compiled OsakaNights fallback

**Status:** accepted; supersedes ADR-008's prose-palette fallback; extended by ADR-012.

**Decision.** Delegate curation to design-profiles where available and consume its baked categorical roots and five-shade families.
Without a selected or default profile, read local `resources/themes/osakanights/themes.css` and matching DTCG tokens.
Root `make profile-themes` compiles the fallback with the producer's actual CLI.
Keep the skill self-contained at runtime and verify compiled copies against fresh producer output.
Preserve category identity across views; resolve values before emitting Mermaid styles.
Use renderer-supported compound, entity-row and sequence-group mechanisms, inspect both modes and keep verification images local.
Publish native Mermaid source rather than image replacements.

**Lens.** A shared producer owns palette values; consumers own semantic assignments and renderer verification.


### ADR-011: rendering, the examples gallery and the evals leave the skill

**Status:** accepted (2026-12-03); supersedes ADR-002 and the `render_mermaid.sh` clause of ADR-008.

**Context.** Slopstopper now carries every diagram gate and a published examples harness: each Mermaid family has an original and a repaired comparison, measured in both themes.
The skill still kept `render_mermaid.sh`, a local `resources/examples/` gallery with its README generator, an unused Iconify catalogue, and a pytest-xharness eval suite that is being rewritten elsewhere.
Rendering itself is `mmdc`; the wrapper's value was triage and verification, both of which `resources/render_troubleshooting.md` already documents step by step.

**Decision.** `render_mermaid.sh`, its test, `_update_examples_readme.py`, its test, `conftest.py`, `resources/examples/`, `resources/iconify/` and `evals/` are archived out of the skill.
`SKILL.md` and `resources/pattern_render_markdown.md` render with `mmdc` directly and theme it with `design_profile.ts mermaid-config`, one config per mode.
The triage ladder and artifact verification stay as written procedure in `resources/render_troubleshooting.md`.
Examples are Slopstopper's, described generically and never by a local path.
The scripts directory is TypeScript only.

**Consequences.** Classification is no longer tested here, so an upstream stderr wording change surfaces only when an agent reads the triage table.
A render with a profile is three commands rather than one flag.
The coverage floor now spans `design_profile.ts` and `color_contrast.ts`.

**Lens.** *When a published package grows the capability a local helper existed for, keep the procedure the helper encoded and drop the helper.*

### ADR-012: bundled themes resolve by name after every store tier

**Status:** accepted (2026-12-03); extends ADR-010.

**Context.** Root `make profile-themes` now copies two producer builds into `resources/themes/`: osakanights, the fallback, and v2ai.
The five-tier cascade looks only in the shared store and the skill's `resources/profile/` tiers, so `--design-profile v2ai` failed unless a user had built v2ai into a store.

**Decision.** `resolveProfile` tries `resources/themes/<name>/theme.css` after tiers 1 to 4 and before failing.
A store profile of the same name still wins, and no name with no default still selects the compiled OsakaNights.
`tests/test_design_profile_copies.py` holds both bundled files byte-identical to fresh producer output and the directory to exactly those two names.

**Consequences.** The bundled themes need no store and no producer at runtime.
The lookup order differs from the canonical resolver only after its tiers have all missed, which is the consumer's own fallback territory.

**Lens.** *A theme the skill ships must be reachable by its name; otherwise shipping it is dead weight.*

## Related

- `../SKILL.md`: public-facing skill surface (what this skill does).
- `../resources/render_troubleshooting.md`: the render triage procedure ADR-011 keeps.
- `../README.md`: human overview with the workflow diagrams.
