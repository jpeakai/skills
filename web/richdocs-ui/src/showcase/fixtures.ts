// The showcase's fixed content: a dense graph, a system at two densities, a
// fact table for SQL and a tour itinerary for the map. Brand-free, so every brand is judged
// on the same material.

import type { ElementDefinition } from "cytoscape";

import { defined } from "@/lib/defined";

// Six compound clusters, each carrying a `category` so it is tinted by that
// category's hue, plus their leaf services and cross-cluster flows. This
// exercises compound layout, categorical hues and label legibility at once.
export const GRAPH_ELEMENTS: ElementDefinition[] = [
  { data: { id: "edge", label: "Edge", category: "Networking" } },
  { data: { id: "sec", label: "Security", category: "Security" } },
  { data: { id: "compute", label: "Compute", category: "Compute" } },
  { data: { id: "integ", label: "Integration", category: "Integration" } },
  { data: { id: "data", label: "Data", category: "Database" } },
  { data: { id: "store", label: "Storage", category: "Storage" } },

  { data: { id: "cdn", label: "CDN", parent: "edge" } },
  { data: { id: "lb", label: "Load Balancer", parent: "edge", variant: "alt" } },
  { data: { id: "waf", label: "WAF", parent: "sec" } },
  { data: { id: "authz", label: "Authorizer", parent: "sec", variant: "alt" } },
  { data: { id: "api", label: "API Service", parent: "compute" } },
  { data: { id: "worker", label: "Worker", parent: "compute", variant: "alt" } },
  { data: { id: "agent", label: "Agent", parent: "compute" } },
  { data: { id: "queue", label: "Queue", parent: "integ" } },
  { data: { id: "bus", label: "Event Bus", parent: "integ", variant: "alt" } },
  { data: { id: "primary", label: "Primary DB", parent: "data" } },
  { data: { id: "cache", label: "Cache", parent: "data", variant: "alt" } },
  { data: { id: "blobs", label: "Object Store", parent: "store" } },
  { data: { id: "warehouse", label: "Warehouse", parent: "store", variant: "alt" } },

  { data: { source: "cdn", target: "lb", label: "route" } },
  { data: { source: "lb", target: "waf", label: "inspect" } },
  { data: { source: "waf", target: "authz", label: "verify" } },
  { data: { source: "authz", target: "api", label: "https" } },
  { data: { source: "api", target: "cache", label: "read" } },
  { data: { source: "api", target: "primary", label: "write" } },
  { data: { source: "api", target: "queue", label: "enqueue" } },
  { data: { source: "queue", target: "worker", label: "consume" } },
  { data: { source: "worker", target: "warehouse", label: "load" } },
  { data: { source: "api", target: "blobs", label: "store" } },
  { data: { source: "worker", target: "bus", label: "emit" } },
  { data: { source: "bus", target: "agent", label: "trigger" } },
  { data: { source: "agent", target: "primary", label: "update" } },
];

// A dense, clustered architecture: it stresses layout, edge routing and the
// themed palette far harder than a five-box flow.
export const MERMAID_DETAIL = `flowchart LR
  subgraph edge[Edge]
    CDN[CDN] --> LB[Load Balancer]
  end
  subgraph sec[Security]
    WAF[WAF] --> AUTH[Authorizer]
  end
  subgraph compute[Compute]
    API[API Service]
    WRK[Worker]
    AGT[Agent]
  end
  subgraph data[Data]
    PDB[(Primary DB)]
    CACHE[(Cache)]
    WH[(Warehouse)]
  end
  LB --> WAF
  AUTH --> API
  API --> CACHE
  API --> PDB
  API --> Q[/Queue/]
  Q --> WRK
  WRK --> WH
  WRK --> BUS([Event Bus])
  BUS --> AGT
  AGT --> PDB`;

/** Subgraph id to page category, the palette slot it wears. */
export const MERMAID_CATEGORIES: Record<string, string> = {
  edge: "Networking",
  sec: "Security",
  compute: "Compute",
  data: "Database",
};

