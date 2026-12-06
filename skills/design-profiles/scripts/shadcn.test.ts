import { describe, expect, test } from "bun:test";
import { decode, resolvePreset } from "./shadcn.ts";
import { preset_seed_css } from "./shadcn_profile.ts";

describe("the shadcn adapter (DT-006)", () => {
  test("decodes a preset code with the public decoder, offline", () => {
    expect(decode("b5cR4pgAc")).toEqual({
      style: "nova",
      baseColor: "neutral",
      theme: "violet",
      chartColor: "teal",
      font: "inter",
      fontHeading: "inherit",
      iconLibrary: "lucide",
      radius: "small",
      menuAccent: "subtle",
      menuColor: "default-translucent",
    });
    expect(decode("a0").fontHeading).toBe("inherit");
    expect(() => decode("not-a-code")).toThrow("invalid shadcn preset");
  });
  test("resolves registry values that write a seed (network)", async () => {
    const snapshot = await resolvePreset("b5cR4pgAc");
    expect(snapshot.cssVars.light["chart-1"]).toBe("oklch(0.855 0.138 181.071)");
    expect(snapshot.fonts[0]?.font?.family).toBe("'Inter Variable', sans-serif");
    expect(preset_seed_css(snapshot)).toContain("--chart-1: oklch(0.855 0.138 181.071);");
  }, 30000);
});
