// Heading sidebar and section folds for an imperatively rendered article.
//
// Everything is derived from the rendered headings and holds no authoring
// state, so re-rendering the article and calling initTocSidebar again always
// rebuilds the sidebar. Call it after the article HTML is in place and before
// any embedded diagram is upgraded, so only authored headings are indexed.

import "./toc-sidebar.css";
import { outlineNumbers, type ReviewState, reviewState, slugify, subtreeRange, uniqueId } from "./slug";

export { outlineNumbers, slugify } from "./slug";

// Fewer headings than this and a sidebar is noise: the page keeps its
// single-column layout and the toggle stays hidden.
export const TOC_SIDEBAR_MIN_HEADINGS = 3;
export const TOC_SIDEBAR_SELECTOR = "h1, h2, h3, h4";
// Only the wide layout remembers its state. The narrow drawer always opens
// closed, because a drawer remembered open would cover the article on load.
export const TOC_SIDEBAR_STORAGE_KEY = "toc-sidebar";
// The sidebar (16rem) plus a 52rem article column, plus gutters. Below this
// the sidebar becomes a drawer over the article. Keep in step with the CSS.
export const TOC_SIDEBAR_NARROW_QUERY = "(max-width: 72rem)";

export interface TocSidebarOptions {
  /** Element that receives the sidebar. Its children are replaced. */
  nav: HTMLElement;
  /** Header button that opens the narrow drawer. Unhidden when the sidebar is on. */
  toggle: HTMLElement;
  /** Sticky bar headings must land below. Measured into `--toc-sidebar-header-h`. */
  header?: HTMLElement | null;
  /** Headings to index. Defaults to h1 to h4. */
  selector?: string;
  /** `false` skips section folding. Defaults to on. */
  folds?: boolean;
  /** Fewest headings that switch the sidebar on. Defaults to 3; review mode needs 1. */
  minHeadings?: number;
  /** localStorage key for the wide open/closed state. Defaults to `toc-sidebar`. */
  storageKey?: string;
  /** Media query below which the sidebar is a drawer. Defaults to `(max-width: 72rem)`. */
  narrowQuery?: string;
  /** Memory-only review controls, or a predicate on the article. Defaults to off. */
  review?: boolean | ((article: HTMLElement) => boolean);
}

export interface TocEntry {
  level: number;
  id: string;
  text: string;
  el: HTMLElement;
}

export interface TocFold {
  button: HTMLButtonElement;
  body: HTMLElement;
}

export interface TocSidebarHandle {
  entries: TocEntry[];
  folds: Record<string, TocFold>;
  /** Scroll to a heading, record its fragment and focus it. */
  go(id: string): void;
  setOpen(open: boolean, persist: boolean): void;
  isNarrow(): boolean;
  applyLayout(): void;
  refreshActive(): void;
  /** Remove every listener this controller added and the root state it set. */
  destroy(): void;
}

const ROOT_CLASS = "toc-sidebar-active";
const ROOT_STATE = "data-toc-sidebar";
const HEADER_VAR = "--toc-sidebar-header-h";
const LINK_ID = "data-toc-id";

// Give every heading a stable, unique id. An id already on a heading is kept.
// Duplicates take -1, -2, ... in document order, so the same article always
// yields the same anchors. Ids already on the page are reserved first, so a
// heading can never steal another element's id. `data-toc-label` overrides
// the entry text, for a heading whose own text is filled in later by script.
export function assignHeadingIds(headings: HTMLElement[], doc: Document = document): TocEntry[] {
  const used = new Set<string>();
  for (const el of doc.querySelectorAll("[id]")) used.add(el.id);
  return headings.map((h) => {
    const text = (h.getAttribute("data-toc-label") ?? h.textContent ?? "").trim();
    if (!h.id) {
      h.id = uniqueId(slugify(text), (id) => used.has(id));
      used.add(h.id);
    }
    return { level: Number(h.tagName.charAt(1)), id: h.id, text, el: h };
  });
}

const NUMBER_ATTR = "data-toc-number";

/**
 * Number the article's headings by nesting (1, 1.1, 1.1.1), with the same
 * tree the sidebar builds, and return how many were numbered. The number is
 * an attribute rendered by CSS, so heading text, ids and anchors never change.
 * Works with or without a sidebar; the sidebar mirrors numbers it finds.
 */
