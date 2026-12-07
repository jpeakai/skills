// A DOM Controller for themed canvases inside documentation pages.
//
// Canvas libraries paint pixels, so they cannot follow CSS custom properties on
// their own. The controller holds every block with its renderer and payload, and
// render() re-feeds them all from the current theme; call it again after the
// host flips its theme. Libraries come from the host, so nothing heavy is bundled.

import { luminance, rgbToHex } from "./colour-space";
import "./rich-canvas.css";

export { blockHeight, isRecord, requireRecord, type Json } from "./payload";

export type CanvasMode = "light" | "dark";

/** Every colour is a hex string; canvas libraries read no CSS variables. */
export interface CanvasTheme {
  readonly mode: CanvasMode;
  readonly fontSans: string;
  readonly fontMono: string;
  /** Surround of a chart. */
  readonly paper: string;
  /** Plot area of a chart, and the background of a 3D scene. */
  readonly plot: string;
  readonly text: string;
  readonly grid: string;
  /** Muted guides, such as a 3D frame or a tooltip border. */
  readonly ink: string;
  readonly warning: string;
  /** The single categorical palette, in slot order. */
  readonly series: readonly string[];
  /** Mermaid `themeVariables` for its `base` theme; absent uses Mermaid's own. */
  readonly mermaid?: Readonly<Record<string, unknown>>;
}

export interface CanvasRenderer<P> {
  /** Block kind, used for the `rich-canvas-<kind>` class. */
  readonly kind: string;
  /** Validate a raw payload, such as parsed JSON; throw when it is malformed. */
  parse(raw: unknown): P;
  /** Draw or redraw the block for a theme, replacing any previous drawing. */
  render(el: HTMLElement, payload: P, theme: CanvasTheme): void | Promise<void>;
  /** Release what render() created, such as a WebGL context. */
  dispose?(el: HTMLElement): void;
}

export interface RichCanvasOptions {
  /** Read on every render, so it always reflects the host's current theme. */
  theme: () => CanvasTheme;
  /** Called when a block fails; the default shows the message in the block. */
  onError?: (el: HTMLElement, error: unknown) => void;
}

export interface RichCanvasHandle {
  /** Register a block. It draws on the next render(). */
  add<P>(el: HTMLElement, renderer: CanvasRenderer<P>, raw: unknown): void;
  /** Render every block in order; overlapping calls queue behind each other. */
  render(): Promise<void>;
  /** Whether `el` is a registered block. */
  has(el: HTMLElement): boolean;
  readonly size: number;
  /** Dispose every block and forget it. */
  destroy(): void;
}

// The payload type stays inside each entry's closures, so no casts are needed.
interface Entry {
  el: HTMLElement;
  draw: (theme: CanvasTheme) => void | Promise<void>;
  dispose: () => void;
}

/** Replace a block's content with its error message. */
export function showCanvasError(el: HTMLElement, error: unknown): void {
  const div = document.createElement("div");
  div.className = "rich-canvas-error";
  div.setAttribute("role", "alert");
  div.textContent = error instanceof Error ? error.message : String(error);
  el.replaceChildren(div);
  console.error(error);
}

export function createRichCanvas(options: RichCanvasOptions): RichCanvasHandle {
  const onError = options.onError ?? showCanvasError;
  let entries: Entry[] = [];
  let queue: Promise<void> = Promise.resolve();

  const renderAll = async (): Promise<void> => {
    const theme = options.theme();
    for (const entry of entries) {
      try {
        await entry.draw(theme);
      } catch (error) {
        onError(entry.el, error);
      }
    }
  };

  return {
    add<P>(el: HTMLElement, renderer: CanvasRenderer<P>, raw: unknown): void {
      el.classList.add("rich-canvas", `rich-canvas-${renderer.kind}`);
      const dispose = (): void => renderer.dispose?.(el);
      try {
        const payload = renderer.parse(raw);
        entries.push({ el, dispose, draw: (theme) => renderer.render(el, payload, theme) });
      } catch (error) {
        // A malformed payload shows its error on every render, like a failed draw.
        entries.push({ el, dispose, draw: () => Promise.reject(error) });
      }
    },
    render(): Promise<void> {
      queue = queue.then(renderAll);
      return queue;
    },
    has: (el) => entries.some((entry) => entry.el === el),
    get size() {
      return entries.length;
    },
    destroy(): void {
      for (const entry of entries) entry.dispose();
      entries = [];
    },
  };
}

// ── Theme from the host's shadcn variables ─────────────────────────────────

export interface CssThemeOptions {
  /** Element whose computed variables are read; defaults to document.body. */
  root?: HTMLElement;
  mermaid?: Readonly<Record<string, unknown>>;
}

/** Any CSS colour, including oklch(), as `#rrggbb`, by painting one pixel. */
export function resolveColour(value: string): string {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("rich-canvas: 2D canvas is unavailable");
  // An invalid colour leaves fillStyle unchanged, so two sentinels catch it.
  const valid = ["#010203", "#040506"].every((sentinel) => {
    ctx.fillStyle = sentinel;
    ctx.fillStyle = value;
    return ctx.fillStyle !== sentinel;
  });
  if (!valid) throw new Error(`rich-canvas: not a CSS colour: ${value}`);
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = ctx.getImageData(0, 0, 1, 1).data;
  return rgbToHex([r / 255, g / 255, b / 255]);
}

/**
 * Build a CanvasTheme from the shadcn variables in scope at `root`:
 * `--background`, `--foreground`, `--border`, `--muted-foreground`,
 * `--destructive` and `--chart-1` onwards. Fonts are the faces the page paints.
 * The mode follows the background's luminance. A missing variable throws.
 */
export function canvasThemeFromCss(options: CssThemeOptions = {}): CanvasTheme {
  const root = options.root ?? document.body;
  const css = getComputedStyle(root);
  const read = (name: string): string => {
    const value = css.getPropertyValue(name).trim();
    if (!value) throw new Error(`rich-canvas: the host defines no ${name}`);
    return resolveColour(value);
  };
  const probe = document.createElement("code");
  probe.hidden = true;
  root.appendChild(probe);
  const fontMono = getComputedStyle(probe).fontFamily;
  probe.remove();
  const background = read("--background");
  const text = read("--foreground");
  const grid = read("--border");
  const ink = read("--muted-foreground");
  const warning = read("--destructive");
  const series = [read("--chart-1")];
  for (let i = 2; css.getPropertyValue(`--chart-${i}`).trim(); i++) series.push(read(`--chart-${i}`));
  return {
    mode: luminance(background) < 0.5 ? "dark" : "light",
    fontSans: css.fontFamily,
    fontMono,
    paper: background,
    plot: background,
    text,
    grid,
    ink,
    warning,
    series,
    ...(options.mermaid ? { mermaid: options.mermaid } : {}),
  };
}
