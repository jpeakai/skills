// Dev-server entry only; the production build never includes it. It stands in
// for md2html.py: the #rd-config block, the inline-mode globals, and the
// classic block renderers evaluated as global scripts, then the real viewer entry.
import cytoscapeJs from "../../../skills/richdocs/assets/viewer-cytoscape.js?raw";
import deckglJs from "../../../skills/richdocs/assets/viewer-deckgl.js?raw";
import tokens from "../../../skills/richdocs/assets/design-tokens.json";

const SAMPLE = `# richdocs dev page

A paragraph with a [link](#flow), \`inline code\` and **bold** text.

## Lists

- one
- two

## Flow

\`\`\`mermaid
flowchart LR
    A["Source"] --> B["Render"] --> C["Page"]
\`\`\`

## Table

| Name | Value |
|------|-------|
| a    | 1     |
`;

for (const js of [cytoscapeJs, deckglJs]) {
  const script = document.createElement("script");
  script.textContent = js;
  document.body.appendChild(script);
}

const config = document.createElement("script");
config.type = "application/json";
config.id = "rd-config";
config.textContent = JSON.stringify({
  buildId: "dev",
  source: "dev.md",
  title: "richdocs dev",
  cdn: {},
  fallbackTokens: tokens,
});
document.body.appendChild(config);
window.__DOC_MD__ = SAMPLE;
window.__DOC_TOKENS__ = tokens as unknown as NonNullable<Window["__DOC_TOKENS__"]>;

await import("./viewer/main");