export function numberHeadings(article: HTMLElement, selector: string = TOC_SIDEBAR_SELECTOR): number {
  const headings = Array.from(article.querySelectorAll<HTMLElement>(selector));
  const numbers = outlineNumbers(headings.map((h) => Number(h.tagName.charAt(1))));
  let numbered = 0;
  headings.forEach((h, i) => {
    const number = numbers[i];
    if (number) {
      h.setAttribute(NUMBER_ATTR, number);
      numbered += 1;
    } else {
      h.removeAttribute(NUMBER_ATTR);
    }
  });
  article.classList.add("toc-sidebar-numbered");
  return numbered;
}

interface Frame {
  level: number | null;
  list: HTMLOListElement;
  last: HTMLLIElement | null;
}

// Nest entries into lists by heading level. A skipped level (h2 then h4) nests
// one step, not two, and a shallower heading after a deep run climbs back out
// to the nearest list that holds its level. Each row is a branch button (or a
// spacer, for a leaf) followed by the link, so every level can be folded.
export function buildTocList(entries: TocEntry[], idPrefix: string, doc: Document = document): HTMLOListElement {
  const root = doc.createElement("ol");
  root.id = `${idPrefix}-list`;
  root.className = "toc-sidebar-list";
  // The outermost frame is never popped, so it stands in for an empty stack.
  const outer: Frame = { level: null, list: root, last: null };
  const frames: Frame[] = [outer];
  const innermost = (): Frame => frames.at(-1) ?? outer;
  for (const e of entries) {
    while (frames.length > 1 && e.level < (innermost().level ?? 0)) frames.pop();
    let top = innermost();
    if (top.level === null) top.level = e.level;
    if (e.level > top.level && top.last) {
      // Reopen the entry's list when a deeper run already made one, so a
      // skipped level never leaves the entry with two child lists.
      const open = top.last.lastElementChild;
      const sub = open instanceof HTMLOListElement ? open : doc.createElement("ol");
      top.last.appendChild(sub);
      top = { level: e.level, list: sub, last: null };
      frames.push(top);
    }
    const li = doc.createElement("li");
    const row = doc.createElement("div");
    row.className = "toc-sidebar-row";
    const spacer = doc.createElement("span");
    spacer.className = "toc-sidebar-spacer";
    const a = doc.createElement("a");
    a.href = `#${encodeURIComponent(e.id)}`;
    a.textContent = e.text;
    a.setAttribute(LINK_ID, e.id);
    const number = e.el.getAttribute(NUMBER_ATTR);
    if (number) a.setAttribute(NUMBER_ATTR, number);
    a.className = `toc-sidebar-level-${e.level}`;
    row.append(spacer, a);
    li.appendChild(row);
    top.list.appendChild(li);
    top.last = li;
  }
  // A row learns it is a branch only once a child arrives, so swap the spacer
  // for a toggle afterwards rather than guessing ahead.
  root.querySelectorAll("li").forEach((li) => {
    const sub = li.lastElementChild;
    if (!(sub instanceof HTMLOListElement)) return;
    const a = li.querySelector(`a[${LINK_ID}]`);
    const spacer = li.querySelector(".toc-sidebar-spacer");
    if (!a || !spacer) return;
    sub.id = `${idPrefix}-sub-${a.getAttribute(LINK_ID)}`;
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "toc-sidebar-branch";
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-controls", sub.id);
    btn.setAttribute("aria-label", `Subsections of ${a.textContent}`);
    spacer.replaceWith(btn);
  });
  return root;
}

// Open or close one branch of the contents tree.
function setBranch(li: HTMLLIElement, open: boolean): void {
  const btn = li.querySelector(":scope > .toc-sidebar-row > .toc-sidebar-branch");
  const sub = li.lastElementChild;
  if (!btn || !(sub instanceof HTMLOListElement)) return;
  li.classList.toggle("toc-sidebar-closed", !open);
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  sub.hidden = !open;
}

// The heading a node starts, if any: a bare heading, or one already wrapped in
// a fold head by an earlier (deeper) pass.
function foldLevel(node: Node): number {
  if (!(node instanceof Element)) return 0;
  const el = node.classList.contains("toc-sidebar-fold-head") ? node.lastElementChild : node;
  const m = el ? /^H([1-6])$/.exec(el.tagName) : null;
  return m ? Number(m[1]) : 0;
}

