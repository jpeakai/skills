import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  candidate_dirs,
  DEFAULT_FILE,
  default_profile_name,
  isFile,
  ProfileError,
  read_theme,
  resolve_profile,
  STORE,
  surface,
  THEME_FILE,
} from "./profile_resolver.ts";

const SCRATCH = resolve(import.meta.dir, "../../../tmp/design-profiles-tests");
const roots = () => {
  mkdirSync(SCRATCH, { recursive: true });
  const base = mkdtempSync(join(SCRATCH, "resolver-"));
  const project = join(base, "project");
  const home = join(base, "home");
  mkdirSync(project);
  mkdirSync(home);
  return { project, home };
};
const profile = (dir: string) => {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, THEME_FILE), ":root { --primary: #123456; }\n");
  return join(dir, THEME_FILE);
};

describe("the five-tier store (DT-001)", () => {
  test("looks in the project store, the user store, then each harness", () => {
    expect(candidate_dirs("brand", "richdocs", "/p", "/h")).toEqual([
      "/p/.design-profiles/brand",
      "/h/.design-profiles/brand",
      "/p/.codex/skills/richdocs/resources/profile/brand",
      "/p/.claude/skills/richdocs/resources/profile/brand",
      "/h/.codex/skills/richdocs/resources/profile/brand",
      "/h/.claude/skills/richdocs/resources/profile/brand",
    ]);
  });
  test("a profile is recognised by its theme.css, the first match winning", () => {
    const { project, home } = roots();
    const user = profile(join(home, STORE, "brand"));
    expect(resolve_profile("brand", "richdocs", project, home)).toBe(user);
    const local = profile(join(project, STORE, "brand"));
    expect(resolve_profile("brand", "richdocs", project, home)).toBe(local);
    mkdirSync(join(project, STORE, "seedonly"));
    writeFileSync(join(project, STORE, "seedonly", "seed.css"), "");
    expect(() => resolve_profile("seedonly", "richdocs", project, home)).toThrow("resolves nowhere");
  });
  test("the default profile resolves through the same order, and none means none", () => {
    const { project, home } = roots();
    expect(resolve_profile(null, "richdocs", project, home)).toBeNull();
    profile(join(home, ".claude/skills/richdocs/resources/profile/brand"));
    mkdirSync(join(home, STORE));
    writeFileSync(join(home, STORE, DEFAULT_FILE), "brand\n");
    expect(default_profile_name(project, home)).toBe("brand");
    expect(resolve_profile(null, "richdocs", project, home)).toContain(".claude/skills/richdocs");
    mkdirSync(join(project, STORE));
    writeFileSync(join(project, STORE, DEFAULT_FILE), "  \n");
    expect(() => default_profile_name(project, home)).toThrow(ProfileError);
  });
  test("isFile is false for directories and missing paths", () => {
    const { project } = roots();
    expect(isFile(project)).toBe(false);
    expect(isFile(join(project, "missing", "x"))).toBe(false);
  });
});

describe("read_theme", () => {
  const css = `/* built */
@import url("https://example.test/a;b.css");
:root {
  --background: #ffffff;
  --foreground: #111111;
  --link: var(--foreground);
  --font-sans: "A; B", sans-serif;
  --ring: var(--missing, #ff00ff);
  --mermaid-primaryColor: #eeeeff;
  --mermaid-look: neo;
}
.dark {
  --background: #000000;
  --foreground: #eeeeee;
}
[data-chart-palette="01"] { --chart-1: var(--palette-01-1); }`;
  test("parses :root as light and :root then .dark as dark", () => {
    const theme = read_theme(css, { resolve: false });
    expect(theme.light.link).toBe("var(--foreground)");
    expect(theme.dark.background).toBe("#000000");
    expect(theme.dark["font-sans"]).toBe('"A; B", sans-serif');
    expect(theme.light["chart-1"]).toBeUndefined();
  });
  test("resolves var() per mode, with fallbacks", () => {
    const theme = read_theme(css);
    expect(theme.light.link).toBe("#111111");
    expect(theme.dark.link).toBe("#eeeeee");
    expect(theme.dark.ring).toBe("#ff00ff");
  });
  test("fails on cycles and undefined names", () => {
    expect(() => read_theme(":root { --a: var(--b); --b: var(--a); }")).toThrow("cycle");
    expect(() => read_theme(":root { --a: var(--b); }")).toThrow("not defined");
    expect(read_theme("body { color: red; }")).toEqual({ light: {}, dark: {} });
  });
  test("selects one canvas surface's variables (DT-017)", () => {
    expect(surface(read_theme(css).light, "mermaid")).toEqual({
      primaryColor: "#eeeeff",
      look: "neo",
    });
  });
});
