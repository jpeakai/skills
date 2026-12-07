// Full-screen diagram viewer with deep zoom.
//
// Three kinds of diagram, one behaviour: an SVG and a raster img open in a
// modal on click; a Cytoscape.js graph opens from its expand button, because a
// click inside a graph is for dragging its nodes.
//
// In the modal, the wheel zooms about the cursor and a drag pans. An SVG zooms
// through its viewBox, so it stays vector-sharp at any depth; an img zooms by
// transform; a graph is a second, fully interactive Cytoscape.js instance.
// In the page, only Ctrl/Cmd + wheel (a trackpad pinch arrives as exactly this)
// zooms a diagram in place. A plain wheel always scrolls the page: a long
// document must never trap the reader inside a diagram.

import "./diagram-zoom.css";
import type { Core, CytoscapeOptions, ElementDefinition, StylesheetJson } from "cytoscape";
import {
  ZOOM_DEEPEST,
  ZOOM_STEP,
  ZOOM_WIDEST,
  formatViewBox,
  parseViewBox,
  wheelFactor,
  zoomViewBox,
  type ViewBox,
} from "./zoom-math";

export {
  ZOOM_DEEPEST,
  ZOOM_STEP,
  ZOOM_WHEEL,
  ZOOM_WIDEST,
  parseViewBox,
  zoomViewBox,
  type ViewBox,
} from "./zoom-math";

export interface ZoomController {
  zoomAt(clientX: number, clientY: number, factor: number): void;
  zoomCentre(factor: number): void;
  panBy(dx: number, dy: number): void;
  reset(): void;
  destroy?(): void;
}

export interface SvgZoomController extends ZoomController {
  viewBox(): ViewBox;
}

/** A rendered graph and the stylesheet it was built with. */
export interface ZoomGraph {
  cy: Core;
  style?: StylesheetJson;
}

export interface DiagramZoomOptions {
  /** Where click and wheel listeners attach. Defaults to the document. */
  root?: Document | HTMLElement;
  /** Selector for SVGs and images that open on click. */
  pictures: string;
  /** Containers whose SVGs are interactive surfaces (a chart), not pictures. */
  exclude?: string;
  /** Containers, such as a diagram's padded block, that open their picture from a click anywhere inside. */
  frames?: string;
  /** The graph an element renders, or null. Walked from the event target up. */
  graphOf?: (el: Element) => ZoomGraph | null;
  /** Cytoscape factory for the full-screen copy, typically `cytoscape` itself. */
  createGraph?: (options: CytoscapeOptions) => Core;
}

export interface DiagramZoomHandle {
  /** Remove every listener this controller added. */
  destroy(): void;
}

export type ZoomContent = SVGSVGElement | HTMLImageElement | ((stage: HTMLElement) => ZoomController);

/** The viewBox an SVG is drawn with, or one made from its size when it has none. */
export function viewBoxOf(svg: SVGSVGElement): ViewBox {
  const parsed = parseViewBox(svg.getAttribute("viewBox"));
  if (parsed) return parsed;
  const w = parseFloat(svg.getAttribute("width") ?? "") || 0;
  const h = parseFloat(svg.getAttribute("height") ?? "") || 0;
  if (!w || !h) {
    try {
      const b = svg.getBBox();
      return { x: b.x, y: b.y, w: b.width || 1, h: b.height || 1 };
    } catch {
      // getBBox throws for an SVG that is not rendered; fall back to its size.
    }
  }
  return { x: 0, y: 0, w: w || 1, h: h || 1 };
}

/**
 * A zoom controller for one SVG. The default preserveAspectRatio (xMidYMid
 * meet) letterboxes the viewBox into the element, which is what the maths assumes.
 */
export function svgZoom(svg: SVGSVGElement, widest: number = ZOOM_WIDEST): SvgZoomController {
  const base = viewBoxOf(svg);
  let vb: ViewBox = { ...base };
  const apply = (): void => svg.setAttribute("viewBox", formatViewBox(vb));
  // Screen point to viewBox point, and the current pixels-per-unit scale. With
  // no layout (a hidden element) it falls back to the view's centre.
  const toSvg = (cx: number, cy: number): { x: number; y: number; s: number } => {
    const r = svg.getBoundingClientRect();
    const s = Math.min(r.width / vb.w, r.height / vb.h);
    if (!(s > 0) || !Number.isFinite(s)) return { x: vb.x + vb.w / 2, y: vb.y + vb.h / 2, s: 0 };
    const ox = r.left + (r.width - vb.w * s) / 2;
    const oy = r.top + (r.height - vb.h * s) / 2;
    return { x: vb.x + (cx - ox) / s, y: vb.y + (cy - oy) / s, s };
  };
  apply();
  const ctl: SvgZoomController = {
    zoomAt(cx, cy, f) {
      const p = toSvg(cx, cy);
      vb = zoomViewBox(vb, p.x, p.y, f, base, widest);
      apply();
    },
    zoomCentre(f) {
      const r = svg.getBoundingClientRect();
      ctl.zoomAt(r.left + r.width / 2, r.top + r.height / 2, f);
    },
    panBy(dx, dy) {
      const s = toSvg(0, 0).s;
      if (!s) return;
      vb = { ...vb, x: vb.x - dx / s, y: vb.y - dy / s };
      apply();
    },
    reset() {
      vb = { ...base };
      apply();
    },
    viewBox: () => ({ ...vb }),
  };
  return ctl;
}