// Make every section foldable in place. A section is a heading plus everything
// after it up to the next heading at the same level or shallower. Deepest first
// (reverse document order), so a parent sweeps up its already-wrapped children.
// The lone shallowest heading is the document title: folding it would fold the
// whole page, so it gets no button. Nor does a heading with nothing under it.
// The button sits BESIDE the heading, not inside it, so the heading's text (and
// so its accessible name, anchor and contents entry) is left untouched.
function initFolds(entries: TocEntry[], doc: Document): Record<string, TocFold> {
  const folds: Record<string, TocFold> = {};
  if (!entries.length) return folds;
  const top = Math.min(...entries.map((e) => e.level));
  const loneTop = entries.filter((e) => e.level === top).length === 1;

  for (const e of entries.slice().reverse()) {
    if (loneTop && e.level === top) continue;
    const h = e.el;
    const bodyNodes: ChildNode[] = [];
    for (let n = h.nextSibling; n; n = n.nextSibling) {
      const lv = foldLevel(n);
      if (lv && lv <= e.level) break;
      bodyNodes.push(n);
    }
    if (!bodyNodes.some((n) => n instanceof Element || (n.textContent ?? "").trim())) continue;

    const body = doc.createElement("div");
    body.className = "toc-sidebar-fold-body";
    body.id = uniqueId(`toc-sidebar-fold-${e.id}`, (id) => doc.getElementById(id) !== null);
    body.append(...bodyNodes);

    const head = doc.createElement("div");
    head.className = `toc-sidebar-fold-head toc-sidebar-fold-level-${e.level}`;
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.className = "toc-sidebar-fold";
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-controls", body.id);
    btn.setAttribute("aria-label", `Section ${e.text}`);
    h.before(head);
    head.append(btn, h);
    head.after(body);
    folds[e.id] = { button: btn, body };
  }
  return folds;
}

// Fold or unfold one section. A folded body keeps its layout width (see the
// CSS), so a chart or diagram re-rendered while folded still measures a box.
function setFold(fold: TocFold, open: boolean): void {
  fold.button.setAttribute("aria-expanded", open ? "true" : "false");
  fold.body.hidden = !open;
}

type Listen = <K extends keyof WindowEventMap>(
  target: Window | Document | HTMLElement,
  type: K,
  handler: (event: WindowEventMap[K]) => void,
  options?: AddEventListenerOptions,
) => void;

const SUBTREE_REVIEW_LABEL: Record<ReviewState, string> = { true: "Reviewed", mixed: "Partial", false: "Review" };

// Review is opt-in and lives only in this controller's closure. Sidebar
// buttons toggle an entire heading subtree; article buttons toggle just that
// section. Aggregate sidebar status is mixed until the whole subtree is done.
function initReview(
  entries: TocEntry[],
  folds: Record<string, TocFold>,
  links: Record<string, HTMLAnchorElement>,
  doc: Document,
  listen: Listen,
): void {
  const reviewed = new Set<string>();
  const controls: Record<string, { section: HTMLButtonElement; nav: HTMLButtonElement }> = {};
  const levels = entries.map((e) => e.level);
  const subtree = (entry: TocEntry): TocEntry[] => {
    const [start, end] = subtreeRange(levels, entries.indexOf(entry));
    return entries.slice(start, end);
  };
  const button = (label: string): HTMLButtonElement => {
    const b = doc.createElement("button");
    b.type = "button";
    b.className = "toc-sidebar-review";
    b.setAttribute("aria-label", label);
    return b;
  };
  const sync = (): void => {
    for (const entry of entries) {
      const c = controls[entry.id];
      const link = links[entry.id];
      if (!c || !link) continue;
      const group = subtree(entry);
      const state = reviewState(group.filter((e) => reviewed.has(e.id)).length, group.length);
      const done = reviewed.has(entry.id);
      c.nav.setAttribute("aria-pressed", state);
      c.nav.textContent = SUBTREE_REVIEW_LABEL[state];
      link.setAttribute("data-toc-reviewed", state);
      c.section.setAttribute("aria-pressed", done ? "true" : "false");
      c.section.textContent = done ? "Reviewed" : "Mark reviewed";
    }
  };
  const set = (entry: TocEntry, value: boolean, recursive: boolean): void => {
    for (const e of recursive ? subtree(entry) : [entry]) {
      if (value) reviewed.add(e.id);
      else reviewed.delete(e.id);
      const fold = folds[e.id];
      if (fold) setFold(fold, !value);
    }
    sync();
  };
  for (const entry of entries) {
    const section = button(`Reviewed section: ${entry.text}`);
    const nav = button(`Reviewed subtree: ${entry.text}`);
    nav.classList.add("toc-sidebar-review-nav");
    // Keep the heading last in its fold head: foldLevel relies on that.
    if (folds[entry.id]) entry.el.before(section);
    else entry.el.after(section);
    links[entry.id]?.parentElement?.appendChild(nav);
    controls[entry.id] = { section, nav };
    listen(section, "click", () => set(entry, !reviewed.has(entry.id), false));
    listen(nav, "click", () => set(entry, nav.getAttribute("aria-pressed") !== "true", true));
  }
  sync();
}

