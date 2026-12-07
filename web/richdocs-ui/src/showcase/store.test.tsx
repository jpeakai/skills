import { afterAll, beforeAll, describe, expect, test } from "bun:test";

import { replaceDom } from "@/test/dom";

import { click, interact, render } from "@/test/render";
import { showcasePayload } from "@/test/showcase";
import { addStyle, pageCss, scopedCss, themeCss } from "@/test/theme";
import { Section, Lede, Note, Panel } from "./furniture";
import { Header, splitBrand } from "./Header";
import { keyed } from "./keyed";
import { readPayload, type ShowcasePayload } from "./payload";
import { currentCanvasTheme, initStore, setBrand, setMode, tokens } from "./store";
import { useThemed } from "./use-themed";

let sc: ShowcasePayload;
const root = document.documentElement;

beforeAll(() => {
  sc = showcasePayload(["osakanights", "v2ai"]);
  // A second source of one brand, as a gallery of a theme and its profile has.
  sc.brands.push({ ...sc.brands[1], name: "v2ai profile", kind: "profile" } as ShowcasePayload["brands"][number]);
  addStyle(scopedCss(pageCss(themeCss("v2ai")), "v2ai profile"));
});

// Every brand's scoped theme stays on the page; the next file gets a fresh window.
afterAll(replaceDom);

describe("payload", () => {
  test("reads the #sc-payload block, and refuses a missing block or a brandless one", () => {
    const doc = document.implementation.createHTMLDocument("t");
    expect(() => readPayload(doc)).toThrow("showcase: the page has no #sc-payload block");
    const block = doc.createElement("script");
    block.id = "sc-payload";
    block.textContent = JSON.stringify({ ...sc, brands: [] });
    doc.body.appendChild(block);
    expect(() => readPayload(doc)).toThrow("showcase: the payload has no brands");
    block.textContent = JSON.stringify(sc);
    expect(readPayload(doc).defaultBrand).toBe("osakanights");
  });
});

describe("store", () => {
  test("read before initStore is a bug", async () => {
    const fresh = await import(`./store?fresh=${Date.now()}`);
    expect(() => fresh.tokens()).toThrow("showcase: the store is read before initStore()");
  });

  test("opens on the brand's own default mode and mirrors both axes on <html>", () => {
    initStore(sc.brands, "osakanights");
    // osakanights' theme.css sets --default-mode: dark.
    expect(root.getAttribute("data-brand")).toBe("osakanights");
    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(tokens().themes.dark.background).toBe(sc.brands[0]?.values.dark.background ?? "");
  });

  test("a switch keeps the mode, re-reads the tokens, and an unknown brand is refused", () => {
    initStore(sc.brands, "osakanights");
    const before = tokens().themes.light.primary;
    setBrand("v2ai");
    expect(root.getAttribute("data-brand")).toBe("v2ai");
    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(tokens().themes.light.primary).not.toBe(before);
    setMode("light");
    expect(currentCanvasTheme().mode).toBe("light");
    expect(currentCanvasTheme().paper).toBe(tokens().canvas.plotly.light.paper);
    expect(() => setBrand("nope")).toThrow("showcase: unknown brand nope");
  });

  test("a brand without a default mode keeps the page's current one", () => {
    const plain = { name: "plain", kind: "css" as const, values: { light: {}, dark: {} } };
    root.setAttribute("data-theme", "light");
    expect(() => initStore([...sc.brands, plain], "plain")).toThrow("theme.css sets no --card");
    expect(root.getAttribute("data-brand")).toBe("plain");
  });
});

