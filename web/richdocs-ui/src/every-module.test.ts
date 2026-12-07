// Bun counts coverage only for modules a test loads, so a module no test
// imports would escape the per-file threshold. This loads every source module,
// which puts each one under the threshold whether or not a test covers it yet.
// The page entries run on import, so their own tests load them into a shell.
import { describe, expect, test } from "bun:test";
import { Glob } from "bun";

const ENTRIES = new Set(["viewer/main.tsx", "showcase/main.tsx", "dev.ts"]);

const modules = [...new Glob("**/*.{ts,tsx}").scanSync({ cwd: import.meta.dir })]
  .filter((path) => !/\.(test|d)\.tsx?$/.test(path) && !path.startsWith("test/") && !ENTRIES.has(path))
  .sort();

describe("every source module", () => {
  test("is found", () => {
    expect(modules).toContain("viewer/renderer.ts");
    expect(modules).not.toContain("every-module.test.ts");
  });

  test.each(modules)("%s loads", async (path) => {
    expect(await import(`./${path}`)).toBeObject();
  });
});