/**
 * The headings to index and whether review is on, or null headings when there
 * are too few to switch the sidebar on.
 */
function indexedHeadings(
  article: HTMLElement,
  options: TocSidebarOptions,
): { headings: HTMLElement[] | null; review: boolean } {
  const headings = Array.from(article.querySelectorAll<HTMLElement>(options.selector ?? TOC_SIDEBAR_SELECTOR));
  const review = typeof options.review === "function" ? options.review(article) : options.review === true;
  const fewest = review ? 1 : (options.minHeadings ?? TOC_SIDEBAR_MIN_HEADINGS);
  return { headings: headings.length < fewest ? null : headings, review };
}

/**
 * The sidebar's own head: a title and the collapse control. On the wide layout
 * a collapsed sidebar shrinks to a rail holding just this control, so there is
 * always a way back in exactly where the reader left it.
 */
function buildHead(doc: Document, idPrefix: string): { head: HTMLDivElement; collapse: HTMLButtonElement } {
  const head = doc.createElement("div");
  head.className = "toc-sidebar-head";
  const title = doc.createElement("span");
  title.className = "toc-sidebar-title";
  title.textContent = "Contents";
  const collapse = doc.createElement("button");
  collapse.type = "button";
  collapse.id = `${idPrefix}-collapse`;
  collapse.className = "toc-sidebar-collapse";
  collapse.setAttribute("aria-controls", `${idPrefix}-list`);
  const collapseMark = doc.createElement("span");
  collapseMark.setAttribute("aria-hidden", "true");
  collapseMark.textContent = "‹";
  collapse.appendChild(collapseMark);
  head.append(title, collapse);
  return { head, collapse };
}

/** Class the nav and its toggle, labelling them only where the host has not. */
function markControls(nav: HTMLElement, toggle: HTMLElement): void {
  nav.classList.add("toc-sidebar");
  if (!nav.hasAttribute("aria-label")) nav.setAttribute("aria-label", "Contents");
  toggle.classList.add("toc-sidebar-toggle");
  if (nav.id && !toggle.hasAttribute("aria-controls")) toggle.setAttribute("aria-controls", nav.id);
}

/** Show the sidebar open or closed on the root, the header toggle and the collapse control. */
function paintOpenState(root: HTMLElement, toggle: HTMLElement, collapse: HTMLElement, open: boolean): void {
  root.setAttribute(ROOT_STATE, open ? "open" : "closed");
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  collapse.setAttribute("aria-expanded", open ? "true" : "false");
  collapse.setAttribute("aria-label", open ? "Collapse contents" : "Expand contents");
}

/** The open or closed state remembered across pages; blocked storage only loses the memory. */
function rememberedState(win: Window, storageKey: string): { stored(): string | null; store(state: string): void } {
  return {
    stored() {
      try {
        return win.localStorage.getItem(storageKey);
      } catch {
        return null;
      }
    },
    store(state) {
      try {
        win.localStorage.setItem(storageKey, state);
      } catch {
        // Storage can be blocked; the state still applies to this page view.
      }
    },
  };
}

