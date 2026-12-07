import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";

import { click } from "@/test/render";
import {
  assignHeadingIds,
  buildTocList,
  initTocSidebar,
  numberHeadings,
  TOC_SIDEBAR_STORAGE_KEY,
  type TocSidebarHandle,
  type TocSidebarOptions,
} from "./toc-sidebar";

const WIDE = "(max-width: 1px)";
const NARROW = "(min-width: 1px)";

const ARTICLE = `
  <h1>Guide</h1><p>intro</p>
  <h2>Install</h2><p>steps</p>
  <h3>Linux</h3><p>apt</p>
  <h3>Mac</h3><p>brew</p>
  <h2>Use</h2><p>run</p>
  <h4>Deep</h4><p>skipped a level</p>
  <h2>Empty</h2>`;

let handle: TocSidebarHandle | null = null;
let article: HTMLElement;
let nav: HTMLElement;
let toggle: HTMLButtonElement;
let header: HTMLElement;

function setup(html = ARTICLE): void {
  document.body.innerHTML = `
    <header class="bar"><button id="toggle" hidden>Contents</button></header>
    <nav id="toc"></nav>
    <article>${html}</article>`;
  article = document.querySelector("article") as HTMLElement;
  nav = document.getElementById("toc") as HTMLElement;
  toggle = document.getElementById("toggle") as HTMLButtonElement;
  header = document.querySelector("header") as HTMLElement;
}

function init(options: Partial<TocSidebarOptions> = {}): TocSidebarHandle {
  handle = initTocSidebar(article, { nav, toggle, header, narrowQuery: WIDE, ...options });
  if (!handle) throw new Error("no sidebar");
  return handle;
}

const link = (id: string) => nav.querySelector<HTMLAnchorElement>(`a[data-toc-id="${id}"]`);
const root = document.documentElement;

beforeEach(() => {
  setup();
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  handle?.destroy();
  handle = null;
});

describe("headings", () => {
  test("ids are slugs, unique against the page and kept when authored", () => {
    document.body.innerHTML =
      '<p id="intro"></p><h2>Intro</h2><h2>Intro</h2><h2 id="own">X</h2><h3 data-toc-label="Later">.</h3>';
    const entries = assignHeadingIds([...document.querySelectorAll<HTMLElement>("h2, h3")]);
    expect(entries.map((e) => e.id)).toEqual(["intro-1", "intro-2", "own", "later"]);
    expect(entries.map((e) => [e.level, e.text])).toEqual([
      [2, "Intro"],
      [2, "Intro"],
      [2, "X"],
      [3, "Later"],
    ]);
  });

  test("numbers nest with the tree and an unnumbered heading loses a stale number", () => {
    expect(numberHeadings(article)).toBeGreaterThan(0);
    const numbers = [...article.querySelectorAll("h2, h3, h4")].map((h) => h.getAttribute("data-toc-number"));
    expect(numbers).toEqual(["1", "1.1", "1.2", "2", "2.1", "3"]);
    expect(article.classList.contains("toc-sidebar-numbered")).toBe(true);
    const title = article.querySelector("h1");
    title?.setAttribute("data-toc-number", "9");
    numberHeadings(article);
    expect(title?.hasAttribute("data-toc-number")).toBe(false);
  });

  test("the list nests skipped levels once and climbs back out", () => {
    numberHeadings(article);
    const entries = assignHeadingIds([...article.querySelectorAll<HTMLElement>("h1, h2, h3, h4")]);
    const list = buildTocList(entries, "t");
    expect(list.id).toBe("t-list");
    const deep = list.querySelector('a[data-toc-id="deep"]');
    expect(deep?.closest("ol")?.closest("li")?.querySelector("a")?.textContent).toBe("Use");
    expect(list.querySelectorAll(".toc-sidebar-branch")).toHaveLength(3);
    expect(list.querySelector('a[data-toc-id="linux"]')?.getAttribute("data-toc-number")).toBe("1.1");
    const reopened = assignHeadingIds([
      ...new DOMParser().parseFromString("<h2>A</h2><h4>B</h4><h3>C</h3>", "text/html").body.children,
    ] as HTMLElement[]);
    const sub = buildTocList(reopened, "r").querySelectorAll("ol ol");
    expect(sub).toHaveLength(1);
  });
});

