// The showcase's fixed content: a dense graph, a system at two densities, a
// fact table for SQL and a map's regions. Brand-free, so every brand is judged
// on the same material.

import type { ElementDefinition } from "cytoscape";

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

// The same system at two zoom levels. A dense diagram stresses layout, edge
// routing and the themed palette far harder than a five-box flow.
export const MERMAID_OVERVIEW = `flowchart LR
  U([Client]) --> G[API Gateway]
  G --> S[Services]
  S --> D[(Data store)]
  S --> Q[/Queue/]
  Q --> W[Workers]`;

export const MERMAID_DETAIL = `flowchart TB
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
  return SERVICES.flatMap((service, si) =>
    regions.map((region, ri) => ({
      service,
      region,
      requests: base[service]! + ri * 24 + si * 3,
      p95_ms: p95[service]! + ri * 7 - si,
    })),
  );
})();

export const DEFAULT_SQL = `SELECT service,
       SUM(requests)        AS total_requests,
       ROUND(AVG(p95_ms),1) AS avg_p95_ms
FROM requests
GROUP BY service
ORDER BY total_requests DESC;`;

export interface Region {
  name: string;
  coordinates: [number, number];
}

// Melbourne is the hub; traffic fans to the other Australian capitals.
export const REGIONS: Region[] = [
  { name: "Melbourne", coordinates: [144.96, -37.81] },
  { name: "Sydney", coordinates: [151.21, -33.87] },
  { name: "Brisbane", coordinates: [153.03, -27.47] },
  { name: "Perth", coordinates: [115.86, -31.95] },
  { name: "Adelaide", coordinates: [138.6, -34.93] },
  { name: "Hobart", coordinates: [147.33, -42.88] },
  { name: "Darwin", coordinates: [130.84, -12.46] },
  { name: "Canberra", coordinates: [149.13, -35.28] },
];

/** CartoDB dark-matter vector style: free, keyless and crisp at any zoom. */
export const BASEMAP_STYLE = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

/** Green to red, the scale this system refuses to ship: shown only as a warning. */
export const GREEN_RED = ["#1a7f37", "#4caf50", "#8bc34a", "#ef9a9a", "#e57373", "#c62828"];
