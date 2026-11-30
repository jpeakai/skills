// Mermaid blocks. Rendered SVG cannot be re-themed in place, so every render
// re-initializes Mermaid for the theme and renders again from source.

import type { CanvasRenderer, CanvasTheme } from './rich-canvas';

/** The Mermaid configuration this renderer sets. */
export interface MermaidRenderConfig {
  startOnLoad: false;
  theme: 'base' | 'dark' | 'default';
  themeVariables: Record<string, unknown>;
  fontFamily: string;
  securityLevel: 'strict' | 'loose' | 'antiscript' | 'sandbox';
}

/** The part of the Mermaid API this renderer uses, such as the `mermaid` default export. */
export interface MermaidLike {
  initialize(config: MermaidRenderConfig): void;
  render(id: string, text: string): Promise<{ svg: string }>;
}

export interface MermaidRendererOptions {
  /** Mermaid's security level; `strict` unless the host trusts its sources. */
  securityLevel?: MermaidRenderConfig['securityLevel'];
}

export function mermaidConfig(
  theme: CanvasTheme,
  securityLevel: MermaidRenderConfig['securityLevel'],
): MermaidRenderConfig {
  const dark = theme.mode === 'dark';
  return {
    startOnLoad: false,
    theme: theme.mermaid ? 'base' : dark ? 'dark' : 'default',
    themeVariables: theme.mermaid ? { ...theme.mermaid, darkMode: dark, fontFamily: theme.fontSans } : {},
    fontFamily: theme.fontSans,
    securityLevel,
  };
}

let nextId = 0;

export function mermaidRenderer(
  mermaid: MermaidLike,
  options: MermaidRendererOptions = {},
): CanvasRenderer<string> {
  const securityLevel = options.securityLevel ?? 'strict';
  let applied = '';
  return {
    kind: 'mermaid',
    parse(raw) {
      if (typeof raw !== 'string' || !raw.trim()) throw new Error('mermaid: the block needs diagram source');
      return raw;
    },
    async render(el, source, theme) {
      const config = mermaidConfig(theme, securityLevel);
      const key = JSON.stringify(config);
      if (key !== applied) {
        mermaid.initialize(config);
        applied = key;
      }
      // Mermaid measures labels as it renders; a swap fallback face measures short.
      await document.fonts.ready;
      const id = `rich-canvas-mermaid-${nextId++}`;
      try {
        el.innerHTML = (await mermaid.render(id, source)).svg;
      } finally {
        // A failed render leaves its scratch element behind in the body.
        document.getElementById(`d${id}`)?.remove();
      }
    },
    dispose(el) {
      el.replaceChildren();
    },
  };
}