describe("sidebar", () => {
  test("too few headings change nothing", () => {
    setup("<h2>One</h2><h2>Two</h2>");
    expect(initTocSidebar(article, { nav, toggle })).toBeNull();
    expect(toggle.hidden).toBe(true);
    expect(initTocSidebar(article, { nav, toggle, minHeadings: 2, narrowQuery: WIDE })?.entries).toHaveLength(2);
    handle = null;
  });

  test("an article off any window is refused", () => {
    const detached = document.createElement("article");
    Object.defineProperty(detached, "ownerDocument", { value: { defaultView: null } });
    expect(() => initTocSidebar(detached, { nav, toggle })).toThrow(
      "initTocSidebar needs an article attached to a window",
    );
  });

  test("builds the nav, labels its controls, and opens wide by default", () => {
    const h = init();
    expect(h.entries.map((e) => e.id)).toEqual(["guide", "install", "linux", "mac", "use", "deep", "empty"]);
    expect(nav.classList.contains("toc-sidebar")).toBe(true);
    expect(nav.getAttribute("aria-label")).toBe("Contents");
    expect(toggle.getAttribute("aria-controls")).toBe("toc");
    expect(toggle.hidden).toBe(false);
    expect(root.classList.contains("toc-sidebar-active")).toBe(true);
    expect(root.getAttribute("data-toc-sidebar")).toBe("open");
    expect(root.style.getPropertyValue("--toc-sidebar-header-h")).toBe("48px");
    expect(nav.querySelector(".toc-sidebar-collapse")?.getAttribute("aria-label")).toBe("Collapse contents");
    expect(h.isNarrow()).toBe(false);
    h.destroy();
    expect(root.classList.contains("toc-sidebar-active")).toBe(false);
    expect(root.hasAttribute("data-toc-sidebar")).toBe(false);
    expect(toggle.hidden).toBe(true);
    handle = null;
  });

  test("the wide state is remembered, and blocked storage only loses the memory", () => {
    init();
    click(toggle);
    expect(root.getAttribute("data-toc-sidebar")).toBe("closed");
    expect(localStorage.getItem(TOC_SIDEBAR_STORAGE_KEY)).toBe("closed");
    handle?.destroy();
    setup();
    init();
    expect(root.getAttribute("data-toc-sidebar")).toBe("closed");
    click(nav.querySelector(".toc-sidebar-collapse"));
    expect(root.getAttribute("data-toc-sidebar")).toBe("open");

    const get = spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const set = spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    try {
      handle?.applyLayout();
      expect(root.getAttribute("data-toc-sidebar")).toBe("open");
      handle?.setOpen(false, true);
      expect(root.getAttribute("data-toc-sidebar")).toBe("closed");
    } finally {
      get.mockRestore();
      set.mockRestore();
    }
  });

  test("an author's nav label and toggle target are kept", () => {
    nav.setAttribute("aria-label", "Outline");
    toggle.setAttribute("aria-controls", "elsewhere");
    init({ storageKey: "mine" });
    expect(nav.getAttribute("aria-label")).toBe("Outline");
    expect(toggle.getAttribute("aria-controls")).toBe("elsewhere");
    click(toggle);
    expect(localStorage.getItem("mine")).toBe("closed");
  });

  test("a nav without an id prefixes its parts with toc-sidebar", () => {
    nav.removeAttribute("id");
    init();
    expect(nav.querySelector("ol")?.id).toBe("toc-sidebar-list");
    expect(toggle.hasAttribute("aria-controls")).toBe(false);
  });
});

describe("folds and branches", () => {
  test("each section folds beside its heading; the lone title and an empty section do not", () => {
    const h = init();
    expect(Object.keys(h.folds).sort()).toEqual(["deep", "install", "linux", "mac", "use"]);
    const install = h.folds.install;
    if (!install) throw new Error("no fold");
    expect(install.body.contains(article.querySelector("#linux"))).toBe(true);
    click(install.button);
    expect(install.body.hidden).toBe(true);
    expect(install.button.getAttribute("aria-expanded")).toBe("false");
    click(install.button);
    expect(install.body.hidden).toBe(false);
  });

  test("folds can be turned off", () => {
    expect(Object.keys(init({ folds: false }).folds)).toHaveLength(0);
    expect(article.querySelector(".toc-sidebar-fold")).toBeNull();
  });

  test("a branch button folds its part of the contents", () => {
    init();
    const branch = nav.querySelector<HTMLButtonElement>(".toc-sidebar-branch");
    const li = branch?.closest("li");
    click(branch ?? null);
    expect(li?.classList.contains("toc-sidebar-closed")).toBe(true);
    expect(li?.querySelector("ol")?.hidden).toBe(true);
    click(branch ?? null);
    expect(branch?.getAttribute("aria-expanded")).toBe("true");
  });
});