// A zoom controller for a raster image, by transform inside the modal stage.
function imgZoom(img: HTMLImageElement, stage: HTMLElement): ZoomController {
  let s = 1;
  let tx = 0;
  let ty = 0;
  let fit = 1;
  const apply = (): void => {
    img.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
  };
  const reset = (): void => {
    const w = img.naturalWidth || img.width || 1;
    const h = img.naturalHeight || img.height || 1;
    const r = stage.getBoundingClientRect();
    fit = Math.min(r.width / w, r.height / h) || 1;
    s = fit;
    tx = (r.width - w * s) / 2;
    ty = (r.height - h * s) / 2;
    apply();
  };
  if (img.complete) reset();
  else img.addEventListener("load", reset, { once: true });
  const ctl: ZoomController = {
    zoomAt(cx, cy, f) {
      const r = stage.getBoundingClientRect();
      const next = Math.min(fit * ZOOM_DEEPEST, Math.max(fit * ZOOM_WIDEST, s * f));
      const k = next / s;
      const px = cx - r.left;
      const py = cy - r.top;
      tx = px - (px - tx) * k;
      ty = py - (py - ty) * k;
      s = next;
      apply();
    },
    zoomCentre(f) {
      const r = stage.getBoundingClientRect();
      ctl.zoomAt(r.left + r.width / 2, r.top + r.height / 2, f);
    },
    panBy(dx, dy) {
      tx += dx;
      ty += dy;
      apply();
    },
    reset,
    destroy: () => img.removeEventListener("load", reset),
  };
  return ctl;
}

// A zoom controller for a Cytoscape.js instance: the graph zooms and pans itself.
function cyZoom(cy: Core, minLevel: number): ZoomController {
  const level = (l: number): number => Math.max(minLevel, Math.min(l, cy.maxZoom()));
  return {
    zoomAt(cx, cy2, f) {
      const r = cy.container()?.getBoundingClientRect();
      if (!r) return;
      cy.zoom({ level: level(cy.zoom() * f), renderedPosition: { x: cx - r.left, y: cy2 - r.top } });
    },
    zoomCentre(f) {
      cy.zoom({ level: level(cy.zoom() * f), renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 } });
    },
    panBy() {},
    reset() {
      cy.fit(undefined, 30);
    },
  };
}

interface OpenModal {
  box: HTMLElement;
  ctl: ZoomController;
  opener: HTMLElement | SVGElement | null;
  cleanup: () => void;
}

let current: OpenModal | null = null;
// SVGs the reader zoomed in the page, so the modal opens on the same view.
const inPage = new WeakMap<SVGSVGElement, SvgZoomController>();
// The zoom level each in-page graph was fitted at: its widest in-page view.
const graphFit = new WeakMap<Element, number>();

/** The open modal's dialog element, if any. */
export const zoomModal = (): HTMLElement | null => current?.box ?? null;

/**
 * Build the modal around `content`: an SVG or image to show, or a function
 * that fills the stage and returns a controller. Returns the close function.
 */