export const SERVICES = ["Auth", "Search", "Billing", "Media", "Graph", "Cache"];
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

/**
 * Daily requests (millions) per service, for the muted-series chart. The pack wanders and crosses itself;
 * Auth starts hidden inside it and breaks out after an April launch, so the one accent has a reason to exist.
 */
export const SERVICE_REQUESTS: Record<string, number[]> = {
  Auth: [52, 49, 55, 61, 74, 88, 97, 109],
  Search: [70, 74, 68, 72, 77, 73, 79, 76],
  Billing: [58, 61, 66, 60, 57, 63, 59, 62],
  Media: [44, 50, 47, 55, 52, 49, 56, 53],
  Graph: [63, 57, 60, 66, 62, 68, 64, 70],
  Cache: [38, 42, 40, 37, 43, 46, 41, 45],
};

export interface RequestRow {
  service: string;
  region: string;
  requests: number;
  p95_ms: number;
}

// A seeded fact table standing in for extracted data: per-service, per-region
// request counts and latency, spread deterministically by index.
export const SQL_ROWS: RequestRow[] = (() => {
  const regions = ["REGION-01", "REGION-02", "REGION-03"];
  const base: Record<string, number> = { Auth: 160, Search: 150, Billing: 120, Media: 95, Graph: 88, Cache: 72 };
  const p95: Record<string, number> = { Auth: 38, Search: 61, Billing: 44, Media: 120, Graph: 83, Cache: 12 };
  return SERVICES.flatMap((service, si) => {
    const requests = defined(base[service], `the base requests of ${service}`);
    const latency = defined(p95[service], `the p95 latency of ${service}`);
    return regions.map((region, ri) => ({
      service,
      region,
      requests: requests + ((ri + si) % 3) * 24 + si * 3,
      p95_ms: latency + ri * 7 - si,
    }));
  });
})();

export const DEFAULT_SQL = `SELECT service,
       SUM(requests)        AS total_requests,
       ROUND(AVG(p95_ms),1) AS avg_p95_ms
FROM requests
GROUP BY service
ORDER BY total_requests DESC;`;

/** CartoDB vector styles per mode (positron light, dark-matter dark): free, keyless and crisp at any zoom. */
export const BASEMAP_STYLE = {
  light: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
  dark: "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
} as const;

/** Green to red, the scale this system refuses to ship: shown only as a warning. */
export const GREEN_RED = ["#1a7f37", "#4caf50", "#8bc34a", "#ef9a9a", "#e57373", "#c62828"];

// ── Subcategory line chart ─────────────────────────────────────────────────

export interface SpendFamily {
  family: string;
  /** Three services in the family, each one shade of the family's palette ramp. */
  services: { name: string; values: number[] }[];
}

export const SPEND_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * A year of cloud spend, AUD thousands per month. A seasonal peak lands in
 * November and December, and mid-year the EC2 fleet migrates to Fargate, so
 * one family carries a crossover: realistic shapes for one categorical hue
 * split three ways.
 */
export const SPEND: SpendFamily[] = (() => {
  const season = [0.96, 0.94, 0.98, 1.0, 1.0, 0.99, 1.0, 1.01, 1.03, 1.06, 1.14, 1.19];
  const series = (base: number, growth: number, step?: { at: number; to: number }) =>
    season.map((factor, m) => {
      const level = step && m >= step.at ? step.to + (base - step.to) * Math.max(0, 1 - (m - step.at) * 0.5) : base;
      return Math.round(level * (1 + growth) ** m * factor * 10) / 10;
    });
  return [
    {
      family: "Compute",
      services: [
        { name: "EC2", values: series(48, 0.004, { at: 6, to: 22 }) },
        { name: "Fargate", values: series(12, 0.012, { at: 6, to: 34 }) },
        { name: "Lambda", values: series(7.5, 0.03) },
      ],
    },
    {
      family: "Data",
      services: [
        { name: "Aurora", values: series(31, 0.008) },
        { name: "DynamoDB", values: series(14, 0.022) },
        { name: "ElastiCache", values: series(6.2, 0.01) },
      ],
    },
    {
      family: "Storage",
      services: [
        { name: "S3", values: series(19, 0.018) },
        { name: "EBS", values: series(11, -0.012) },
        { name: "Backup", values: series(3.8, 0.026) },
      ],
    },
    {
      family: "Network",
      services: [
        { name: "CloudFront", values: series(16, 0.02) },
        { name: "NAT Gateway", values: series(9.5, 0.005) },
        { name: "Data transfer", values: series(5.4, 0.015) },
      ],
    },
  ];
})();

