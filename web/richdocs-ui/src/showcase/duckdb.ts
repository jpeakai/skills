// An analytical SQL engine, DuckDB compiled to WebAssembly, running entirely in
// the browser: no server, no key, no upload. It loads on the first query.

import { SQL_ROWS } from "./fixtures";

interface ArrowTable {
  schema: { fields: { name: string }[] };
  toArray(): { toJSON(): Record<string, unknown> }[];
}

interface Connection {
  query(sql: string): Promise<ArrowTable>;
}

interface Bundle {
  mainModule: string;
  mainWorker: string;
  pthreadWorker?: string;
}

// The part of @duckdb/duckdb-wasm this page uses.
interface DuckDbModule {
  getJsDelivrBundles(): Record<string, unknown>;
  selectBundle(bundles: Record<string, unknown>): Promise<Bundle>;
  ConsoleLogger: new () => unknown;
  AsyncDuckDB: new (
    logger: unknown,
    worker: Worker,
  ) => {
    instantiate(main: string, pthread?: string): Promise<void>;
    registerFileText(name: string, text: string): Promise<void>;
    connect(): Promise<Connection>;
  };
}

export interface QueryResult {
  cols: string[];
  rows: Record<string, unknown>[];
}

let ready: Promise<Connection> | null = null;

async function connect(url: string): Promise<Connection> {
  const duckdb = (await import(/* @vite-ignore */ url)) as DuckDbModule;
  // selectBundle picks a bundle that needs no SharedArrayBuffer, so no COOP/COEP.
  const bundle = await duckdb.selectBundle(duckdb.getJsDelivrBundles());
  // A CDN worker URL cannot go to `new Worker` directly; a same-origin blob
  // that imports it can.
  const workerUrl = URL.createObjectURL(
    new Blob([`importScripts("${bundle.mainWorker}");`], { type: "text/javascript" }),
  );
  const db = new duckdb.AsyncDuckDB(new duckdb.ConsoleLogger(), new Worker(workerUrl));
  await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
  URL.revokeObjectURL(workerUrl);
  await db.registerFileText("requests.json", JSON.stringify(SQL_ROWS));
  const conn = await db.connect();
  // A view over the registered JSON, so a query reads a plain table name.
  await conn.query("CREATE OR REPLACE VIEW requests AS SELECT * FROM read_json_auto('requests.json')");
  return conn;
}

export function isLoaded(): boolean {
  return ready !== null;
}

/**
 * A cell as a number where it holds one. 64-bit aggregates arrive as BigInt,
 * and a SUM over BIGINT is a HUGEINT, which arrives as an object whose string
 * form is the integer; both become numbers, so a chart can plot them.
 */
export function numeric(v: unknown): unknown {
  if (typeof v === "bigint") return Number(v);
  if (v !== null && typeof v === "object" && /^-?\d+(\.\d+)?$/.test(String(v))) return Number(String(v));
  return v;
}

/** Run one query; every numeric cell comes back as a number. */
export async function runQuery(url: string, sql: string): Promise<QueryResult> {
  // A failed load is retried by the next query rather than cached.
  ready ??= connect(url).catch((error: unknown) => {
    ready = null;
    throw error;
  });
  const table = await (await ready).query(sql);
  const cols = table.schema.fields.map((f) => f.name);
  const rows = table.toArray().map((row) => {
    const o = row.toJSON();
    return Object.fromEntries(cols.map((c) => [c, numeric(o[c])]));
  });
  return { cols, rows };
}