describe("navigation", () => {
  test("a link scrolls to the heading, records the fragment, focuses it and unfolds it", () => {
    const h = init();
    const install = h.folds.install;
    if (!install) throw new Error("no fold");
    click(install.button);
    const scrolled = spyOn(HTMLElement.prototype, "scrollIntoView");
    click(link("linux"));
    expect(window.location.hash).toBe("#linux");
    expect(install.body.hidden).toBe(false);
    expect(document.activeElement?.id).toBe("linux");
    expect(article.querySelector("#linux")?.getAttribute("tabindex")).toBe("-1");
    expect(link("linux")?.getAttribute("aria-current")).toBe("location");
    expect(link("install")?.classList.contains("toc-sidebar-trail")).toBe(true);
    expect(scrolled.mock.calls[0]?.[0]).toEqual({ behavior: "smooth", block: "start" });
    scrolled.mockRestore();
    h.go("missing");
    expect(window.location.hash).toBe("#linux");
  });

  test("clicks on plain nav text do nothing, and pushState failure falls back to the hash", () => {
    const h = init();
    click(nav.querySelector(".toc-sidebar-title"));
    nav.querySelector(".toc-sidebar-title")?.firstChild?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    const push = spyOn(window.history, "pushState").mockImplementation(() => {
      throw new Error("sandboxed");
    });
    try {
      h.go("use");
    } finally {
      push.mockRestore();
    }
    expect(window.location.hash).toBe("#use");
  });

  test("the fragment on load and on back/forward scrolls to its heading", () => {
    window.history.replaceState(null, "", "#mac");
    init();
    expect(link("mac")?.getAttribute("aria-current")).toBe("location");
    window.history.replaceState(null, "", "#use");
    window.dispatchEvent(new PopStateEvent("popstate"));
    expect(link("use")?.getAttribute("aria-current")).toBe("location");
    window.history.replaceState(null, "", "#%E0%A4%A");
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.history.replaceState(null, "", "/");
    window.dispatchEvent(new PopStateEvent("popstate"));
    expect(link("use")?.getAttribute("aria-current")).toBe("location");
  });

  test("the current entry is the last heading past the header, skipping folded ones", async () => {
    const tops: Record<string, number> = {
      guide: -400,
      install: -200,
      linux: -100,
      mac: 300,
      use: 600,
      deep: 900,
      empty: 1200,
    };
    const rect = spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return { top: tops[this.id] ?? 0 } as DOMRect;
    });
    try {
      const h = init();
      expect(link("linux")?.getAttribute("aria-current")).toBe("location");
      tops.mac = 10;
      window.dispatchEvent(new Event("scroll"));
      window.dispatchEvent(new Event("scroll"));
      await new Promise((resolve) => requestAnimationFrame(resolve));
      expect(link("mac")?.getAttribute("aria-current")).toBe("location");
      expect(link("linux")?.hasAttribute("aria-current")).toBe(false);
      const install = h.folds.install;
      if (install) click(install.button);
      h.refreshActive();
      expect(link("install")?.getAttribute("aria-current")).toBe("location");
      window.dispatchEvent(new Event("resize"));
      window.dispatchEvent(new Event("scroll"));
    } finally {
      rect.mockRestore();
    }
  });

  test("at the very bottom the last entry is current", () => {
    const rect = spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: 9999 } as DOMRect);
    Object.defineProperty(root, "scrollHeight", { configurable: true, value: 5000 });
    Object.defineProperty(window, "scrollY", { configurable: true, value: 5000 });
    try {
      init();
      expect(link("empty")?.getAttribute("aria-current")).toBe("location");
    } finally {
      rect.mockRestore();
      Reflect.deleteProperty(root, "scrollHeight");
      Reflect.deleteProperty(window, "scrollY");
    }
  });

  test("reduced motion jumps instead of scrolling smoothly", () => {
    const media = window.matchMedia;
    window.matchMedia = ((query: string) =>
      query.includes("reduce") ? ({ matches: true } as MediaQueryList) : media.call(window, query)) as typeof media;
    const scrolled = spyOn(HTMLElement.prototype, "scrollIntoView");
    try {
      init().go("use");
      expect(scrolled.mock.calls.at(-1)?.[0]).toEqual({ behavior: "auto", block: "start" });
    } finally {
      window.matchMedia = media;
      scrolled.mockRestore();
    }
  });
});