/** The heading id the URL fragment names, decoded when it can be. */
function idFromHash(win: Window): string | null {
  const raw = win.location.hash.slice(1);
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

interface DrawerDismissal {
  doc: Document;
  nav: HTMLElement;
  toggle: HTMLElement;
  listen: Listen;
  isOpenDrawer(): boolean;
  close(): void;
}

/** Escape or a tap outside closes the open drawer; Escape hands focus back to its button. */
function dismissDrawer({ doc, nav, toggle, listen, isOpenDrawer, close }: DrawerDismissal): void {
  listen(doc, "keydown", (e) => {
    if (e.key !== "Escape" || !isOpenDrawer()) return;
    const inside = nav.contains(doc.activeElement);
    close();
    if (inside) toggle.focus();
  });
  listen(doc, "click", (e) => {
    if (!isOpenDrawer()) return;
    const target = e.target instanceof Node ? e.target : null;
    if (target && (nav.contains(target) || toggle.contains(target))) return;
    close();
  });
}

const elementOf = (target: EventTarget | null): Element | null =>
  target instanceof Element ? target : target instanceof Node ? target.parentElement : null;

/**
 * Build the sidebar and section folds for `article` and wire the toggles.
 * Returns null, changing nothing, when the article has too few headings.
 */
export function initTocSidebar(article: HTMLElement, options: TocSidebarOptions): TocSidebarHandle | null {
  const { nav, toggle } = options;
  const doc = article.ownerDocument;
  const win = doc.defaultView;
  if (!win) throw new Error("initTocSidebar needs an article attached to a window");
  const header = options.header ?? null;
  const storageKey = options.storageKey ?? TOC_SIDEBAR_STORAGE_KEY;
  const root = doc.documentElement;
  const { headings, review } = indexedHeadings(article, options);
  if (!headings) return null;

  const cleanups: (() => void)[] = [];
  const listen: Listen = (target, type, handler, opts) => {
    const listener = handler as EventListener;
    target.addEventListener(type, listener, opts);
    cleanups.push(() => target.removeEventListener(type, listener, opts));
  };

  const idPrefix = nav.id || "toc-sidebar";
  const entries = assignHeadingIds(headings, doc);
  const links: Record<string, HTMLAnchorElement> = {};

  const { head, collapse } = buildHead(doc, idPrefix);
  markControls(nav, toggle);
  nav.replaceChildren(head, buildTocList(entries, idPrefix, doc));
  nav.querySelectorAll<HTMLAnchorElement>(`a[${LINK_ID}]`).forEach((a) => {
    links[a.getAttribute(LINK_ID) ?? ""] = a;
  });

  const folds = options.folds === false ? {} : initFolds(entries, doc);
  for (const fold of Object.values(folds)) {
    listen(fold.button, "click", () => setFold(fold, fold.button.getAttribute("aria-expanded") !== "true"));
  }
  if (review) initReview(entries, folds, links, doc, listen);

  const mql = win.matchMedia(options.narrowQuery ?? TOC_SIDEBAR_NARROW_QUERY);
  const isNarrow = (): boolean => mql.matches;

  const { stored, store } = rememberedState(win, storageKey);

  // Sticky header height, so headings scroll to just below it rather than under it.
  const measureHeader = (): number => {
    const h = (header ? header.offsetHeight : 0) || 48;
    root.style.setProperty(HEADER_VAR, `${h}px`);
    return h;
  };

  const setOpen = (open: boolean, persist: boolean): void => {
    paintOpenState(root, toggle, collapse, open);
    if (persist && !isNarrow()) store(open ? "open" : "closed");
  };

  // Wide: honour the remembered state (open by default). Narrow: always closed.
  const applyLayout = (): void => {
    measureHeader();
    setOpen(isNarrow() ? false : stored() !== "closed", false);
  };

  // The current entry carries aria-current. Its ancestors carry a trail mark,
  // so when a branch is folded shut its visible parent still shows the place.
  let active: string | null = null;
  const setActive = (id: string | null): void => {
    if (id === active) return;
    if (active) links[active]?.removeAttribute("aria-current");
    for (const a of nav.querySelectorAll(".toc-sidebar-trail")) a.classList.remove("toc-sidebar-trail");
    active = id;
    const link = id ? links[id] : undefined;
    if (!link) return;
    link.setAttribute("aria-current", "location");
    for (let li = link.closest("li")?.parentElement?.closest("li"); li; li = li.parentElement?.closest("li")) {
      li.querySelector(`a[${LINK_ID}]`)?.classList.add("toc-sidebar-trail");
    }
  };

  // A heading inside a folded section is not on screen, whatever its box says.
  const isFolded = (el: HTMLElement): boolean => el.closest(".toc-sidebar-fold-body[hidden]") !== null;

  // The current entry is the last visible heading whose top has passed under
  // the header. Before the first heading is reached, the first entry is
  // current. The line sits below the heading's scroll-margin-top (0.75rem in
  // the CSS), or a heading just jumped to would land a few pixels short of it
  // and lose the mark. At the very bottom the last entry wins: short closing
  // sections can never scroll up to the line, and would otherwise never be
  // marked at all.
  const refreshActive = (): void => {
    const line = measureHeader() + 24;
    let current = entries[0]?.id ?? null;
    for (const entry of entries) {
      if (isFolded(entry.el)) continue;
      if (entry.el.getBoundingClientRect().top <= line) current = entry.id;
      else break;
    }
    const page = doc.documentElement;
    if (page.scrollHeight > win.innerHeight && win.innerHeight + win.scrollY >= page.scrollHeight - 2) {
      current = entries.at(-1)?.id ?? current;
    }
    setActive(current);
  };

  const reducedMotion = (): boolean => win.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Unfold whatever hides a heading: its own section, and every section around it.
  const reveal = (target: HTMLElement): void => {
    const fold = folds[target.id];
    if (fold) setFold(fold, true);
    for (
      let body = target.closest<HTMLElement>(".toc-sidebar-fold-body");
      body;
      body = body.parentElement?.closest<HTMLElement>(".toc-sidebar-fold-body") ?? null
    ) {
      doc
        .querySelector(`.toc-sidebar-fold[aria-controls="${CSS.escape(body.id)}"]`)
        ?.setAttribute("aria-expanded", "true");
      body.hidden = false;
    }
  };

  const scrollToId = (id: string, smooth: boolean): boolean => {
    const target = doc.getElementById(id);
    if (!target) return false;
    reveal(target);
    target.scrollIntoView({ behavior: smooth && !reducedMotion() ? "smooth" : "auto", block: "start" });
    setActive(id);
    return true;
  };

  // Select an entry: scroll, record the fragment, and move keyboard focus to
  // the heading so the next Tab continues from there, not from the sidebar.
  const go = (id: string): void => {
    if (!scrollToId(id, true)) return;
    const hash = `#${encodeURIComponent(id)}`;
    try {
      win.history.pushState(null, "", hash);
    } catch {
      win.location.hash = hash;
    }
    const target = doc.getElementById(id);
    if (target) {
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
    if (isNarrow()) setOpen(false, false);
  };

  listen(nav, "click", (e) => {
    const target = elementOf(e.target);
    const branch = target?.closest(".toc-sidebar-branch");
    if (branch) {
      const li = branch.closest("li");
      if (li) setBranch(li, branch.getAttribute("aria-expanded") !== "true");
      return;
    }
    const a = target?.closest(`a[${LINK_ID}]`);
    if (!a) return;
    e.preventDefault();
    go(a.getAttribute(LINK_ID) ?? "");
  });

  // Opening the drawer moves focus into it: the nav sits after the header in
  // document order, so Tab from the button would otherwise skip past it. The
  // wide sidebar is already in the flow and leaves focus where it is.
  const flip = (): boolean => {
    const open = root.getAttribute(ROOT_STATE) !== "open";
    setOpen(open, true);
    if (open && isNarrow()) {
      const first = (active && links[active]) || nav.querySelector<HTMLAnchorElement>(`a[${LINK_ID}]`);
      first?.focus();
    }
    return open;
  };
  listen(toggle, "click", () => {
    flip();
  });

  // The sidebar's own control. In the drawer it is the close button, and hands
  // focus back to the header button that opened the drawer.
  listen(collapse, "click", () => {
    const open = flip();
    if (!open && isNarrow()) toggle.focus();
  });

  dismissDrawer({
    doc,
    nav,
    toggle,
    listen,
    isOpenDrawer: () => isNarrow() && root.getAttribute(ROOT_STATE) === "open",
    close: () => setOpen(false, false),
  });

  // The article is rendered after load, so the browser's own jump to the
  // fragment has already missed. Redo it now, and again on back/forward.
  listen(win, "popstate", () => {
    const id = idFromHash(win);
    if (id) scrollToId(id, false);
  });

  let frame = 0;
  listen(
    win,
    "scroll",
    () => {
      if (frame) return;
      frame = win.requestAnimationFrame(() => {
        frame = 0;
        refreshActive();
      });
    },
    { passive: true },
  );
  cleanups.push(() => {
    if (frame) win.cancelAnimationFrame(frame);
  });

  mql.addEventListener("change", applyLayout);
  cleanups.push(() => mql.removeEventListener("change", applyLayout));
  listen(win, "resize", () => {
    measureHeader();
  });

  root.classList.add(ROOT_CLASS);
  toggle.hidden = false;
  applyLayout();
  const initial = idFromHash(win);
  if (!(initial && scrollToId(initial, false))) refreshActive();

  return {
    entries,
    folds,
    go,
    setOpen,
    isNarrow,
    applyLayout,
    refreshActive,
    destroy() {
      for (const cleanup of cleanups.splice(0)) cleanup();
      root.classList.remove(ROOT_CLASS);
      root.removeAttribute(ROOT_STATE);
      root.style.removeProperty(HEADER_VAR);
      toggle.hidden = true;
    },
  };
}
