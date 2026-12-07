// The theme's palette ramps, read from the page's own CSS variables.
//
// A theme.css built by design-profiles writes, per mode, each categorical hue
// as `--categorical-NN` and its tonal ramp as `--palette-NN-J`, J = 1 being the
// categorical colour itself. Canvases cannot read variables, so this resolves
// them to hex for the current brand and mode.

import { hexOf } from "@/theme/css-tokens";

const pad = (n: number) => String(n).padStart(2, "0");

/** The `--palette-NN-J` names for `families` hues and `shades` steps each. */
export function rampNames(families: number, shades: number): string[][] {
  return Array.from({ length: families }, (_, f) =>
    Array.from({ length: shades }, (_, j) => `--palette-${pad(f + 1)}-${j + 1}`),
  );
}

/**
 * The ramps as hex, or null when the theme sets none of them: an older theme
 * without design-profiles ramps, whose section then says so.
 */
export function readRamps(
  families: number,
  shades: number,
  read: (name: string) => string = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
  toHex: (colour: string) => string = hexOf,
): string[][] | null {
  const names = rampNames(families, shades);
  const raw = names.map((row) => row.map((name) => ({ name, value: read(name) })));
  if (raw.every((row) => row.every((cell) => !cell.value))) return null;
  return raw.map((row) =>
    row.map(({ name, value }) => {
      if (!value) throw new Error(`showcase: the theme sets ${name} but not every palette shade`);
      return toHex(value);
    }),
  );
}
