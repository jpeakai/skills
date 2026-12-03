// Dev-server entry only; the production build never includes it. It stands in
// for md2html.py: the default theme.css, the #rd-config block and the inline-mode
// markdown global, then the real viewer entry.
import themeCss from "../../../skills/richdocs/resources/themes/osakanights/theme.css?raw";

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

// As md2html.page_css: the viewer flips data-theme, theme.css uses .dark.
const theme = document.createElement("style");
theme.textContent = themeCss.replace(/^\.dark\s*\{/m, ":root[data-theme=dark] {");
document.head.appendChild(theme);

const config = document.createElement("script");
config.type = "application/json";
config.id = "rd-config";
config.textContent = JSON.stringify({ buildId: "dev", source: "dev.md", title: "richdocs dev", cdn: {} });
document.body.appendChild(config);
window.__DOC_MD__ = SAMPLE;

await import("./viewer/main");
