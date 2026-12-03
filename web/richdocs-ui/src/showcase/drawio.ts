// A draw.io file carries hex, not CSS variables. showcase.py writes each
// themed colour in the embedded mxfile as an `rd:` reference; a download
// resolves them to the current brand and mode, so the .drawio file opens in
// diagrams.net wearing the palette the page shows.

import { mixHex } from "@/components/viz/rich-cytoscape/palette";

/** A CSS variable name, without its leading dashes, to its hex value. */
export type Resolve = (name: string) => string;

const REF = /rd:(cat-(\d+)-wash|cat-\d+|foreground|edge)/g;

/** Every `rd:` reference in `text` as hex: a `-wash` is 16% of its slot over the background. */
export function resolveDrawio(text: string, resolve: Resolve): string {
  return text.replace(REF, (_match, key: string, washSlot: string | undefined) => {
    if (washSlot) return mixHex(resolve(`cat-${washSlot}`), resolve("background"), 0.84);
    return resolve(key === "edge" ? "sc-edge" : key);
  });
}
