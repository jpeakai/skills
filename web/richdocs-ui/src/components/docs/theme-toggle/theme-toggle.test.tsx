import { afterEach, describe, expect, test } from "bun:test";

import { click, interact, render } from "@/test/render";
import { applyTheme, readTheme, ThemeToggle } from "./theme-toggle";

const root = document.documentElement;

/** Make the system preference dark or light for the next matchMedia call. */
function preferDark(dark: boolean): () => void {
  const real = window.matchMedia;
  window.matchMedia = ((query: string) => ({ ...real(query), matches: dark && query.includes("dark") })) as typeof real;
  return () => {
    window.matchMedia = real;
  };
}

/** Make localStorage throw, as a blocked one does. */
function blockStorage(): () => void {
  const real = Object.getOwnPropertyDescriptor(window, "localStorage");
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    get() {
      throw new Error("SecurityError");
    },
  });
  return () => {
    if (real) Object.defineProperty(window, "localStorage", real);
  };
}

afterEach(() => {
  root.removeAttribute("data-theme");
  root.removeAttribute("data-mode");
  localStorage.clear();
});

describe("reading the mode", () => {
  test("root attribute first, then the stored choice, then the system preference, then light", () => {
    root.setAttribute("data-theme", "dark");
    localStorage.setItem("theme", "light");
    expect(readTheme()).toBe("dark");
    root.removeAttribute("data-theme");
    expect(readTheme()).toBe("light");
    localStorage.setItem("theme", "dark");
    expect(readTheme()).toBe("dark");
    localStorage.clear();
    const restore = preferDark(true);
    expect(readTheme()).toBe("dark");
    restore();
    expect(readTheme()).toBe("light");
  });

  test("blocked storage falls through to the system preference, and applying still sets the root", () => {
    const unblock = blockStorage();
    try {
      expect(readTheme({ storageKey: "k", attribute: "data-mode" })).toBe("light");
      applyTheme("dark", { attribute: "data-mode" });
      expect(root.getAttribute("data-mode")).toBe("dark");
    } finally {
      unblock();
    }
  });
});

describe("theme toggle", () => {
  test("flips the mode, writes the root and storage, and reports each flip", async () => {
    const flips: string[] = [];
    localStorage.setItem("doc-theme", "dark");
    const { container } = await render(
      <ThemeToggle storageKey="doc-theme" className="host-button" onThemeChange={(m) => flips.push(m)}>
        Theme
      </ThemeToggle>,
    );
    const button = container.querySelector("button");
    expect(button?.getAttribute("aria-label")).toBe("Toggle theme");
    expect(button?.getAttribute("type")).toBe("button");
    expect(button?.className).toBe("host-button");
    // The effect brings the root in step with the stored mode, without writing storage.
    expect(root.getAttribute("data-theme")).toBe("dark");
    expect(button?.getAttribute("data-theme-mode")).toBe("dark");
    await interact(() => click(button));
    expect(root.getAttribute("data-theme")).toBe("light");
    expect(localStorage.getItem("doc-theme")).toBe("light");
    await interact(() => click(button));
    expect(flips).toEqual(["light", "dark"]);
  });

  test("a host onClick that prevents default stops the flip", async () => {
    root.setAttribute("data-theme", "light");
    const { container } = await render(<ThemeToggle onClick={(e) => e.preventDefault()} aria-label="Mode" />);
    const button = container.querySelector("button");
    await interact(() => click(button));
    expect(root.getAttribute("data-theme")).toBe("light");
    expect(button?.getAttribute("aria-label")).toBe("Mode");
  });
});
