// A complete CanvasTheme for renderer tests, with distinct colours per role.
import type { CanvasTheme } from "@/components/viz/rich-canvas/rich-canvas";

export const TEST_THEME: CanvasTheme = {
  mode: "light",
  fontSans: "Inter",
  fontMono: "JetBrains Mono",
  paper: "#fefefe",
  plot: "#fafafa",
  text: "#111111",
  grid: "#dddddd",
  ink: "#777777",
  warning: "#ebb25f",
  series: ["#aa0000", "#00aa00", "#0000aa"],
};
