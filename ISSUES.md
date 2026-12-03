# Issues: design-profiles reset

Working list for PR #25. Work top to bottom: each group unblocks the next.
Status: `open`, `decided`, `done`. Record the decision on the item, then act.

## A. Design decisions (records change)

### A1. DT-018: per-item colour cycles do not run on `base`

- **Status:** deferred to G1 (last, with the mermaidjs skill testing against slopstopper)

### A2. DT-005 vs DT-010: a stated `--background` does not move its neighbours

- **Status:** decided 2026-12-03: option A, solve each surface to a separation ratio. Done: DT-010 rewritten and Accepted, DT-011/DT-012 figures updated, `exact-brands.json` regenerated (91 values), gate 67 pass.
- **Settled without asking:** DT-005 (accepted, unconditional) makes neighbours follow the page. Tint and "muted lighter in dark" follow shadcn v4 and Material 3, which agree.
- **Your reasoning:** A is the best option: it solves for a target separation ratio and follows the conventions shadcn/ui already uses to generate reasonable defaults.
- **Lens:** given that a stated page can sit anywhere from white to pure black, we prefer surfaces solved to shadcn/ui's separation ratios from the page, over fixed lightness offsets (OKLCH or toe-corrected), because a ratio stays visible next to black and matches shadcn's own defaults. This holds unless a brand states its own neutrals.
- **Cascade (by the lens):** `selected`, `secondary` and `accent` also step to ratios (the ratios today's offsets give on the default page), because following the page put them at `#020100` on v2ai's black page.
- **Comparison page:** https://claude.ai/code/artifact/06e9107a-78b1-42cf-9cc1-92126e274913

### A3. DT-014: categorical roots are not contrast-solved

- **Status:** decided 2026-12-02: keep the fill's lightness (option C). Code unchanged; DT-014 updated.
- **Your reasoning:** 3:1 is a text-readability concern, and the question's premise was wrong. Roots are chart fills, or 16% washes over a white or black page in compound nodes. The text and arrows on top are what need contrast. C is also the best choice perceptually.
- **Lens:** given that categorical colours are fills under text and lines, we prefer contrast measured on what is drawn over them, over solving the fills against the page. This holds unless a root is used as a bare line or mark with no label.
- **Comparison page:** https://claude.ai/code/artifact/94010f01-646c-4d7b-8160-9d8c0bc958a0

### A5. Check contrast on what is drawn over roots (from A3)

- **Status:** open
- **Evidence:** `TEXT_CHECKS` in `skills/design-profiles/scripts/profiles.ts` checks text on the page grounds, `primary`, `primary-subtle`, `secondary` and `accent` only. Nothing checks:
  - the text colour on each solid root (`cScaleLabel`, `stencil-NN-fontColor`, both from `best_text`);
  - `foreground` on each root's 16% wash (`fillType`, `bkgColorArray`);
  - arrows (Mermaid `lineColor`) over washes.
- **Status:** decided 2026-12-02: these are lint rules in slopstopper, not build checks. Moved to E3.
- **Lens:** given that a diagram's own text, arrows and fills decide what is readable, we prefer checking them where the diagram is linted, over checking colours in the profile build.

### A4. Defaults that were poor in hindsight

- **Status:** closed 2026-12-03. A3 was the example.
- **Standing rule:** treat every default and its premise with scepticism while records are re-argued. Check that a target fits the colour's real use (text, fill, line, wash) before solving for it.

## B. Records missing for values in code

Each value is kept as built. Each needs a record (new or folded into an existing one).

### B1. shadcn `accent` = selected + 0.05 lightness

- **Status:** tracked in jpeakai/skills#63

### B2. Plotly ramp limits

- **Status:** tracked in jpeakai/skills#63

### B3. Status-colour search start (lightness 0.6)

- **Status:** tracked in jpeakai/skills#63

### B4. `--primary-border`

- **Status:** tracked in jpeakai/skills#63
- **Evidence:** new variable; differs from `ring` in dark mode. Also needs its GLOSSARY entry checked.

### B5. DT-006 ramp rule trigger

- **Status:** tracked in jpeakai/skills#63
- **Evidence:** the preset chart ramp rule applies whenever all five `chart-N` are stated, preset or not. Confirm that is intended and say so in DT-006.

### B6. `--border` is now translucent

- **Status:** tracked in jpeakai/skills#63
- **Evidence:** DT-011 says translucent; the old build made it opaque. Confirm the visual change on osakanights and v2ai.

## C. Consumers read theme.css (the build is broken until done)

### C1. richdocs reads theme.css (RD-010)

- **Status:** done 2026-12-03. `profile_resolver.py` is a port of `profile_resolver.ts`; md2html inlines one theme.css per page (`.dark` becomes `data-theme=dark`) and the viewer reads chrome and canvases from it; brandpack, `--tokens` and `<stem>.tokens.json` retired (richdocs RD-010). `themecheck.py` now gates theme.css text pairings only.
- **Scope:** `skills/richdocs/scripts/md2html.py` and `skills/richdocs/scripts/profile_resolver.py` port to `read_theme`; the brandpack mapping for profiles goes.

### C2. richdocs stops naming `seed_css.mjs`

- **Status:** done 2026-12-03 (`showcase.py`, `md2html.py`, `css-tokens.ts`). The vendored mermaidjs copy still names `.mjs`; that is C7.
- **Scope:** `skills/richdocs/scripts/showcase.py`, `web/richdocs-ui/src/theme/css-tokens.ts`.

### C3. mermaidjs-diagrams reads theme.css

- **Status:** done 2026-12-02. Reads theme.css; fallback `resources/themes/osakanights/theme.css`; gate 103 pass; hex matches the producer on 6,012 colours; light and dark renders verified. Pins `base` until G1.
- **Scope:** `skills/mermaidjs-diagrams/scripts/design_profile.ts`.

### C4. Root Makefile `profile-themes`

- **Status:** done 2026-12-03. Builds osakanights, v2ai, freshgreens, locomotif and fernline; copies each to `skills/richdocs/resources/themes/<name>/theme.css` (the old `themes.css` misspelling is gone) and osakanights to mermaidjs-diagrams.
- **Scope:** build osakanights theme.css with `node skills/design-profiles/scripts/seed_css.ts`; stop copying `design-tokens.json`.

### C5. `tests/test_design_profile_copies.py`

- **Status:** done 2026-12-03 except the vendored copy (C7). 21 pass: richdocs themes equal the producer build, the Python reader equals the canonical reader on every theme, both modes, resolved and raw.

### C6. Rebuild the prebuilt themes

- **Status:** done 2026-12-03. Old design-tokens.json themes archived to `tmp/_archived/richdocs-dtcg-themes/`; the dropped fourth scraped brand is archived under `tmp/_archived/`; its design-profiles seed followed it (design-profiles DT-021, richdocs RD-016).

### C7. Refresh the vendored mermaidjs-diagrams copy in richdocs

- **Status:** done 2026-12-03. Re-vendored wholesale per richdocs RD-003 after the mermaidjs-diagrams prune; the previous copy is archived in `tmp/_archived/richdocs-vendor-mermaid-previous/`. Its tests pass at 97.9% line coverage.

## D. Documentation and records cleanup

### D1. richdocs ADR reset

- **Status:** done 2026-12-03. Records are `RD-NNN-slug.md` in `skills/richdocs/docs/adrs/`; the index maps every old ADR id to its RD record or marks it retired. Old files archived in `tmp/_archived/richdocs-adr-reset/`.
- **Scope:** rewrite as a clean current-design set, renumbered; drop old DT citations; fix ADR-026, 027, 030; fold ADR-041 in.

### D2. mermaidjs-diagrams decision log cleanup

- **Status:** done 2026-12-03, uncommitted. ADR-001 to ADR-012 consolidated into MJ-001 to MJ-007 in `skills/mermaidjs-diagrams/docs/adrs/`, whose index maps the old ids; richdocs vendor refreshed.
- **Scope:** `skills/mermaidjs-diagrams/scripts/AGENTS.md`, same treatment as D1.

### D3. Stale GLOSSARY entries

- **Status:** done 2026-12-03: Design Profile and Prebuilt Theme rewritten for seed.css to theme.css; Shadcn Surface removed (no longer a term in use)
- **Scope:** Design Profile, Prebuilt Theme, Shadcn Surface.

### D4. Showcase drops its seed.json column

- **Status:** done 2026-12-03: no seed.json variants remain; the brand switch labels a profile variant "profile"

### D5. IDE diagnostics on `profiles.ts` and `seed_css.ts`

- **Status:** open, low
- **Evidence:** the gate's `tsc` passes; likely the IDE uses another tsconfig. Confirm and fix the editor config.

## E. Upstream: remark-lint-slopstopper

### E1. Published 0.2.2 depends on Mermaid 11.17.2

- **Status:** resolved by 0.3.0, which targets Mermaid 12 and later. Skills never pin the version.
- **Where:** `~/jpai/jpai-library/remark-lint-stopslop`

### E2. CLI ignores `--config` options

- **Status:** filed as jpeakai/remark-lint-slopstopper#88 (reproduced on 0.3.0: the configured plugin runs beside the built-in one)
- **Evidence:** the bundled plugin copy does not merge config options (contrast `canvas` / `viewer`).

### E3. Lint rules for what is drawn over categorical colours (from A5)

- **Status:** filed as jpeakai/remark-lint-slopstopper#89
- **Scope:** text on a solid categorical fill, text on a 16% wash over the page, and arrows over washes, in both modes. Each takes the colours from the profile's `lint-config`.

## F. Garbage collection (last)

### F1. Delete `_superseded/` folders and `tmp/_archived/` reset archives

- **Status:** `_superseded/` folders done, 2026-12-03 (richdocs ADR-016, 025, 026, 027 removed; index rows keep ids and permalinks). `tmp/_archived/` is untracked, so clear it locally.

### F2. Commit and push

- **Status:** open, when you ask

## G. Deferred

### G1 (was A1). Which Mermaid 12 theme a profile paints on

- **Status:** deferred, 2026-12-02, tracked in jpeakai/skills#64. Provisional: keep `base`.
- **Revisit when:** testing the mermaidjs-diagrams skill against slopstopper (`~/jpai/jpai-library/remark-lint-stopslop/examples/diagrams/` and its eval scripts).
- **Decision to make:** choose which Mermaid 12 theme a profile's `--mermaid-theme` pins. It must carry the ten categorical roots across groups (subgraphs, classes, composite states, lanes), every colour must come from the profile with nothing derived by Mermaid, and colours stay hex.
- **Why it matters:**
  - **Blocked work:** DT-018's text and the Mermaid block in `skills/design-profiles/scripts/profiles.ts`.
  - **The colour array:** `--mermaid-borderColorArray` and its siblings are built but do nothing on `base`.
  - **The key fixture:** `testdata/mermaid-12.4.1-base-keys.json` has only `base`'s keys.
  - **Outside this decision:** A3 (whether roots are contrast-solved), look `neo`, layout `elk`.
- **Already settled:**
  - **Checked:** DT-016, DT-017, DT-018 and the design-profiles AGENTS.md gotchas.
  - **DT-016:** colouring groups is central.
  - **DT-017:** every library variable is set by the profile.
  - **DT-018:** picked `base`, leaving whether `base` can carry the group colours "to be confirmed". The 12.4.1 source shows only `redux-color` and `redux-dark-color` apply per-group colours. The records contradict each other.
- **Reversibility:** high. It touches one builder block, one record and one consumer; the seed format doesn't change.
- **Real data:** `tmp/decide-a1/osakanights.css` has 606 Mermaid variables.

  ```css
  --mermaid-borderColorArray: #c3affd,#e9b26a,#58d1e5,#f2a0cb,#adca7b,#9bbeff,#fba587,#63d5bd,#703a86,#675300,#c3affd,#e9b26a;
  --mermaid-theme: base;  --mermaid-look: neo;  --mermaid-layout: elk;
  ```

- **Option A (Recommended): use `redux-color` / `redux-dark-color` with every variable set by the profile.**
  - **Pros:** subgraphs, classes, states and lanes take the brand's ten roots, as DT-016 intends.
  - **Cons:** relies on Mermaid applying overrides on a redux theme; the redux keys must be added to the fixture.
- **Option B: stay on `base` with no per-group colour.**
  - **Pros:** `base` is the one theme documented as fully settable.
  - **Cons:** every group in flowchart, class and state diagrams shares one colour, which breaks DT-016.
- **Recommendation:** A. Colouring groups is why the Golden Walk exists, and only the redux themes do it.
- **Spike when revisited:** render a three-subgraph flowchart under `redux-color` with osakanights' full overrides, and list every colour that doesn't come from the profile (30 minutes).
