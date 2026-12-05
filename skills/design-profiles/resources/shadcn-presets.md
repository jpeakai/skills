# A profile from a shadcn/ui preset

A preset code encodes a complete shadcn/ui design (DT-006).
`init --preset` resolves it once and writes the resolved values as a seed.css, so every later build is offline.
The adapter uses the public [shadcn APIs](https://ui.shadcn.com/docs/registry/api-reference#shadcnpreset); the import subpath is `shadcn/preset`, singular.

## Import a preset

Run from the repository root; installed skills use their own path in place of `skills/design-profiles`:

```bash
bun install --cwd skills/design-profiles/scripts --frozen-lockfile
node skills/design-profiles/scripts/profiles.ts init demo --preset b5cR4pgAc
node skills/design-profiles/scripts/profiles.ts build demo
```

Only `init --preset` needs the network and the shadcn package.
`build` reads the seed.css alone.

## What the seed states

The short code identifies option indexes, not CSS values or font files.
`shadcn/preset` decodes it; `shadcn/registry` resolves the theme and font registry items without installing components.
Framework, component base, RTL and monorepo settings are outside the preset code.

- **Every registry variable, verbatim, as a stated value.**
  Colours keep their `oklch()` text and alpha, such as `oklch(1 0 0 / 10%)`.
- **`:root` holds the light values; `.dark` holds what differs at night,** plus `--primary`, which is always restated so curation keeps the preset's dark fill.
- **`--radius`** is the registry radius.
- **The three font variables** come from the registry's font metadata.
  An inherited heading uses the body family.
  A preset with no mono font uses the system stack.
- **`@import`** loads each font's Fontsource stylesheet from a CDN.
  Font files stay remote; bundle them separately for offline viewing.

The seed's header comment records the code and its decoded options.
Edit the seed like any other: every stated value stays verbatim, and anything the preset lacks is derived (DT-004, DT-005).
The extensions shadcn lacks, such as `--link`, are always derived from the stated fill and grounds.

## The preset's chart ramp stays in shadcn

The preset's `--chart-1` to `--chart-5` stay as stated, and only shadcn/ui components read them (DT-027).
The Golden Walk still starts from the preset's `--primary`, so the ten roots and their shades are brand-led, like any other seed (DT-014, DT-015).
`build` reports colour-vision separation as information (DT-008).

| Output | Variables |
|---|---|
| Ten categorical roots | `--categorical-01` to `--categorical-10` |
| Ten five-shade ramps | `--palette-01-1` to `--palette-10-5` |
| shadcn's chart ramp | `--chart-1` to `--chart-5`, stated by the preset and read only by shadcn/ui |
| A container's ramp | `data-chart-palette="03"` points `--chart-1` to `-5` at `--palette-03-1` to `-5` |

Use categorical roots for unordered groups and a root's shades for members, tones or bands within one category (DT-016).