// ── Sequence diagram ────────────────────────────────────────────────────────

/**
 * One checkout through five subsystems. Each `box` is a subsystem and takes
 * the wash of its page category, so a subsystem is the same colour here as in
 * the flowcharts, the graph and the draw.io diagrams. `wash` returns a
 * Mermaid-accepted rgba() for a category at an alpha.
 *
 * It exercises the Mermaid 12 sequence features: participant type shapes via
 * `@{ "type": ... }`, `box`, autonumber, activations, `rect`, `critical` with
 * `option`, `break`, `par`, a central connection `->>()`, a bidirectional
 * `<<->>`, `create` and `destroy`, and a spanning note.
 */
export function sequenceSource(wash: (category: string, alpha?: number) => string): string {
  return `sequenceDiagram
  autonumber
  box ${wash("Networking")} Edge
    actor U as Shopper
    participant CDN@{ "type": "boundary" } as CDN edge
  end
  box ${wash("Security")} Security
    participant AUTH@{ "type": "control" } as Authoriser
  end
  box ${wash("Compute")} Compute
    participant API@{ "type": "control" } as Orders API
  end
  box ${wash("Integration")} Integration
    participant Q@{ "type": "queue" } as Order events
  end
  box ${wash("Database")} Data
    participant DB@{ "type": "database" } as Orders DB
    participant C@{ "type": "collections" } as Stock cache
  end
  U->>+CDN: POST /checkout
  CDN->>AUTH: verify session
  AUTH-->>CDN: claims, scope orders
  CDN->>+API: create order
  rect ${wash("Compute", 0.1)}
    critical Reserve stock
      API->>C: decrement SKU
      C-->>API: reserved
    option Cache miss
      API->>DB: SELECT stock FOR UPDATE
      DB-->>API: row locked
    end
  end
  break Card declined
    API-->>CDN: 402 payment required
  end
  par Commit the order
    API->>DB: INSERT order and outbox row
  and Publish the event
    API->>()Q: OrderPlaced
  end
  Note over API,DB: The outbox row makes the publish exactly once
  create participant W@{ "type": "entity" } as Packing job
  Q->>W: OrderPlaced
  W<<->>DB: claim order, status PACKING
  destroy W
  W-->>Q: ack
  API-->>-CDN: 201 Created
  CDN-->>-U: order confirmation`;
}

// ── Japan itinerary map ─────────────────────────────────────────────────────

export interface Stop {
  name: string;
  coordinates: [number, number];
  /** The tour day the stop is reached. */
  day: number;
  /** Nights stayed; 0 is a day trip. */
  nights: number;
  highlights: string;
  /** Which side of the dot its label sits, so a cluster of stops stays legible. */
  side: "left" | "right" | "above" | "below";
}

export interface Leg {
  from: string;
  to: string;
  mode: TravelMode;
  day: number;
}

/** Travel modes in palette order: a mode is a category, so it takes the next slot. */
export const TRAVEL_MODES = [
  "Shinkansen",
  "Limited express",
  "Local train",
  "Mountain railway and bus",
  "Ferry",
] as const;
export type TravelMode = (typeof TRAVEL_MODES)[number];

