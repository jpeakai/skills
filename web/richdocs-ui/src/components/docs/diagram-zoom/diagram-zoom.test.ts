import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import cytoscape, { type Core } from "cytoscape";

import { click } from "@/test/render";
import {
  closeZoom,
  type DiagramZoomHandle,
  initDiagramZoom,
  openZoom,
  parseViewBox,
  svgZoom,
  viewBoxOf,
  ZOOM_STEP,
  type ZoomController,
  zoomModal,
} from "./diagram-zoom";

const SVG_NS = "http://www.w3.org/2000/svg";

function svg(attrs: Record<string, string> = { viewBox: "0 0 100 50" }): SVGSVGElement {
  const el = document.createElementNS(SVG_NS, "svg") as SVGSVGElement;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

/** Give every element the same on-screen box, as a laid-out page would. */
function layout(box: Partial<DOMRect>) {
  return spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ...box,
  } as DOMRect);
}

/**
 * A wheel event as a browser makes one. happy-dom's WheelEvent drops the
 * MouseEvent fields (modifier keys, pointer position) it inherits in a browser.
 */
function wheelEvent(init: WheelEventInit): WheelEvent {
  const event = new WheelEvent("wheel", init);
  for (const key of ["ctrlKey", "metaKey", "clientX", "clientY"] as const) {
    Object.defineProperty(event, key, { value: init[key] ?? (key.endsWith("Key") ? false : 0) });
  }
  return event;
}

const viewBox = (el: Element | null | undefined) => parseViewBox(el?.getAttribute("viewBox") ?? null);
const press = (key: string) => document.dispatchEvent(new KeyboardEvent("keydown", { key }));
const button = (what: string) => zoomModal()?.querySelector<HTMLButtonElement>(`[data-diagram-zoom="${what}"]`) ?? null;
const stage = () => zoomModal()?.querySelector<HTMLElement>(".diagram-zoom-stage") ?? null;

let handle: DiagramZoomHandle | null = null;

beforeEach(() => {
  document.body.innerHTML = "";
});

afterEach(() => {
  closeZoom();
  handle?.destroy();
  handle = null;
});

describe("svg zoom", () => {
  test("the viewBox comes from the attribute, the size, the box or a unit square", () => {
    expect(viewBoxOf(svg())).toEqual({ x: 0, y: 0, w: 100, h: 50 });
    expect(viewBoxOf(svg({ width: "40", height: "20" }))).toEqual({ x: 0, y: 0, w: 40, h: 20 });
    const boxed = svg({});
    Object.assign(boxed, { getBBox: () => ({ x: 1, y: 2, width: 3, height: 0 }) });
    expect(viewBoxOf(boxed)).toEqual({ x: 1, y: 2, w: 3, h: 1 });
    const unrendered = svg({ width: "40" });
    Object.assign(unrendered, {
      getBBox: () => {
        throw new Error("not rendered");
      },
    });
    expect(viewBoxOf(unrendered)).toEqual({ x: 0, y: 0, w: 40, h: 1 });
  });

  test("zooms about a point, pans in screen pixels and resets", () => {
    const rect = layout({ width: 200, height: 100 });
    try {
      const el = svg();
      const ctl = svgZoom(el);
      ctl.zoomAt(0, 0, 2);
      expect(ctl.viewBox()).toEqual({ x: 0, y: 0, w: 50, h: 25 });
      ctl.panBy(-40, 0);
      expect(ctl.viewBox().x).toBe(10);
      ctl.zoomCentre(0.5);
      expect(ctl.viewBox().w).toBe(100);
      ctl.reset();
      expect(viewBox(el)).toEqual({ x: 0, y: 0, w: 100, h: 50 });
    } finally {
      rect.mockRestore();
    }
  });

  test("with no layout it zooms about the centre and cannot pan", () => {
    const ctl = svgZoom(svg());
    ctl.zoomAt(999, 999, 2);
    expect(ctl.viewBox()).toEqual({ x: 25, y: 12.5, w: 50, h: 25 });
    ctl.panBy(10, 10);
    expect(ctl.viewBox().x).toBe(25);
  });
});