describe("narrow drawer", () => {
  test("opens closed, takes focus when opened and closes after a jump", () => {
    const h = init({ narrowQuery: NARROW });
    expect(h.isNarrow()).toBe(true);
    expect(root.getAttribute("data-toc-sidebar")).toBe("closed");
    click(toggle);
    expect(root.getAttribute("data-toc-sidebar")).toBe("open");
    expect(localStorage.getItem(TOC_SIDEBAR_STORAGE_KEY)).toBeNull();
    expect(document.activeElement === nav.querySelector('[aria-current="location"]')).toBe(true);
    click(link("use"));
    expect(root.getAttribute("data-toc-sidebar")).toBe("closed");
    click(toggle);
    expect(document.activeElement?.getAttribute("data-toc-id")).toBe("use");
  });

  test("the collapse control closes the drawer and hands focus back", () => {
    init({ narrowQuery: NARROW });
    click(toggle);
    click(nav.querySelector(".toc-sidebar-collapse"));
    expect(root.getAttribute("data-toc-sidebar")).toBe("closed");
    expect(document.activeElement === toggle).toBe(true);
  });

  test("Escape closes it, returning focus only from inside; so does a tap outside", () => {
    init({ narrowQuery: NARROW });
    const pressEscape = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    pressEscape();
    click(toggle);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    expect(root.getAttribute("data-toc-sidebar")).toBe("open");
    pressEscape();
    expect(root.getAttribute("data-toc-sidebar")).toBe("closed");
    expect(document.activeElement === toggle).toBe(true);
    click(toggle);
    (document.activeElement as HTMLElement).blur();
    pressEscape();
    expect(document.activeElement === toggle).toBe(false);
    click(toggle);
    click(nav.querySelector(".toc-sidebar-title"));
    expect(root.getAttribute("data-toc-sidebar")).toBe("open");
    click(article);
    expect(root.getAttribute("data-toc-sidebar")).toBe("closed");
    click(article);
    document.dispatchEvent(new Event("click"));
  });
});

describe("review", () => {
  test("is off by default and on by flag or predicate, needing a single heading", () => {
    init();
    expect(article.querySelector(".toc-sidebar-review")).toBeNull();
    handle?.destroy();
    setup("<h2>Only</h2><p>body</p>");
    init({ review: (a) => a.textContent?.includes("body") ?? false });
    expect(article.querySelectorAll(".toc-sidebar-review")).toHaveLength(1);
  });

  test("a section mark folds just that section; a subtree mark folds the subtree", () => {
    const h = init({ review: true });
    const section = (id: string) =>
      article.querySelector<HTMLButtonElement>(
        `.toc-sidebar-review[aria-label$="${h.entries.find((e) => e.id === id)?.text}"]`,
      );
    const subtree = (id: string) =>
      link(id)?.parentElement?.querySelector<HTMLButtonElement>(".toc-sidebar-review-nav");
    expect(section("linux")?.textContent).toBe("Mark reviewed");
    click(section("linux"));
    expect(section("linux")?.getAttribute("aria-pressed")).toBe("true");
    expect(h.folds.linux?.body.hidden).toBe(true);
    expect(subtree("install")?.textContent).toBe("Partial");
    expect(link("install")?.getAttribute("data-toc-reviewed")).toBe("mixed");
    click(subtree("install") ?? null);
    expect(subtree("install")?.textContent).toBe("Reviewed");
    expect(h.folds.install?.body.hidden).toBe(true);
    expect(h.folds.mac?.body.hidden).toBe(true);
    click(subtree("install") ?? null);
    expect(subtree("install")?.textContent).toBe("Review");
    click(section("empty"));
    expect(section("empty")?.nextElementSibling).toBeNull();
    expect(subtree("empty")?.textContent).toBe("Reviewed");
  });
});
