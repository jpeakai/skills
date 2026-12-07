// The skill's shipped built-in themes, put on the test page the way the
// generators put them there. Tests read them in place, so they never drift.
import { readFileSync } from "node:fs";

const THEMES = new URL("../../../../skills/richdocs/resources/themes/", import.meta.url);

export const BUILT_IN = ["osakanights", "v2ai", "freshgreens", "locomotif", "fernline"] as const;

/**
 * A built-in theme.css without its web-font @import: tests load no fonts, and
 * happy-dom drops the rule that follows an @import, which here is :root.
 */
export function themeCss(name: string): string {
  return readFileSync(new URL(`${name}/theme.css`, THEMES), "utf-8").replace(/^@import .*$/gm, "");
}

/** As md2html.page_css: the page flips data-theme, theme.css uses .dark. */
export function pageCss(css: string): string {
  return css.replace(/^\.dark\s*\{/m, ":root[data-theme=dark] {");
}

/**
 * As showcase.scope_css: every rule confined to one brand, a root selector
 * merged into the scope and `.dark` becoming its dark mode.
 */
export function scopedCss(css: string, brand: string): string {
  const prefix = `:root[data-brand="${brand}"]`;
  const scope = (selector: string) => {
    if (selector === ".dark") return `${prefix}[data-theme=dark]`;
    if (selector.startsWith(":root")) return prefix + selector.slice(":root".length);
    return `${prefix} ${selector}`;
  };
  return css.replace(/\/\*[\s\S]*?\*\//g, "").replace(
    /([^{}]+)\{/g,
    (_m, selectors: string) =>
      `${selectors
        .split(",")
        .map((s) => scope(s.trim()))
        .join(", ")} {`,
  );
}

/** Add a stylesheet to the page; the returned function removes it. */
export function addStyle(css: string): () => void {
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  return () => style.remove();
}
