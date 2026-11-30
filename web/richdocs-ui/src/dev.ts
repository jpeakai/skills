// Dev-server entry only; the production build never includes it. It stands in
// for md2html.py: the #rd-config block and the inline-mode globals, then the
// real viewer entry.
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