describe("modal", () => {
  test("opens an svg with its controls, zooms from buttons and keys, and closes on Escape", () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    const el = svg();
    const close = openZoom(el, opener);
    const box = zoomModal();
    expect(box?.getAttribute("role")).toBe("dialog");
    expect(document.body.classList.contains("diagram-zoom-open")).toBe(true);
    expect(document.activeElement === button("close")).toBe(true);
    click(button("in"));
    expect(viewBox(el)?.w).toBeCloseTo(100 / ZOOM_STEP);
    click(button("out"));
    click(button("fit"));
    expect(viewBox(el)?.w).toBe(100);
    click(box?.querySelector(".diagram-zoom-hint") ?? null);
    press("+");
    press("=");
    expect(viewBox(el)?.w).toBeCloseTo(100 / ZOOM_STEP ** 2);
    press("-");
    press("0");
    press("x");
    expect(viewBox(el)?.w).toBe(100);
    press("Escape");
    expect(zoomModal()).toBeNull();
    expect(document.body.classList.contains("diagram-zoom-open")).toBe(false);
    expect(document.activeElement === opener).toBe(true);
    close();
  });

  test("the wheel zooms, a drag pans and a double click resets", () => {
    const rect = layout({ width: 200, height: 100 });
    try {
      const el = svg();
      openZoom(el);
      const s = stage();
      s?.dispatchEvent(wheelEvent({ deltaY: -500, clientX: 100, clientY: 50, cancelable: true }));
      const zoomed = viewBox(el);
      expect(zoomed?.w).toBeLessThan(100);
      s?.dispatchEvent(new PointerEvent("pointermove", { clientX: 10, clientY: 10 }));
      expect(viewBox(el)).toEqual(zoomed);
      s?.dispatchEvent(new PointerEvent("pointerdown", { clientX: 0, clientY: 0, pointerId: 1 }));
      expect(s?.classList.contains("diagram-zoom-dragging")).toBe(true);
      s?.dispatchEvent(new PointerEvent("pointermove", { clientX: 20, clientY: 0 }));
      expect(viewBox(el)?.x).toBeLessThan(zoomed?.x ?? 0);
      s?.dispatchEvent(new PointerEvent("pointerup"));
      expect(s?.classList.contains("diagram-zoom-dragging")).toBe(false);
      s?.dispatchEvent(new PointerEvent("pointercancel"));
      s?.dispatchEvent(new MouseEvent("dblclick"));
      expect(viewBox(el)).toEqual({ x: 0, y: 0, w: 100, h: 50 });
    } finally {
      rect.mockRestore();
    }
  });

  test("a pointer that cannot be captured still drags", () => {
    const capture = spyOn(HTMLElement.prototype, "setPointerCapture").mockImplementation(() => {
      throw new Error("no such pointer");
    });
    try {
      openZoom(svg());
      stage()?.dispatchEvent(new PointerEvent("pointerdown", { pointerId: 7 }));
      expect(stage()?.classList.contains("diagram-zoom-dragging")).toBe(true);
    } finally {
      capture.mockRestore();
    }
  });

  test("an image fits the stage by transform and zooms within its limits", () => {
    const rect = layout({ width: 400, height: 200 });
    try {
      const img = document.createElement("img");
      Object.defineProperty(img, "naturalWidth", { value: 200 });
      Object.defineProperty(img, "naturalHeight", { value: 200 });
      Object.defineProperty(img, "complete", { value: true });
      openZoom(img);
      expect(img.style.transform).toBe("translate(100px,0px) scale(1)");
      click(button("in"));
      expect(img.style.transform).toContain(`scale(${ZOOM_STEP})`);
      for (let i = 0; i < 40; i += 1) press("+");
      expect(img.style.transform).toContain("scale(40)");
      stage()?.dispatchEvent(new PointerEvent("pointerdown", { clientX: 0, clientY: 0 }));
      stage()?.dispatchEvent(new PointerEvent("pointermove", { clientX: 5, clientY: 5 }));
      press("0");
      expect(img.style.transform).toBe("translate(100px,0px) scale(1)");
    } finally {
      rect.mockRestore();
    }
  });

  test("an image still loading fits once it loads", () => {
    const img = document.createElement("img");
    Object.defineProperty(img, "complete", { value: false });
    openZoom(img);
    expect(img.style.transform).toBe("");
    img.dispatchEvent(new Event("load"));
    // No size and no layout: a unit picture at scale 1, centred on the stage's origin.
    expect(img.style.transform).toBe("translate(-0.5px,-0.5px) scale(1)");
  });

  test("a self-managed stage takes its own controller and skips the stage's gestures", () => {
    const seen: string[] = [];
    const ctl: ZoomController = {
      zoomAt: () => seen.push("at"),
      zoomCentre: (f) => seen.push(f > 1 ? "in" : "out"),
      panBy: () => seen.push("pan"),
      reset: () => seen.push("reset"),
    };
    openZoom(() => ctl);
    stage()?.dispatchEvent(wheelEvent({ deltaY: 1 }));
    click(button("in"));
    click(button("close"));
    expect(seen).toEqual(["in"]);
    expect(zoomModal()).toBeNull();
    closeZoom();
  });

  test("opening a second modal closes the first", () => {
    openZoom(svg());
    const first = zoomModal();
    openZoom(svg());
    expect(first?.isConnected).toBe(false);
    expect(document.querySelectorAll(".diagram-zoom")).toHaveLength(1);
  });
});

