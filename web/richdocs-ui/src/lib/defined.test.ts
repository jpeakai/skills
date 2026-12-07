import { describe, expect, test } from "bun:test";

import { defined } from "./defined";

describe("defined", () => {
  test("passes a present value through, falsy ones included", () => {
    expect(defined(0, "zero")).toBe(0);
    expect(defined("", "empty")).toBe("");
    expect(defined(null, "null")).toBeNull();
  });

  test("throws, naming what is missing, on undefined", () => {
    expect(() => defined([1][1], "the second item")).toThrow("richdocs-ui: the second item is missing");
  });
});
