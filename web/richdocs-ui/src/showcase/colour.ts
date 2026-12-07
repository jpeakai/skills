// Colour helpers for the showcase's swatches and scales. Pure, so bun tests
// cover them without a DOM.

import type { Diverging } from "@/theme/canvas";
import { defined } from "@/lib/defined";

export function hexRgb(hex: string): [number, number, number] {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`showcase: expected #rrggbb, got ${hex}`);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

/** Swatch text that stays readable on its own fill. */
export function inkOn(hex: string): "#000000" | "#ffffff" {
  const [r, g, b] = hexRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 150 ? "#ffffff" : "#000000";
}

/**
 * Deuteranopia through the Machado-2009 matrix, the same maths
 * design-profiles uses for its colour-vision report.
 */
export function deuteranopia(hex: string): string {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const gam = (c: number) => {
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(Math.max(0, Math.min(1, v)) * 255)
      .toString(16)
      .padStart(2, "0");
  };
  const [r, g, b] = hexRgb(hex).map(lin) as [number, number, number];
  return (
    "#" +
    gam(0.367322 * r + 0.860646 * g - 0.227968 * b) +
    gam(0.280085 * r + 0.672501 * g + 0.047413 * b) +
    gam(-0.01182 * r + 0.04294 * g + 0.968881 * b)
  );
}

/** A diverging scale from its good pole, through zero, to its bad pole. */
export function divergingSteps(d: Diverging): string[] {
  return [...d.good].reverse().concat([d.zero], d.bad);
}

/** The step a signed change wears; sign and arrow carry the meaning, colour reinforces. */
export function divergingPick(d: Diverging, value: number): string {
  const step = (side: string[], i: number) => defined(side[i], `diverging step ${i + 1}`);
  if (value > 20) return step(d.bad, 2);
  if (value > 8) return step(d.bad, 1);
  if (value > 2) return step(d.bad, 0);
  if (value < -8) return step(d.good, 2);
  if (value < -2) return step(d.good, 1);
  return d.zero;
}

/** The family name a CSS font stack starts with. */
export function firstFamily(stack: string | undefined): string {
  const [first = ""] = (stack ?? "").split(",");
  return first.replace(/['"]/g, "").trim();
}

/** A #rrggbbaa colour flattened onto an opaque #rrggbb ground, as the browser paints it. */
export function composite(hex: string, ground: string): string {
  if (!/^#[0-9a-f]{8}$/i.test(hex)) throw new Error(`showcase: expected #rrggbbaa, got ${hex}`);
  const a = parseInt(hex.slice(7, 9), 16) / 255;
  const top = hexRgb(hex.slice(0, 7));
  const bottom = hexRgb(ground.slice(0, 7));
  const channel = (c: number, under: number) =>
    Math.round(c * a + under * (1 - a))
      .toString(16)
      .padStart(2, "0");
  return `#${channel(top[0], bottom[0])}${channel(top[1], bottom[1])}${channel(top[2], bottom[2])}`;
}
