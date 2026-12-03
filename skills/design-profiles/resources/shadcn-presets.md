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

## Ten palettes from the preset's chart ramp

A mode that states all of `--chart-1` to `--chart-5` seeds the Golden Walk from its own ramp instead of from `--primary`.
For each mode, with `chart-1` at `(L₀, C₀, h₀)` and the golden angle `g = 360 / φ²`:

```text
root i:        (L₀, C₀, h₀ + i × g)                 for i = 0 … 9
offset j:      ΔLⱼ = Lⱼ − L₀,  ΔCⱼ = Cⱼ − C₀,  Δhⱼ = shortest signed angle from h₀ to hⱼ
shade j of i:  (L₀ + ΔLⱼ,  max(0, C₀ + ΔCⱼ),  h₀ + i × g + Δhⱼ)
```

Each colour is fitted to sRGB by reducing chroma only (DT-009).
These absolute offsets replace the ratio recipe one-colour seeds use (DT-015).
The preset's own `--chart-1` to `--chart-5` stay as stated; `--palette-01-1` to `-5` are the walk's fitted versions of them.
An achromatic ramp stays achromatic; a hue rotation cannot create chroma from grey.
Hue separation is not a contrast or colour-vision guarantee; `build` reports colour-vision separation as information (DT-008).

| Output | Variables |
|---|---|
| Ten categorical roots | `--categorical-01` to `--categorical-10` |
| Ten five-shade ramps | `--palette-01-1` to `--palette-10-5` |
| shadcn's chart ramp | `--chart-1` to `--chart-5`, stated by the preset |
| A container's ramp | `data-chart-palette="03"` points `--chart-1` to `-5` at `--palette-03-1` to `-5` |

Use categorical roots for unordered groups and a root's shades for members, tones or bands within one category (DT-016).
