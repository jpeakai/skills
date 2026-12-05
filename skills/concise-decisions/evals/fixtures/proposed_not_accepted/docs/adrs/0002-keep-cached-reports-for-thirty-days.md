# ADR-0002: Keep cached reports for thirty days

| Field | Value |
|---|---|
| **Status** | Proposed, 2026-02-01 |

## Decision

- **Given** reports that are cheap to regenerate
- **We prefer** deleting cached reports after thirty days, over keeping them indefinitely
- **Because** disk use grows without bound otherwise
- **Unless** a report becomes expensive to regenerate
