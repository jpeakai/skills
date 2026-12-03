// The chrome half of a theme as the canvases see it. The page's theme.css sets
// the shadcn variables (richdocs ADR-042); css-tokens.ts reads them back into
// this shape for the canvas mappings in canvas.ts. Nothing writes CSS from it.

export type Mode = "light" | "dark";

export interface ModeTokens {
  background: string;
  foreground: string;
  card: string;
  mutedForeground: string;
  primary: string;
  primaryForeground?: string;
  link?: string;
  border: string;
  radius?: string;
  /** Radius of pill-shaped controls: buttons, tags and segmented toggles. */
  pill?: string;
  muted?: string;
}

export interface Brandpack {
  fonts: { sans: string; mono: string; heading?: string };
  themes: Record<Mode, ModeTokens>;
}