export function openZoom(content: ZoomContent, opener?: HTMLElement | SVGElement | null): () => void {
  closeZoom();
  const doc = document;
  const box = doc.createElement("div");
  box.className = "diagram-zoom";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Diagram, full screen");

  const bar = doc.createElement("div");
  bar.className = "diagram-zoom-bar";
  for (const [what, text, label] of [
    ["out", "−", "Zoom out"],
    ["fit", "Fit", "Fit to screen"],
    ["in", "+", "Zoom in"],
  ] as const) {
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.setAttribute("data-diagram-zoom", what);
    btn.setAttribute("aria-label", label);
    btn.textContent = text;
    bar.appendChild(btn);
  }
  const hint = doc.createElement("span");
  hint.className = "diagram-zoom-hint";
  hint.textContent = "Scroll to zoom · drag to pan · Esc to close";
  bar.appendChild(hint);
  const close = doc.createElement("button");
  close.type = "button";
  close.setAttribute("data-diagram-zoom", "close");
  close.setAttribute("aria-label", "Close full screen");
  close.textContent = "Close";
  bar.appendChild(close);

  const stage = doc.createElement("div");
  stage.className = "diagram-zoom-stage";
  box.append(bar, stage);
  doc.body.appendChild(box);
  doc.body.classList.add("diagram-zoom-open");

  let ctl: ZoomController;
  const selfManaged = typeof content === "function";
  if (typeof content === "function") {
    ctl = content(stage);
  } else if (content instanceof HTMLImageElement) {
    stage.appendChild(content);
    ctl = imgZoom(content, stage);
  } else {
    stage.appendChild(content);
    ctl = svgZoom(content, ZOOM_WIDEST);
  }

  const cleanups: (() => void)[] = [];
  const on = <K extends keyof HTMLElementEventMap>(
    target: HTMLElement | Document,
    type: K,
    handler: (e: HTMLElementEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ): void => {
    const listener = handler as EventListener;
    target.addEventListener(type, listener, options);
    cleanups.push(() => target.removeEventListener(type, listener, options));
  };

  on(bar, "click", (e) => {
    const b = e.target instanceof Element ? e.target.closest("[data-diagram-zoom]") : null;
    if (!b) return;
    const what = b.getAttribute("data-diagram-zoom");
    if (what === "close") closeZoom();
    else if (what === "in") ctl.zoomCentre(ZOOM_STEP);
    else if (what === "out") ctl.zoomCentre(1 / ZOOM_STEP);
    else ctl.reset();
  });

  on(doc, "keydown", (e) => {
    if (e.key === "Escape") closeZoom();
    else if (e.key === "+" || e.key === "=") ctl.zoomCentre(ZOOM_STEP);
    else if (e.key === "-") ctl.zoomCentre(1 / ZOOM_STEP);
    else if (e.key === "0") ctl.reset();
  });

  // A graph handles its own wheel and drag; everything else is handled here.
  if (!selfManaged) {
    on(
      stage,
      "wheel",
      (e) => {
        e.preventDefault();
        ctl.zoomAt(e.clientX, e.clientY, wheelFactor(e.deltaY));
      },
      { passive: false },
    );
    let drag: { x: number; y: number } | null = null;
    on(stage, "pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY };
      stage.classList.add("diagram-zoom-dragging");
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // A synthetic or already-released pointer cannot be captured.
      }
    });
    on(stage, "pointermove", (e) => {
      if (!drag) return;
      ctl.panBy(e.clientX - drag.x, e.clientY - drag.y);
      drag = { x: e.clientX, y: e.clientY };
    });
    const release = (): void => {
      drag = null;
      stage.classList.remove("diagram-zoom-dragging");
    };
    on(stage, "pointerup", release);
    on(stage, "pointercancel", release);
    on(stage, "dblclick", () => ctl.reset());
  }

  current = {
    box,
    ctl,
    opener: opener ?? null,
    cleanup: () => {
      for (const cleanup of cleanups.splice(0)) cleanup();
    },
  };
  close.focus();
  return closeZoom;
}

/** Close the open modal, if any, and hand focus back to what opened it. */
export function closeZoom(): void {
  const state = current;
  if (!state) return;
  current = null;
  state.cleanup();
  state.ctl.destroy?.();
  state.box.remove();
  document.body.classList.remove("diagram-zoom-open");
  state.opener?.focus({ preventScroll: true });
}

// Open a copy of an SVG or img. A rendered svg often carries a fixed pixel
// width and a max-width style; both are cleared so the copy fills the stage.
function zoomPicture(node: SVGSVGElement | HTMLImageElement): () => void {
  const clone = node.cloneNode(true);
  if (clone instanceof SVGSVGElement && node instanceof SVGSVGElement) {
    clone.removeAttribute("width");
    clone.removeAttribute("height");
    clone.style.maxWidth = "";
    clone.style.width = "";
    clone.style.height = "";
    // Keep the view the reader zoomed to in the page, if any.
    clone.setAttribute("viewBox", formatViewBox(inPage.get(node)?.viewBox() ?? viewBoxOf(node)));
    return openZoom(clone, node);
  }
  if (!(clone instanceof HTMLImageElement)) throw new Error("A zoom picture must be an svg or img element");
  clone.removeAttribute("width");
  clone.removeAttribute("height");
  return openZoom(clone, node);
}