describe("header", () => {
  test("splits a brand name into its namesake and source", () => {
    expect(splitBrand("v2ai profile")).toEqual({ base: "v2ai", suffix: " profile" });
    expect(splitBrand("v2ai seed.css")).toEqual({ base: "v2ai", suffix: " seed.css" });
    expect(splitBrand("v2ai")).toEqual({ base: "v2ai", suffix: "" });
  });

  test("switches brand, source and mode, keeping the toc toggle hidden for the sidebar to own", async () => {
    initStore(sc.brands, "osakanights");
    const { container } = await render(<Header brands={sc.brands} single={false} />);
    expect(container.querySelector("#rd-toc-toggle")?.hasAttribute("hidden")).toBe(true);
    expect(container.querySelector("#sc-title")?.textContent).toBe("Theme showcase");
    // Only v2ai has a second source, so osakanights shows no source switch.
    expect(container.querySelector("#sc-sources")).toBeNull();
    const item = (group: string, label: string) =>
      [...container.querySelectorAll(`#${group} [data-slot=toggle-group-item]`)].find((b) => b.textContent === label) ??
      null;
    const brand = (name: string) => item("sc-brands", name);
    await interact(() => click(brand("v2ai")));
    expect(root.getAttribute("data-brand")).toBe("v2ai");
    const source = (label: string) => item("sc-sources", label);
    await interact(() => click(source("profile")));
    expect(root.getAttribute("data-brand")).toBe("v2ai profile");
    // The source sticks only where the next brand has it.
    await interact(() => click(brand("osakanights")));
    expect(root.getAttribute("data-brand")).toBe("osakanights");
    await interact(() => click(item("sc-modes", "Light")));
    expect(root.getAttribute("data-theme")).toBe("light");
    // Clicking the active item deselects it in Radix; the store ignores the empty value.
    await interact(() => click(item("sc-modes", "Light")));
    await interact(() => click(brand("osakanights")));
    expect(root.getAttribute("data-theme")).toBe("light");
    expect(root.getAttribute("data-brand")).toBe("osakanights");
  });

  test("a single brand has no switch and names itself", async () => {
    initStore(sc.brands, "osakanights");
    const theme = await render(<Header brands={sc.brands.slice(0, 1)} single />);
    expect(theme.container.querySelector("#sc-title")?.textContent).toBe("osakanights theme showcase");
    expect(theme.container.querySelector("#sc-brands")).toBeNull();
    initStore(sc.brands, "v2ai profile");
    const profile = await render(<Header brands={sc.brands} single />);
    expect(profile.container.querySelector("#sc-title")?.textContent).toBe("v2ai profile showcase");
  });
});

describe("section furniture", () => {
  test("a section is an eyebrow, an h2 with its id and toc label, then its children", async () => {
    const { container } = await render(
      <Section eyebrow="E" title="T" id="t" tocLabel="Short">
        <Lede>L</Lede>
        <Note>N</Note>
        <Panel className="extra">P</Panel>
      </Section>,
    );
    const section = container.querySelector("section.sc-section");
    expect([...(section?.children ?? [])].map((c) => c.className)).toEqual([
      "sc-eyebrow",
      "",
      "sc-lede",
      "sc-note",
      "sc-panel extra",
    ]);
    expect(section?.querySelector("h2")?.getAttribute("data-toc-label")).toBe("Short");
  });
});

let builds = 0;

/** Shows a value built from its label, rebuilt only for a new theme key. */
function Probe({ themeKey, label }: { themeKey: string; label: string }) {
  const value = useThemed(() => {
    builds += 1;
    return `${label}@${themeKey}`;
  }, themeKey);
  return <span>{value}</span>;
}

describe("list keys and themed values", () => {
  test("keyed names each position under its prefix", () => {
    expect(keyed("slot", ["#a", "#a"])).toEqual([
      { key: "slot-1", value: "#a", at: 0 },
      { key: "slot-2", value: "#a", at: 1 },
    ]);
  });

  test("useThemed rebuilds only when the theme key changes", async () => {
    builds = 0;
    const view = await render(<Probe themeKey="a-light" label="x" />);
    await view.rerender(<Probe themeKey="a-light" label="y" />);
    expect(view.container.textContent).toBe("x@a-light");
    await view.rerender(<Probe themeKey="a-dark" label="y" />);
    expect(view.container.textContent).toBe("y@a-dark");
    expect(builds).toBe(2);
  });
});
