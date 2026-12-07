import { beforeAll, describe, expect, test } from "bun:test";

import { failNext, log } from "@/test/duckdb-module";
import type * as DuckDb from "./duckdb";
import { SQL_ROWS } from "./fixtures";

const URL_ = new URL("../test/duckdb-module.ts", import.meta.url).href;

// A fresh copy of the module and a clean log: another file may have connected already.
let isLoaded: typeof DuckDb.isLoaded;
let numeric: typeof DuckDb.numeric;
let runQuery: typeof DuckDb.runQuery;
beforeAll(async () => {
  ({ isLoaded, numeric, runQuery } = (await import(`./duckdb?fresh=${Date.now()}`)) as typeof DuckDb);
  log.length = 0;
});

describe("numeric cells", () => {
  test("BigInt and HUGEINT become numbers; everything else passes through", () => {
    expect(numeric(5n)).toBe(5);
    expect(numeric({ toString: () => "-42" })).toBe(-42);
    expect(numeric({ toString: () => "1.5" })).toBe(1.5);
    expect(numeric({ a: 1 })).toEqual({ a: 1 });
    expect(numeric("7")).toBe("7");
    expect(numeric(null)).toBeNull();
  });
});

describe("runQuery", () => {
  test("a failed load is not cached: the next query retries it", async () => {
    failNext();
    expect(isLoaded()).toBe(false);
    await expect(runQuery(URL_, "SELECT service FROM requests")).rejects.toThrow("bundle unreachable");
    expect(isLoaded()).toBe(false);
  });

  test("loads DuckDB once, registers the fact table as a view, and returns numeric rows", async () => {
    const r = await runQuery(URL_, "SELECT service, requests, big, huge FROM requests");
    expect(isLoaded()).toBe(true);
    expect(r.cols).toEqual(["service", "requests", "big", "huge"]);
    expect(r.rows).toHaveLength(SQL_ROWS.length);
    expect(r.rows[0]).toEqual({ service: SQL_ROWS[0]?.service, requests: SQL_ROWS[0]?.requests, big: 7, huge: 12345 });
    await runQuery(URL_, "SELECT region FROM requests");
    expect(log.filter((l) => l.startsWith("instantiate"))).toHaveLength(2);
    expect(log).toContain("query:CREATE OR REPLACE VIEW requests AS SELECT * FROM read_json_auto('requests.json')");
    expect(log).toContain("worker:object");
  });

  test("a SQL error rejects with the engine's message", async () => {
    await expect(runQuery(URL_, "SELEC nonsense")).rejects.toThrow("Parser Error");
  });
});