/** A 14-day classic Japan tour, Tokyo to Hiroshima: where each night is spent and the day trips between. */
export const JAPAN_STOPS: Stop[] = [
  {
    name: "Tokyo",
    coordinates: [139.7706, 35.7281],
    day: 1,
    nights: 3,
    highlights: "Senso-ji, Harajuku, Akihabara, Shibuya",
    side: "right",
  },
  {
    name: "Hakone",
    coordinates: [139.048, 35.2466],
    day: 4,
    nights: 1,
    highlights: "Mt Fuji views, ropeway, Lake Ashi",
    side: "below",
  },
  {
    name: "Takayama",
    coordinates: [137.2516, 36.1408],
    day: 5,
    nights: 1,
    highlights: "Sake tasting, temple stay, old town",
    side: "above",
  },
  {
    name: "Kyoto",
    coordinates: [135.7788, 35.0037],
    day: 6,
    nights: 3,
    highlights: "Gion, Fushimi Inari, Golden Pavilion",
    side: "right",
  },
  {
    name: "Arashiyama",
    coordinates: [135.6668, 35.0094],
    day: 9,
    nights: 0,
    highlights: "Bamboo forest, Monkey Mountain",
    side: "above",
  },
  {
    name: "Osaka",
    coordinates: [135.501, 34.6627],
    day: 9,
    nights: 2,
    highlights: "Dotonbori, Osaka Castle, Shinsekai",
    side: "left",
  },
  {
    name: "Nara",
    coordinates: [135.843, 34.6851],
    day: 11,
    nights: 0,
    highlights: "Nara Park, Todai-ji",
    side: "right",
  },
  {
    name: "Koyasan",
    coordinates: [135.585, 34.213],
    day: 11,
    nights: 1,
    highlights: "Temple stay, Danjo Garan",
    side: "below",
  },
  {
    name: "Hiroshima",
    coordinates: [132.4536, 34.3955],
    day: 12,
    nights: 2,
    highlights: "Peace Memorial Park, Atomic Bomb Dome",
    side: "above",
  },
  {
    name: "Miyajima",
    coordinates: [132.3198, 34.2959],
    day: 13,
    nights: 0,
    highlights: "Itsukushima Shrine, Mount Misen",
    side: "below",
  },
];

export const JAPAN_LEGS: Leg[] = [
  { from: "Tokyo", to: "Hakone", mode: "Limited express", day: 4 },
  { from: "Hakone", to: "Takayama", mode: "Shinkansen", day: 5 },
  { from: "Takayama", to: "Kyoto", mode: "Shinkansen", day: 6 },
  { from: "Kyoto", to: "Arashiyama", mode: "Local train", day: 9 },
  { from: "Arashiyama", to: "Osaka", mode: "Local train", day: 9 },
  { from: "Osaka", to: "Nara", mode: "Local train", day: 11 },
  { from: "Nara", to: "Koyasan", mode: "Mountain railway and bus", day: 11 },
  { from: "Koyasan", to: "Hiroshima", mode: "Shinkansen", day: 12 },
  { from: "Hiroshima", to: "Miyajima", mode: "Ferry", day: 13 },
];

// ── DuckDB example queries ──────────────────────────────────────────────────

export interface ExampleQuery {
  id: string;
  label: string;
  sql: string;
}

/** The queries the reader picks from; the first is the one that runs at rest. */
export const SQL_QUERIES: ExampleQuery[] = [
  { id: "service", label: "Requests by service", sql: DEFAULT_SQL },
  {
    id: "region",
    label: "Latency by region",
    sql: `SELECT region,
       ROUND(SUM(requests * p95_ms) / SUM(requests), 1) AS weighted_p95_ms,
       SUM(requests)                                    AS total_requests
FROM requests
GROUP BY region
ORDER BY region;`,
  },
  {
    id: "busiest",
    label: "Busiest region per service",
    sql: `SELECT service,
       ROUND(100.0 * requests / SUM(requests) OVER (PARTITION BY service), 1) AS share_pct,
       region   AS busiest_region,
       requests
FROM requests
QUALIFY ROW_NUMBER() OVER (PARTITION BY service ORDER BY requests DESC) = 1
ORDER BY share_pct DESC;`,
  },
];