// Open a second, fully interactive copy of a rendered graph. Positions travel
// with the elements, so the copy needs no second layout.
function zoomGraph(graph: ZoomGraph, createGraph: (options: CytoscapeOptions) => Core, opener: HTMLElement) {
  return openZoom((stage) => {
    const host = document.createElement("div");
    host.className = "diagram-zoom-graph";
    stage.appendChild(host);
    const nodes: ElementDefinition[] = graph.cy.nodes().map((node) => ({
      group: "nodes" as const,
      data: { ...node.data() },
      position: { ...node.position() },
      classes: node.classes(),
    }));
    const edges: ElementDefinition[] = graph.cy
      .edges()
      .map((edge) => ({ group: "edges" as const, data: { ...edge.data() }, classes: edge.classes() }));
    const copy = createGraph({
      container: host,
      elements: nodes,
      style: graph.style,
      layout: { name: "preset" },
      boxSelectionEnabled: false,
      minZoom: 0.05,
      maxZoom: 20,
    });
    // Bezier edges created in one batch with label-sized nodes get no geometry,
    // because no layout moves the nodes afterwards, so they never draw. Adding
    // them once the nodes exist computes it.
    copy.add(edges);
    copy.fit(undefined, 30);
    return { ...cyZoom(copy, 0), destroy: () => copy.destroy() };
  }, opener);
}

type Picture = SVGSVGElement | HTMLImageElement;

const isPicture = (el: Element | null): el is Picture => el instanceof SVGSVGElement || el instanceof HTMLImageElement;

/** The picture a `frames` container holds, unless the container is already in the modal. */
function framedPicture(target: Element, frames: string): Picture | null {
  const frame = frames ? target.closest(frames) : null;
  if (!frame || frame.closest(".diagram-zoom")) return null;
  // The first picture in document order is the outermost one.
  const inner = frame.querySelector("svg, img");
  return isPicture(inner) ? inner : null;
}

/** The outermost svg is the picture; a nested svg is part of it. */
function outermostPicture(hit: Element, pictures: string): Element {
  let picture = hit;
  for (let outer = hit.parentElement?.closest("svg"); outer?.closest(pictures); ) {
    picture = outer;
    outer = outer.parentElement?.closest("svg");
  }
  return picture;
}

/**
 * Wire a page. `pictures` selects the SVGs and images that open on click;
 * `exclude` names containers whose SVGs are interactive surfaces. Graphs are
 * found through `graphOf` from an element with class `diagram-zoom-expand`
 * or a Ctrl/Cmd + wheel.
 */
export function initDiagramZoom(options: DiagramZoomOptions): DiagramZoomHandle {
  const root = options.root ?? document;
  const { pictures, graphOf, createGraph } = options;
  const exclude = options.exclude ?? "";
  const frames = options.frames ?? "";
  if (graphOf && !createGraph) throw new Error("initDiagramZoom needs createGraph when graphOf is given");

  const pictureAt = (target: Element): Picture | null => {
    const framed = framedPicture(target, frames);
    if (framed) return framed;
    const hit = target.closest(pictures);
    if (!hit || hit.closest(".diagram-zoom")) return null;
    if (exclude && hit.closest(exclude)) return null;
    const picture = outermostPicture(hit, pictures);
    return isPicture(picture) ? picture : null;
  };

  const graphAt = (target: Element): { el: Element; graph: ZoomGraph } | null => {
    if (!graphOf) return null;
    for (let el: Element | null = target; el; el = el.parentElement) {
      const graph = graphOf(el);
      if (graph) return { el, graph };
    }
    return null;
  };

  const onClick = (event: Event): void => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const expand = target.closest<HTMLElement>(".diagram-zoom-expand");
    if (expand) {
      const found = graphAt(expand);
      if (found && createGraph) {
        event.preventDefault();
        zoomGraph(found.graph, createGraph, expand);
      }
      return;
    }
    const hit = pictureAt(target);
    if (!hit) return;
    event.preventDefault();
    zoomPicture(hit);
  };

  // In place: Ctrl/Cmd + wheel, or a trackpad pinch, zooms the diagram under
  // the pointer. Never deeper than the modal, and never wider than its fit.
  const onWheel = (event: Event): void => {
    if (!(event instanceof WheelEvent) || !(event.target instanceof Element)) return;
    if (!(event.ctrlKey || event.metaKey) || event.target.closest(".diagram-zoom")) return;
    const f = wheelFactor(event.deltaY);
    const found = graphAt(event.target);
    if (found) {
      event.preventDefault();
      const fit = graphFit.get(found.el) ?? found.graph.cy.zoom();
      graphFit.set(found.el, fit);
      cyZoom(found.graph.cy, fit).zoomAt(event.clientX, event.clientY, f);
      return;
    }
    const hit = pictureAt(event.target);
    if (!(hit instanceof SVGSVGElement)) return;
    event.preventDefault();
    let ctl = inPage.get(hit);
    if (!ctl) {
      ctl = svgZoom(hit, 1);
      inPage.set(hit, ctl);
    }
    ctl.zoomAt(event.clientX, event.clientY, f);
  };

  root.addEventListener("click", onClick);
  root.addEventListener("wheel", onWheel, { passive: false });
  return {
    destroy() {
      root.removeEventListener("click", onClick);
      root.removeEventListener("wheel", onWheel);
    },
  };
}