describe("page wiring", () => {
  function graph(): { host: HTMLElement; cy: Core } {
    const host = document.createElement("div");
    host.className = "graph";
    const expand = document.createElement("button");
    expand.className = "diagram-zoom-expand";
    host.append(expand);
    document.body.append(host);
    const cy = cytoscape({
      container: host,
      layout: { name: "preset" },
      elements: [
        { data: { id: "a" }, position: { x: 0, y: 0 }, classes: "hub" },
        { data: { id: "b" }, position: { x: 50, y: 50 } },
        { data: { id: "ab", source: "a", target: "b" } },
      ],
    });
    return { host, cy };
  }

  test("graphOf needs createGraph", () => {
    expect(() => initDiagramZoom({ pictures: "svg", graphOf: () => null })).toThrow("needs createGraph");
  });

  test("a click opens a copy of the picture, keeping the source untouched", () => {
    document.body.innerHTML =
      '<div class="doc"><svg width="300" height="150" viewBox="0 0 30 15" style="max-width: 300px"><svg><rect/></svg></svg><img src="a.png" width="10"></div><p>text</p>';
    handle = initDiagramZoom({ pictures: ".doc svg, .doc img" });
    const source = document.querySelector(".doc > svg");
    click(document.querySelector(".doc rect"));
    const copy = zoomModal()?.querySelector("svg");
    expect(copy?.hasAttribute("width")).toBe(false);
    expect(viewBox(copy)).toEqual({ x: 0, y: 0, w: 30, h: 15 });
    expect(source?.getAttribute("width")).toBe("300");
    click(copy?.querySelector("rect") ?? null);
    expect(document.querySelectorAll(".diagram-zoom")).toHaveLength(1);
    closeZoom();
    click(document.querySelector(".doc img"));
    expect(zoomModal()?.querySelector("img")?.hasAttribute("width")).toBe(false);
    closeZoom();
    click(document.querySelector("p"));
    document.body.dispatchEvent(new Event("click"));
    expect(zoomModal()).toBeNull();
  });

  test("an excluded container's svg is a surface, and a frame opens its picture from anywhere inside", () => {
    document.body.innerHTML =
      '<div class="chart"><svg viewBox="0 0 1 1"></svg></div><div class="frame"><span>pad</span><svg viewBox="0 0 2 2"></svg></div><div class="frame"><span>empty</span></div>';
    handle = initDiagramZoom({ pictures: "svg", exclude: ".chart", frames: ".frame" });
    click(document.querySelector(".chart svg"));
    expect(zoomModal()).toBeNull();
    click(document.querySelector(".frame span"));
    expect(viewBox(zoomModal()?.querySelector("svg"))).toEqual({ x: 0, y: 0, w: 2, h: 2 });
    closeZoom();
    click(document.querySelectorAll(".frame span")[1] ?? null);
    expect(zoomModal()).toBeNull();
  });

  test("a frame matched inside the modal is left to the modal", () => {
    handle = initDiagramZoom({ pictures: "svg", frames: ".frame" });
    const framed = document.createElement("div");
    framed.className = "frame";
    framed.append(svg());
    openZoom(() => ({ zoomAt() {}, zoomCentre() {}, panBy() {}, reset() {} }));
    stage()?.append(framed);
    click(framed);
    expect(zoomModal()?.contains(framed)).toBe(true);
  });

  test("the expand button opens an interactive copy of the graph", () => {
    const { host, cy } = graph();
    // Cytoscape measures its container less padding; happy-dom computes no default padding.
    const sized = document.createElement("style");
    sized.textContent = ".diagram-zoom-graph { padding: 0; }";
    document.head.append(sized);
    const copies: Core[] = [];
    handle = initDiagramZoom({
      pictures: "svg",
      graphOf: (el) => (el === host ? { cy, style: [] } : null),
      createGraph: (options) => {
        const copy = cytoscape(options);
        copies.push(copy);
        return copy;
      },
    });
    click(host.querySelector(".diagram-zoom-expand"));
    const copy = copies[0];
    expect(copy?.nodes().map((n) => n.id())).toEqual(["a", "b"]);
    expect(copy?.edges()).toHaveLength(1);
    expect(copy?.$("#a").hasClass("hub")).toBe(true);
    expect(copy?.$("#b").position()).toEqual({ x: 50, y: 50 });
    const before = copy?.zoom() ?? 0;
    click(button("in"));
    expect(copy?.zoom()).toBeGreaterThan(before);
    press("0");
    copy?.zoom(1);
    stage()?.dispatchEvent(wheelEvent({ deltaY: -100 }));
    expect(copy?.zoom()).toBe(1);
    closeZoom();
    expect(copy?.destroyed()).toBe(true);
    cy.destroy();
    sized.remove();
  });

  test("an expand button outside any graph does nothing", () => {
    const expand = document.createElement("button");
    expand.className = "diagram-zoom-expand";
    document.body.append(expand);
    handle = initDiagramZoom({ pictures: "svg", graphOf: () => null, createGraph: cytoscape });
    click(expand);
    expect(zoomModal()).toBeNull();
    handle.destroy();
    handle = initDiagramZoom({ pictures: "button" });
    click(expand);
    expect(zoomModal()).toBeNull();
  });

  test("Ctrl + wheel zooms a picture in place, never wider than its fit; a plain wheel scrolls", () => {
    const rect = layout({ width: 200, height: 100 });
    try {
      const el = svg();
      document.body.append(el);
      handle = initDiagramZoom({ pictures: "svg" });
      const wheel = (init: WheelEventInit) =>
        el.dispatchEvent(wheelEvent({ bubbles: true, cancelable: true, ...init }));
      wheel({ deltaY: -200 });
      expect(viewBox(el)).toEqual({ x: 0, y: 0, w: 100, h: 50 });
      expect(wheel({ deltaY: -200, ctrlKey: true, clientX: 100, clientY: 50 })).toBe(false);
      const zoomed = viewBox(el)?.w ?? 100;
      expect(zoomed).toBeLessThan(100);
      wheel({ deltaY: 5000, metaKey: true });
      expect(viewBox(el)?.w).toBe(100);
      // The modal opens on the view the reader zoomed to.
      wheel({ deltaY: -200, ctrlKey: true, clientX: 100, clientY: 50 });
      click(el);
      expect(viewBox(zoomModal()?.querySelector("svg"))?.w).toBeCloseTo(zoomed);
      // Inside the modal the page's handler stands aside.
      zoomModal()
        ?.querySelector("svg")
        ?.dispatchEvent(wheelEvent({ bubbles: true, ctrlKey: true }));
      document.dispatchEvent(wheelEvent({ ctrlKey: true }));
      document.body.dispatchEvent(new Event("wheel", { bubbles: true }));
    } finally {
      rect.mockRestore();
    }
  });

  test("Ctrl + wheel zooms a graph in place, never wider than its first fit", () => {
    const { host, cy } = graph();
    handle = initDiagramZoom({
      pictures: "img",
      graphOf: (el) => (el === host ? { cy } : null),
      createGraph: cytoscape,
    });
    cy.zoom(2);
    const wheel = (deltaY: number) =>
      host.dispatchEvent(wheelEvent({ bubbles: true, cancelable: true, ctrlKey: true, deltaY }));
    wheel(-200);
    expect(cy.zoom()).toBeGreaterThan(2);
    wheel(5000);
    expect(cy.zoom()).toBe(2);
    const img = document.createElement("img");
    document.body.append(img);
    img.dispatchEvent(wheelEvent({ bubbles: true, ctrlKey: true }));
    expect(zoomModal()).toBeNull();
    cy.destroy();
  });
});
