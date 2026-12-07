// A stand-in for the @duckdb/duckdb-wasm ES module the showcase imports from
// its CDN, for runQuery's tests. It runs the queries it is given against the
// rows registered as requests.json with a small table evaluator: enough SQL
// for SELECT columns FROM requests, so results are computed rather than canned.

interface Table {
  schema: { fields: { name: string }[] };
  toArray(): { toJSON(): Record<string, unknown> }[];
}

export const log: string[] = [];
let failNextConnect = false;

/** Make the next instantiation fail, as an unreachable CDN bundle does. */
export function failNext(): void {
  failNextConnect = true;
}

export function getJsDelivrBundles(): Record<string, unknown> {
  return { eh: { mainModule: "duckdb-eh.wasm", mainWorker: "https://cdn.test/duckdb-worker.js" } };
}

export async function selectBundle(bundles: Record<string, unknown>) {
  return bundles.eh as { mainModule: string; mainWorker: string };
}

export class ConsoleLogger {}

function table(rows: Record<string, unknown>[], cols: string[]): Table {
  return {
    schema: { fields: cols.map((name) => ({ name })) },
    toArray: () => rows.map((row) => ({ toJSON: () => row })),
  };
}

export class AsyncDuckDB {
  private files = new Map<string, string>();

  constructor(_logger: unknown, worker: Worker) {
    log.push(`worker:${typeof worker}`);
  }

  async instantiate(main: string): Promise<void> {
    log.push(`instantiate:${main}`);
    if (failNextConnect) {
      failNextConnect = false;
      throw new Error("bundle unreachable");
    }
  }

  async registerFileText(name: string, text: string): Promise<void> {
    this.files.set(name, text);
  }

  async connect() {
    const rows = (): Record<string, unknown>[] => JSON.parse(this.files.get("requests.json") ?? "[]");
    return {
      async query(sql: string): Promise<Table> {
        log.push(`query:${sql.split("\n")[0]}`);
        if (sql.startsWith("CREATE")) return table([], []);
        const match = /^SELECT (.+) FROM requests$/.exec(sql.trim());
        if (!match) throw new Error(`Parser Error: ${sql}`);
        const cols = (match[1] ?? "").split(",").map((c) => c.trim());
        // 64-bit sums arrive as BigInt and HUGEINT as an object printing the integer.
        const huge = { toString: () => "12345" };
        return table(
          rows().map((r) => Object.fromEntries(cols.map((c) => [c, c === "big" ? 7n : c === "huge" ? huge : r[c]]))),
          cols,
        );
      },
    };
  }
}
