import { useMemo } from "react";

/**
 * A value rebuilt whenever the brand or mode changes, named by `themeKey`.
 * Builders read the live theme, its CSS variables or the store, which React
 * cannot see as a dependency, and a new object is what tells a CanvasBlock to
 * redraw. So the key, not the builder's closure, decides when to rebuild.
 */
export function useThemed<T>(build: () => T, themeKey: string): T {
  // biome-ignore lint/correctness/useExhaustiveDependencies: themeKey stands for the live theme the builder reads; the builder is a fresh closure every render by design
  return useMemo(build, [themeKey]);
}
